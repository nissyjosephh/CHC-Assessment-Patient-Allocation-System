"""
CHC Eligibility Engine
----------------------
Implements the NHS National Framework for NHS Continuing Healthcare (2022).
Rules are taken directly from the Decision Support Tool (DST) guidance.
"""

# Ordinal scores for each domain level (No Needs=0 through Priority=5)
LEVEL_SCORES = {
    "no_needs": 0,
    "low": 1,
    "moderate": 2,
    "high": 3,
    "severe": 4,
    "priority": 5,
}

# Only these four domains can reach Priority level per the DST
PRIORITY_CAPABLE_DOMAINS = [
    "breathing",
    "behaviour",
    "drug_therapies",
    "altered_consciousness",
]

# Fast-track is triggered when Priority appears in these clinical domains
FAST_TRACK_DOMAINS = ["breathing", "drug_therapies"]

# These domains fluctuate and contribute to unpredictability scoring
UNPREDICTABILITY_DOMAINS = [
    "behaviour",
    "altered_consciousness",
    "psychological_emotional",
]


def assess_eligibility(domains: dict) -> dict:
    """
    Applies NHS National Framework rules to a set of 12 DST domain scores.
    Returns eligibility verdict, domain counts, and the four characteristics.
    """
    scores = {domain: LEVEL_SCORES.get(level, 0) for domain, level in domains.items()}

    priority_count = sum(1 for s in scores.values() if s == 5)
    severe_count = sum(1 for s in scores.values() if s == 4)
    high_count = sum(1 for s in scores.values() if s == 3)

    # Fast-track: Priority in a clinical domain indicating imminent deterioration
    is_fast_track = any(
        domains.get(d) == "priority" for d in FAST_TRACK_DOMAINS
    )

    # --- NHS National Framework Eligibility Rules ---
    # Rule 1: Any Priority domain → clear CHC eligibility
    if priority_count >= 1:
        eligibility = "fast_track" if is_fast_track else "chc_eligible"

    # Rule 2: Two or more Severe domains → clear CHC eligibility
    elif severe_count >= 2:
        eligibility = "chc_eligible"

    # Rule 3: One Severe + multiple High domains → borderline, human review required
    elif severe_count == 1 and high_count >= 2:
        eligibility = "borderline"

    # Rule 4: One Severe alone or multiple High domains → borderline
    elif severe_count == 1 or high_count >= 4:
        eligibility = "borderline"

    else:
        eligibility = "not_eligible"

    # --- Four Clinical Characteristics (NHS National Framework para. 55-67) ---

    # Nature: the type and quality of needs — represented by the highest single score
    nature_score = max(scores.values()) if scores else 0

    # Intensity: extent and severity of need across all domains
    max_possible = len(scores) * 5
    intensity_score = round((sum(scores.values()) / max_possible) * 100) if max_possible > 0 else 0

    # Complexity: how many domains are at High or above (interaction of needs)
    complexity_score = sum(1 for s in scores.values() if s >= 3)

    # Unpredictability: fluctuating domains scored High or above
    unpredictability_score = sum(
        1 for d in UNPREDICTABILITY_DOMAINS if scores.get(d, 0) >= 3
    )

    return {
        "eligibility": eligibility,
        "priority_count": priority_count,
        "severe_count": severe_count,
        "high_count": high_count,
        "characteristics": {
            "nature": nature_score,
            "intensity": intensity_score,
            "complexity": complexity_score,
            "unpredictability": unpredictability_score,
        },
    }
