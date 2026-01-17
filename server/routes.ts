import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRequestSchema } from "@shared/schema";
import { z } from "zod";
import { requireAuth, requireAdmin, requireReviewer } from "./middleware/auth";
import { sendRequestNotification, handleInteraction } from "./discord";
import nacl from "tweetnacl";

const createRequestSchema = z.object({
  type: z.enum([
    "vehicle_registration",
    "remove_vehicle_hold",
    "vehicle_transfer",
    "pay_violations",
    "id_card_request",
    "driving_license",
    "remove_service_suspension",
  ]),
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

const loginSchema = z.object({
  username: z.string().min(2).max(32),
});

const ADMIN_USERNAMES = [
  "uv.x",
  "omarbinmayed",
  "bve6",
  "qt7_.o",
  "b_m3",
  "9ay7",
  "ar_454",
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Simple login with Discord username
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username } = loginSchema.parse(req.body);
      
      // Check if user exists by username
      let user = await storage.getUserByUsername(username);
      
      if (!user) {
        const isAdmin = ADMIN_USERNAMES.includes(username.toLowerCase()) || 
                        ADMIN_USERNAMES.includes(username);
        user = await storage.createUser({
          discordId: username,
          username,
          avatar: null,
          role: isAdmin ? "admin" : "user",
        });
        
        await storage.createAuditLog({
          userId: user.id,
          action: "user_created",
          details: `New user registered: ${username}`,
        });
      }

      req.session.userId = user.id;
      res.json({ user });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ error: "Invalid username" });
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
      const user = req.user!;
      if (user.role === "admin" || user.role === "reviewer") {
        const requests = await storage.getAllRequests();
        res.json(requests);
      } else {
        const requests = await storage.getRequestsByUserId(user.id);
        res.json(requests);
      }
    } catch (error) {
      console.error("Get requests error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/requests/me", requireAuth, async (req, res) => {
    try {
      const requests = await storage.getRequestsByUserId(req.user!.id);
      res.json(requests);
    } catch (error) {
      console.error("Get user requests error:", error);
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

      const user = req.user!;
      if (request.userId !== user.id && user.role !== "admin" && user.role !== "reviewer") {
        return res.status(403).json({ error: "Access denied" });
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

      // Discord notification disabled
      // sendRequestNotification({
      //   id: request.id,
      //   type: request.type,
      //   userId: request.userId,
      //   data: request.data,
      //   createdAt: request.createdAt || new Date(),
      // }, req.user!.username).catch((err: Error) => {
      //   console.error("Failed to send Discord notification:", err);
      // });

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

  // Appointment routes
  app.get("/api/appointments", requireAuth, async (req, res) => {
    try {
      const appointments = await storage.getAppointmentsByUserId(req.user!.id);
      res.json(appointments);
    } catch (error) {
      console.error("Get appointments error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/appointments/available/:date", requireAuth, async (req, res) => {
    try {
      const date = new Date(req.params.date);
      const booked = await storage.getAppointmentsByDate(date);
      const bookedSlots = booked
        .filter(a => a.status !== "cancelled")
        .map(a => a.timeSlot);
      
      const allSlots = [
        "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
        "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00"
      ];
      
      const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));
      res.json({ availableSlots, bookedSlots });
    } catch (error) {
      console.error("Get available slots error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/appointments", requireAuth, async (req, res) => {
    try {
      const { serviceType, date, timeSlot, notes } = req.body;
      
      if (!serviceType || !date || !timeSlot) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const appointment = await storage.createAppointment({
        userId: req.user!.id,
        serviceType,
        date: new Date(date),
        timeSlot,
        status: "scheduled",
        notes: notes || null,
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "appointment_created",
        targetId: appointment.id,
        details: `Appointment booked for ${serviceType} on ${date} at ${timeSlot}`,
      });

      res.status(201).json(appointment);
    } catch (error) {
      console.error("Create appointment error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/appointments/:id/cancel", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const appointment = await storage.cancelAppointment(id);
      
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "appointment_cancelled",
        targetId: id,
        details: "Appointment cancelled",
      });

      res.json(appointment);
    } catch (error) {
      console.error("Cancel appointment error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Request Comments routes - Only reviewers/admins can view internal comments
  app.get("/api/requests/:id/comments", requireAuth, requireReviewer, async (req, res) => {
    try {
      const request = await storage.getRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      
      const comments = await storage.getRequestComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/requests/:id/comments", requireAuth, requireReviewer, async (req, res) => {
    try {
      const { content, isInternal } = req.body;
      
      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }

      const comment = await storage.createRequestComment({
        requestId: req.params.id,
        userId: req.user!.id,
        content,
        isInternal: isInternal ? "true" : "false",
      });

      await storage.createAuditLog({
        userId: req.user!.id,
        action: "comment_added",
        targetId: req.params.id,
        details: `Comment added to request`,
      });

      res.status(201).json(comment);
    } catch (error) {
      console.error("Create comment error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Request History routes - Only reviewers/admins can view internal history
  app.get("/api/requests/:id/history", requireAuth, requireReviewer, async (req, res) => {
    try {
      const request = await storage.getRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      
      const history = await storage.getRequestHistory(req.params.id);
      res.json(history);
    } catch (error) {
      console.error("Get request history error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Filtered Audit Logs
  app.get("/api/audit-logs/filter", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { action, userId, startDate, endDate } = req.query;
      const logs = await storage.getAuditLogsFiltered({
        action: action as string | undefined,
        userId: userId as string | undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      });
      res.json(logs);
    } catch (error) {
      console.error("Get filtered audit logs error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Pending Requests Alerts (requests older than X hours)
  app.get("/api/admin/pending-alerts", requireAuth, requireAdmin, async (req, res) => {
    try {
      const hours = parseInt(req.query.hours as string) || 24;
      const pendingRequests = await storage.getPendingRequestsOlderThan(hours);
      res.json(pendingRequests);
    } catch (error) {
      console.error("Get pending alerts error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return httpServer;
}
