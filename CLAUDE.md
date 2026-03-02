# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload        # dev server on http://localhost:8000
```
Interactive API docs: `http://localhost:8000/docs`

### Frontend
```bash
cd frontend
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # production build
```

Both servers must run simultaneously — frontend fetches from `http://localhost:8000` (hardcoded in `CalculatorForm.jsx`).

## Architecture

### Backend (`backend/main.py`)
Single-file FastAPI app. All business logic lives here — no separate modules.

**Data layer** — two top-level dicts are the only "database":
- `MATERIALS` — key → `{density (t/m³), price (€/t), label}`. Updating prices or adding materials only requires editing this dict.
- `CONSTRUCTION_TYPES` — key → display label. Purely cosmetic; calculation logic is identical for all types.

**Calculation flow** (`POST /calculate`):
```
volume (m³) = length × width × (thickness_cm / 100)
weight (t)  = volume × density
price  (€)  = weight × price_per_tonne
```
Totals are sums of per-layer values. Rounding: volumes/weights to 3 decimal places, prices to 2.

**Endpoints:**
- `GET /materials` — returns list for frontend dropdowns
- `GET /construction-types` — returns list for frontend radio buttons
- `POST /calculate` — receives `CalculationRequest`, returns `CalculationResponse`

CORS is locked to `http://localhost:5173` only.

### Frontend (`frontend/src/`)
State machine in `App.jsx`: either `result === null` (show form) or `result` holds the API response (show results). No routing, no global state library.

**Component responsibilities:**
- `CalculatorForm` — owns all form state (construction type, dimensions, layers array). Fetches `/materials` and `/construction-types` on mount using `useState` with a callback (not `useEffect`). Submits to `/calculate` and calls `onResult(data)`.
- `LayerRow` — stateless, controlled by index-based callbacks from `CalculatorForm`.
- `Results` — receives the full `CalculationResponse` as `data` prop. Handles PDF generation inline using `jsPDF` + `jspdf-autotable`. `fmt()` helper formats numbers for Slovak locale (`sk-SK`).

### Known quirk
`CalculatorForm` uses `useState(() => { fetch... }, [])` to trigger the initial data load instead of `useEffect`. This works but is unconventional — treat it as `useEffect` when reasoning about the lifecycle.

### Tailwind
Dynamic class strings like `bg-${color}-50` are used in `Results.jsx` for the summary cards. Tailwind's JIT cannot statically detect these — if adding new colors, add them to the `safelist` in `tailwind.config.js`.
