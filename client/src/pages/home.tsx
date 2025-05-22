import { useState, useContext, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { AssessmentContext } from "@/contexts/AssessmentContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import ProgressTracker from "@/components/progress-tracker";
import { AILoadingOverlay } from "@/components/loading-indicators";

const steps = [
  { id: 1, name: "Email" },
  { id: 2, name: "Industry" },
  { id: 3, name: "Assessment" },
  { id: 4, name: "Results" },
];

export default function Home() {
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [error, setError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { assessmentData, setAssessmentData } = useContext(AssessmentContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setConfirmError("");
    setTermsError("");

    if (!email) {
      setError("Email is required");
      return;
    }

    if (!confirmEmail) {
      setConfirmError("Please confirm your email");
      return;
    }

    if (email !== confirmEmail) {
      setConfirmError("Emails do not match");
      return;
    }

    if (!acceptTerms) {
      setTermsError("You must accept the privacy terms to continue");
      return;
    }

    // Basic client-side validation
    const emailRegex =
      /^(?:(?:[^<>()[\]\\.,;:\s@\"]+(?:\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      // Make a direct fetch request to the API rather than going through an intermediate function
      const response = await fetch("/api/validate-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      // Add a small delay to ensure state updates properly
      await new Promise((resolve) => setTimeout(resolve, 300));

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "An error occurred during validation");
        setIsLoading(false);
        return;
      }

      if (!data.valid) {
        setError(data.message || "Invalid email address");
        setIsLoading(false);
        return;
      }

      // Update context with validated email
      setAssessmentData({
        ...assessmentData,
        email: email,
      });

      // Show success notification
      toast({
        title: "Email validated",
        description: "Your email has been accepted.",
      });

      // Navigate to the next page
      navigate("/industry");
    } catch (error) {
      console.error("Error during email validation:", error);
      setError("Failed to validate email. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="hero-container min-h-screen">
      <div className="floating-shapes">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pt-8 pb-12">
            <ProgressTracker steps={steps} currentStep={1} />
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 py-12">
            {/* Hero Content */}
            <div className="lg:w-1/2 space-y-6">
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                Assess Your Organization's 
                <span className="text-white"> AI Readiness</span>
              </h1>
              
              <p className="text-lg text-gray-600 max-w-2xl">
                Our comprehensive assessment analyzes your company's AI maturity across technology, 
                people, processes, and strategy dimensions, providing tailored recommendations 
                to accelerate your AI journey.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-blue-700 border border-blue-600 flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-white">Industry-specific insights</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-blue-700 border border-blue-600 flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2v4M12 18v4M4 12H2M22 12h-2M19.07 4.93l-2.83 2.83M19.07 19.07l-2.83-2.83M4.93 19.07l2.83-2.83M4.93 4.93l2.83 2.83"></path>
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-white">AI readiness benchmarks</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-blue-700 border border-blue-600 flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-white">Expert recommendations</span>
                </div>
              </div>
            </div>

            {/* Form Card */}
            <div className="lg:w-1/2 w-full max-w-md">
              <div className="bg-black border border-gray-800 rounded-lg p-6">
                <AILoadingOverlay
                  isLoading={isLoading}
                  message="Validating your email..."
                  spinnerType="brain"
                />

                <h2 className="text-2xl font-bold mb-6 text-blue-500">
                  Start Your AI Assessment
                </h2>
                
                <p className="mb-6 text-gray-600">
                  Enter your corporate email to generate a personalized AI readiness assessment
                  tailored to your industry and organization.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <Label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Corporate Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="your.name@company.com"
                      required
                    />
                    {error && (
                      <div className="mt-2 text-sm text-red-600">{error}</div>
                    )}
                  </div>
                  
                  <div>
                    <Label
                      htmlFor="confirm-email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Confirm Email
                    </Label>
                    <Input
                      id="confirm-email"
                      type="email"
                      value={confirmEmail}
                      onChange={(e) => setConfirmEmail(e.target.value)}
                      className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Confirm your email"
                      required
                    />
                    {confirmError && (
                      <div className="mt-2 text-sm text-red-600">{confirmError}</div>
                    )}
                  </div>

                  <div className="flex items-start space-x-2 pt-2">
                    <Checkbox 
                      id="terms" 
                      checked={acceptTerms}
                      onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                      className="mt-1"
                    />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="terms"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Accept Privacy Terms
                      </label>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        I agree to the{" "}
                        <Link to="/privacy-terms" className="text-primary hover:underline">
                          privacy policy & terms
                        </Link>{" "}
                        and consent to the collection and processing of my data.
                      </p>
                      {termsError && (
                        <div className="text-sm text-red-600">{termsError}</div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit" 
                      className="bg-blue-700 hover:bg-blue-800 text-white w-full" 
                      disabled={isLoading}
                    >
                      {isLoading ? "Validating..." : "Start Assessment"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
