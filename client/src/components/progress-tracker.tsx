import { cn } from "@/lib/utils";

export type Step = {
  id: number;
  name: string;
};

interface ProgressTrackerProps {
  steps: Step[];
  currentStep: number;
}

export default function ProgressTracker({ steps, currentStep }: ProgressTrackerProps) {
  return (
    <div className="mb-10">
      <div className="w-full max-w-4xl mx-auto px-4 relative">
        {/* Progress line that sits underneath the steps */}
        <div className="absolute top-5 left-0 w-full h-1 bg-gray-700 -z-10"></div>
        
        {/* Completed progress line */}
        <div 
          className="absolute top-5 left-0 h-1 bg-gradient-to-r from-primary to-blue-400 -z-10 transition-all duration-500"
          style={{ 
            width: `${(Math.max(1, currentStep - 1) / (steps.length - 1)) * 100}%` 
          }}
        ></div>
        
        {/* Steps */}
        <div className="flex justify-between items-center relative">
          {steps.map((step) => (
            <div key={step.id} className="flex flex-col items-center">
              <div 
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-3 font-medium text-sm transition-all duration-300",
                  currentStep === step.id && "bg-gradient-to-r from-primary to-blue-400 text-white shadow-md",
                  currentStep > step.id && "bg-gradient-to-r from-green-400 to-teal-500 text-white",
                  currentStep < step.id && "bg-gray-800 border-2 border-gray-700 text-gray-400"
                )}
              >
                {currentStep > step.id ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  step.id
                )}
              </div>
              <span className={cn(
                "text-sm font-medium",
                currentStep === step.id && "text-primary",
                currentStep > step.id && "text-green-400",
                currentStep < step.id && "text-gray-500"
              )}>
                {step.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
