import { apiRequest } from "@/lib/queryClient";

export async function validateEmail(email: string) {
  try {
    const response = await apiRequest('POST', '/api/validate-email', { email });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Email validation error:', error);
    return { 
      valid: false, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function validateIndustry(industry: string) {
  try {
    const response = await apiRequest('POST', '/api/validate-industry', { industry });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Industry validation error:', error);
    return { 
      valid: false, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function submitAssessment(email: string, industry: string, answers: Record<string, number>) {
  try {
    const response = await apiRequest('POST', '/api/submit-assessment', { 
      email, 
      industry, 
      answers 
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Assessment submission error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function getAssessment(email: string) {
  try {
    const response = await fetch(`/api/assessment/${encodeURIComponent(email)}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch assessment results');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Assessment fetch error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

export async function updateLinkedinUrl(email: string, linkedinUrl: string) {
  try {
    const response = await apiRequest('POST', '/api/update-linkedin', {
      email,
      linkedinUrl
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('LinkedIn URL update error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}
