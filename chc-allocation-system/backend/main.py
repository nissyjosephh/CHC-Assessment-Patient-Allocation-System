"""
CHC Allocation System — FastAPI Backend
----------------------------------------
Three REST endpoints following single-responsibility principle:
  GET  /api/health   — health check
  POST /api/assess   — CHC eligibility + care requirements
  POST /api/match    — provider matching

Each endpoint calls a dedicated logic module.
CORS is configured for the React development server (localhost:5173).
"""

from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from eligibility import assess_eligibility
from care_requirements import determine_care_requirements
from matching import load_providers, match_providers

app = FastAPI(
    title="CHC Allocation System",
    description="CHC Assessment-Driven Patient Allocation — UBHealthcare360 Prototype",
    version="0.1.0",
)

# Allow React dev server to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request / Response Models ────────────────────────────────────────────────

class DomainScores(BaseModel):
    breathing: str = "no_needs"
    nutrition: str = "no_needs"
    continence: str = "no_needs"
    skin: str = "no_needs"
    mobility: str = "no_needs"
    communication: str = "no_needs"
    psychological_emotional: str = "no_needs"
    cognition: str = "no_needs"
    behaviour: str = "no_needs"
    drug_therapies: str = "no_needs"
    altered_consciousness: str = "no_needs"
    other_significant: str = "no_needs"


class AssessmentRequest(BaseModel):
    patient_name: str
    nhs_number: str
    date_of_birth: str
    postcode: str
    assessor_name: str
    assessment_date: str
    clinical_notes: Optional[str] = ""
    domains: DomainScores


class MatchRequest(BaseModel):
    care_requirements: dict
    patient_postcode: str


# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "system": "CHC Allocation System",
        "version": "0.1.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/assess")
def assess_patient(request: AssessmentRequest):
    """
    Accepts 12 DST domain scores and patient demographics.
    Returns eligibility verdict, four characteristics, and care requirements.
    """
    domain_dict = request.domains.model_dump()

    eligibility_result = assess_eligibility(domain_dict)
    care_reqs = determine_care_requirements(domain_dict, eligibility_result)

    return {
        "patient": {
            "name": request.patient_name,
            "nhs_number": request.nhs_number,
            "date_of_birth": request.date_of_birth,
            "postcode": request.postcode,
            "assessment_date": request.assessment_date,
            "assessor": request.assessor_name,
            "clinical_notes": request.clinical_notes,
        },
        "eligibility": eligibility_result,
        "care_requirements": care_reqs,
        "audit": {
            "processed_at": datetime.now(timezone.utc).isoformat(),
            "framework": "NHS National Framework for NHS Continuing Healthcare 2022",
            "dst_version": "Decision Support Tool — July 2022",
            "system": "CHC Allocation System v0.1.0 (Prototype)",
        },
    }


@app.post("/api/match")
def match_patient(request: MatchRequest):
    """
    Accepts a care requirements profile and patient postcode.
    Returns a ranked list of matched providers with score breakdowns.
    """
    try:
        providers = load_providers()
    except Exception:
        raise HTTPException(status_code=500, detail="Could not load provider data.")

    matches = match_providers(
        request.care_requirements,
        request.patient_postcode,
        providers,
    )

    return {
        "matches": matches,
        "total_providers_assessed": len(providers),
        "providers_matched": len(matches),
        "matching_criteria": {
            "specialism_match_weight": "40%",
            "quality_rating_weight": "25%",
            "geographic_proximity_weight": "20%",
            "capacity_weight": "15%",
        },
        "processed_at": datetime.now(timezone.utc).isoformat(),
    }
