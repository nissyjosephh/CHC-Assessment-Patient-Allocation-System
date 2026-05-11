// ─── Domain Level ─────────────────────────────────────────────────────────────
export type DomainLevel =
  | "no_needs"
  | "low"
  | "moderate"
  | "high"
  | "severe"
  | "priority";

// ─── Eligibility ──────────────────────────────────────────────────────────────
export type EligibilityStatus =
  | "chc_eligible"
  | "fast_track"
  | "borderline"
  | "not_eligible";

export interface EligibilityResult {
  eligibility: EligibilityStatus;
  priority_count: number;
  severe_count: number;
  high_count: number;
  characteristics: {
    nature: number;       // 0–5 (highest single domain score)
    intensity: number;    // 0–100 (percentage of total possible score)
    complexity: number;   // count of domains at High or above
    unpredictability: number; // count of fluctuating domains at High+
  };
}

// ─── Care Requirements ────────────────────────────────────────────────────────
export interface CareRequirements {
  care_setting: "home" | "residential" | "nursing" | "specialist";
  skill_level: "care_worker" | "senior_carer" | "registered_nurse" | "specialist_nurse";
  specialisms: string[];
  equipment: string[];
  risk_flags: string[];
  estimated_hours_per_day: number;
  requires_human_review: boolean;
  double_up_required: boolean;
}

// ─── Assessment Request ───────────────────────────────────────────────────────
export interface AssessmentFormData {
  patient_name: string;
  nhs_number: string;
  date_of_birth: string;
  postcode: string;
  assessor_name: string;
  assessment_date: string;
  clinical_notes: string;
  domains: {
    breathing: DomainLevel;
    nutrition: DomainLevel;
    continence: DomainLevel;
    skin: DomainLevel;
    mobility: DomainLevel;
    communication: DomainLevel;
    psychological_emotional: DomainLevel;
    cognition: DomainLevel;
    behaviour: DomainLevel;
    drug_therapies: DomainLevel;
    altered_consciousness: DomainLevel;
    other_significant: DomainLevel;
  };
}

// ─── Assessment Response ──────────────────────────────────────────────────────
export interface AssessmentResponse {
  patient: {
    name: string;
    nhs_number: string;
    date_of_birth: string;
    postcode: string;
    assessment_date: string;
    assessor: string;
    clinical_notes: string;
  };
  eligibility: EligibilityResult;
  care_requirements: CareRequirements;
  audit: {
    processed_at: string;
    framework: string;
    dst_version: string;
    system: string;
  };
}

// ─── Provider ────────────────────────────────────────────────────────────────
export interface Provider {
  id: string;
  name: string;
  type: string;
  region: string;
  postcode: string;
  address: string;
  regulatory_body: string;
  regulatory_rating: string;
  capacity_status: "available" | "limited" | "full";
  specialisms: string[];
  contact: string;
  notes: string;
  match_score: number;
  score_breakdown: {
    specialism_match: number;
    quality_rating: number;
    geographic_proximity: number;
    capacity: number;
  };
  matched_specialisms: string[];
  unmatched_specialisms: string[];
}

// ─── Match Response ───────────────────────────────────────────────────────────
export interface MatchResponse {
  matches: Provider[];
  total_providers_assessed: number;
  providers_matched: number;
  matching_criteria: {
    specialism_match_weight: string;
    quality_rating_weight: string;
    geographic_proximity_weight: string;
    capacity_weight: string;
  };
  processed_at: string;
}
