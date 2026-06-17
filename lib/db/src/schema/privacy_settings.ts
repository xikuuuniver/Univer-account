import { pgTable, serial, integer, boolean, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const privacySettingsTable = pgTable("privacy_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  profileVisibility: text("profile_visibility").notNull().default("public"),
  activityVisible: boolean("activity_visible").notNull().default(true),
  dataSharing: boolean("data_sharing").notNull().default(false),
  analyticsEnabled: boolean("analytics_enabled").notNull().default(true),
  marketingEmails: boolean("marketing_emails").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPrivacySettingsSchema = createInsertSchema(privacySettingsTable).omit({ id: true, updatedAt: true });
export type InsertPrivacySettings = z.infer<typeof insertPrivacySettingsSchema>;
export type PrivacySettings = typeof privacySettingsTable.$inferSelect;
