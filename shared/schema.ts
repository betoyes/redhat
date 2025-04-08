import { pgTable, text, serial, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Schema for assessment data
export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  industry: text("industry").notNull(),
  answers: json("answers").notNull(),
  score: integer("score").notNull(),
  recommendations: json("recommendations").notNull(),
  createdAt: text("created_at").notNull(),
});

export const assessmentSchema = createInsertSchema(assessments).omit({
  id: true,
});

export const insertAssessmentSchema = assessmentSchema;

// Zod schema for validation
export const emailSchema = z.object({
  email: z.string().email()
  // Removed the free email provider check to allow all email addresses
});

export const industrySchema = z.object({
  industry: z.enum(['retail', 'government', 'banking', 'insurance', 'healthplans', 'hospitals', 'laboratories'])
});

export const answersSchema = z.object({
  answers: z.record(z.string(), z.number().min(1).max(5))
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
