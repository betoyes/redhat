import { useState, useContext } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { validateEmail } from '@/lib/openai';
import { AssessmentContext } from '@/App';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import ProgressTracker from '@/components/progress-tracker';
import { AILoadingOverlay } from '@/components/loading-indicators';

const steps = [
  { id: 1, name: 'Email' },
  { id: 2, name: 'Industry' },
  { id: 3, name: 'Assessment' },
  { id: 4, name: 'Results' }
];

export default function Home() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { assessmentData, setAssessmentData } = useContext(AssessmentContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Email is required');
      return;
    }

    setIsLoading(true);

    try {
      // Call the API to validate the email
      const validation = await validateEmail(email);
      
      if (!validation.valid) {
        // Display the specific error message if available
        setError(validation.message || 'Invalid email address. Please check and try again.');
        return;
      }
      
      // If validation succeeds, update context with email
      setAssessmentData({
        ...assessmentData,
        email: email
      });
      
      // Show success toast
      toast({
        title: "Email validated",
        description: "Your email has been accepted.",
      });
      
      // Navigate to industry selection
      navigate('/industry');
    } catch (error) {
      console.error('Error validating email:', error);
      setError('An error occurred while validating your email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <ProgressTracker steps={steps} currentStep={1} />
      <AILoadingOverlay 
        isLoading={isLoading}
        message="Validating your email..." 
        spinnerType="brain"
      />
      
      <div className="form-screen">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-semibold mb-6 text-neutral-900">Welcome to AI Adoption Assessment</h2>
            <p className="mb-6 text-neutral-700">To start your personalized assessment, please enter your corporate email below.</p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                  Corporate Email
                </Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" 
                  placeholder="your.name@company.com"
                  required
                />
                {error && (
                  <div className="mt-2 text-sm text-red-600">{error}</div>
                )}
                <p className="mt-2 text-xs text-neutral-500">
                  Enter your email address to begin the assessment.
                </p>
              </div>
              
              <div className="pt-2">
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Validating..." : "Continue"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
