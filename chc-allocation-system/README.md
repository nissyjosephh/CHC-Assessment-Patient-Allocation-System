# CHC Allocation System — UBHealthcare360 Prototype

CHC Assessment-Driven Patient Allocation system built for the BCU × UB Healthcare KTP interview.

## What It Does

1. **Assessment Input** — Enter 12 NHS DST domain scores + patient details
2. **Eligibility Determination** — Applies NHS National Framework 2022 rules
3. **Care Requirements** — Generates a structured care package specification
4. **Provider Matching** — Two-stage algorithm matches and ranks care providers

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Python 3.10+ · FastAPI · Uvicorn |
| Frontend | React 18 · TypeScript · Vite · Tailwind CSS |
| Data | In-memory JSON (prototype) — PostgreSQL in production |

## Quick Start

### 1. Backend (Terminal 1)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

Open http://localhost:5173 in your browser.

## Architecture

```
React Frontend (port 5173)
        │
        │  POST /api/assess   → Eligibility + Care Requirements
        │  POST /api/match    → Provider Matching
        ▼
FastAPI Backend (port 8000)
        │
        ├── eligibility.py       NHS National Framework rules
        ├── care_requirements.py DST domain → care package mapping
        ├── matching.py          Two-stage matching algorithm
        └── data/providers.json  6 seeded care providers
```

## Clinical Framework

- NHS National Framework for NHS Continuing Healthcare (2022)
- Decision Support Tool — July 2022 (12 domains, N/L/M/H/S/P levels)
- Eligibility rules: 1 Priority OR 2+ Severe → CHC Eligible
- Matching informed by primary research with Apollo Care Flintshire (CIW SIN-00012176-VSMD)

## For Demonstration

The form pre-loads with a sample dementia patient (Margaret Thompson).
Change any domain score and resubmit to see the system respond dynamically.

Providers included:
- Apollo Care Flintshire (CIW Good) — Wales
- Solihull Community Care Services (CQC Good) — West Midlands
- Midland Complex Care (CQC Outstanding) — West Midlands
- Brindleyplace Nursing Home (CQC Good) — Birmingham
- Moseley Mental Health Support (CQC Good) — Birmingham
- West Midlands Palliative Care (CQC Outstanding, FULL) — Solihull
