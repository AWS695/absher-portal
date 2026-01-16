import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRequestSchema } from "@shared/schema";
import { z } from "zod";
import { requireAuth, requireAdmin, requireReviewer } from "./middleware/auth";
import { sendRequestNotification, handleInteraction } from "./discord";
import nacl from "tweetnacl";

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const DISCORD_REDIRECT_URI = process.env.REPLIT_DEV_DOMAIN 
  ? `https://${process.env.REPLIT_DEV_DOMAIN}/api/auth/discord/callback`
  : "http://localhost:5000/api/auth/discord/callback";

const createRequestSchema = z.object({
  type: z.enum(["vehicle_transfer", "remove_reservation", "driving_license", "violation_certificate"]),
  data: z.string().min(1),
  status: z.enum(["pending", "approved", "rejected"]).optional().default("pending"),
});

const updateRequestSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
  reviewNote: z.string().optional(),
  reviewedBy: z.string().optional(),
});

const updateRoleSchema = z.object({
  role: z.enum(["admin", "reviewer", "user"]),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/auth/discord", (req, res) => {
    if (!DISCORD_CLIENT_ID) {
      return res.status(500).json({ error: "Discord not configured" });
    }
    
    const params = new URLSearchParams({
      client_id: DISCORD_CLIENT_ID,
      redirect_uri: DISCORD_REDIRECT_URI,
      response_type: "code",
      scope: "identify",
    });
    
    res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
  });

  app.get("/api/auth/discord/callback", async (req, res) => {
    const { code } = req.query;
    
    if (!code || typeof code !== "string") {
      return res.redirect("/?error=no_code");
    }

    try {
      const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: DISCORD_CLIENT_ID!,
          client_secret: DISCORD_CLIENT_SECRET!,
          grant_type: "authorization_code",
          code,
          redirect_uri: DISCORD_REDIRECT_URI,
        }),
      });

      if (!tokenResponse.ok) {
        console.error("Token exchange failed:", await tokenResponse.text());
        return res.redirect("/?error=token_failed");
      }

      const tokens = await tokenResponse.json();
      
      const userResponse = await fetch("https://discord.com/api/users/@me", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      if (!userResponse.ok) {
        return res.redirect("/?error=user_fetch_failed");
      }

      const discordUser = await userResponse.json();
      
      let user = await storage.getUserByDiscordId(discordUser.id);
      
      if (!user) {
        const isFirstUser = (await storage.getAllUsers()).length === 0;
        user = await storage.createUser({
          discordId: discordUser.id,
          username: discordUser.username,
          avatar: discordUser.avatar ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` : null,
          role: isFirstUser ? "admin" : "user",
        });
        
        await storage.createAuditLog({
          userId: user.id,
          action: "user_created",
          details: `New user registered via Discord: ${discordUser.username}`,
        });
      } else {
        user = await storage.updateUser(user.id, {
          username: discordUser.username,
          avatar: discordUser.avatar ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` : user.avatar,
        });
      }

      req.session.userId = user!.id;
      res.redirect("/");
    } catch (error) {
      console.error("Discord OAuth error:", error);
      res.redirect("/?error=oauth_failed");
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.json({ user: null });
    }
    
    const user = await storage.getUser(req.session.userId);
    res.json({ user: user || null });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { discordId, username, avatar } = req.body;
      
      if (!discordId || !username) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      let user = await storage.getUserByDiscordId(discordId);
      
      if (!user) {
        const isFirstUser = (await storage.getAllUsers()).length === 0;
        user = await storage.createUser({
          discordId,
          username,
          avatar: avatar || null,
          role: isFirstUser || discordId === "admin_demo" ? "admin" : "user",
        });
        
        await storage.createAuditLog({
          userId: user.id,
          action: "user_created",
          details: `New user registered: ${username}`,
        });
      }

      res.json({ user });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/discord/interactions", async (req, res) => {
    try {
      const signature = req.headers["x-signature-ed25519"] as string;
      const timestamp = req.headers["x-signature-timestamp"] as string;
      const publicKey = process.env.DISCORD_PUBLIC_KEY;
      
      if (!publicKey) {
        console.error("Discord public key not configured");
        return res.status(500).json({ error: "Discord not configured" });
      }

      if (!signature || !timestamp) {
        return res.status(401).json({ error: "Missing signature" });
      }

      const rawBody = (req as any).rawBody as Buffer;
      if (!rawBody) {
        return res.status(400).json({ error: "Missing body" });
      }

      const message = Buffer.concat([Buffer.from(timestamp), rawBody]);
      const isValid = nacl.sign.detached.verify(
        message,
        Buffer.from(signature, "hex"),
        Buffer.from(publicKey, "hex")
      );

      if (!isValid) {
        return res.status(401).json({ error: "Invalid signature" });
      }

      if (req.body.type === 1) {
        return res.json({ type: 1 });
      }

      const result = await handleInteraction(req.body);
      res.json(result);
    } catch (error) {
      console.error("Discord interaction error:", error);
      res.status(500).json({ type: 4, data: { content: "حدث خطأ", flags: 64 } });
    }
  });

  app.get("/api/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/users/:id/role", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const parsed = updateRoleSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid role", details: parsed.error.errors });
      }

      const user = await storage.updateUserRole(id, parsed.data.role);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "role_updated",
        targetId: id,
        details: `Role changed to: ${parsed.data.role}`,
      });

      res.json(user);
    } catch (error) {
      console.error("Update role error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/requests", requireAuth, async (req, res) => {
    try {
      const requests = await storage.getAllRequests();
      res.json(requests);
    } catch (error) {
      console.error("Get requests error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/requests/stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getRequestStats();
      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/requests/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const request = await storage.getRequest(id);
      
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      res.json(request);
    } catch (error) {
      console.error("Get request error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/requests", requireAuth, async (req, res) => {
    try {
      const parsed = createRequestSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request data", details: parsed.error.errors });
      }

      const request = await storage.createRequest({
        ...parsed.data,
        userId: req.user!.id,
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "request_created",
        targetId: request.id,
        details: `New ${parsed.data.type} request submitted`,
      });

      sendRequestNotification({
        id: request.id,
        type: request.type,
        userId: request.userId,
        data: request.data,
        createdAt: request.createdAt,
      }, req.user!.username).catch((err: Error) => {
        console.error("Failed to send Discord notification:", err);
      });

      res.status(201).json(request);
    } catch (error) {
      console.error("Create request error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/requests/:id", requireAuth, requireReviewer, async (req, res) => {
    try {
      const { id } = req.params;
      const parsed = updateRequestSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid update data", details: parsed.error.errors });
      }

      const request = await storage.updateRequest(id, {
        status: parsed.data.status,
        reviewNote: parsed.data.reviewNote,
        reviewedBy: req.user!.id,
      });

      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      await storage.createAuditLog({
        userId: req.user!.id,
        action: `request_${parsed.data.status}`,
        targetId: id,
        details: parsed.data.reviewNote || `Request ${parsed.data.status}`,
      });

      res.json(request);
    } catch (error) {
      console.error("Update request error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/admin/stats", requireAuth, requireAdmin, async (req, res) => {
    try {
      const requestStats = await storage.getRequestStats();
      const usersCount = await storage.getUsersCount();
      
      res.json({
        ...requestStats,
        usersCount,
      });
    } catch (error) {
      console.error("Get admin stats error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/audit-logs", requireAuth, requireAdmin, async (req, res) => {
    try {
      const logs = await storage.getAuditLogs();
      res.json(logs);
    } catch (error) {
      console.error("Get audit logs error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return httpServer;
}
