import { 
  assessments, 
  users, 
  industryQuestions,
  geminiMemory,
  salesLeads,
  type Assessment, 
  type InsertAssessment, 
  type User, 
  type InsertUser, 
  type IndustryQuestions,
  type InsertIndustryQuestions,
  type RecommendationData,
  type GeminiMemory,
  type InsertGeminiMemory,
  type SalesLead,
  type InsertSalesLead
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessmentByEmail(email: string): Promise<Assessment | undefined>;
  updateAssessmentLinkedin(email: string, linkedinUrl: string): Promise<Assessment | undefined>;
  updateAssessmentPdfPath(email: string, pdfPath: string): Promise<Assessment | undefined>;
  getAllAssessments(): Promise<Assessment[]>;
  
  // Industry questions methods
  getIndustryQuestions(industry: string): Promise<IndustryQuestions | undefined>;
  createIndustryQuestions(industryQuestions: InsertIndustryQuestions): Promise<IndustryQuestions>;
  updateIndustryQuestions(industry: string, questionSet: any): Promise<IndustryQuestions | undefined>;
  deleteIndustryQuestions(industry: string): Promise<boolean>;
  
  // Gemini memory methods
  getGeminiMemory(email: string, chatId: string): Promise<GeminiMemory | undefined>;
  createGeminiMemory(memoryData: InsertGeminiMemory): Promise<GeminiMemory>;
  updateGeminiMemory(email: string, chatId: string, messages: any): Promise<GeminiMemory | undefined>;
  getAllGeminiMemoriesByEmail(email: string): Promise<GeminiMemory[]>;
  
  // Sales leads methods
  createSalesLead(salesLead: InsertSalesLead): Promise<SalesLead>;
  getAllSalesLeads(): Promise<SalesLead[]>;
  getSalesLeadByEmail(email: string): Promise<SalesLead | undefined>;
  updateSalesLeadLinkedin(email: string, linkedinUrl: string): Promise<SalesLead | undefined>;
  updateSalesLeadPdfPath(email: string, pdfPath: string): Promise<SalesLead | undefined>;
  updateSalesLeadComment(id: number, comments: string): Promise<SalesLead | undefined>;
  deleteSalesLead(id: number): Promise<boolean>;
  deleteAllSalesLeads(): Promise<number>;
  deleteSalesLeadsByIds(ids: number[]): Promise<number>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  // Gemini memory methods
  async getGeminiMemory(email: string, chatId: string): Promise<GeminiMemory | undefined> {
    const [memory] = await db
      .select()
      .from(geminiMemory)
      .where(and(
        eq(geminiMemory.email, email),
        eq(geminiMemory.chatId, chatId)
      ));
    return memory || undefined;
  }

  async createGeminiMemory(memoryData: InsertGeminiMemory): Promise<GeminiMemory> {
    // Ensure proper type conversion for messages
    const typedMemoryData = {
      ...memoryData,
      messages: Array.isArray(memoryData.messages) ? memoryData.messages : JSON.parse(JSON.stringify(memoryData.messages))
    };
    
    const [result] = await db
      .insert(geminiMemory)
      .values(typedMemoryData)
      .returning();
    return result;
  }

  async updateGeminiMemory(email: string, chatId: string, messages: any): Promise<GeminiMemory | undefined> {
    const now = new Date();
    
    // Ensure proper type conversion for messages
    const typedMessages = Array.isArray(messages) ? messages : JSON.parse(JSON.stringify(messages));
    
    const [updated] = await db
      .update(geminiMemory)
      .set({ 
        messages: typedMessages,
        updatedAt: now
      })
      .where(and(
        eq(geminiMemory.email, email),
        eq(geminiMemory.chatId, chatId)
      ))
      .returning();
    return updated || undefined;
  }

  async getAllGeminiMemoriesByEmail(email: string): Promise<GeminiMemory[]> {
    return await db
      .select()
      .from(geminiMemory)
      .where(eq(geminiMemory.email, email));
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Assessment methods
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    // Ensure recommendations is properly typed
    const typedAssessment = {
      ...assessment,
      recommendations: assessment.recommendations as unknown as RecommendationData
    };
    
    const [result] = await db
      .insert(assessments)
      .values(typedAssessment)
      .returning();
    return result;
  }

  async getAssessmentByEmail(email: string): Promise<Assessment | undefined> {
    const [assessment] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.email, email))
      .orderBy(desc(assessments.createdAt));
    return assessment || undefined;
  }
  
  async updateAssessmentLinkedin(email: string, linkedinUrl: string): Promise<Assessment | undefined> {
    const [updated] = await db
      .update(assessments)
      .set({ linkedinUrl })
      .where(eq(assessments.email, email))
      .returning();
    return updated || undefined;
  }

  async updateAssessmentPdfPath(email: string, pdfPath: string): Promise<Assessment | undefined> {
    const [updated] = await db
      .update(assessments)
      .set({ pdfPath })
      .where(eq(assessments.email, email))
      .returning();
    return updated || undefined;
  }

  async getAllAssessments(): Promise<Assessment[]> {
    return await db.select().from(assessments);
  }
  
  // Industry Questions methods
  async getIndustryQuestions(industry: string): Promise<IndustryQuestions | undefined> {
    const [questions] = await db
      .select()
      .from(industryQuestions)
      .where(eq(industryQuestions.industry, industry));
    return questions || undefined;
  }
  
  async createIndustryQuestions(questionsData: InsertIndustryQuestions): Promise<IndustryQuestions> {
    // Ensure questionSet is in the correct format with proper typing
    const typedQuestionSet = {
      questions: questionsData.questionSet.questions.map((q: any) => ({
        id: q.id,
        category: q.category,
        question: q.question,
        description: q.description,
        options: q.options.map((o: any) => ({ value: o.value, text: o.text })),
        subQuestions: q.subQuestions ? q.subQuestions.map((sq: any) => ({
          id: sq.id,
          question: sq.question,
          options: sq.options.map((o: any) => ({ value: o.value, text: o.text }))
        })) : undefined
      }))
    };
    
    const [result] = await db
      .insert(industryQuestions)
      .values({
        industry: questionsData.industry,
        questionSet: typedQuestionSet
      })
      .returning();
    
    return result;
  }
  
  async updateIndustryQuestions(industry: string, questionSet: any): Promise<IndustryQuestions | undefined> {
    const [updated] = await db
      .update(industryQuestions)
      .set({ 
        questionSet,
        updatedAt: new Date()
      })
      .where(eq(industryQuestions.industry, industry))
      .returning();
    return updated || undefined;
  }

  async deleteIndustryQuestions(industry: string): Promise<boolean> {
    const result = await db
      .delete(industryQuestions)
      .where(eq(industryQuestions.industry, industry));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Sales leads methods
  async createSalesLead(salesLead: InsertSalesLead): Promise<SalesLead> {
    const [result] = await db
      .insert(salesLeads)
      .values(salesLead)
      .returning();
    return result;
  }

  async getAllSalesLeads(): Promise<SalesLead[]> {
    return await db.select().from(salesLeads).orderBy(desc(salesLeads.submittedAt));
  }

  async getSalesLeadByEmail(email: string): Promise<SalesLead | undefined> {
    const [lead] = await db
      .select()
      .from(salesLeads)
      .where(eq(salesLeads.email, email));
    return lead || undefined;
  }

  async updateSalesLeadLinkedin(email: string, linkedinUrl: string): Promise<SalesLead | undefined> {
    const [updated] = await db
      .update(salesLeads)
      .set({ linkedinUrl })
      .where(eq(salesLeads.email, email))
      .returning();
    return updated || undefined;
  }

  async updateSalesLeadPdfPath(email: string, pdfPath: string): Promise<SalesLead | undefined> {
    const [updated] = await db
      .update(salesLeads)
      .set({ pdfPath })
      .where(eq(salesLeads.email, email))
      .returning();
    return updated || undefined;
  }

  async updateSalesLeadComment(id: number, comments: string): Promise<SalesLead | undefined> {
    const [updated] = await db
      .update(salesLeads)
      .set({ comments })
      .where(eq(salesLeads.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteSalesLead(id: number): Promise<boolean> {
    const result = await db
      .delete(salesLeads)
      .where(eq(salesLeads.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async deleteAllSalesLeads(): Promise<number> {
    const result = await db
      .delete(salesLeads);
    return result.rowCount || 0;
  }

  async deleteSalesLeadsByIds(ids: number[]): Promise<number> {
    const result = await db
      .delete(salesLeads)
      .where(sql`${salesLeads.id} = ANY(${ids})`);
    return result.rowCount || 0;
  }
}

// Memory storage for backward compatibility if needed
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private assessmentData: Map<number, Assessment>;
  private industryQuestionsData: Map<number, IndustryQuestions>;
  private geminiMemoryData: Map<string, GeminiMemory>;
  private userIdCounter: number;
  private assessmentIdCounter: number;
  private industryQuestionsIdCounter: number;
  private geminiMemoryIdCounter: number;

  constructor() {
    this.users = new Map();
    this.assessmentData = new Map();
    this.industryQuestionsData = new Map();
    this.geminiMemoryData = new Map();
    this.userIdCounter = 1;
    this.assessmentIdCounter = 1;
    this.industryQuestionsIdCounter = 1;
    this.geminiMemoryIdCounter = 1;
  }

  // Gemini memory methods
  async getGeminiMemory(email: string, chatId: string): Promise<GeminiMemory | undefined> {
    return Array.from(this.geminiMemoryData.values()).find(
      (memory) => memory.email === email && memory.chatId === chatId
    );
  }

  async createGeminiMemory(memoryData: InsertGeminiMemory): Promise<GeminiMemory> {
    const id = this.geminiMemoryIdCounter++;
    
    // Ensure proper type conversion for messages
    const typedMessages = Array.isArray(memoryData.messages) 
      ? memoryData.messages 
      : JSON.parse(JSON.stringify(memoryData.messages));
    
    const newMemory: GeminiMemory = {
      ...memoryData,
      messages: typedMessages,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const key = `${memoryData.email}:${memoryData.chatId}`;
    this.geminiMemoryData.set(key, newMemory);
    return newMemory;
  }

  async updateGeminiMemory(email: string, chatId: string, messages: any): Promise<GeminiMemory | undefined> {
    const memory = await this.getGeminiMemory(email, chatId);
    if (!memory) return undefined;
    
    // Ensure proper type conversion for messages
    const typedMessages = Array.isArray(messages) 
      ? messages 
      : JSON.parse(JSON.stringify(messages));
    
    const updatedMemory: GeminiMemory = {
      ...memory,
      messages: typedMessages,
      updatedAt: new Date()
    };
    
    const key = `${email}:${chatId}`;
    this.geminiMemoryData.set(key, updatedMemory);
    return updatedMemory;
  }

  async getAllGeminiMemoriesByEmail(email: string): Promise<GeminiMemory[]> {
    return Array.from(this.geminiMemoryData.values()).filter(
      (memory) => memory.email === email
    );
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const newUser = { ...user, id };
    this.users.set(id, newUser);
    return newUser;
  }

  // Assessment methods
  async createAssessment(assessmentData: InsertAssessment): Promise<Assessment> {
    const id = this.assessmentIdCounter++;
    
    // Ensure recommendations is properly typed, similar to the DatabaseStorage implementation
    const typedData = {
      ...assessmentData,
      linkedinUrl: assessmentData.linkedinUrl || null, // Ensure linkedinUrl is either string or null, not undefined
      recommendations: assessmentData.recommendations as unknown as RecommendationData
    };
    
    const assessment: Assessment = { 
      ...typedData, 
      id, 
      createdAt: new Date() // Current date for in-memory storage
    };
    
    this.assessmentData.set(id, assessment);
    return assessment;
  }

  async getAssessmentByEmail(email: string): Promise<Assessment | undefined> {
    // Get all assessments for this email and return the most recent one
    const assessments = Array.from(this.assessmentData.values())
      .filter(assessment => assessment.email === email)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return assessments[0] || undefined;
  }

  async updateAssessmentLinkedin(email: string, linkedinUrl: string): Promise<Assessment | undefined> {
    const assessment = await this.getAssessmentByEmail(email);
    if (!assessment) return undefined;
    
    const updatedAssessment = { ...assessment, linkedinUrl };
    this.assessmentData.set(assessment.id, updatedAssessment);
    return updatedAssessment;
  }

  async updateAssessmentPdfPath(email: string, pdfPath: string): Promise<Assessment | undefined> {
    const assessment = await this.getAssessmentByEmail(email);
    if (!assessment) return undefined;
    
    const updatedAssessment = { ...assessment, pdfPath };
    this.assessmentData.set(assessment.id, updatedAssessment);
    return updatedAssessment;
  }
  
  async getAllAssessments(): Promise<Assessment[]> {
    return Array.from(this.assessmentData.values());
  }
  
  // Industry questions methods
  async getIndustryQuestions(industry: string): Promise<IndustryQuestions | undefined> {
    return Array.from(this.industryQuestionsData.values()).find(
      (questions) => questions.industry === industry
    );
  }
  
  async createIndustryQuestions(questionsData: InsertIndustryQuestions): Promise<IndustryQuestions> {
    const id = this.industryQuestionsIdCounter++;
    
    // Ensure questionSet is in the correct format with proper typing
    const typedQuestionSet = {
      questions: questionsData.questionSet.questions.map((q: any) => ({
        id: q.id,
        category: q.category,
        question: q.question,
        description: q.description,
        options: q.options.map((o: any) => ({ value: o.value, text: o.text })),
        subQuestions: q.subQuestions ? q.subQuestions.map((sq: any) => ({
          id: sq.id,
          question: sq.question,
          options: sq.options.map((o: any) => ({ value: o.value, text: o.text }))
        })) : undefined
      }))
    };
    
    const newQuestions: IndustryQuestions = {
      id,
      industry: questionsData.industry,
      questionSet: typedQuestionSet,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.industryQuestionsData.set(id, newQuestions);
    return newQuestions;
  }
  
  async updateIndustryQuestions(industry: string, questionSet: any): Promise<IndustryQuestions | undefined> {
    const existingQuestions = await this.getIndustryQuestions(industry);
    if (!existingQuestions) return undefined;
    
    const updatedQuestions: IndustryQuestions = {
      ...existingQuestions,
      questionSet,
      updatedAt: new Date()
    };
    
    this.industryQuestionsData.set(existingQuestions.id, updatedQuestions);
    return updatedQuestions;
  }

  async deleteIndustryQuestions(industry: string): Promise<boolean> {
    const existingQuestions = await this.getIndustryQuestions(industry);
    if (!existingQuestions) return false;
    
    return this.industryQuestionsData.delete(existingQuestions.id);
  }

  // Sales leads methods (for in-memory storage)
  private salesLeadsData: Map<number, SalesLead> = new Map();
  private salesLeadsIdCounter: number = 1;

  async createSalesLead(salesLead: InsertSalesLead): Promise<SalesLead> {
    const id = this.salesLeadsIdCounter++;
    const newSalesLead: SalesLead = {
      ...salesLead,
      id,
      submittedAt: new Date()
    };
    this.salesLeadsData.set(id, newSalesLead);
    return newSalesLead;
  }

  async getAllSalesLeads(): Promise<SalesLead[]> {
    return Array.from(this.salesLeadsData.values()).sort((a, b) => 
      a.submittedAt.getTime() - b.submittedAt.getTime()
    );
  }

  async getSalesLeadByEmail(email: string): Promise<SalesLead | undefined> {
    return Array.from(this.salesLeadsData.values()).find(
      (lead) => lead.email === email
    );
  }

  async updateSalesLeadLinkedin(email: string, linkedinUrl: string): Promise<SalesLead | undefined> {
    const lead = await this.getSalesLeadByEmail(email);
    if (!lead) return undefined;
    
    const updatedLead = { ...lead, linkedinUrl };
    this.salesLeadsData.set(lead.id, updatedLead);
    return updatedLead;
  }

  async updateSalesLeadPdfPath(email: string, pdfPath: string): Promise<SalesLead | undefined> {
    const lead = await this.getSalesLeadByEmail(email);
    if (!lead) return undefined;
    
    const updatedLead = { ...lead, pdfPath };
    this.salesLeadsData.set(lead.id, updatedLead);
    return updatedLead;
  }

  async updateSalesLeadComment(id: number, comments: string): Promise<SalesLead | undefined> {
    const lead = this.salesLeadsData.get(id);
    if (!lead) return undefined;
    
    const updatedLead = { ...lead, comments };
    this.salesLeadsData.set(id, updatedLead);
    return updatedLead;
  }

  async deleteSalesLead(id: number): Promise<boolean> {
    return this.salesLeadsData.delete(id);
  }

  async deleteAllSalesLeads(): Promise<number> {
    const count = this.salesLeadsData.size;
    this.salesLeadsData.clear();
    return count;
  }

  async deleteSalesLeadsByIds(ids: number[]): Promise<number> {
    let deletedCount = 0;
    ids.forEach(id => {
      if (this.salesLeadsData.delete(id)) {
        deletedCount++;
      }
    });
    return deletedCount;
  }
}

import { SupabaseStorage } from './supabase-storage';
import { isSupabaseConfigured } from './supabase';

// Create appropriate storage based on configuration
let storageInstance: IStorage;

// Try database storage first, then fallback to others
try {
  console.log('Using PostgreSQL database for data storage');
  storageInstance = new DatabaseStorage();
} catch (error) {
  console.warn('Failed to initialize database storage:', error);
  
  // Try to use Supabase storage if environment variables are set
  if (isSupabaseConfigured()) {
    try {
      console.log('Using Supabase for data storage');
      storageInstance = new SupabaseStorage();
    } catch (error) {
      console.warn('Failed to initialize Supabase storage:', error);
      console.log('Falling back to in-memory storage');
      storageInstance = new MemStorage();
    }
  } else {
    console.log('Supabase not configured. Using in-memory storage');
    storageInstance = new MemStorage();
  }
}

export const storage = storageInstance;