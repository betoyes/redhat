import { pgTable, text, serial, integer, json, jsonb, timestamp } from "drizzle-orm/pg-core";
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
      industryReference?: string;
      measurementKPIs?: string[];
    }>;
    implementationKPIs?: Array<{
      category: string;
      metrics: string[];
    }>;
  };
  redHatAdoptionPlan?: {
    readinessLevel: string;
    privateLLMImportance?: string;
    keyGaps: string[];
    redHatProducts?: Array<{
      product: string;
      relevance: string;
      useCase: string;
      benefit: string;
    }>;
    adoptionPhases: Array<{
      phase: string;
      objective: string;
      technicalFocus: string[];
      governanceNeeds: string[];
      successMetrics: string[];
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
  pdfPath: text("pdf_path"), // Store the path to the generated PDF file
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
  email: z.string()
    .min(1, "Email is required")
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Please enter a valid email address"
    )
});

export const industrySchema = z.object({
  industry: z.enum(['retail', 'government', 'banking', 'insurance', 'healthplans', 'hospitals'])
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
// Industry-specific questions table
export const industryQuestions = pgTable("industry_questions", {
  id: serial("id").primaryKey(),
  industry: text("industry").notNull(),
  questionSet: jsonb("question_set").notNull().$type<{
    questions: Array<{
      id: number;
      category: string;
      question: string;
      description?: string;
      options: Array<{ value: number; text: string }>;
      subQuestions?: Array<{
        id: string;
        question: string;
        options: Array<{ value: number; text: string }>;
      }>;
    }>;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const industryQuestionsSchema = createInsertSchema(industryQuestions).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertIndustryQuestionsSchema = industryQuestionsSchema;

// Define schema for Gemini memory
export const geminiMemory = pgTable("gemini_memory", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(), // User identifier
  chatId: text("chat_id").notNull(), // Unique chat identifier
  messages: json("messages").notNull().$type<Array<{
    role: string; // "user" or "model"
    content: string; // The message content
    timestamp: string; // ISO string format of when the message was sent
  }>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const geminiMemorySchema = createInsertSchema(geminiMemory).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGeminiMemorySchema = geminiMemorySchema;

// Sales leads table for tracking assessment respondents
export const salesLeads = pgTable("sales_leads", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  industry: text("industry").notNull(),
  score: integer("score").notNull(),
  quadrants: json("quadrants").notNull().$type<{
    technology: number;
    people: number;
    process: number;
    strategy: number;
  }>(),
  overallScore: integer("overall_score").notNull(),
  strengths: json("strengths").notNull().$type<string[]>(),
  improvements: json("improvements").notNull().$type<string[]>(),
  linkedinUrl: text("linkedin_url"),
  pdfPath: text("pdf_path"), // Store the path to the generated PDF file
  comments: text("comments"), // Internal notes/comments for sales team
  leadSummary: json("lead_summary").notNull().$type<{
    readinessLevel: string;
    primaryInterest: string;
    keyOpportunity: string;
    industryContext: string;
  }>(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const salesLeadsSchema = createInsertSchema(salesLeads).omit({
  id: true,
  submittedAt: true,
});

export const insertSalesLeadsSchema = salesLeadsSchema;

export type SalesLead = typeof salesLeads.$inferSelect;
export type InsertSalesLead = z.infer<typeof insertSalesLeadsSchema>;
export type GeminiMemory = typeof geminiMemory.$inferSelect;
export type InsertGeminiMemory = z.infer<typeof insertGeminiMemorySchema>;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type IndustryQuestions = typeof industryQuestions.$inferSelect;
export type InsertIndustryQuestions = z.infer<typeof insertIndustryQuestionsSchema>;
