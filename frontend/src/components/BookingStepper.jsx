import React from 'react';
import { Check } from 'lucide-react';

export default function BookingStepper({ currentStep = 1 }) {
  const steps = ["Details", "Address", "Payment", "Confirm"];

  return (
    <div className="flex items-center justify-between w-full max-w-lg mx-auto my-6 px-4">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;

        return (
          <div key={step} className="flex items-center">
            {/* Step Circle & Label */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  isCompleted
                    ? 'bg-green-600 text-white shadow-sm shadow-green-200'
                    : isActive
                    ? 'bg-purple-600 text-white ring-4 ring-purple-100 shadow-md'
                    : 'bg-gray-100 text-gray-500 border border-gray-200'
                }`}
              >
                {isCompleted ? <Check size={18} strokeWidth={3} /> : stepNumber}
              </div>
              <span 
                className={`text-xs mt-1.5 font-semibold transition-colors ${
                  isActive ? 'text-purple-700 font-bold' : isCompleted ? 'text-green-700' : 'text-gray-400'
                }`}
              >
                {step}
              </span>
            </div>

            {/* Connecting Bar between steps */}
            {index < steps.length - 1 && (
              <div 
                className={`h-1 w-8 sm:w-16 mx-2 rounded transition-all duration-300 ${
                  isCompleted ? 'bg-green-600' : 'bg-gray-200'
                }`} 
              />
            )}
          </div>
        );
      })}
    </div>
  );
}