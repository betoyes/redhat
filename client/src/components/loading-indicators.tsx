import { AISpinner } from "./ui/ai-spinner";
import { Card, CardContent } from "./ui/card";

interface LoadingIndicatorsProps {
  title?: string;
  message?: string;
  size?: "sm" | "md" | "lg";
  type?: "brain" | "circuit" | "pulse" | "dots";
  className?: string;
}

export function LoadingIndicators({
  title = "Processing...",
  message = "Our AI is analyzing your data, please wait a moment.",
  size = "md",
  type = "circuit",
  className = "",
}: LoadingIndicatorsProps) {
  return (
    <Card className={`w-full ${className}`}>
      <CardContent className="flex flex-col items-center justify-center gap-4 pt-6">
        <h3 className="text-xl font-semibold text-center">{title}</h3>
        <AISpinner type={type} size={size} />
        <p className="text-center text-muted-foreground max-w-md">{message}</p>
      </CardContent>
    </Card>
  );
}

export function AILoadingOverlay({
  isLoading,
  message = "AI is thinking...",
  spinnerType = "brain",
}: {
  isLoading: boolean;
  message?: string;
  spinnerType?: "brain" | "circuit" | "pulse" | "dots";
}) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-background rounded-lg p-8 shadow-lg max-w-md w-full">
        <div className="flex flex-col items-center gap-4">
          <AISpinner type={spinnerType} size="lg" text={message} />
        </div>
      </div>
    </div>
  );
}

// Usage example:
// 1. For loading states in your components:
// {isLoading ? (
//   <LoadingIndicators 
//     title="Analyzing Your Assessment" 
//     message="Our AI is processing your answers to generate personalized recommendations." 
//     type="brain"
//   />
// ) : (
//   <YourActualContent />
// )}
//
// 2. For overlays (e.g., when submitting a form):
// <AILoadingOverlay isLoading={isSubmitting} message="Submitting your assessment..." />