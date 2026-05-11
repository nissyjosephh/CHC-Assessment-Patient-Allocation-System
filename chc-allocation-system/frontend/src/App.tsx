import { useState } from "react";
import Header from "./components/Header";
import StepIndicator from "./components/StepIndicator";
import AssessmentForm from "./components/AssessmentForm";
import EligibilityResult from "./components/EligibilityResult";
import ProviderList from "./components/ProviderList";
import { submitAssessment, matchProviders } from "./api/client";
import type { AssessmentFormData, AssessmentResponse, MatchResponse } from "./types";

type Step = 1 | 2 | 3;

export default function App() {
  const [step, setStep] = useState<Step>(1);
  const [assessLoading, setAssessLoading] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [assessmentResult, setAssessmentResult] = useState<AssessmentResponse | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResponse | null>(null);

  // Step 1 → 2: Submit assessment form
  const handleAssessmentSubmit = async (data: AssessmentFormData) => {
    setError(null);
    setAssessLoading(true);
    try {
      const result = await submitAssessment(data);
      setAssessmentResult(result);
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setError(
        "Could not connect to the backend. Ensure the Python server is running on localhost:8000."
      );
      console.error(err);
    } finally {
      setAssessLoading(false);
    }
  };

  // Step 2 → 3: Run provider matching
  const handleProceedToMatching = async () => {
    if (!assessmentResult) return;
    setError(null);
    setMatchLoading(true);
    try {
      const result = await matchProviders(
        assessmentResult.care_requirements,
        assessmentResult.patient.postcode
      );
      setMatchResult(result);
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setError("Provider matching failed. Please try again.");
      console.error(err);
    } finally {
      setMatchLoading(false);
    }
  };

  // Reset to step 1
  const handleStartNew = () => {
    setStep(1);
    setAssessmentResult(null);
    setMatchResult(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-nhs-grey-5 flex flex-col">
      <Header />
      <StepIndicator currentStep={step} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border-l-4 border-nhs-red px-5 py-4 mb-6 rounded-sm flex items-start gap-3">
            <svg className="w-5 h-5 text-nhs-red flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <div>
              <p className="font-bold text-nhs-red text-sm">Error</p>
              <p className="text-sm text-nhs-text">{error}</p>
            </div>
          </div>
        )}

        {/* Step 1: Assessment Form */}
        {step === 1 && (
          <AssessmentForm onSubmit={handleAssessmentSubmit} loading={assessLoading} />
        )}

        {/* Step 2: Eligibility Result */}
        {step === 2 && assessmentResult && (
          <EligibilityResult
            result={assessmentResult}
            onProceedToMatching={handleProceedToMatching}
            onEditAssessment={() => setStep(1)}
            matchLoading={matchLoading}
          />
        )}

        {/* Step 3: Provider Matching */}
        {step === 3 && matchResult && assessmentResult && (
          <ProviderList
            matchResult={matchResult}
            requiresHumanReview={assessmentResult.care_requirements.requires_human_review}
            onStartNew={handleStartNew}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-nhs-dark-blue text-blue-200 text-xs px-6 py-4 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between gap-2">
          <p>
            UBHealthcare360 · CHC Allocation System Prototype v0.1.0 ·
            NHS National Framework for Continuing Healthcare 2022
          </p>
          <p>
            Primary research: Apollo Care Flintshire (CIW SIN-00012176-VSMD) ·
            For demonstration purposes only
          </p>
        </div>
      </footer>
    </div>
  );
}
