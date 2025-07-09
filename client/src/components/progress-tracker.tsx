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
      <div className="flex justify-between items-center w-full max-w-3xl mx-auto">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-col items-center">
            <div 
              className={cn(
                "w-10 h-10 rounded-full border-2 flex items-center justify-center mb-2 font-medium text-sm",
                currentStep === step.id && "border-primary bg-primary text-white",
                currentStep > step.id && "border-green-500 bg-green-500 text-white",
                currentStep < step.id && "border-neutral-200 text-neutral-500"
              )}
            >
              {step.id}
            </div>
            <span className={cn(
              "text-xs",
              currentStep === step.id && "text-neutral-900",
              currentStep < step.id && "text-neutral-500"
            )}>
              {step.name}
            </span>
            
            {/* Add connector line except for the last step */}
            {index < steps.length - 1 && (
              <div className={cn(
                "flex-grow mx-2 border-t-0 absolute w-20",
                currentStep > step.id ? "border-green-500 border-t-2" : "border-transparent"
              )} 
              style={{
                left: `calc(50% + 5rem + ${index * (100 / (steps.length - 1))}%)`,
                top: '1.25rem',
                transform: 'translateX(-50%)',
                width: `calc(${100 / (steps.length - 1)}% - 4rem)`
              }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
