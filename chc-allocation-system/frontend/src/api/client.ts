import axios from "axios";
import type { AssessmentFormData, AssessmentResponse, MatchResponse } from "../types";

const api = axios.create({
  baseURL: "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

/** POST /api/assess — run eligibility and care requirements analysis */
export async function submitAssessment(
  data: AssessmentFormData
): Promise<AssessmentResponse> {
  const response = await api.post<AssessmentResponse>("/api/assess", data);
  return response.data;
}

/** POST /api/match — find and rank suitable care providers */
export async function matchProviders(
  careRequirements: object,
  patientPostcode: string
): Promise<MatchResponse> {
  const response = await api.post<MatchResponse>("/api/match", {
    care_requirements: careRequirements,
    patient_postcode: patientPostcode,
  });
  return response.data;
}
