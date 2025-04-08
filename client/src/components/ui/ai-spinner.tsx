import React from "react";
import { cn } from "@/lib/utils";

type SpinnerType = "brain" | "circuit" | "pulse" | "dots";

interface AISpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: SpinnerType;
  size?: "sm" | "md" | "lg";
  text?: string;
}

export function AISpinner({
  className,
  type = "circuit",
  size = "md",
  text,
  ...props
}: AISpinnerProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)} {...props}>
      {type === "brain" && (
        <div className={cn("relative", sizeClasses[size])}>
          <div className="absolute inset-0 border-t-4 border-b-4 border-primary rounded-full animate-[brain_2s_ease-in-out_infinite]"></div>
          <div className="absolute inset-0 border-l-4 border-r-4 border-primary rounded-full animate-[brain_2s_ease-in-out_0.5s_infinite]"></div>
          <div className="absolute w-2/3 h-2/3 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 animate-pulse"></div>
        </div>
      )}

      {type === "circuit" && (
        <div className={cn("relative", sizeClasses[size])}>
          <div className="absolute inset-0 border-4 border-primary border-dashed rounded-full animate-spin"></div>
          <div className="absolute w-3/4 h-3/4 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border-4 border-primary border-dotted rounded-full animate-[spin_3s_linear_infinite_reverse]"></div>
          <div className="absolute w-2/5 h-2/5 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-primary rounded-full animate-pulse"></div>
        </div>
      )}

      {type === "pulse" && (
        <div className={cn("flex justify-center items-center space-x-1", sizeClasses[size])}>
          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className={`bg-primary rounded-full animate-[pulse_1.5s_ease-in-out_${index * 0.3}s_infinite]`}
              style={{
                width: `${(index + 1) * 12}%`,
                height: `${(index + 1) * 25}%`,
              }}
            ></div>
          ))}
        </div>
      )}

      {type === "dots" && (
        <div className={cn("flex space-x-1", sizeClasses[size])}>
          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className="bg-primary rounded-full w-1/3 h-1/3"
              style={{
                animation: `bounce 1.5s ease-in-out ${index * 0.2}s infinite`,
              }}
            ></div>
          ))}
        </div>
      )}

      {text && <p className="text-sm text-neutral-600 mt-2">{text}</p>}
    </div>
  );
}