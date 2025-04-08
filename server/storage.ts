import { assessments, type Assessment, type InsertAssessment } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<any | undefined>;
  getUserByUsername(username: string): Promise<any | undefined>;
  createUser(user: any): Promise<any>;
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessmentByEmail(email: string): Promise<Assessment | undefined>;
  getAllAssessments(): Promise<Assessment[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, any>;
  private assessmentData: Map<number, Assessment>;
  private userIdCounter: number;
  private assessmentIdCounter: number;

  constructor() {
    this.users = new Map();
    this.assessmentData = new Map();
    this.userIdCounter = 1;
    this.assessmentIdCounter = 1;
  }

  async getUser(id: number): Promise<any | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<any | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(user: any): Promise<any> {
    const id = this.userIdCounter++;
    const newUser = { ...user, id };
    this.users.set(id, newUser);
    return newUser;
  }

  async createAssessment(assessmentData: InsertAssessment): Promise<Assessment> {
    const id = this.assessmentIdCounter++;
    const assessment: Assessment = { ...assessmentData, id };
    this.assessmentData.set(id, assessment);
    return assessment;
  }

  async getAssessmentByEmail(email: string): Promise<Assessment | undefined> {
    return Array.from(this.assessmentData.values()).find(
      (assessment) => assessment.email === email,
    );
  }

  async getAllAssessments(): Promise<Assessment[]> {
    return Array.from(this.assessmentData.values());
  }
}

export const storage = new MemStorage();
