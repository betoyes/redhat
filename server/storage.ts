import { 
  assessments, 
  users, 
  industryQuestions,
  type Assessment, 
  type InsertAssessment, 
  type User, 
  type InsertUser, 
  type IndustryQuestions,
  type InsertIndustryQuestions,
  type RecommendationData 
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessmentByEmail(email: string): Promise<Assessment | undefined>;
  updateAssessmentLinkedin(email: string, linkedinUrl: string): Promise<Assessment | undefined>;
  getAllAssessments(): Promise<Assessment[]>;
  
  // Industry questions methods
  getIndustryQuestions(industry: string): Promise<IndustryQuestions | undefined>;
  createIndustryQuestions(industryQuestions: InsertIndustryQuestions): Promise<IndustryQuestions>;
  updateIndustryQuestions(industry: string, questionSet: any): Promise<IndustryQuestions | undefined>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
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
      .where(eq(assessments.email, email));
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
}

// Memory storage for backward compatibility if needed
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private assessmentData: Map<number, Assessment>;
  private industryQuestionsData: Map<number, IndustryQuestions>;
  private userIdCounter: number;
  private assessmentIdCounter: number;
  private industryQuestionsIdCounter: number;

  constructor() {
    this.users = new Map();
    this.assessmentData = new Map();
    this.industryQuestionsData = new Map();
    this.userIdCounter = 1;
    this.assessmentIdCounter = 1;
    this.industryQuestionsIdCounter = 1;
  }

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
    return Array.from(this.assessmentData.values()).find(
      (assessment) => assessment.email === email,
    );
  }

  async updateAssessmentLinkedin(email: string, linkedinUrl: string): Promise<Assessment | undefined> {
    const assessment = await this.getAssessmentByEmail(email);
    if (!assessment) return undefined;
    
    const updatedAssessment = { ...assessment, linkedinUrl };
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
}

// Switch to database storage
export const storage = new DatabaseStorage();
