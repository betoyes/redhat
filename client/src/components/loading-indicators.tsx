import { AISpinner } from "./ui/ai-spinner";
import { Card, CardContent } from "./ui/card";
import { Separator } from "./ui/separator";

import { useState, useEffect } from 'react';
import { fetchQuote, getRandomQuote } from '@/lib/quotes';

interface LoadingIndicatorsProps {
  title?: string;
  message?: string;
  size?: "sm" | "md" | "lg";
  type?: "brain" | "circuit" | "pulse" | "dots";
  className?: string;
  showQuote?: boolean;
}

export function LoadingIndicators({
  title = "Processing...",
  message = "Our AI is analyzing your data, please wait a moment.",
  size = "md",
  type = "circuit",
  className = "",
  showQuote = false,
}: LoadingIndicatorsProps) {
  const [quote, setQuote] = useState<{ quote: string; author: string } | null>(null);
  
  useEffect(() => {
    if (showQuote) {
      // Start with a random local quote immediately
      setQuote(getRandomQuote());
      
      // Then try to fetch one from the API
      const getQuote = async () => {
        try {
          const newQuote = await fetchQuote();
          setQuote(newQuote);
        } catch (error) {
          console.error("Error fetching quote:", error);
          // We already set a fallback quote above
        }
      };
      
      getQuote();
      
      // Rotate quotes every 8 seconds
      const interval = setInterval(async () => {
        try {
          const newQuote = await fetchQuote();
          setQuote(newQuote);
        } catch (error) {
          // If API fails, use local quotes
          setQuote(getRandomQuote());
        }
      }, 8000);
      
      return () => clearInterval(interval);
    }
  }, [showQuote]);
  
  return (
    <Card className={`w-full ${className}`}>
      <CardContent className="flex flex-col items-center justify-center gap-4 pt-6">
        <h3 className="text-xl font-semibold text-center">{title}</h3>
        <AISpinner type={type} size={size} />
        <p className="text-center text-muted-foreground max-w-md">{message}</p>
        
        {showQuote && quote && (
          <div className="mt-6 max-w-md">
            <Separator className="my-4" />
            <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-100">
              <p className="text-sm italic text-neutral-700 mb-2">"{quote.quote}"</p>
              <p className="text-xs text-right text-neutral-500">— {quote.author}</p>
            </div>
          </div>
        )}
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