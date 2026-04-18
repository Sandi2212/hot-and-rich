import { pgTable, text, serial, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const auditsTable = pgTable("audits", {
  id: serial("id").primaryKey(),
  careerScore: real("career_score").notNull(),
  moneyScore: real("money_score").notNull(),
  energyScore: real("energy_score").notNull(),
  identityScore: real("identity_score").notNull(),
  careerNotes: text("career_notes").notNull().default(""),
  moneyNotes: text("money_notes").notNull().default(""),
  energyNotes: text("energy_notes").notNull().default(""),
  identityNotes: text("identity_notes").notNull().default(""),
  topBottlenecks: text("top_bottlenecks").array().notNull().default([]),
  topStrengths: text("top_strengths").array().notNull().default([]),
  seasonLabel: text("season_label").notNull().default(""),
  seasonDescription: text("season_description").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAuditSchema = createInsertSchema(auditsTable).omit({ id: true, createdAt: true });
export type InsertAudit = z.infer<typeof insertAuditSchema>;
export type Audit = typeof auditsTable.$inferSelect;
