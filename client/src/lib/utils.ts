import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { FREE_EMAIL_PROVIDERS } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function validateEmail(email: string): { valid: boolean; message?: string } {
  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }
  
  // Comment out the free email provider check for now to allow all email addresses
  // const domain = email.split('@')[1].toLowerCase();
  // if (FREE_EMAIL_PROVIDERS.includes(domain)) {
  //   return { 
  //     valid: false, 
  //     message: 'Please use a corporate email. Free email providers are not accepted.' 
  //   };
  // }
  
  return { valid: true };
}

export function getIndustryName(industryId: string): string {
  const industryMap: Record<string, string> = {
    'retail': 'Retail',
    'government': 'Government/Public Sector',
    'banking': 'Banking',
    'insurance': 'Insurance',
    'healthplans': 'Health Plans',
    'hospitals': 'Hospitals',
    'laboratories': 'Laboratories'
  };
  
  return industryMap[industryId] || 'Unknown Industry';
}

export function calculateQuadrantScores(answers: Record<string, number>) {
  const technologyQuestions = ['q1', 'q2']; // Data infrastructure, technical expertise
  const peopleQuestions = ['q3', 'q4'];     // Culture, talent
  const processQuestions = ['q5', 'q6', 'q7']; // Governance, ethics, processes
  const strategyQuestions = ['q8', 'q9', 'q10']; // Vision, leadership, investment
  
  const calculateQuadrantScore = (questionKeys: string[]) => {
    const quadrantTotal = questionKeys.reduce((sum, key) => sum + (answers[key] || 0), 0);
    const quadrantMax = questionKeys.length * 5;
    // Calculate percentage but ensure minimum of 10, maximum of 100
    const rawScore = Math.round((quadrantTotal / quadrantMax) * 100);
    return Math.max(10, rawScore); // Minimum score is 10 on the 10-100 scale
  };
  
  return {
    technology: calculateQuadrantScore(technologyQuestions),
    people: calculateQuadrantScore(peopleQuestions),
    process: calculateQuadrantScore(processQuestions),
    strategy: calculateQuadrantScore(strategyQuestions)
  };
}

export function calculateOverallScore(answers: Record<string, number>): number {
  const questionsAnswered = Object.keys(answers).length;
  if (questionsAnswered === 0) return 10; // Minimum score is 10
  
  const totalScore = Object.values(answers).reduce((sum, value) => sum + value, 0);
  const maxPossibleScore = questionsAnswered * 5; // Each question has max score of 5
  
  // Calculate but ensure minimum of 10, maximum of 100
  const rawScore = Math.round((totalScore / maxPossibleScore) * 100);
  return Math.max(10, rawScore); // Ensure minimum score of 10 on our 10-100 scale
}
