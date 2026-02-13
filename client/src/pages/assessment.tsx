import { useState, useContext, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { AssessmentContext } from '@/contexts/AssessmentContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import ProgressTracker from '@/components/progress-tracker';
import { AILoadingOverlay, LoadingIndicators } from '@/components/loading-indicators';
import { ASSESSMENT_QUESTIONS } from '@/lib/constants';
import { submitAssessment } from '@/lib/openai';
import { useQuery } from '@tanstack/react-query';

const steps = [
  { id: 1, name: 'Email' },
  { id: 2, name: 'Industry' },
  { id: 3, name: 'Assessment' },
  { id: 4, name: 'Results' }
];

interface Question {
  id: number;
  category: string;
  question: string;
  description?: string;
  options: Array<{
    value: number;
    text: string;
  }>;
  subQuestions?: Array<{
    id: string;
    question: string;
    options: Array<{
      value: number;
      text: string;
    }>;
  }>;
}

export default function Assessment() {
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [subAnswers, setSubAnswers] = useState<Record<string, number>>({});
  const [showDescription, setShowDescription] = useState(true);
  const [showSubQuestions, setShowSubQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { assessmentData, setAssessmentData } = useContext(AssessmentContext);
  
  // Fetch industry-specific questions
  const { isLoading: isLoadingQuestions } = useQuery({
    queryKey: ['industry-questions', assessmentData.industry],
    queryFn: async () => {
      if (!assessmentData.industry) return null;
      
      try {
        const response = await fetch(`/api/industry-questions/${assessmentData.industry}`);
        if (!response.ok) throw new Error('Failed to fetch questions');
        
        const data = await response.json();
        let questionSet = [];
        
        if (data.success && data.questions && data.questions.questions) {
          questionSet = data.questions.questions;
          setQuestions(questionSet);
        } else {
          // Fallback to default questions
          questionSet = ASSESSMENT_QUESTIONS;
          setQuestions(questionSet);
        }
        
        // Set default answers for all questions (first option for each question)
        const defaultAnswers: Record<string, number> = {};
        questionSet.forEach((q: Question) => {
          if (q.options && q.options.length > 0) {
            defaultAnswers[`q${q.id}`] = q.options[0].value;
          }
          
          // Also set default answers for sub-questions if they exist
          if (q.subQuestions && q.subQuestions.length > 0) {
            q.subQuestions.forEach(subQ => {
              if (subQ.options && subQ.options.length > 0) {
                setSubAnswers(prev => ({
                  ...prev,
                  [subQ.id]: subQ.options[0].value
                }));
              }
            });
          }
        });
        
        // Set the default answers
        setAnswers(defaultAnswers);
        
        return { questions: questionSet };
      } catch (error) {
        console.error('Error fetching questions:', error);
        // Fallback to default questions
        const questionSet = ASSESSMENT_QUESTIONS;
        setQuestions(questionSet);
        
        // Set default answers for all questions (first option for each question)
        const defaultAnswers: Record<string, number> = {};
        questionSet.forEach((q: Question) => {
          if (q.options && q.options.length > 0) {
            defaultAnswers[`q${q.id}`] = q.options[0].value;
          }
        });
        
        // Set the default answers
        setAnswers(defaultAnswers);
        
        return { questions: questionSet };
      }
    },
    enabled: !!assessmentData.industry
  });

  useEffect(() => {
    const saved = localStorage.getItem('assessmentData');
    let savedEmail = '';
    let savedIndustry = '';
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        savedEmail = parsed.email || '';
        savedIndustry = parsed.industry || '';
      } catch (e) {}
    }

    const email = assessmentData.email || savedEmail;
    const industry = assessmentData.industry || savedIndustry;

    if (!email) {
      navigate('/');
      toast({
        title: "Information needed",
        description: "Please provide your email first.",
        variant: "destructive"
      });
    } else if (!industry) {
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
    
    // Show sub-questions when the user selects an option and subQuestions exist
    const hasSubQuestions = 'subQuestions' in currentQuestionData && 
                           currentQuestionData.subQuestions && 
                           currentQuestionData.subQuestions.length > 0;
    
    if (hasSubQuestions) {
      setShowSubQuestions(true);
    }
  };
  
  const handleSubQuestionSelect = (subQuestionId: string, value: number) => {
    setSubAnswers({
      ...subAnswers,
      [subQuestionId]: value
    });
  };

  const handleNext = () => {
    const questionCount = questions.length || ASSESSMENT_QUESTIONS.length;
    if (currentQuestion < questionCount) {
      setCurrentQuestion(currentQuestion + 1);
      setShowDescription(true);
      setShowSubQuestions(false);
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
    const questionCount = questions.length || ASSESSMENT_QUESTIONS.length;
    // Make sure all questions are answered
    if (Object.keys(answers).length < questionCount) {
      toast({
        title: "Incomplete assessment",
        description: "Please answer all questions before submitting.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Combine main answers and sub-answers
      const combinedAnswers = {
        ...answers,
        ...subAnswers
      };
      
      // Submit assessment and get results
      const result = await submitAssessment(
        assessmentData.email,
        assessmentData.industry,
        combinedAnswers
      );

      if (result.success) {
        // Update context with answers and navigate to results
        setAssessmentData({
          ...assessmentData,
          answers: combinedAnswers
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

  // Use the industry-specific questions if available, otherwise fall back to default questions
  const currentQuestionData = (questions && questions.length > 0) 
    ? questions[currentQuestion - 1] 
    : ASSESSMENT_QUESTIONS[currentQuestion - 1];
    
  // Display a loading state while fetching questions
  if (isLoadingQuestions) {
    return (
      <>
        <ProgressTracker steps={steps} currentStep={3} />
        <div className="flex justify-center items-center h-[70vh]">
          <LoadingIndicators
            title="Preparing Industry-Specific Questions"
            message="We're customizing your assessment for your industry. Please wait a moment..."
            size="lg"
            type="brain"
            showQuote={true}
          />
        </div>
      </>
    );
  }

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
                Question {currentQuestion} of {(questions && questions.length) || ASSESSMENT_QUESTIONS.length}
              </div>
            </div>
            
            {currentQuestionData && (
              <div className="question-card">
                <h3 className="text-lg font-medium mb-2 text-neutral-900">{currentQuestionData.category}</h3>
                <p className="mb-3 text-neutral-700">{currentQuestionData.question}</p>
                
                {/* Description toggle */}
                {currentQuestionData.description && (
                  <div className="mb-5">
                    <div 
                      className="flex items-center text-sm text-primary cursor-pointer mb-2"
                      onClick={() => setShowDescription(!showDescription)}
                    >
                      <Info className="w-4 h-4 mr-1" />
                      <span className="font-medium">What does this measure?</span>
                      {showDescription ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
                    </div>
                    
                    {showDescription && (
                      <div className="text-sm text-neutral-600 bg-neutral-50 p-3 rounded border border-neutral-200">
                        {currentQuestionData.description}
                      </div>
                    )}
                  </div>
                )}
                
                {/* Main question */}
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
                
                {/* Sub-questions section - only render if they exist */}
                {('subQuestions' in currentQuestionData) && 
                 currentQuestionData.subQuestions && 
                 currentQuestionData.subQuestions.length > 0 && 
                 answers[`q${currentQuestionData.id}`] && (
                  <div className="mt-8">
                    <Separator className="my-4" />
                    <h4 className="text-md font-medium mb-4 text-neutral-800">Detailed Follow-up Questions</h4>
                    <p className="text-sm text-neutral-600 mb-5">
                      These additional questions will help provide a more detailed assessment of your organization's capabilities.
                    </p>
                    
                    <div className="space-y-8">
                      {currentQuestionData.subQuestions.map((subQ: any, index: number) => (
                        <div key={`sub-${index}`} className="bg-neutral-50 p-4 rounded-md border border-neutral-200">
                          <p className="mb-4 text-neutral-800 font-medium">{subQ.question}</p>
                          <RadioGroup 
                            value={subAnswers[subQ.id] !== undefined ? subAnswers[subQ.id].toString() : undefined}
                            onValueChange={(value) => handleSubQuestionSelect(subQ.id, parseInt(value))}
                            className="space-y-2"
                          >
                            {subQ.options.map((option: any, optIndex: number) => (
                              <div key={optIndex} className="flex items-center p-2 border border-neutral-200 bg-white rounded-md cursor-pointer hover:bg-neutral-50 transition">
                                <RadioGroupItem id={`sub-option-${subQ.id}-${optIndex}`} value={option.value.toString()} className="h-4 w-4 text-primary" />
                                <Label htmlFor={`sub-option-${subQ.id}-${optIndex}`} className="ml-3 text-neutral-700 cursor-pointer text-sm">{option.text}</Label>
                              </div>
                            ))}
                          </RadioGroup>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <div className="mt-8 flex justify-between">
              <Button 
                variant="outline"
                onClick={handleBack}
              >
                {currentQuestion === 1 ? "Back to Industry" : "Previous"}
              </Button>
              
              {currentQuestion < ((questions && questions.length) || ASSESSMENT_QUESTIONS.length) ? (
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
