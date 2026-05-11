"""
Provider Matching Engine
-------------------------
Two-stage algorithm:
  Stage 1 — Hard filters (safety constraints, not preferences)
  Stage 2 — Weighted scoring across four dimensions

Weighting rationale (informed by primary research with Apollo Care Flintshire):
  - Specialism match (40%): Clinical safety — wrong specialism = unsafe placement
  - Quality rating (25%): CQC/CIW regulatory assurance — non-negotiable in NHS care
  - Geographic proximity (20%): Provider insight — travel time affects care quality
  - Capacity (15%): Operational — full providers cause placement delays

Care setting compatibility defines which provider types can accept which care setting.
"""

import json
from pathlib import Path


# CQC and CIW regulatory ratings mapped to a 0–4 score
REGULATORY_RATING_SCORES = {
    "Outstanding": 4,
    "Good": 3,
    "Requires Improvement": 2,
    "Inadequate": 1,
    "CIW Excellent": 4,
    "CIW Good": 3,
    "CIW Adequate": 2,
    "CIW Poor": 1,
}

# Which provider types can accept each care setting
# A domiciliary provider cannot run a nursing home, but a nursing provider
# can also deliver residential-level care
CARE_SETTING_COMPATIBILITY = {
    # Home-based care: domiciliary providers only
    "home": ["domiciliary"],
    # Residential level: domiciliary or residential
    "residential": ["domiciliary", "residential"],
    # Nursing level: can be delivered at home by clinical domiciliary providers
    # or in a registered nursing home — reflects real CHC placement practice
    "nursing": ["domiciliary", "nursing"],
    # Specialist level: nursing homes (with specialist wings) only
    "specialist": ["nursing"],
}

# Simplified regional proximity lookup
# In production this would use real postcode geocoding (e.g. postcodes.io API)
ADJACENT_REGIONS = {
    "west_midlands": ["midlands", "wales", "east_midlands"],
    "midlands": ["west_midlands", "east_midlands"],
    "east_midlands": ["midlands", "west_midlands"],
    "wales": ["west_midlands", "midlands"],
    "north_west": ["midlands"],
}


def load_providers() -> list:
    """Load seeded provider data from JSON file."""
    data_path = Path(__file__).parent / "data" / "providers.json"
    with open(data_path) as f:
        return json.load(f)


def derive_patient_region(postcode: str) -> str:
    """
    Derive a simplified region from postcode prefix.
    In production: use postcodes.io API for lat/lon, then haversine distance.
    """
    prefix = postcode.upper().replace(" ", "")[:3]
    wales_prefixes = ("CH", "LL", "SY", "CF", "SA", "NP", "LD")
    north_prefixes = ("M", "L", "OL", "WN", "BL", "SK", "PR", "BB", "LA")

    if any(prefix.startswith(p) for p in wales_prefixes):
        return "wales"
    if any(prefix.startswith(p) for p in north_prefixes):
        return "north_west"
    if prefix.startswith("B") or prefix.startswith("CV") or prefix.startswith("WS"):
        return "west_midlands"
    if prefix.startswith(("DE", "NG", "LE", "LN", "PE", "NN")):
        return "east_midlands"
    return "west_midlands"  # Default for prototype


def specialism_match_score(required: list, provider: list) -> float:
    """
    Returns 0.0–1.0 based on how many required specialisms the provider covers.
    A provider with no required specialisms scores 1.0.
    """
    if not required:
        return 1.0
    matched = sum(1 for s in required if s in provider)
    return matched / len(required)


def proximity_score(patient_region: str, provider_region: str) -> float:
    """Returns 1.0 for same region, 0.6 for adjacent, 0.2 for far."""
    if patient_region == provider_region:
        return 1.0
    if provider_region in ADJACENT_REGIONS.get(patient_region, []):
        return 0.6
    return 0.2


def match_providers(care_requirements: dict, patient_postcode: str, providers: list) -> list:
    """
    Runs the two-stage matching algorithm.
    Returns a ranked list of matched providers with score breakdowns.
    """
    patient_region = derive_patient_region(patient_postcode)
    required_specialisms = care_requirements.get("specialisms", [])
    required_setting = care_requirements.get("care_setting", "home")
    compatible_types = CARE_SETTING_COMPATIBILITY.get(required_setting, ["domiciliary"])

    results = []

    for provider in providers:
        # --- Stage 1: Hard Filters ---

        # Filter 1: Capacity — never match to a full provider
        if provider.get("capacity_status") == "full":
            continue

        # Filter 2: Care setting compatibility — type must match required setting
        if provider.get("type") not in compatible_types:
            continue

        # Filter 3: Specialism — must cover at least one required specialism
        # (If no specialisms are required, all providers pass)
        spec_score = specialism_match_score(required_specialisms, provider.get("specialisms", []))
        if required_specialisms and spec_score == 0.0:
            continue

        # --- Stage 2: Weighted Scoring ---

        rating_raw = REGULATORY_RATING_SCORES.get(provider.get("regulatory_rating", ""), 2)
        quality_score = rating_raw / 4.0

        prox_score = proximity_score(patient_region, provider.get("region", ""))

        cap_raw = 1.0 if provider.get("capacity_status") == "available" else 0.5
        cap_score = cap_raw

        total_score = (
            spec_score * 0.40
            + quality_score * 0.25
            + prox_score * 0.20
            + cap_score * 0.15
        )

        matched_specialisms = [s for s in required_specialisms if s in provider.get("specialisms", [])]
        unmatched_specialisms = [s for s in required_specialisms if s not in provider.get("specialisms", [])]

        results.append({
            **provider,
            "match_score": round(total_score * 100),
            "score_breakdown": {
                "specialism_match": round(spec_score * 100),
                "quality_rating": round(quality_score * 100),
                "geographic_proximity": round(prox_score * 100),
                "capacity": round(cap_score * 100),
            },
            "matched_specialisms": matched_specialisms,
            "unmatched_specialisms": unmatched_specialisms,
        })

    # Sort by total match score descending, return top 4
    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results[:4]
