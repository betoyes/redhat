import { createContext, useState, ReactNode } from "react";

// Define the shape of our assessment data
export interface AssessmentData {
  email: string;
  industry: string;
  answers: Record<string, number>;
}

// Define our context type
export interface AssessmentContextType {
  assessmentData: AssessmentData;
  setAssessmentData: React.Dispatch<React.SetStateAction<AssessmentData>>;
}

// Create the context with a default value
export const AssessmentContext = createContext<AssessmentContextType>({
  assessmentData: {
    email: "",
    industry: "",
    answers: {}
  },
  setAssessmentData: () => {}
});

// Create a provider component
interface AssessmentProviderProps {
  children: ReactNode;
}

export const AssessmentProvider = ({ children }: AssessmentProviderProps) => {
  // Initialize state from localStorage or default values
  const [assessmentData, setAssessmentData] = useState<AssessmentData>(() => {
    const savedData = localStorage.getItem('assessmentData');
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error('Error parsing saved assessment data:', e);
      }
    }
    
    return {
      email: "",
      industry: "",
      answers: {}
    };
  });

  // Update localStorage when assessmentData changes
  const handleSetAssessmentData = (newData: React.SetStateAction<AssessmentData>) => {
    const updatedData = typeof newData === 'function' 
      ? newData(assessmentData) 
      : newData;
    
    setAssessmentData(updatedData);
    localStorage.setItem('assessmentData', JSON.stringify(updatedData));
  };

  return (
    <AssessmentContext.Provider value={{ 
      assessmentData, 
      setAssessmentData: handleSetAssessmentData 
    }}>
      {children}
    </AssessmentContext.Provider>
  );
};