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
  // Always default to the first industry (top-left option) when arriving on this page
  const { assessmentData, setAssessmentData } = useContext(AssessmentContext);
  const [selectedIndustry, setSelectedIndustry] = useState(INDUSTRIES[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // If email is not set, try to restore from localStorage or redirect to home
  useEffect(() => {
    const checkEmail = setTimeout(() => {
      if (!assessmentData.email) {
        const saved = localStorage.getItem('assessmentData');
        let savedEmail = '';
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            savedEmail = parsed.email || '';
            if (savedEmail) {
              setAssessmentData(parsed);
              return;
            }
          } catch (e) {}
        }
        if (!savedEmail) {
          toast({
            title: "Information needed",
            description: "Please provide your email first.",
            variant: "destructive"
          });
          navigate('/');
        }
      }
    }, 300);
    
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
    <>
      <ProgressTracker steps={steps} currentStep={2} />
      <AILoadingOverlay
        isLoading={isLoading}
        message="Preparing your assessment..."
        spinnerType="pulse"
      />
      
      <div className="form-screen">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-semibold mb-2 text-neutral-900">Select Your Industry</h2>
            <p className="text-sm text-red-600 font-medium mb-4">Red Hat AI Solutions &mdash; Industry-Specific Assessment</p>
            <p className="mb-6 text-neutral-700">To provide personalized recommendations powered by Red Hat's AI platform, we need to understand your sector.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INDUSTRIES.map((industry) => {
                // Dynamically get the icon component
                const IconComponent = (Icons as any)[industry.icon] || Icons.Building;
                
                return (
                  <div 
                    key={industry.id}
                    className={cn(
                      "cursor-pointer border-2 rounded-lg p-4 hover:bg-neutral-50 transition duration-200",
                      selectedIndustry === industry.id ? "border-primary bg-primary/5" : "border-neutral-200"
                    )}
                    onClick={() => setSelectedIndustry(industry.id)}
                  >
                    <div className="flex items-center mb-2">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white mr-3">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <h3 className="font-medium text-lg text-neutral-900">{industry.name}</h3>
                    </div>
                    <p className="text-sm text-neutral-500 pl-11">{industry.description}</p>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-8 flex justify-between">
              <Button 
                variant="outline"
                onClick={handleBack}
              >
                Back
              </Button>
              <Button 
                onClick={handleContinue}
                disabled={!selectedIndustry || isLoading}
              >
                {isLoading ? "Processing..." : "Continue"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
