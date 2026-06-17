import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const linkedAppsTable = pgTable("linked_apps", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  appName: text("app_name").notNull(),
  appIcon: text("app_icon"),
  permissions: text("permissions"),
  connectedAt: timestamp("connected_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertLinkedAppSchema = createInsertSchema(linkedAppsTable).omit({ id: true, connectedAt: true });
export type InsertLinkedApp = z.infer<typeof insertLinkedAppSchema>;
export type LinkedApp = typeof linkedAppsTable.$inferSelect;
