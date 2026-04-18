import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const briefsTable = pgTable("briefs", {
  id: serial("id").primaryKey(),
  mainMove: text("main_move").notNull(),
  ignoreThis: text("ignore_this").notNull(),
  riskToWatch: text("risk_to_watch").notNull(),
  identityLine: text("identity_line").notNull(),
  date: timestamp("date", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBriefSchema = createInsertSchema(briefsTable).omit({ id: true, date: true, createdAt: true });
export type InsertBrief = z.infer<typeof insertBriefSchema>;
export type Brief = typeof briefsTable.$inferSelect;
