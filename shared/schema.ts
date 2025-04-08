import { pgTable, text, serial, integer, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Define the recommendation structure
export interface RecommendationData {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  quadrants: {
    technology: number;
    people: number;
    process: number;
    strategy: number;
  };
  specificRecommendations: Array<{
    title: string;
    description: string;
    detail: string;
  }>;
  actionPlan: {
    shortTerm: Array<{
      action: string;
      details: string;
      timeline: string;
      expectedOutcome: string;
      caseStudy?: {
        company: string;
        industry: string;
        outcome: string;
        roi: string;
      };
    }>;
    mediumTerm: Array<{
      action: string;
      details: string;
      timeline: string;
      expectedOutcome: string;
      caseStudy?: {
        company: string;
        industry: string;
        outcome: string;
        roi: string;
      };
    }>;
  };
  roi: {
    summary: string;
    metrics: Array<{
      name: string;
      description: string;
      potentialImprovement: string;
    }>;
  };
  shortTermActions: string[];  // Keep for backward compatibility
  mediumTermActions: string[]; // Keep for backward compatibility
}

// Schema for assessment data
export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  industry: text("industry").notNull(),
  linkedinUrl: text("linkedin_url"),
  answers: json("answers").notNull().$type<Record<string, number>>(),
  score: integer("score").notNull(),
  recommendations: json("recommendations").notNull().$type<RecommendationData>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Define relations
export const assessmentsRelations = relations(assessments, ({ }) => ({
  // No relations for now, but could be expanded in the future
}));

export const assessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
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

export const linkedinSchema = z.object({
  linkedinUrl: z.string().url().regex(/^https?:\/\/(?:www\.)?linkedin\.com\/in\/[\w\-_%]+\/?$/, {
    message: "Please enter a valid LinkedIn profile URL (e.g., https://www.linkedin.com/in/username)"
  })
});

export const answersSchema = z.object({
  answers: z.record(z.string(), z.number().min(1).max(5))
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
