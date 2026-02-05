import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, pgEnum, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["admin", "reviewer", "user"]);
export const requestStatusEnum = pgEnum("request_status", ["pending", "approved", "rejected"]);
export const requestTypeEnum = pgEnum("request_type", [
  "vehicle_registration",
  "remove_vehicle_hold",
  "vehicle_transfer",
  "pay_violations",
  "id_card_request",
  "driving_license",
  "remove_service_suspension"
]);
export const licenseTypeEnum = pgEnum("license_type", ["private", "commercial"]);

export const accountStatusEnum = pgEnum("account_status", ["pending", "active", "disabled"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  discordId: text("discord_id").unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash"),
  avatar: text("avatar"),
  role: text("role").notNull().default("user"),
  accountStatus: text("account_status").notNull().default("pending"),
  activationToken: text("activation_token"),
  activationTokenExpiresAt: timestamp("activation_token_expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userSessions = pgTable("user_sessions", {
  sid: varchar("sid").primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire", { withTimezone: false }).notNull(),
});

export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull().default("pending"),
  data: text("data").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  reviewedBy: varchar("reviewed_by"),
  reviewNote: text("review_note"),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  action: text("action").notNull(),
  targetId: varchar("target_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  serviceType: text("service_type").notNull(),
  date: timestamp("date").notNull(),
  timeSlot: text("time_slot").notNull(),
  status: text("status").notNull().default("scheduled"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const requestComments = pgTable("request_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  isInternal: text("is_internal").notNull().default("true"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const requestHistory = pgTable("request_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").notNull(),
  userId: varchar("user_id").notNull(),
  action: text("action").notNull(),
  previousStatus: text("previous_status"),
  newStatus: text("new_status"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const requestAttachments = pgTable("request_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").notNull(),
  userId: varchar("user_id").notNull(),
  documentType: text("document_type").notNull().default("general"),
  originalName: text("original_name").notNull(),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  version: integer("version").notNull().default(1),
  signature: text("signature").notNull(),
  storagePath: text("storage_path").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const digitalIdCards = pgTable("digital_id_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),
  fullName: text("full_name").notNull(),
  idNumber: text("id_number").notNull(),
  photoAttachmentId: varchar("photo_attachment_id"),
  issueDate: timestamp("issue_date").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const walletShareTokens = pgTable("wallet_share_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cardId: varchar("card_id").notNull(),
  token: text("token").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertRequestSchema = createInsertSchema(requests).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, createdAt: true });
export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true, createdAt: true });
export const insertRequestCommentSchema = createInsertSchema(requestComments).omit({ id: true, createdAt: true });
export const insertRequestHistorySchema = createInsertSchema(requestHistory).omit({ id: true, createdAt: true });
export const insertRequestAttachmentSchema = createInsertSchema(requestAttachments).omit({ id: true, createdAt: true });
export const insertDigitalIdCardSchema = createInsertSchema(digitalIdCards).omit({ id: true, createdAt: true });
export const insertWalletShareTokenSchema = createInsertSchema(walletShareTokens).omit({ id: true, createdAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertRequestComment = z.infer<typeof insertRequestCommentSchema>;
export type RequestComment = typeof requestComments.$inferSelect;
export type InsertRequestHistory = z.infer<typeof insertRequestHistorySchema>;
export type RequestHistory = typeof requestHistory.$inferSelect;
export type InsertRequestAttachment = z.infer<typeof insertRequestAttachmentSchema>;
export type RequestAttachment = typeof requestAttachments.$inferSelect;
export type InsertDigitalIdCard = z.infer<typeof insertDigitalIdCardSchema>;
export type DigitalIdCard = typeof digitalIdCards.$inferSelect;
export type InsertWalletShareToken = z.infer<typeof insertWalletShareTokenSchema>;
export type WalletShareToken = typeof walletShareTokens.$inferSelect;

export const vehicleRegistrationSchema = z.object({
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  vehicleType: z.string().min(1, "نوع المركبة مطلوب"),
  vehicleModel: z.string().min(1, "موديل المركبة مطلوب"),
  vehicleYear: z.string().min(4, "سنة الصنع مطلوبة"),
  chassisNumber: z.string().min(1, "رقم الهيكل مطلوب"),
});

export const removeVehicleHoldSchema = z.object({
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  vehicleNumber: z.string().min(1, "رقم المركبة مطلوب"),
  holdReason: z.string().min(1, "سبب الحجز مطلوب"),
  requestReason: z.string().min(10, "يرجى توضيح سبب طلب إزالة الحجز"),
});

export const vehicleTransferSchema = z.object({
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  vehicleNumber: z.string().min(1, "رقم المركبة مطلوب"),
  newOwnerName: z.string().min(2, "اسم المالك الجديد مطلوب"),
  newOwnerNationalId: z.string().min(10, "رقم هوية المالك الجديد مطلوب"),
  documents: z.array(z.string()).optional(),
});

export const payViolationsSchema = z.object({
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  violationNumber: z.string().min(1, "رقم المخالفة مطلوب"),
  violationType: z.string().min(1, "نوع المخالفة مطلوب"),
  amount: z.string().min(1, "مبلغ المخالفة مطلوب"),
});

export const idCardRequestSchema = z.object({
  fullName: z.string().min(2, "الاسم الكامل مطلوب"),
  birthDate: z.string().min(1, "تاريخ الميلاد مطلوب"),
  birthPlace: z.string().min(1, "مكان الميلاد مطلوب"),
  currentIdNumber: z.string().optional(),
  requestType: z.enum(["new", "renewal", "replacement"], {
    required_error: "نوع الطلب مطلوب",
  }),
});

export const drivingLicenseSchema = z.object({
  applicantName: z.string().min(2, "اسم المتقدم مطلوب"),
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  birthDate: z.string().min(1, "تاريخ الميلاد مطلوب"),
  licenseType: z.enum(["private", "commercial"], {
    required_error: "نوع الرخصة مطلوب",
  }),
});

export const removeServiceSuspensionSchema = z.object({
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  suspensionType: z.string().min(1, "نوع الإيقاف مطلوب"),
  suspensionReason: z.string().min(1, "سبب الإيقاف مطلوب"),
  requestReason: z.string().min(10, "يرجى توضيح سبب طلب إزالة الإيقاف"),
});

export type VehicleRegistrationData = z.infer<typeof vehicleRegistrationSchema>;
export type RemoveVehicleHoldData = z.infer<typeof removeVehicleHoldSchema>;
export type VehicleTransferData = z.infer<typeof vehicleTransferSchema>;
export type PayViolationsData = z.infer<typeof payViolationsSchema>;
export type IdCardRequestData = z.infer<typeof idCardRequestSchema>;
export type DrivingLicenseData = z.infer<typeof drivingLicenseSchema>;
export type RemoveServiceSuspensionData = z.infer<typeof removeServiceSuspensionSchema>;

export const serviceCategories = [
  { id: "all", label: "جميع الخدمات" },
  { id: "vehicles", label: "خدمات المركبات" },
  { id: "identity", label: "خدمات الهوية" },
  { id: "licenses", label: "خدمات الرخص" },
] as const;

export const serviceTypes = [
  {
    id: "vehicle_registration",
    title: "تسجيل المركبة",
    description: "تقديم طلب تسجيل مركبة جديدة",
    icon: "Car",
    category: "vehicles",
  },
  {
    id: "remove_vehicle_hold",
    title: "طلب إزالة حجز مركبة",
    description: "تقديم طلب لإزالة الحجز عن مركبة",
    icon: "CarFront",
    category: "vehicles",
  },
  {
    id: "vehicle_transfer",
    title: "نقل ملكية مركبة",
    description: "تقديم طلب نقل ملكية مركبة من مالك لآخر",
    icon: "ArrowLeftRight",
    category: "vehicles",
  },
  {
    id: "pay_violations",
    title: "تسديد مخالفات",
    description: "تسديد المخالفات المرورية",
    icon: "Banknote",
    category: "vehicles",
  },
  {
    id: "id_card_request",
    title: "طلب استخراج هوية",
    description: "تقديم طلب لاستخراج أو تجديد بطاقة الهوية",
    icon: "IdCard",
    category: "identity",
  },
  {
    id: "driving_license",
    title: "طلب رخصة قيادة",
    description: "تقديم طلب للحصول على رخصة قيادة جديدة",
    icon: "CreditCard",
    category: "licenses",
  },
  {
    id: "remove_service_suspension",
    title: "طلب إزالة إيقاف خدمات",
    description: "تقديم طلب لإزالة إيقاف الخدمات",
    icon: "ShieldOff",
    category: "identity",
  },
] as const;

export const violationTypes = [
  "تجاوز السرعة",
  "قطع إشارة",
  "وقوف خاطئ",
  "عدم ربط حزام الأمان",
  "استخدام الهاتف أثناء القيادة",
  "أخرى",
] as const;

export const suspensionTypes = [
  "مالي",
  "مروري",
  "جنائي",
  "إداري",
  "أخرى",
] as const;

export const idRequestTypes = [
  { value: "new", label: "إصدار جديد" },
  { value: "renewal", label: "تجديد" },
  { value: "replacement", label: "بدل فاقد/تالف" },
] as const;
