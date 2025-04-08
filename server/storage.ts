import { assessments, users, type Assessment, type InsertAssessment, type User, type InsertUser, type RecommendationData } from "@shared/schema";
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
}

// Memory storage for backward compatibility if needed
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private assessmentData: Map<number, Assessment>;
  private userIdCounter: number;
  private assessmentIdCounter: number;

  constructor() {
    this.users = new Map();
    this.assessmentData = new Map();
    this.userIdCounter = 1;
    this.assessmentIdCounter = 1;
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
}

// Switch to database storage
export const storage = new DatabaseStorage();
