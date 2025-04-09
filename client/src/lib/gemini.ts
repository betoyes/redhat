import { apiRequest } from "@/lib/queryClient";

export async function validateEmail(email: string) {
  try {
    // Add a small delay before making the request to ensure API readiness
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const response = await apiRequest('POST', '/api/validate-email', { email });
    const data = await response.json();
    
    // Add a small delay after processing to ensure state updates properly
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return data;
  } catch (error) {
    console.error('Email validation error:', error);
    return { 
      valid: false, 
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function validateIndustry(industry: string) {
  try {
    // Add a small delay before making the request to ensure API readiness
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const response = await apiRequest('POST', '/api/validate-industry', { industry });
    const data = await response.json();
    
    // Add a small delay after processing to ensure state updates properly
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return data;
  } catch (error) {
    console.error('Industry validation error:', error);
    return { 
      valid: false, 
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function submitAssessment(email: string, industry: string, answers: Record<string, number>) {
  try {
    // Add a small delay before making the request to ensure API readiness
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const response = await apiRequest('POST', '/api/submit-assessment', { 
      email, 
      industry, 
      answers 
    });
    const data = await response.json();
    
    // Add a small delay after processing to ensure state updates properly
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return data;
  } catch (error) {
    console.error('Assessment submission error:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function getAssessment(email: string) {
  try {
    // Add a small delay before making the request to ensure API readiness
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const response = await fetch(`/api/assessment/${encodeURIComponent(email)}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.error || 'Failed to fetch assessment results');
    }
    
    const data = await response.json();
    
    // Add a small delay after processing to ensure state updates properly
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return data;
  } catch (error) {
    console.error('Assessment fetch error:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function updateLinkedinUrl(email: string, linkedinUrl: string) {
  try {
    // Add a small delay before making the request to ensure API readiness
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const response = await apiRequest('POST', '/api/update-linkedin', {
      email,
      linkedinUrl
    });
    
    const data = await response.json();
    
    // Add a small delay after processing to ensure state updates properly
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return data;
  } catch (error) {
    console.error('LinkedIn URL update error:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

// Gemini memory persistence
export interface GeminiMessage {
  role: string;  // 'user' | 'model'
  content: string;
  timestamp: string;
}

export async function saveGeminiMemory(email: string, chatId: string, messages: GeminiMessage[]) {
  try {
    const response = await apiRequest('POST', '/api/gemini-memory', {
      email,
      chatId,
      messages
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error saving Gemini memory:', error);
    return { 
      success: false, 
      memory: null,
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function getGeminiMemory(email: string, chatId: string) {
  try {
    const response = await fetch(`/api/gemini-memory/${encodeURIComponent(email)}/${encodeURIComponent(chatId)}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        // Memory not found is a normal condition for new conversations
        return { success: true, memory: null };
      }
      
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.error || 'Failed to fetch Gemini memory');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Gemini memory:', error);
    return { 
      success: false, 
      memory: null,
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function getAllGeminiMemories(email: string) {
  try {
    const response = await fetch(`/api/gemini-memory/${encodeURIComponent(email)}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.error || 'Failed to fetch Gemini memories');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Gemini memories:', error);
    return { 
      success: false, 
      memories: [],
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}
