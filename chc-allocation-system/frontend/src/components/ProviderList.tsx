import type { MatchResponse } from "../types";
import ProviderCard from "./ProviderCard";

interface ProviderListProps {
  matchResult: MatchResponse;
  requiresHumanReview: boolean;
  onStartNew: () => void;
}

export default function ProviderList({
  matchResult,
  requiresHumanReview,
  onStartNew,
}: ProviderListProps) {
  const { matches, total_providers_assessed, providers_matched, matching_criteria } = matchResult;

  return (
    <div className="fade-in space-y-6">
      {/* ── Page heading ──────────────────────────────────────────────── */}
      <div className="bg-nhs-blue text-white px-6 py-4 rounded-sm">
        <h2 className="text-xl font-bold mb-1">Provider Matching Results</h2>
        <p className="text-blue-100 text-sm">
          {providers_matched} provider{providers_matched !== 1 ? "s" : ""} matched from{" "}
          {total_providers_assessed} assessed · Ranked by weighted clinical suitability score
        </p>
      </div>

      {/* ── Human review banner ───────────────────────────────────────── */}
      {requiresHumanReview && (
        <div className="bg-nhs-warm-yellow border-l-4 border-nhs-orange px-5 py-4 rounded-sm flex gap-3">
          <svg className="w-5 h-5 text-nhs-orange flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <p className="text-nhs-text text-sm">
            <strong>Borderline case:</strong> These results are indicative only. A care coordinator
            must review this assessment and confirm suitability before any placement is agreed.
          </p>
        </div>
      )}

      {/* ── Matching criteria info ────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4">
        <div className="px-5 py-3 border-b border-nhs-grey-4 flex items-center gap-3">
          <div className="w-1 h-5 bg-nhs-blue rounded-full" />
          <h3 className="font-bold text-nhs-text text-sm">Matching Algorithm Weights</h3>
        </div>
        <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Specialism Match", value: matching_criteria.specialism_match_weight, note: "Clinical safety" },
            { label: "Quality Rating", value: matching_criteria.quality_rating_weight, note: "CQC/CIW" },
            { label: "Geographic Proximity", value: matching_criteria.geographic_proximity_weight, note: "Travel time" },
            { label: "Capacity", value: matching_criteria.capacity_weight, note: "Availability" },
          ].map(({ label, value, note }) => (
            <div key={label} className="bg-nhs-grey-5 rounded-sm p-3 text-center border border-nhs-grey-4">
              <p className="text-lg font-bold text-nhs-blue">{value}</p>
              <p className="text-xs font-semibold text-nhs-text">{label}</p>
              <p className="text-xs text-nhs-grey-2">{note}</p>
            </div>
          ))}
        </div>
        <div className="px-5 pb-3">
          <p className="text-xs text-nhs-grey-2">
            Stage 1: Hard filters remove providers with full capacity, incompatible care setting type, 
            or zero specialism overlap. Stage 2: Remaining providers are scored and ranked.
            Primary research with Apollo Care Flintshire informed the specialism and proximity weighting.
          </p>
        </div>
      </div>

      {/* ── No results state ─────────────────────────────────────────── */}
      {matches.length === 0 ? (
        <div className="bg-white rounded-sm border-2 border-nhs-grey-4 p-10 text-center">
          <div className="w-12 h-12 bg-nhs-grey-5 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-nhs-grey-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
            </svg>
          </div>
          <h3 className="font-bold text-nhs-text mb-2">No Providers Matched</h3>
          <p className="text-sm text-nhs-grey-1 max-w-md mx-auto">
            No providers in the current database meet all required criteria for this care package.
            A coordinator should review the requirements and contact providers directly.
          </p>
        </div>
      ) : (
        /* ── Provider cards ─────────────────────────────────────────── */
        <div className="space-y-4">
          {matches.map((provider, idx) => (
            <ProviderCard key={provider.id} provider={provider} rank={idx + 1} />
          ))}
        </div>
      )}

      {/* ── Excluded providers note ───────────────────────────────────── */}
      {total_providers_assessed - providers_matched > 0 && (
        <div className="bg-nhs-grey-5 border border-nhs-grey-4 rounded-sm px-5 py-3">
          <p className="text-xs text-nhs-grey-1">
            <strong>{total_providers_assessed - providers_matched}</strong> provider
            {total_providers_assessed - providers_matched !== 1 ? "s were" : " was"} excluded by
            hard filters (full capacity, incompatible care setting type, or no specialism overlap).
            This includes providers currently at full capacity — confirm availability before final allocation.
          </p>
        </div>
      )}

      {/* ── Start new assessment ──────────────────────────────────────── */}
      <div className="pt-2">
        <button
          onClick={onStartNew}
          className="border-2 border-nhs-blue text-nhs-blue font-bold px-6 py-3 rounded-sm hover:bg-nhs-grey-5 transition-colors"
        >
          ← Start New Assessment
        </button>
      </div>
    </div>
  );
}
