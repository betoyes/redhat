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
      const updatedData = {
        ...assessmentData,
        email: email,
      };
      setAssessmentData(updatedData);
      
      // Also explicitly save to localStorage to ensure it's available immediately
      localStorage.setItem('assessmentData', JSON.stringify(updatedData));

      // Show success notification
      toast({
        title: "Email validated",
        description: "Your email has been accepted.",
      });

      // Small delay to ensure state propagation before navigation
      await new Promise((resolve) => setTimeout(resolve, 100));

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
            <div className="flex items-center gap-2 mb-4">
              <img src="https://www.redhat.com/rhdc/managed-files/rhb-logos-red_hat_logo-hero_image_3.svg" alt="Red Hat" className="h-6" />
              <span className="text-xs font-semibold text-white bg-red-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
                Partner
              </span>
            </div>
            <h2 className="text-2xl font-semibold mb-2 text-neutral-900">
              AI Readiness Assessment
            </h2>
            <p className="text-sm text-red-600 font-medium mb-4">
              Powered by Skalena &mdash; Red Hat Authorized AI Solutions Partner
            </p>
            <p className="mb-6 text-neutral-700">
              Discover your organization's readiness for AI adoption with our comprehensive assessment, backed by Red Hat's enterprise AI platform and Skalena's consulting expertise.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label
                  htmlFor="email"
                  className="block text-sm font-medium text-neutral-700 mb-1"
                >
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
              
              <div>
                <Label
                  htmlFor="confirm-email"
                  className="block text-sm font-medium text-neutral-700 mb-1"
                >
                  Confirm Email
                </Label>
                <Input
                  id="confirm-email"
                  type="email"
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Confirm your email"
                  required
                />
                {confirmError && (
                  <div className="mt-2 text-sm text-red-600">{confirmError}</div>
                )}
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox 
                  id="terms" 
                  checked={acceptTerms}
                  onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                />
                <div className="grid gap-1.5 leading-none">
                  <label
                    htmlFor="terms"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Accept Privacy Terms
                  </label>
                  <p className="text-xs text-muted-foreground">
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

              <div className="pt-2">
                <Button type="submit" className="w-full" disabled={isLoading}>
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
