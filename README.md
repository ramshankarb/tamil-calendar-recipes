# Panchangam Reciper - Tamil Calendar Smart Recipe & Meal Planner

A modern full-stack web application designed to align culinary planning with the traditional Tamil calendar. Users can schedule recipes based on recurring dynamic Tamil calendar events (such as *Amavasai*, *Pournami*, *Ekadasi*, *Pradosham*, *Krithigai*, and *Shasti*) using simple speech (voice notes) or text notes. The system automatically calculates calendar alignments and surfaces mapped recipes on corresponding days.

---

## 🌟 Core Features

1. **Tamil Calendar (Panchangam) Engine:** Calculates Tithi, Nakshatram, and auspicious days at sunrise using astronomical solar/lunar algorithms.
2. **Auspicious Meal Planner:** Surfaces scheduled recipes dynamically when checking dates in the UI. Features interactive ingredient checklists for cooking.
3. **Multimodal Ingestion (Audio & Text):** Integrates audio voice recording and text notes to parse culinary schedules using LLMs.
4. **Smart Local Fallback Parser:** Uses advanced text matching and regular expression heuristics to extract structured recipes and scheduling rules out-of-the-box without requiring API keys.

---

## 📁 Repository Structure

```
tamil-calendar-recipes/
├── backend/
│   ├── app/
│   │   ├── database.py       # SQLite connection setup
│   │   ├── models.py         # SQLAlchemy tables (Recipes, Rules, EventCache)
│   │   ├── schemas.py        # Pydantic schemas for data validation
│   │   ├── panchangam.py     # Pure-python astronomical Tithi & Nakshatra calculations
│   │   ├── transcription.py  # Audio transcription client (Whisper / Local fallback)
│   │   ├── llm_parser.py     # Recipe extraction parser (Gemini REST / Local fallback)
│   │   └── main.py           # FastAPI routes & CORS configurations
│   ├── tests/
│   │   ├── test_panchangam.py# Tithi & Nakshatram math unit tests
│   │   └── test_parser.py    # Local notes parsing regex tests
│   └── requirements.txt      # Python dependencies
└── frontend/
    ├── src/
    │   ├── components/       # Dashboard UI widgets
    │   │   ├── AudioRecorder.jsx # Micro-visualizer audio recorder
    │   │   ├── CalendarView.jsx  # Monthly visual Panchangam calendar grid
    │   │   ├── DailyRecipe.jsx   # Selected day's meal prep checklist
    │   │   ├── NoteInput.jsx     # Note submission panel
    │   │   └── RecipeList.jsx    # Mapped rules catalog
    │   ├── App.jsx           # Obsidian dark-mode dashboard
    │   ├── api.js            # Client-side API request wrapper
    │   └── index.css         # Tailwind directives and scrollbar styles
    ├── index.html            # Favicon & Google font loader
    ├── package.json          # Node scripts and dependencies (React + Vite + Tailwind v3)
    ├── postcss.config.js     # PostCSS configurations for Tailwind v3
    ├── tailwind.config.js    # Scanning paths and font theme settings
    └── vite.config.js        # Vite configurations with reverse API proxies
```

---

## 💾 Database Schema

The SQLite database (`recipes.db`) consists of three primary tables:

1. **`recipes`**: Stores the dish name, instructions, and ingredients.
   - `id` (INTEGER, Primary Key)
   - `name` (VARCHAR)
   - `ingredients` (TEXT, JSON list of strings)
   - `instructions` (TEXT)
   - `created_at` (DATETIME)
2. **`rules`**: Bridges a recipe to a recurring Tamil calendar event.
   - `id` (INTEGER, Primary Key)
   - `recipe_id` (INTEGER, Foreign Key to `recipes.id`)
   - `event_name` (VARCHAR, e.g. "Amavasai", "Ekadasi")
   - `recurrence` (VARCHAR)
3. **`event_cache`**: Caches computed Panchangam data for calendar dates.
   - `id` (INTEGER, Primary Key)
   - `date` (VARCHAR, Unique Date string index)
   - `tithi` (VARCHAR)
   - `nakshatram` (VARCHAR)
   - `special_days` (TEXT, JSON list of strings)
   - `calculated_at` (DATETIME)

---

## 🚀 Setup & Launch Instructions

### Prerequisites
- Python 3.8+
- Node.js v18.10.0+
- npm or yarn

---

### Step 1: Run the Backend (FastAPI)

1. Open your terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend API will run at `http://localhost:8000`. You can inspect the Swagger API docs at `http://localhost:8000/docs`.

*Optional: If you want to use Google Gemini for advanced structured recipe extraction, set your API key in the shell before launching:*
```bash
export GEMINI_API_KEY="your-gemini-key"
```

---

### Step 2: Run the Frontend (React + Vite)

1. Open a new terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the UI at: `http://localhost:5173`. 
   Vite is configured to automatically proxy all requests starting with `/api` to the backend running on port `8000`.

---

## 🧪 Running Unit Tests

Automated test suites verify both the astronomical calculations and local extraction heuristics:

```bash
# Run Panchangam calendar math checks
python3 backend/tests/test_panchangam.py

# Run Text Note parsing checks
python3 backend/tests/test_parser.py
```
