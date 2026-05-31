# AGENTS.md — Developer Handover Guide

This document is designed for AI agents and developer-focused systems working on this codebase. It provides a complete map of the codebase, explains the mathematical and architectural mechanisms, and outlines routes for future enhancements.

---

## 1. Codebase Architecture

```
tamil-calendar-recipes/
├── backend/
│   ├── app/
│   │   ├── database.py       # SQLAlchemy engine, session manager
│   │   ├── models.py         # SQLAlchemy ORM declarations
│   │   ├── schemas.py        # Pydantic schemas (validation/responses)
│   │   ├── panchangam.py     # Pure-python astronomical Sun/Moon calculations
│   │   ├── transcription.py  # Audio transcription endpoint integration (Whisper/STT)
│   │   ├── llm_parser.py     # Entity extraction (Gemini REST client / local fallback)
│   │   └── main.py           # FastAPI routes, Event caching, CORS middleware
│   ├── tests/
│   │   ├── test_panchangam.py# Unit tests for Moon phases (Amavasai/Pournami/Ekadasi)
│   │   └── test_parser.py    # Unit tests for text-ingestion recipes extraction
│   └── requirements.txt      # Python backend packages
└── frontend/
    ├── src/
    │   ├── components/       # Visual components
    │   │   ├── AudioRecorder.jsx # Voice recorder component using MediaRecorder API
    │   │   ├── CalendarView.jsx  # Color-coded visual Panchangam month calendar
    │   │   ├── DailyRecipe.jsx   # Cooking checklist matching today's event rules
    │   │   ├── NoteInput.jsx     # Tabbed note creator supporting Text & Audio
    │   │   └── RecipeList.jsx    # Mapped recipe list catalog
    │   ├── App.jsx           # Main layout dashboard
    │   ├── api.js            # Client-side API request functions
    │   └── index.css         # PostCSS Tailwind CSS v3 global styling
    ├── package.json          # Node dependencies
    ├── postcss.config.js     # PostCSS configurations
    ├── tailwind.config.js    # Tailwind configuration scan rules
    └── vite.config.js        # Vite config with API proxy definitions
```

---

## 2. Core Mechanics & Mathematical Specifications

### A. Astronomical Panchangam Engine ([panchangam.py](file:///Users/ram/Documents/projects/tamil-calendar-recipes/backend/app/panchangam.py))
To avoid external scraping or paid planetary APIs, the backend computes moon phase longitudes directly.
1. **Julian Centuries ($T$)**: Given a date evaluated at local sunrise in Chennai (06:00 IST / 00:30 UTC):
   $$JD = \text{Gregorian-to-Julian Date}$$
   $$T = \frac{JD - 2451545.0}{36525}$$
2. **Sun Ecliptic Longitude ($\lambda_{sun}$)**:
   - Sun's mean anomaly ($g$): $357.52911 + 35999.05029T - 0.0001537T^2$ (degrees).
   - Sun's mean longitude ($L$): $280.46646 + 36000.76983T + 0.0003032T^2$ (degrees).
   - Sun's Equation of Center ($C$): Accounted for using first three sin terms of $g$.
   - True Longitude: $\lambda_{sun} = (L + C) \pmod{360}$.
3. **Moon Ecliptic Longitude ($\lambda_{moon}$)**:
   - Moon's mean longitude ($L'$): $218.3164477 + 481267.88123421T - 0.0015786T^2$.
   - Moon's mean anomaly ($M$): $134.9633964 + 477198.8675055T + 0.0087414T^2$.
   - Moon's mean elongation ($D$): $297.8501921 + 445267.1114034T - 0.0018819T^2$.
   - Principal perturbations: Corrected using Brown's lunar theory terms (including *evection*, *variation*, and *annual equation*).
   - True Longitude: $\lambda_{moon} = (L' + \sum \text{perturbations}) \pmod{360}$.
4. **Tithi Extraction**:
   $$\text{Tithi} = \left\lfloor \frac{(\lambda_{moon} - \lambda_{sun}) \pmod{360}}{12} \right\rfloor + 1$$
   - Maps 1–15 to Shukla Paksha (waxing) and 16–30 to Krishna Paksha (waning).
   - Auspicious events checked: `Amavasai` (30), `Pournami` (15), `Ekadasi` (11, 26), `Pradosham` (13, 28), `Shasti` (6, 21), `Sankatahara Chaturthi` (19).
5. **Nakshatram Extraction**:
   $$\text{Nakshatra} = \left\lfloor \frac{\lambda_{moon}}{13.33333} \right\rfloor + 1$$
   - Maps to 27 Nakshatrams. `Krithigai` corresponds to index 3 (Krittika).

### B. SQLite Caching Strategy ([main.py](file:///Users/ram/Documents/projects/tamil-calendar-recipes/backend/app/main.py))
To minimize CPU calculations, computed Panchangam data is cached in the `event_cache` table. When a calendar date is requested:
1. Check the DB for an existing `EventCache` record.
2. If found, deserialize `special_days` and return.
3. If not found, compute using `panchangam.py`, write to cache, and return.

### C. Smart Natural Language Parsing ([llm_parser.py](file:///Users/ram/Documents/projects/tamil-calendar-recipes/backend/app/llm_parser.py))
1. **Gemini 1.5 REST Parser**: Invokes standard Gemini REST model payloads with JSON schemas using native Python `urllib.request`.
2. **Local Fallback Extractor**: Uses regex heuristics to identify events, extract recipes, and isolate ingredients (splitting on `,`, `and`, etc.) if `GEMINI_API_KEY` is empty.

---

## 3. Extension Paths & Future Enhancements

Next agents or developers should focus on the following high-priority enhancements:

### A. True Solar Sunrise Computations
Currently, Sunrise in Chennai is fixed at 06:00 IST (00:30 UTC). 
- **Implementation**: Integrate the **Sunrise Equation** inside `panchangam.py` to calculate exact sunrise times for Chennai coordinates (Latitude: `13.0827`, Longitude: `80.2707`) throughout the year. This ensures accurate boundary crossings when Tithis transition close to dawn.

### B. Audio File Conversion Support (`ffmpeg`)
Browsers record audio as `audio/webm` (Opus-encoded codec). While OpenAI Whisper accepts webm directly, some API configurations require standard WAV formats.
- **Implementation**: Add `pydub` or `ffmpeg-python` in the backend to convert uploaded WebM byte streams to standard single-channel 16kHz WAV format prior to transcription.

### C. Database Schema Migrations (Alembic)
Currently, database models are initialized on app startup via `Base.metadata.create_all()`.
- **Implementation**: Initialize **Alembic** in the `backend/` directory to manage future schema updates, such as adding customizable user timezone columns or multi-recipe mappings.

### D. User Custom Occasion Rules
At present, events are matched against predefined keywords in the code.
- **Implementation**: Add an API route `POST /api/rules/custom` and a table schema permitting users to define customized recurring rules (e.g. mapping "Sravana Shukravaram" or individual birth-star/Nakshatra combinations).

---

## 4. Run Scripts
- **Backend**:
  ```bash
  cd backend
  source venv/bin/activate
  uvicorn app.main:app --reload --port 8000
  ```
- **Frontend**:
  ```bash
  cd frontend
  npm run dev
  ```
- **Tests**:
  ```bash
  python3 backend/tests/test_panchangam.py
  python3 backend/tests/test_parser.py
  ```
