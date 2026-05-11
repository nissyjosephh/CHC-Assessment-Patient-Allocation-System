import type { Provider } from "../types";

const RATING_COLOURS: Record<string, string> = {
  Outstanding: "bg-nhs-green text-white",
  Good: "bg-green-100 text-green-800",
  "Requires Improvement": "bg-nhs-warm-yellow text-nhs-text",
  Inadequate: "bg-nhs-red text-white",
  "CIW Good": "bg-green-100 text-green-800",
  "CIW Excellent": "bg-nhs-green text-white",
  "CIW Adequate": "bg-nhs-warm-yellow text-nhs-text",
};

const CAPACITY_CONFIG: Record<string, { label: string; colour: string }> = {
  available: { label: "Available", colour: "bg-nhs-green text-white" },
  limited: { label: "Limited Capacity", colour: "bg-nhs-warm-yellow text-nhs-text" },
  full: { label: "Full", colour: "bg-nhs-red text-white" },
};

const TYPE_LABELS: Record<string, string> = {
  domiciliary: "Domiciliary Care",
  residential: "Residential Care",
  nursing: "Registered Nursing Home",
  specialist: "Specialist Provider",
};

const formatTag = (s: string) =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const SCORE_COLOURS = [
  { key: "specialism_match", label: "Specialism Match", weight: "40%", colour: "bg-nhs-blue" },
  { key: "quality_rating", label: "Quality Rating", weight: "25%", colour: "bg-nhs-green" },
  { key: "geographic_proximity", label: "Geographic Proximity", weight: "20%", colour: "bg-nhs-light-blue" },
  { key: "capacity", label: "Capacity", weight: "15%", colour: "bg-nhs-warm-yellow" },
] as const;

interface ProviderCardProps {
  provider: Provider;
  rank: number;
}

export default function ProviderCard({ provider, rank }: ProviderCardProps) {
  const capacityCfg = CAPACITY_CONFIG[provider.capacity_status];
  const ratingColour = RATING_COLOURS[provider.regulatory_rating] ?? "bg-nhs-grey-4 text-nhs-text";

  const scoreColour =
    provider.match_score >= 80
      ? "text-nhs-green"
      : provider.match_score >= 60
      ? "text-nhs-blue"
      : "text-nhs-orange";

  return (
    <div className="bg-white rounded-sm border-2 border-nhs-grey-4 hover:border-nhs-blue transition-colors fade-in">
      {/* ── Card Header ──────────────────────────────────────────────── */}
      <div className="px-5 py-4 border-b border-nhs-grey-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          {/* Rank badge */}
          <div className="w-8 h-8 bg-nhs-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
            {rank}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-nhs-text text-base leading-tight">
              {provider.name}
            </h3>
            <p className="text-xs text-nhs-grey-2 mt-0.5">{provider.address}</p>
          </div>
        </div>

        {/* Match score circle */}
        <div className="flex-shrink-0 text-center">
          <p className={`text-3xl font-bold ${scoreColour}`}>{provider.match_score}%</p>
          <p className="text-xs text-nhs-grey-2">Match</p>
        </div>
      </div>

      {/* ── Badges row ───────────────────────────────────────────────── */}
      <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-nhs-grey-4">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-nhs-grey-5 text-nhs-grey-1 border border-nhs-grey-4">
          {TYPE_LABELS[provider.type] ?? provider.type}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ratingColour}`}>
          {provider.regulatory_body}: {provider.regulatory_rating}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${capacityCfg.colour}`}>
          {capacityCfg.label}
        </span>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-nhs-grey-5 text-nhs-grey-1 border border-nhs-grey-4">
          📍 {provider.postcode}
        </span>
      </div>

      {/* ── Score breakdown bars ────────────────────────────────────── */}
      <div className="px-5 py-4 border-b border-nhs-grey-4">
        <p className="text-xs font-semibold text-nhs-grey-1 uppercase tracking-wide mb-3">
          Match Score Breakdown
        </p>
        <div className="space-y-2.5">
          {SCORE_COLOURS.map(({ key, label, weight, colour }) => {
            const val = provider.score_breakdown[key];
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-nhs-grey-1">
                    {label} <span className="text-nhs-grey-3">({weight})</span>
                  </span>
                  <span className="text-xs font-bold text-nhs-text">{val}%</span>
                </div>
                <div className="h-2 bg-nhs-grey-4 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full score-bar ${colour}`}
                    style={{ "--target-width": `${val}%`, width: `${val}%` } as React.CSSProperties}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Specialisms ─────────────────────────────────────────────── */}
      {(provider.matched_specialisms.length > 0 || provider.unmatched_specialisms.length > 0) && (
        <div className="px-5 py-3 border-b border-nhs-grey-4">
          {provider.matched_specialisms.length > 0 && (
            <div className="mb-2">
              <p className="text-xs font-semibold text-nhs-green uppercase tracking-wide mb-1.5">
                ✓ Matched Specialisms
              </p>
              <div className="flex flex-wrap gap-1.5">
                {provider.matched_specialisms.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-medium">
                    {formatTag(s)}
                  </span>
                ))}
              </div>
            </div>
          )}
          {provider.unmatched_specialisms.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-nhs-grey-2 uppercase tracking-wide mb-1.5">
                ✗ Unmatched Specialisms
              </p>
              <div className="flex flex-wrap gap-1.5">
                {provider.unmatched_specialisms.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">
                    {formatTag(s)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Notes & contact ─────────────────────────────────────────── */}
      <div className="px-5 py-3 flex items-start justify-between gap-4">
        <p className="text-xs text-nhs-grey-1 leading-relaxed flex-1">{provider.notes}</p>
        <div className="flex-shrink-0 text-right">
          <p className="text-xs text-nhs-grey-2">Contact</p>
          <p className="text-xs font-semibold text-nhs-blue">{provider.contact}</p>
        </div>
      </div>

      {/* ── Action button ────────────────────────────────────────────── */}
      <div className="px-5 pb-4">
        <button
          disabled
          title="Available in production system"
          className="w-full border-2 border-nhs-blue text-nhs-blue font-semibold text-sm py-2 rounded-sm opacity-60 cursor-not-allowed"
        >
          Request Placement (Production Feature)
        </button>
      </div>
    </div>
  );
}
