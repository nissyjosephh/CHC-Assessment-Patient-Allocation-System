import { useState } from "react";
import type { AssessmentFormData, DomainLevel } from "../types";

// ─── Domain Configuration ──────────────────────────────────────────────────
interface DomainConfig {
  key: keyof AssessmentFormData["domains"];
  label: string;
  hint: string;
  maxLevel: DomainLevel;
}

const DOMAINS: DomainConfig[] = [
  {
    key: "breathing",
    label: "Breathing",
    hint: "Needs arising from breathing difficulties, oxygen requirements, or respiratory conditions.",
    maxLevel: "priority",
  },
  {
    key: "nutrition",
    label: "Nutrition – Food and Drink",
    hint: "Needs related to eating, drinking, malnutrition risk, or artificial feeding.",
    maxLevel: "severe",
  },
  {
    key: "continence",
    label: "Continence",
    hint: "Urinary and bowel continence needs, catheter or stoma management.",
    maxLevel: "high",
  },
  {
    key: "skin",
    label: "Skin (including tissue viability)",
    hint: "Pressure damage, wounds, skin conditions requiring monitoring or treatment.",
    maxLevel: "severe",
  },
  {
    key: "mobility",
    label: "Mobility",
    hint: "Ability to weight-bear, transfer, reposition, and falls risk.",
    maxLevel: "severe",
  },
  {
    key: "communication",
    label: "Communication",
    hint: "Ability to express and understand needs, reliably and consistently.",
    maxLevel: "high",
  },
  {
    key: "psychological_emotional",
    label: "Psychological and Emotional Needs",
    hint: "Mood disturbance, anxiety, distress, or withdrawal from care and activities.",
    maxLevel: "high",
  },
  {
    key: "cognition",
    label: "Cognition",
    hint: "Memory, orientation, decision-making capacity, and awareness of risks.",
    maxLevel: "severe",
  },
  {
    key: "behaviour",
    label: "Behaviour",
    hint: "Challenging behaviour posing risk to self, others, or property.",
    maxLevel: "priority",
  },
  {
    key: "drug_therapies",
    label: "Drug Therapies and Medication",
    hint: "Complexity of medication regime, symptom management, side-effect monitoring.",
    maxLevel: "priority",
  },
  {
    key: "altered_consciousness",
    label: "Altered States of Consciousness",
    hint: "Epilepsy, TIAs, syncope, or other episodes affecting consciousness.",
    maxLevel: "priority",
  },
  {
    key: "other_significant",
    label: "Other Significant Care Needs",
    hint: "Any care needs not captured in the above domains. Use professional judgement.",
    maxLevel: "severe",
  },
];

// Which levels are available for each max level
const LEVELS_BY_MAX: Record<DomainLevel, { value: DomainLevel; label: string }[]> = {
  no_needs: [{ value: "no_needs", label: "No Needs" }],
  low: [
    { value: "no_needs", label: "No Needs" },
    { value: "low", label: "Low" },
  ],
  moderate: [
    { value: "no_needs", label: "No Needs" },
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
  ],
  high: [
    { value: "no_needs", label: "No Needs" },
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
  ],
  severe: [
    { value: "no_needs", label: "No Needs" },
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
    { value: "severe", label: "Severe" },
  ],
  priority: [
    { value: "no_needs", label: "No Needs" },
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
    { value: "severe", label: "Severe" },
    { value: "priority", label: "Priority" },
  ],
};

// ─── Default patient (pre-filled for demo) ─────────────────────────────────
const DEFAULT_DATA: AssessmentFormData = {
  patient_name: "Margaret Thompson",
  nhs_number: "943 476 5919",
  date_of_birth: "1942-03-15",
  postcode: "B13 8PH",
  assessor_name: "Dr Sarah Williams",
  assessment_date: new Date().toISOString().split("T")[0],
  clinical_notes:
    "83-year-old female with advanced dementia. Lives alone. Increasing falls risk and self-neglect concerns. Family unable to provide daily care. MDT assessment completed 10/05/2026. Patient lacks capacity — IMCA involved.",
  domains: {
    breathing: "low",
    nutrition: "moderate",
    continence: "moderate",
    skin: "low",
    mobility: "high",
    communication: "moderate",
    psychological_emotional: "moderate",
    cognition: "severe",
    behaviour: "high",
    drug_therapies: "moderate",
    altered_consciousness: "no_needs",
    other_significant: "low",
  },
};

// ─── Level colour classes ───────────────────────────────────────────────────
const LEVEL_COLOURS: Record<DomainLevel, string> = {
  no_needs: "bg-nhs-grey-5 text-nhs-grey-1 border-nhs-grey-4",
  low: "bg-green-50 text-green-800 border-green-200",
  moderate: "bg-yellow-50 text-yellow-800 border-yellow-200",
  high: "bg-orange-50 text-orange-700 border-orange-200",
  severe: "bg-red-50 text-red-700 border-red-200",
  priority: "bg-red-100 text-red-800 border-red-400",
};

// ─── Component ─────────────────────────────────────────────────────────────
interface AssessmentFormProps {
  onSubmit: (data: AssessmentFormData) => void;
  loading: boolean;
}

export default function AssessmentForm({ onSubmit, loading }: AssessmentFormProps) {
  const [formData, setFormData] = useState<AssessmentFormData>(DEFAULT_DATA);

  const updateDomain = (key: keyof AssessmentFormData["domains"], value: DomainLevel) => {
    setFormData((prev) => ({
      ...prev,
      domains: { ...prev.domains, [key]: value },
    }));
  };

  const updateField = (field: keyof Omit<AssessmentFormData, "domains">, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  // Count elevated domains for the summary strip
  const elevatedDomains = Object.values(formData.domains).filter(
    (l) => l === "high" || l === "severe" || l === "priority"
  ).length;

  return (
    <form onSubmit={handleSubmit} className="fade-in">
      {/* ── Page intro ─────────────────────────────────────────────────── */}
      <div className="bg-nhs-blue text-white px-6 py-5 mb-6 rounded-sm">
        <h1 className="text-2xl font-bold mb-1">CHC Decision Support Tool Assessment</h1>
        <p className="text-blue-100 text-sm">
          Enter patient details and domain scores from the completed NHS DST (July 2022).
          All fields are pre-filled with a sample patient for this demonstration.
        </p>
      </div>

      {/* ── Patient Details ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4 mb-6">
        <div className="px-6 py-4 border-b border-nhs-grey-4 flex items-center gap-3">
          <div className="w-1 h-6 bg-nhs-blue rounded-full" />
          <h2 className="text-lg font-bold text-nhs-text">Patient Details</h2>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { id: "patient_name", label: "Patient Full Name", type: "text", required: true },
            { id: "nhs_number", label: "NHS Number", type: "text", required: true },
            { id: "date_of_birth", label: "Date of Birth", type: "date", required: true },
            { id: "postcode", label: "Patient Postcode", type: "text", required: true },
            { id: "assessor_name", label: "Assessor Name", type: "text", required: true },
            { id: "assessment_date", label: "Assessment Date", type: "date", required: true },
          ].map(({ id, label, type, required }) => (
            <div key={id}>
              <label className="block text-sm font-semibold text-nhs-text mb-1" htmlFor={id}>
                {label}
                {required && <span className="text-nhs-red ml-1">*</span>}
              </label>
              <input
                id={id}
                type={type}
                required={required}
                value={formData[id as keyof Omit<AssessmentFormData, "domains">]}
                onChange={(e) =>
                  updateField(id as keyof Omit<AssessmentFormData, "domains">, e.target.value)
                }
                className="w-full border-2 border-nhs-grey-3 rounded-sm px-3 py-2 text-sm text-nhs-text focus:border-nhs-blue focus:outline-none"
              />
            </div>
          ))}

          {/* Clinical notes — full width */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-sm font-semibold text-nhs-text mb-1" htmlFor="clinical_notes">
              Clinical Notes (MDT Summary)
            </label>
            <textarea
              id="clinical_notes"
              rows={3}
              value={formData.clinical_notes}
              onChange={(e) => updateField("clinical_notes", e.target.value)}
              className="w-full border-2 border-nhs-grey-3 rounded-sm px-3 py-2 text-sm text-nhs-text focus:border-nhs-blue focus:outline-none resize-none"
              placeholder="Brief clinical summary from the MDT..."
            />
          </div>
        </div>
      </div>

      {/* ── Domain Scores ────────────────────────────────────────────────── */}
      <div className="bg-white rounded-sm border border-nhs-grey-4 mb-6">
        <div className="px-6 py-4 border-b border-nhs-grey-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 bg-nhs-blue rounded-full" />
            <h2 className="text-lg font-bold text-nhs-text">
              Domain Assessment Scores
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-nhs-grey-1">Elevated domains:</span>
            <span
              className={`text-sm font-bold px-2 py-0.5 rounded-full ${
                elevatedDomains >= 3
                  ? "bg-red-100 text-red-700"
                  : elevatedDomains >= 1
                  ? "bg-orange-100 text-orange-700"
                  : "bg-nhs-grey-5 text-nhs-grey-1"
              }`}
            >
              {elevatedDomains} / 12
            </span>
          </div>
        </div>

        {/* Level key */}
        <div className="px-6 pt-4 pb-2 flex flex-wrap gap-2">
          {(["no_needs", "low", "moderate", "high", "severe", "priority"] as DomainLevel[]).map(
            (level) => (
              <span
                key={level}
                className={`text-xs font-medium px-2 py-0.5 rounded-full border ${LEVEL_COLOURS[level]}`}
              >
                {level === "no_needs" ? "No Needs" : level.charAt(0).toUpperCase() + level.slice(1)}
              </span>
            )
          )}
          <span className="text-xs text-nhs-grey-2 self-center ml-1">← Available levels per domain</span>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {DOMAINS.map((domain) => {
            const currentLevel = formData.domains[domain.key];
            const availableLevels = LEVELS_BY_MAX[domain.maxLevel];

            return (
              <div
                key={domain.key}
                className={`border-2 rounded-sm p-4 transition-colors ${
                  currentLevel === "priority"
                    ? "border-red-300 bg-red-50"
                    : currentLevel === "severe"
                    ? "border-orange-200 bg-orange-50"
                    : currentLevel === "high"
                    ? "border-yellow-200 bg-yellow-50"
                    : "border-nhs-grey-4 bg-white hover:border-nhs-grey-3"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <label
                      className="block text-sm font-bold text-nhs-text mb-0.5"
                      htmlFor={domain.key}
                    >
                      {domain.label}
                    </label>
                    <p className="text-xs text-nhs-grey-1 leading-snug">{domain.hint}</p>
                  </div>
                  <span
                    className={`flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${LEVEL_COLOURS[currentLevel]}`}
                  >
                    {currentLevel === "no_needs"
                      ? "No Needs"
                      : currentLevel.charAt(0).toUpperCase() + currentLevel.slice(1)}
                  </span>
                </div>

                <select
                  id={domain.key}
                  value={currentLevel}
                  onChange={(e) => updateDomain(domain.key, e.target.value as DomainLevel)}
                  className="w-full border-2 border-nhs-grey-3 rounded-sm px-3 py-2 text-sm text-nhs-text bg-white focus:border-nhs-blue focus:outline-none"
                >
                  {availableLevels.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── NHS Framework note ─────────────────────────────────────────── */}
      <div className="bg-nhs-grey-5 border-l-4 border-nhs-blue px-5 py-3 mb-6 rounded-sm text-sm text-nhs-grey-1">
        <strong className="text-nhs-text">Framework:</strong> Eligibility is determined using the NHS
        National Framework for NHS Continuing Healthcare and NHS-Funded Nursing Care (2022).
        All decisions are advisory — borderline cases require human coordinator review before allocation.
      </div>

      {/* ── Submit ──────────────────────────────────────────────────────── */}
      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto bg-nhs-blue text-white font-bold text-base px-8 py-3 rounded-sm hover:bg-nhs-dark-blue disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-3 justify-center"
      >
        {loading ? (
          <>
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Analysing Assessment…
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            Analyse CHC Assessment
          </>
        )}
      </button>
    </form>
  );
}
