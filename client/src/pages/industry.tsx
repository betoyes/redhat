import { useState, useContext, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { AssessmentContext } from '@/contexts/AssessmentContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ProgressTracker from '@/components/progress-tracker';
import { AILoadingOverlay } from '@/components/loading-indicators';
import { INDUSTRIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import * as Icons from 'lucide-react';

const steps = [
  { id: 1, name: 'Email' },
  { id: 2, name: 'Industry' },
  { id: 3, name: 'Assessment' },
  { id: 4, name: 'Results' }
];

export default function Industry() {
  // Set default industry to the first one in the list or preserve from context
  const { assessmentData, setAssessmentData } = useContext(AssessmentContext);
  const [selectedIndustry, setSelectedIndustry] = useState(assessmentData.industry || INDUSTRIES[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // If email is not set, redirect to home
  useEffect(() => {
    // Wait for the component to mount and check the context
    const checkEmail = setTimeout(() => {
      if (!assessmentData.email) {
        toast({
          title: "Information needed",
          description: "Please provide your email first.",
          variant: "destructive"
        });
        navigate('/');
      }
    }, 200);
    
    return () => clearTimeout(checkEmail);
  }, []);

  const handleContinue = async () => {
    if (!selectedIndustry) {
      toast({
        title: "Industry required",
        description: "Please select an industry to continue.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // First validate the industry
      const validationResponse = await fetch('/api/validate-industry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ industry: selectedIndustry }),
      });
      
      const validationData = await validationResponse.json();
      
      if (!validationResponse.ok || !validationData.valid) {
        toast({
          title: "Industry selection error",
          description: validationData.message || "There was an issue with your industry selection. Please try again.",
          variant: "destructive"
        });
        return;
      }
      
      // Start questions generation, but don't wait for it to complete
      // This will run in parallel while the user navigates to the next page
      fetch(`/api/industry-questions/${selectedIndustry}`)
        .catch(error => {
          console.error("Error pre-fetching questions:", error);
          // Don't show an error toast - we'll handle errors on the assessment page if needed
        });
      
      // Update context with validated industry
      setAssessmentData({
        ...assessmentData,
        industry: selectedIndustry
      });
      
      // Show success message
      toast({
        title: "Industry selected",
        description: "Moving to assessment questions."
      });
      
      // Navigate to assessment
      navigate('/assessment');
    } catch (error) {
      console.error("Industry selection error:", error);
      toast({
        title: "An error occurred",
        description: "Unable to process your industry selection. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="hero-container min-h-screen">
      <div className="floating-shapes">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pt-8 pb-10">
            <ProgressTracker steps={steps} currentStep={2} />
          </div>
          
          <AILoadingOverlay
            isLoading={isLoading}
            message="Preparing your assessment..."
            spinnerType="pulse"
          />
          
          <div className="flex flex-col items-center mb-10 max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Select Your <span className="gradient-text">Industry</span>
            </h1>
            <p className="text-lg text-gray-600 mb-2 max-w-2xl">
              To provide you with tailored AI recommendations, we need to understand your specific sector.
            </p>
            <p className="text-sm text-gray-500">
              Each industry has unique AI opportunities and challenges that we'll address in your assessment.
            </p>
          </div>
          
          <div className="gradient-card gradient-border max-w-4xl mx-auto mb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {INDUSTRIES.map((industry) => {
                // Dynamically get the icon component
                const IconComponent = (Icons as any)[industry.icon] || Icons.Building;
                
                return (
                  <div 
                    key={industry.id}
                    className={cn(
                      "cursor-pointer border-2 rounded-xl p-5 transition-all duration-300 hover:shadow-md transform hover:-translate-y-1",
                      selectedIndustry === industry.id 
                        ? "border-primary bg-primary/5" 
                        : "border-gray-100 bg-white hover:border-gray-200"
                    )}
                    onClick={() => setSelectedIndustry(industry.id)}
                  >
                    <div className="flex items-center mb-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-white mr-3 transition-all",
                        selectedIndustry === industry.id
                          ? "bg-gradient-to-r from-primary to-blue-400"
                          : "bg-gradient-to-r from-gray-400 to-gray-500"
                      )}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold text-lg">{industry.name}</h3>
                    </div>
                    <p className="text-sm text-gray-600 pl-[3.25rem]">{industry.description}</p>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-10 flex justify-between items-center">
              <button
                onClick={handleBack}
                className="px-6 py-2 border-2 border-gray-200 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              
              <button
                onClick={handleContinue}
                disabled={!selectedIndustry || isLoading}
                className="btn-gradient"
              >
                {isLoading ? "Processing..." : "Continue to Assessment"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
