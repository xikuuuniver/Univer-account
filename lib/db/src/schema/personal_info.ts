import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const personalInfoTable = pgTable("personal_info", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phoneNumber: text("phone_number"),
  country: text("country"),
  gender: text("gender"),
  birthday: text("birthday"),
  language: text("language"),
  timezone: text("timezone"),
  homeAddress: text("home_address"),
  workAddress: text("work_address"),
  otherAddresses: text("other_addresses"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPersonalInfoSchema = createInsertSchema(personalInfoTable).omit({ id: true, updatedAt: true });
export type InsertPersonalInfo = z.infer<typeof insertPersonalInfoSchema>;
export type PersonalInfo = typeof personalInfoTable.$inferSelect;
