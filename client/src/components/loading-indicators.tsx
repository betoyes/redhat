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
    <div className={`gradient-card gradient-border w-full ${className}`}>
      <div className="flex flex-col items-center justify-center gap-5 py-8">
        <h3 className="text-xl font-bold gradient-text text-center">{title}</h3>
        <AISpinner type={type} size={size} />
        <p className="text-center text-gray-300 max-w-md px-4">{message}</p>
        
        {showQuote && quote && (
          <div className="mt-4 max-w-md w-full px-6">
            <Separator className="my-4 bg-gray-700" />
            <div className="p-5 rounded-xl bg-gray-800 border border-gray-700 shadow-md">
              <p className="text-sm italic text-gray-300 mb-2 leading-relaxed">"{quote.quote}"</p>
              <p className="text-xs text-right text-gray-400 font-medium">— {quote.author}</p>
            </div>
          </div>
        )}
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center">
      <div className="max-w-sm w-full mx-6">
        <div className="bg-gray-900/90 border border-gray-700 rounded-xl p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 mb-2">
              <AISpinner type={spinnerType} size="lg" />
            </div>
            <div className="space-y-2 text-center">
              <h3 className="text-xl font-bold gradient-text">Processing</h3>
              <p className="text-gray-300">{message}</p>
            </div>
            
            <div className="w-full pt-2">
              <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full animate-pulse-width"></div>
              </div>
            </div>
          </div>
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