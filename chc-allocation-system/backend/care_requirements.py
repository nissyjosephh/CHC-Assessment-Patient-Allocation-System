"""
Care Requirements Determination Engine
---------------------------------------
Maps DST domain scores to a structured care package specification.
Mapping logic is derived from the DST domain descriptors (NHS 2022)
and validated against primary research with Apollo Care Flintshire.

Each domain maps levels (high/severe/priority) to care requirements.
Levels below 'high' do not drive specific care setting or skill changes.
The final output takes the highest requirement across all domains (escalation).
"""

# Ordered hierarchies used to escalate care setting and skill level
CARE_SETTING_HIERARCHY = ["home", "residential", "nursing", "specialist"]
SKILL_LEVEL_HIERARCHY = [
    "care_worker",
    "senior_carer",
    "registered_nurse",
    "specialist_nurse",
]

# Domain × level → care requirements
# Only levels that drive meaningful clinical requirements are included
DOMAIN_REQUIREMENTS = {
    "breathing": {
        "high": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["respiratory"],
            "equipment": ["oxygen"],
            "risk_flags": ["respiratory_monitoring_required"],
            "hours_per_day": 8,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["respiratory"],
            "equipment": ["oxygen", "suction"],
            "risk_flags": ["respiratory_monitoring_required", "airway_management"],
            "hours_per_day": 16,
        },
        "priority": {
            "care_setting": "specialist",
            "skill_level": "specialist_nurse",
            "specialisms": ["respiratory", "ventilator"],
            "equipment": ["ventilator", "suction", "oxygen"],
            "risk_flags": ["respiratory_arrest_risk", "24hr_clinical_monitoring"],
            "hours_per_day": 24,
        },
    },
    "nutrition": {
        "high": {
            "care_setting": "home",
            "skill_level": "senior_carer",
            "specialisms": ["dysphagia", "nutrition_support"],
            "equipment": [],
            "risk_flags": ["aspiration_risk", "nutritional_monitoring"],
            "hours_per_day": 6,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["nutrition_support", "peg_feeding"],
            "equipment": ["peg_feeding"],
            "risk_flags": ["aspiration_risk", "nutritional_monitoring", "tube_feeding"],
            "hours_per_day": 12,
        },
    },
    "continence": {
        "high": {
            "care_setting": "home",
            "skill_level": "senior_carer",
            "specialisms": ["personal_care"],
            "equipment": [],
            "risk_flags": ["catheter_management"],
            "hours_per_day": 4,
        },
    },
    "skin": {
        "high": {
            "care_setting": "home",
            "skill_level": "registered_nurse",
            "specialisms": ["tissue_viability"],
            "equipment": ["pressure_mattress"],
            "risk_flags": ["wound_care", "pressure_ulcer_risk"],
            "hours_per_day": 6,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["tissue_viability"],
            "equipment": ["pressure_mattress", "specialist_dressings"],
            "risk_flags": ["wound_care", "complex_wound_management"],
            "hours_per_day": 10,
        },
    },
    "mobility": {
        "high": {
            "care_setting": "home",
            "skill_level": "senior_carer",
            "specialisms": ["moving_handling"],
            "equipment": ["hoist"],
            "risk_flags": ["falls_risk", "manual_handling_assessment_required"],
            "hours_per_day": 6,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "senior_carer",
            "specialisms": ["moving_handling"],
            "equipment": ["hoist", "profiling_bed"],
            "risk_flags": ["falls_risk", "full_hoist_transfer", "repositioning_required"],
            "hours_per_day": 12,
        },
    },
    "communication": {
        "high": {
            "care_setting": "home",
            "skill_level": "senior_carer",
            "specialisms": ["communication_support"],
            "equipment": [],
            "risk_flags": ["communication_aids_required"],
            "hours_per_day": 4,
        },
    },
    "psychological_emotional": {
        "high": {
            "care_setting": "home",
            "skill_level": "senior_carer",
            "specialisms": ["mental_health"],
            "equipment": [],
            "risk_flags": ["wellbeing_monitoring", "psychological_support_required"],
            "hours_per_day": 4,
        },
    },
    "cognition": {
        "high": {
            "care_setting": "residential",
            "skill_level": "senior_carer",
            "specialisms": ["dementia"],
            "equipment": [],
            "risk_flags": ["supervision_required", "medication_management"],
            "hours_per_day": 12,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["dementia", "neurological"],
            "equipment": [],
            "risk_flags": ["wandering_risk", "self_neglect_risk", "24hr_supervision"],
            "hours_per_day": 24,
        },
    },
    "behaviour": {
        "high": {
            "care_setting": "residential",
            "skill_level": "registered_nurse",
            "specialisms": ["mental_health", "behaviour_support"],
            "equipment": [],
            "risk_flags": ["challenging_behaviour", "risk_to_self_or_others"],
            "hours_per_day": 12,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["mental_health", "behaviour_support"],
            "equipment": [],
            "risk_flags": ["challenging_behaviour", "skilled_intervention_required"],
            "hours_per_day": 16,
        },
        "priority": {
            "care_setting": "nursing",
            "skill_level": "specialist_nurse",
            "specialisms": ["mental_health", "behaviour_support"],
            "equipment": [],
            "risk_flags": [
                "immediate_risk_to_self_or_others",
                "24hr_skilled_response_required",
            ],
            "hours_per_day": 24,
        },
    },
    "drug_therapies": {
        "high": {
            "care_setting": "home",
            "skill_level": "registered_nurse",
            "specialisms": ["complex_medication"],
            "equipment": [],
            "risk_flags": ["nurse_administered_medication"],
            "hours_per_day": 6,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["complex_medication"],
            "equipment": [],
            "risk_flags": ["medication_monitoring_required", "side_effect_risk"],
            "hours_per_day": 12,
        },
        "priority": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["palliative", "complex_medication", "syringe_driver"],
            "equipment": ["syringe_driver"],
            "risk_flags": ["daily_nurse_monitoring", "rapidly_changing_condition"],
            "hours_per_day": 24,
        },
    },
    "altered_consciousness": {
        "high": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["neurological", "complex_clinical"],
            "equipment": [],
            "risk_flags": ["neurological_monitoring", "seizure_management"],
            "hours_per_day": 12,
        },
        "priority": {
            "care_setting": "specialist",
            "skill_level": "specialist_nurse",
            "specialisms": ["neurological", "complex_clinical"],
            "equipment": [],
            "risk_flags": ["immediate_medical_risk", "24hr_clinical_monitoring"],
            "hours_per_day": 24,
        },
    },
    "other_significant": {
        "high": {
            "care_setting": "residential",
            "skill_level": "senior_carer",
            "specialisms": ["complex_clinical"],
            "equipment": [],
            "risk_flags": ["coordinator_review_required"],
            "hours_per_day": 8,
        },
        "severe": {
            "care_setting": "nursing",
            "skill_level": "registered_nurse",
            "specialisms": ["complex_clinical"],
            "equipment": [],
            "risk_flags": ["coordinator_review_required", "specialist_input_needed"],
            "hours_per_day": 12,
        },
    },
}

# Levels that trigger care requirement escalation
ESCALATION_LEVELS = {"high", "severe", "priority"}


def determine_care_requirements(domains: dict, eligibility_result: dict) -> dict:
    """
    Derives a structured care package specification from DST domain scores.
    Takes the highest care setting and skill level found across all domains.
    All specialisms, equipment, and risk flags are aggregated.
    """
    care_setting = "home"
    skill_level = "care_worker"
    specialisms: set = set()
    equipment: set = set()
    risk_flags: set = set()
    hours_per_day = 2  # Minimum baseline

    for domain, level in domains.items():
        if level not in ESCALATION_LEVELS:
            continue
        if domain not in DOMAIN_REQUIREMENTS:
            continue
        if level not in DOMAIN_REQUIREMENTS[domain]:
            continue

        req = DOMAIN_REQUIREMENTS[domain][level]

        # Escalate care setting
        if CARE_SETTING_HIERARCHY.index(req["care_setting"]) > CARE_SETTING_HIERARCHY.index(care_setting):
            care_setting = req["care_setting"]

        # Escalate skill level
        if SKILL_LEVEL_HIERARCHY.index(req["skill_level"]) > SKILL_LEVEL_HIERARCHY.index(skill_level):
            skill_level = req["skill_level"]

        specialisms.update(req["specialisms"])
        equipment.update(req["equipment"])
        risk_flags.update(req["risk_flags"])
        hours_per_day = max(hours_per_day, req["hours_per_day"])

    # Fast-track always requires 24hr care
    if eligibility_result["eligibility"] == "fast_track":
        hours_per_day = 24

    # Any care >16hrs/day requires double-up staffing
    double_up_required = hours_per_day >= 16

    return {
        "care_setting": care_setting,
        "skill_level": skill_level,
        "specialisms": sorted(list(specialisms)),
        "equipment": sorted(list(equipment)),
        "risk_flags": sorted(list(risk_flags)),
        "estimated_hours_per_day": hours_per_day,
        "requires_human_review": eligibility_result["eligibility"] == "borderline",
        "double_up_required": double_up_required,
    }
