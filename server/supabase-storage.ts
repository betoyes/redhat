import { 
  type Assessment, 
  type InsertAssessment, 
  type User, 
  type InsertUser, 
  type IndustryQuestions,
  type InsertIndustryQuestions,
  type GeminiMemory,
  type InsertGeminiMemory
} from "@shared/schema";
import { IStorage } from "./storage";
import { supabase, isSupabaseConfigured } from "./supabase";

// Quick fallback to memory storage provider if Supabase client is null
import { MemStorage } from "./storage";

export class SupabaseStorage implements IStorage {
  private memStorage: MemStorage;
  
  constructor() {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase is not configured properly. Cannot use SupabaseStorage.');
    }
    
    // Initialize fallback memory storage for cases where supabase client might be null
    this.memStorage = new MemStorage();
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    if (!supabase) return this.memStorage.getUser(id);
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select()
        .eq('id', id)
        .single();
      
      if (error) throw error;
      if (!data) return undefined;
      
      return data as User;
    } catch (error) {
      console.error('Error fetching user:', error);
      return this.memStorage.getUser(id);
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    if (!supabase) return this.memStorage.getUserByUsername(username);
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select()
        .eq('username', username)
        .single();
      
      if (error) throw error;
      if (!data) return undefined;
      
      return data as User;
    } catch (error) {
      console.error('Error fetching user by username:', error);
      return this.memStorage.getUserByUsername(username);
    }
  }

  async createUser(user: InsertUser): Promise<User> {
    if (!supabase) return this.memStorage.createUser(user);
    
    try {
      const { data, error } = await supabase
        .from('users')
        .insert(user)
        .select()
        .single();
      
      if (error) throw error;
      if (!data) throw new Error('No data returned after creating user');
      
      return data as User;
    } catch (error) {
      console.error('Error creating user:', error);
      return this.memStorage.createUser(user);
    }
  }

  // Assessment methods
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    if (!supabase) return this.memStorage.createAssessment(assessment);
    
    try {
      // Check if an assessment exists for this email
      const existingAssessment = await this.getAssessmentByEmail(assessment.email);
      
      if (existingAssessment) {
        // Update existing assessment
        const { data, error } = await supabase
          .from('assessments')
          .update({
            industry: assessment.industry,
            answers: assessment.answers,
            recommendations: assessment.recommendations,
            updatedAt: new Date().toISOString()
          })
          .eq('email', assessment.email)
          .select()
          .single();
        
        if (error) throw error;
        if (!data) throw new Error('No data returned after updating assessment');
        
        return data as Assessment;
      } else {
        // Create new assessment
        const { data, error } = await supabase
          .from('assessments')
          .insert({
            ...assessment,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          .select()
          .single();
        
        if (error) throw error;
        if (!data) throw new Error('No data returned after creating assessment');
        
        return data as Assessment;
      }
    } catch (error) {
      console.error('Error creating/updating assessment:', error);
      return this.memStorage.createAssessment(assessment);
    }
  }

  async getAssessmentByEmail(email: string): Promise<Assessment | undefined> {
    if (!supabase) return this.memStorage.getAssessmentByEmail(email);
    
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select()
        .eq('email', email)
        .order('createdAt', { ascending: false })
        .limit(1)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found" error
      if (!data) return undefined;
      
      return data as Assessment;
    } catch (error) {
      console.error('Error fetching assessment by email:', error);
      return this.memStorage.getAssessmentByEmail(email);
    }
  }

  async updateAssessmentLinkedin(email: string, linkedinUrl: string): Promise<Assessment | undefined> {
    if (!supabase) return this.memStorage.updateAssessmentLinkedin(email, linkedinUrl);
    
    try {
      const { data, error } = await supabase
        .from('assessments')
        .update({ 
          linkedinUrl, 
          updatedAt: new Date().toISOString() 
        })
        .eq('email', email)
        .select()
        .single();
      
      if (error) throw error;
      if (!data) return undefined;
      
      return data as Assessment;
    } catch (error) {
      console.error('Error updating LinkedIn URL:', error);
      return this.memStorage.updateAssessmentLinkedin(email, linkedinUrl);
    }
  }

  async getAllAssessments(): Promise<Assessment[]> {
    if (!supabase) return this.memStorage.getAllAssessments();
    
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select()
        .order('createdAt', { ascending: false });
      
      if (error) throw error;
      if (!data) return [];
      
      return data as Assessment[];
    } catch (error) {
      console.error('Error fetching all assessments:', error);
      return this.memStorage.getAllAssessments();
    }
  }

  // Industry questions methods
  async getIndustryQuestions(industry: string): Promise<IndustryQuestions | undefined> {
    if (!supabase) return this.memStorage.getIndustryQuestions(industry);
    
    try {
      const { data, error } = await supabase
        .from('industry_questions')
        .select()
        .eq('industry', industry)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found" error
      if (!data) return undefined;
      
      return data as IndustryQuestions;
    } catch (error) {
      console.error('Error fetching industry questions:', error);
      return this.memStorage.getIndustryQuestions(industry);
    }
  }

  async createIndustryQuestions(questionsData: InsertIndustryQuestions): Promise<IndustryQuestions> {
    if (!supabase) return this.memStorage.createIndustryQuestions(questionsData);
    
    try {
      // Check if industry questions already exist
      const existingQuestions = await this.getIndustryQuestions(questionsData.industry);
      
      if (existingQuestions) {
        // Update existing questions
        const { data, error } = await supabase
          .from('industry_questions')
          .update({
            questionSet: questionsData.questionSet, // This matches the schema field
            updatedAt: new Date().toISOString()
          })
          .eq('industry', questionsData.industry)
          .select()
          .single();
        
        if (error) throw error;
        if (!data) throw new Error('No data returned after updating industry questions');
        
        return data as IndustryQuestions;
      } else {
        // Create new industry questions
        const { data, error } = await supabase
          .from('industry_questions')
          .insert({
            ...questionsData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          .select()
          .single();
        
        if (error) throw error;
        if (!data) throw new Error('No data returned after creating industry questions');
        
        return data as IndustryQuestions;
      }
    } catch (error) {
      console.error('Error creating/updating industry questions:', error);
      return this.memStorage.createIndustryQuestions(questionsData);
    }
  }

  async updateIndustryQuestions(industry: string, questionSet: any): Promise<IndustryQuestions | undefined> {
    if (!supabase) return this.memStorage.updateIndustryQuestions(industry, questionSet);
    
    try {
      const { data, error } = await supabase
        .from('industry_questions')
        .update({ 
          questionSet: questionSet,
          updatedAt: new Date().toISOString() 
        })
        .eq('industry', industry)
        .select()
        .single();
      
      if (error) throw error;
      if (!data) return undefined;
      
      return data as IndustryQuestions;
    } catch (error) {
      console.error('Error updating industry questions:', error);
      return this.memStorage.updateIndustryQuestions(industry, questionSet);
    }
  }

  // Gemini memory methods
  async getGeminiMemory(email: string, chatId: string): Promise<GeminiMemory | undefined> {
    if (!supabase) return this.memStorage.getGeminiMemory(email, chatId);
    
    try {
      const { data, error } = await supabase
        .from('gemini_memory')
        .select()
        .eq('email', email)
        .eq('chatId', chatId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found" error
      if (!data) return undefined;
      
      return data as GeminiMemory;
    } catch (error) {
      console.error('Error fetching Gemini memory:', error);
      return this.memStorage.getGeminiMemory(email, chatId);
    }
  }

  async createGeminiMemory(memoryData: InsertGeminiMemory): Promise<GeminiMemory> {
    if (!supabase) return this.memStorage.createGeminiMemory(memoryData);
    
    try {
      // Check if memory already exists
      const existingMemory = await this.getGeminiMemory(memoryData.email, memoryData.chatId);
      
      if (existingMemory) {
        // Update existing memory
        const { data, error } = await supabase
          .from('gemini_memory')
          .update({
            messages: memoryData.messages,
            updatedAt: new Date().toISOString()
          })
          .eq('email', memoryData.email)
          .eq('chatId', memoryData.chatId)
          .select()
          .single();
        
        if (error) throw error;
        if (!data) throw new Error('No data returned after updating Gemini memory');
        
        return data as GeminiMemory;
      } else {
        // Create new memory
        const { data, error } = await supabase
          .from('gemini_memory')
          .insert({
            ...memoryData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          .select()
          .single();
        
        if (error) throw error;
        if (!data) throw new Error('No data returned after creating Gemini memory');
        
        return data as GeminiMemory;
      }
    } catch (error) {
      console.error('Error creating/updating Gemini memory:', error);
      return this.memStorage.createGeminiMemory(memoryData);
    }
  }

  async updateGeminiMemory(email: string, chatId: string, messages: any): Promise<GeminiMemory | undefined> {
    if (!supabase) return this.memStorage.updateGeminiMemory(email, chatId, messages);
    
    try {
      const { data, error } = await supabase
        .from('gemini_memory')
        .update({ 
          messages,
          updatedAt: new Date().toISOString() 
        })
        .eq('email', email)
        .eq('chatId', chatId)
        .select()
        .single();
      
      if (error) throw error;
      if (!data) return undefined;
      
      return data as GeminiMemory;
    } catch (error) {
      console.error('Error updating Gemini memory:', error);
      return this.memStorage.updateGeminiMemory(email, chatId, messages);
    }
  }

  async getAllGeminiMemoriesByEmail(email: string): Promise<GeminiMemory[]> {
    if (!supabase) return this.memStorage.getAllGeminiMemoriesByEmail(email);
    
    try {
      const { data, error } = await supabase
        .from('gemini_memory')
        .select()
        .eq('email', email)
        .order('updatedAt', { ascending: false });
      
      if (error) throw error;
      if (!data) return [];
      
      return data as GeminiMemory[];
    } catch (error) {
      console.error('Error fetching all Gemini memories by email:', error);
      return this.memStorage.getAllGeminiMemoriesByEmail(email);
    }
  }
}