import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const securitySettingsTable = pgTable("security_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  loginNotifications: boolean("login_notifications").notNull().default(true),
  sessionTimeout: integer("session_timeout").notNull().default(30),
  lastPasswordChange: text("last_password_change"),
  trustedDevicesCount: integer("trusted_devices_count").notNull().default(0),
  recoveryEmail: text("recovery_email"),
  recoveryPhone: text("recovery_phone"),
  backupCodesGenerated: boolean("backup_codes_generated").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSecuritySettingsSchema = createInsertSchema(securitySettingsTable).omit({ id: true, updatedAt: true });
export type InsertSecuritySettings = z.infer<typeof insertSecuritySettingsSchema>;
export type SecuritySettings = typeof securitySettingsTable.$inferSelect;
