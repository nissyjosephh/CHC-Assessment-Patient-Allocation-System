import type { AssessmentResponse, EligibilityStatus } from "../types";

// ─── Eligibility status config ──────────────────────────────────────────────
const STATUS_CONFIG: Record<
  EligibilityStatus,
  { label: string; description: string; colour: string; icon: string }
> = {
  fast_track: {
    label: "Fast-Track CHC — Urgent Placement Required",
    description:
      "Patient has a rapidly deteriorating condition potentially entering a terminal phase. Fast-Track Pathway Tool applies. Care package must be in place within 48 hours.",
    colour: "bg-nhs-red border-nhs-red text-white",
    icon: "🔴",
  },
  chc_eligible: {
    label: "CHC Eligible",
    description:
      "Assessment indicates a primary health need. The patient meets the threshold for NHS Continuing Healthcare funding. Proceed to provider matching.",
    colour: "bg-nhs-green border-nhs-green text-white",
    icon: "✅",
  },
  borderline: {
    label: "Borderline — Human Coordinator Review Required",
    description:
      "Assessment indicates needs that may constitute a primary health need, but the combination of domain scores requires clinical judgement. A coordinator must review before allocation.",
    colour: "bg-nhs-warm-yellow border-nhs-warm-yellow text-nhs-text",
    icon: "⚠️",
  },
  not_eligible: {
    label: "Not CHC Eligible",
    description:
      "Domain scores do not indicate a primary health need under the NHS National Framework. The patient may be eligible for NHS-Funded Nursing Care (FNC) or local authority social care. Refer to ICB for guidance.",
    colour: "bg-nhs-grey-1 border-nhs-grey-1 text-white",
    icon: "ℹ️",
  },
};

// ─── Characteristic score display ───────────────────────────────────────────
const CHARACTERISTIC_CONFIG = [
  {
    key: "nature" as const,
    label: "Nature",
    description: "Highest single domain score",
    max: 5,
    unit: "/5",
  },
  {
    key: "intensity" as const,
    label: "Intensity",
    description: "Overall care burden across all domains",
    max: 100,
    unit: "%",
  },
  {
    key: "complexity" as const,
    label: "Complexity",
    description: "Domains rated High or above",
    max: 12,
    unit: " domains",
  },
  {
    key: "unpredictability" as const,
    label: "Unpredictability",
    description: "Fluctuating domains at High or above",
    max: 3,
    unit: " domains",
  },
];

// ─── Human-readable labels ───────────────────────────────────────────────────
const CARE_SETTING_LABELS: Record<string, string> = {
  home: "Home-Based Care",
  residential: "Residential Care",
  nursing: "Registered Nursing Care",
  specialist: "Specialist Care",
};

const SKILL_LEVEL_LABELS: Record<string, string> = {
  care_worker: "Care Worker",
  senior_carer: "Senior Carer",
  registered_nurse: "Registered Nurse",
  specialist_nurse: "Specialist Nurse",
};

const formatTag = (s: string) =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// ─── Component ──────────────────────────────────────────────────────────────
interface EligibilityResultProps {
  result: AssessmentResponse;
  onProceedToMatching: () => void;
  onEditAssessment: () => void;
  matchLoading: boolean;
}

export default function EligibilityResult({
  result,
  onProceedToMatching,
  onEditAssessment,
  matchLoading,
}: EligibilityResultProps) {
  const { eligibility, care_requirements, patient, audit } = result;
  const statusCfg = STATUS_CONFIG[eligibility.eligibility];
  const canProceed = eligibility.eligibility !== "not_eligible";

  return (
    <div className="fade-in space-y-6">
      {/* ── Eligibility Status Banner ──────────────────────────────────── */}
      <div className={`rounded-sm border-2 p-5 ${statusCfg.colour}`}>
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0 mt-0.5">{statusCfg.icon}</span>
          <div>
            <h2 className="text-xl font-bold mb-1">{statusCfg.label}</h2>
            <p className="text-sm opacity-90 leading-relaxed">{statusCfg.description}</p>
          </div>
        </div>
      </div>

      {/* ── Borderline review callout ──────────────────────────────────── */}
      {care_requirements.requires_human_review && (
        <div className="bg-nhs-warm-yellow border-l-4 border-nhs-orange px-5 py-4 rounded-sm flex gap-3">
          <svg className="w-5 h-5 text-nhs-orange flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <div>
            <p className="font-bold text-nhs-text text-sm">Coordinator Review Required</p>
            <p className="text-nhs-text text-sm mt-0.5">
              This case has been flagged for human review before any allocation is confirmed.
              Provider matching results below are indicative only.
            </p>
          </div>
        </div>
      )}

      {/* ── Patient Summary ────────────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4">
        <div className="px-6 py-3 border-b border-nhs-grey-4 flex items-center gap-3">
          <div className="w-1 h-5 bg-nhs-blue rounded-full" />
          <h3 className="font-bold text-nhs-text">Patient Record</h3>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            ["Name", patient.name],
            ["NHS Number", patient.nhs_number],
            ["Date of Birth", patient.date_of_birth],
            ["Postcode", patient.postcode],
            ["Assessment Date", patient.assessment_date],
            ["Assessor", patient.assessor],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-nhs-grey-2 font-semibold uppercase tracking-wide mb-0.5">
                {label}
              </p>
              <p className="text-sm font-semibold text-nhs-text">{value}</p>
            </div>
          ))}
        </div>
        {patient.clinical_notes && (
          <div className="px-5 pb-4">
            <p className="text-xs text-nhs-grey-2 font-semibold uppercase tracking-wide mb-1">
              Clinical Notes
            </p>
            <p className="text-sm text-nhs-text bg-nhs-grey-5 rounded-sm p-3 border border-nhs-grey-4">
              {patient.clinical_notes}
            </p>
          </div>
        )}
      </div>

      {/* ── Domain Counts ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4">
        <div className="px-6 py-3 border-b border-nhs-grey-4 flex items-center gap-3">
          <div className="w-1 h-5 bg-nhs-blue rounded-full" />
          <h3 className="font-bold text-nhs-text">DST Domain Summary</h3>
        </div>
        <div className="p-5 grid grid-cols-3 gap-4">
          {[
            { label: "Priority", count: eligibility.priority_count, colour: "text-nhs-red" },
            { label: "Severe", count: eligibility.severe_count, colour: "text-orange-600" },
            { label: "High", count: eligibility.high_count, colour: "text-yellow-600" },
          ].map(({ label, count, colour }) => (
            <div key={label} className="text-center bg-nhs-grey-5 rounded-sm p-4 border border-nhs-grey-4">
              <p className={`text-3xl font-bold ${colour}`}>{count}</p>
              <p className="text-xs font-semibold text-nhs-grey-1 uppercase tracking-wide mt-1">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Four Characteristics ──────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4">
        <div className="px-6 py-3 border-b border-nhs-grey-4 flex items-center gap-3">
          <div className="w-1 h-5 bg-nhs-blue rounded-full" />
          <div>
            <h3 className="font-bold text-nhs-text">Four Clinical Characteristics</h3>
            <p className="text-xs text-nhs-grey-2">NHS National Framework para. 55–67</p>
          </div>
        </div>
        <div className="p-5 space-y-4">
          {CHARACTERISTIC_CONFIG.map(({ key, label, description, max, unit }) => {
            const value = eligibility.characteristics[key];
            const pct = Math.round((value / max) * 100);
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <span className="text-sm font-bold text-nhs-text">{label}</span>
                    <span className="text-xs text-nhs-grey-2 ml-2">{description}</span>
                  </div>
                  <span className="text-sm font-bold text-nhs-blue">
                    {value}
                    {unit}
                  </span>
                </div>
                <div className="h-2.5 bg-nhs-grey-4 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-nhs-blue rounded-full score-bar"
                    style={{ "--target-width": `${pct}%`, width: `${pct}%` } as React.CSSProperties}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Care Requirements ─────────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4">
        <div className="px-6 py-3 border-b border-nhs-grey-4 flex items-center gap-3">
          <div className="w-1 h-5 bg-nhs-green rounded-full" />
          <h3 className="font-bold text-nhs-text">Generated Care Package Specification</h3>
        </div>
        <div className="p-5">
          {/* Key metrics row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
            {[
              {
                label: "Care Setting",
                value: CARE_SETTING_LABELS[care_requirements.care_setting] ?? care_requirements.care_setting,
                colour: "text-nhs-blue",
              },
              {
                label: "Minimum Skill Level",
                value: SKILL_LEVEL_LABELS[care_requirements.skill_level] ?? care_requirements.skill_level,
                colour: "text-nhs-blue",
              },
              {
                label: "Estimated Hours/Day",
                value: `${care_requirements.estimated_hours_per_day} hrs`,
                colour: care_requirements.estimated_hours_per_day >= 16 ? "text-nhs-red" : "text-nhs-text",
              },
              {
                label: "Double-Up Required",
                value: care_requirements.double_up_required ? "Yes" : "No",
                colour: care_requirements.double_up_required ? "text-nhs-red" : "text-nhs-green",
              },
            ].map(({ label, value, colour }) => (
              <div key={label} className="bg-nhs-grey-5 rounded-sm p-3 border border-nhs-grey-4 text-center">
                <p className="text-xs text-nhs-grey-2 font-semibold uppercase tracking-wide mb-1">
                  {label}
                </p>
                <p className={`text-sm font-bold ${colour}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Tags section */}
          {[
            { label: "Required Specialisms", items: care_requirements.specialisms, colour: "bg-blue-100 text-blue-800" },
            { label: "Equipment Required", items: care_requirements.equipment, colour: "bg-purple-100 text-purple-800" },
            { label: "Risk Flags", items: care_requirements.risk_flags, colour: "bg-red-100 text-red-700" },
          ].map(({ label, items, colour }) =>
            items.length > 0 ? (
              <div key={label} className="mb-3 last:mb-0">
                <p className="text-xs font-semibold text-nhs-grey-1 uppercase tracking-wide mb-2">
                  {label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {items.map((item) => (
                    <span key={item} className={`text-xs font-medium px-2.5 py-1 rounded-full ${colour}`}>
                      {formatTag(item)}
                    </span>
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>

      {/* ── Audit trail ───────────────────────────────────────────────── */}
      <div className="bg-nhs-grey-5 rounded-sm border border-nhs-grey-4 px-5 py-3">
        <p className="text-xs text-nhs-grey-1">
          <strong className="text-nhs-text">Audit:</strong> Processed {audit.processed_at} ·{" "}
          {audit.framework} · {audit.dst_version} · {audit.system}
        </p>
      </div>

      {/* ── Actions ───────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {canProceed && (
          <button
            onClick={onProceedToMatching}
            disabled={matchLoading}
            className="bg-nhs-blue text-white font-bold px-8 py-3 rounded-sm hover:bg-nhs-dark-blue disabled:opacity-50 transition-colors flex items-center gap-2 justify-center"
          >
            {matchLoading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Finding Providers…
              </>
            ) : (
              <>
                Find Suitable Care Providers
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        )}
        <button
          onClick={onEditAssessment}
          className="border-2 border-nhs-blue text-nhs-blue font-bold px-6 py-3 rounded-sm hover:bg-nhs-grey-5 transition-colors"
        >
          ← Edit Assessment
        </button>
      </div>
    </div>
  );
}
