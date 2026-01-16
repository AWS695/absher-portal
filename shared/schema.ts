import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["admin", "reviewer", "user"]);
export const requestStatusEnum = pgEnum("request_status", ["pending", "approved", "rejected"]);
export const requestTypeEnum = pgEnum("request_type", [
  "vehicle_transfer",
  "remove_reservation",
  "driving_license",
  "violation_certificate"
]);
export const licenseTypeEnum = pgEnum("license_type", ["private", "commercial"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  discordId: text("discord_id").notNull().unique(),
  username: text("username").notNull(),
  avatar: text("avatar"),
  role: text("role").notNull().default("user"),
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

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertRequestSchema = createInsertSchema(requests).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, createdAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export const vehicleTransferSchema = z.object({
  nationalId: z.string().min(10, "رقم الهوية يجب أن يكون 10 أرقام على الأقل"),
  vehicleNumber: z.string().min(1, "رقم المركبة مطلوب"),
  newOwnerName: z.string().min(2, "اسم المالك الجديد مطلوب"),
  documents: z.array(z.string()).optional(),
});

export const removeReservationSchema = z.object({
  reservationNumber: z.string().min(1, "رقم الحجز مطلوب"),
  requestNumber: z.string().min(1, "رقم الطلب مطلوب"),
  reason: z.string().min(10, "يرجى توضيح سبب إزالة الحجز"),
});

export const drivingLicenseSchema = z.object({
  applicantName: z.string().min(2, "اسم المتقدم مطلوب"),
  birthDate: z.string().min(1, "تاريخ الميلاد مطلوب"),
  licenseType: z.enum(["private", "commercial"], {
    required_error: "نوع الرخصة مطلوب",
  }),
});

export const violationCertificateSchema = z.object({
  violationNumber: z.string().min(1, "رقم المخالفة مطلوب"),
  violationDate: z.string().min(1, "تاريخ المخالفة مطلوب"),
  violationType: z.string().min(1, "نوع المخالفة مطلوب"),
});

export type VehicleTransferData = z.infer<typeof vehicleTransferSchema>;
export type RemoveReservationData = z.infer<typeof removeReservationSchema>;
export type DrivingLicenseData = z.infer<typeof drivingLicenseSchema>;
export type ViolationCertificateData = z.infer<typeof violationCertificateSchema>;

export const serviceTypes = [
  {
    id: "vehicle_transfer",
    title: "نقل ملكية مركبة",
    description: "تقديم طلب نقل ملكية مركبة من مالك لآخر",
    icon: "Car",
  },
  {
    id: "remove_reservation",
    title: "طلب إزالة حجز",
    description: "تقديم طلب لإزالة الحجز عن مركبة",
    icon: "FileX",
  },
  {
    id: "driving_license",
    title: "طلب رخصة قيادة",
    description: "تقديم طلب للحصول على رخصة قيادة جديدة",
    icon: "CreditCard",
  },
  {
    id: "violation_certificate",
    title: "شهادة المخالفات",
    description: "الحصول على شهادة بالمخالفات المرورية",
    icon: "FileWarning",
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
