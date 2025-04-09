import { useState, useContext, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { AssessmentContext } from '@/contexts/AssessmentContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import ProgressTracker from '@/components/progress-tracker';
import { AILoadingOverlay } from '@/components/loading-indicators';
import { ASSESSMENT_QUESTIONS } from '@/lib/constants';
import { submitAssessment } from '@/lib/openai';

const steps = [
  { id: 1, name: 'Email' },
  { id: 2, name: 'Industry' },
  { id: 3, name: 'Assessment' },
  { id: 4, name: 'Results' }
];

export default function Assessment() {
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { assessmentData, setAssessmentData } = useContext(AssessmentContext);

  // If email or industry is not set, redirect to appropriate page
  useEffect(() => {
    if (!assessmentData.email) {
      navigate('/');
      toast({
        title: "Information needed",
        description: "Please provide your email first.",
        variant: "destructive"
      });
    } else if (!assessmentData.industry) {
      navigate('/industry');
      toast({
        title: "Information needed",
        description: "Please select your industry first.",
        variant: "destructive"
      });
    }
  }, [assessmentData.email, assessmentData.industry, navigate, toast]);

  const handleOptionSelect = (questionId: number, value: number) => {
    setAnswers({
      ...answers,
      [`q${questionId}`]: value
    });
  };

  const handleNext = () => {
    if (currentQuestion < ASSESSMENT_QUESTIONS.length) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 1) {
      setCurrentQuestion(currentQuestion - 1);
    } else {
      navigate('/industry');
    }
  };

  const handleFinish = async () => {
    // Make sure all questions are answered
    if (Object.keys(answers).length < ASSESSMENT_QUESTIONS.length) {
      toast({
        title: "Incomplete assessment",
        description: "Please answer all questions before submitting.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit assessment and get results
      const result = await submitAssessment(
        assessmentData.email,
        assessmentData.industry,
        answers
      );

      if (result.success) {
        // Update context with answers and navigate to results
        setAssessmentData({
          ...assessmentData,
          answers
        });
        
        navigate('/results');
      } else {
        toast({
          title: "Submission error",
          description: result.error || "Failed to submit assessment. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Submission error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentQuestionData = ASSESSMENT_QUESTIONS[currentQuestion - 1];

  return (
    <>
      <ProgressTracker steps={steps} currentStep={3} />
      <AILoadingOverlay 
        isLoading={isSubmitting} 
        message="Analyzing your assessment responses..." 
        spinnerType="circuit"
      />
      
      <div className="form-screen">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-neutral-900">AI Adoption Assessment</h2>
              <div className="text-sm bg-primary text-white px-3 py-1 rounded-full">
                Question {currentQuestion} of {ASSESSMENT_QUESTIONS.length}
              </div>
            </div>
            
            {currentQuestionData && (
              <div className="question-card">
                <h3 className="text-lg font-medium mb-4 text-neutral-900">{currentQuestionData.category}</h3>
                <p className="mb-6 text-neutral-700">{currentQuestionData.question}</p>
                
                <RadioGroup 
                  value={answers[`q${currentQuestionData.id}`] !== undefined ? answers[`q${currentQuestionData.id}`].toString() : undefined}
                  onValueChange={(value) => handleOptionSelect(currentQuestionData.id, parseInt(value))}
                  className="space-y-3"
                >
                  {currentQuestionData.options.map((option, index) => (
                    <div key={index} className="flex items-center p-3 border border-neutral-200 rounded-md cursor-pointer hover:bg-neutral-50 transition">
                      <RadioGroupItem id={`option-${index}`} value={option.value.toString()} className="h-4 w-4 text-primary" />
                      <Label htmlFor={`option-${index}`} className="ml-3 text-neutral-800 cursor-pointer">{option.text}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}
            
            <div className="mt-8 flex justify-between">
              <Button 
                variant="outline"
                onClick={handleBack}
              >
                {currentQuestion === 1 ? "Back to Industry" : "Previous"}
              </Button>
              
              {currentQuestion < ASSESSMENT_QUESTIONS.length ? (
                <Button 
                  onClick={handleNext}
                  disabled={!answers[`q${currentQuestion}`]}
                >
                  Next
                </Button>
              ) : (
                <Button 
                  onClick={handleFinish}
                  disabled={!answers[`q${currentQuestion}`] || isSubmitting}
                >
                  {isSubmitting ? "Analyzing Results..." : "Complete Assessment"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
