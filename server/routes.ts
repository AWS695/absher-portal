import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRequestSchema } from "@shared/schema";
import { z } from "zod";
import { requireAuth, requireAdmin, requireReviewer } from "./middleware/auth";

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
