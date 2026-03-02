# Kalkulátor stavebných materiálov

Webová aplikácia na kalkuláciu materiálov pre cesty, chodníky a parkoviská.

## Spustenie

### Backend (Python FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend beží na: http://localhost:8000
API dokumentácia: http://localhost:8000/docs

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend beží na: http://localhost:5173

## Materiály a ceny

| Materiál  | Hustota (t/m³) | Cena (€/t) |
|-----------|---------------|------------|
| Štrk      | 1,80          | 12         |
| Drť       | 1,90          | 15         |
| Piesok    | 1,60          | 8          |
| Betón     | 2,40          | 120        |
| Asfalt    | 2,30          | 85         |
| Recyklát  | 1,70          | 6          |

## Funkcie

- Výber typu stavby (cesta, chodník, parkovisko)
- Zadanie rozmerov (dĺžka × šírka)
- Ľubovoľný počet vrstiev s materiálom a hrúbkou
- Výpočet objemu (m³), hmotnosti (t) a ceny (€) pre každú vrstvu
- Celkový súhrn projektu
- Export výsledkov do PDF
