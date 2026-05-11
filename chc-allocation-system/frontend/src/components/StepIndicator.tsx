type Step = 1 | 2 | 3;

interface StepIndicatorProps {
  currentStep: Step;
}

const STEPS = [
  { number: 1, label: "DST Assessment Input" },
  { number: 2, label: "Eligibility & Care Requirements" },
  { number: 3, label: "Provider Matching" },
];

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="bg-white border-b border-nhs-grey-4">
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center">
          {STEPS.map((step, idx) => {
            const isComplete = currentStep > step.number;
            const isActive = currentStep === step.number;

            return (
              <div key={step.number} className="flex items-center flex-1 last:flex-none">
                {/* Step circle + label */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold border-2 transition-colors ${
                      isComplete
                        ? "bg-nhs-green border-nhs-green text-white"
                        : isActive
                        ? "bg-nhs-blue border-nhs-blue text-white"
                        : "bg-white border-nhs-grey-3 text-nhs-grey-2"
                    }`}
                  >
                    {isComplete ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step.number
                    )}
                  </div>
                  <span
                    className={`text-sm font-semibold hidden sm:block ${
                      isActive ? "text-nhs-blue" : isComplete ? "text-nhs-green" : "text-nhs-grey-2"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {/* Connector line */}
                {idx < STEPS.length - 1 && (
                  <div className="flex-1 mx-4">
                    <div
                      className={`h-0.5 transition-colors ${
                        currentStep > step.number ? "bg-nhs-green" : "bg-nhs-grey-4"
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
