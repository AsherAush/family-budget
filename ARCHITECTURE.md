# Architecture (SOLID)

## Backend (`backend/app/`)
- `main.py` — composition root only: config, DB init, middleware, routers.
- `core/` — `config.py` (env settings), `database.py` (engine/session), `security.py` (bcrypt + JWT).
- `domain/` — `models.py` (ORM), `schemas.py` (Pydantic in/out). No logic.
- `repositories/` — all SQLAlchemy queries. Services/routers depend on these
  small interfaces, never on the ORM directly (DIP).
- `services/` — business logic, framework-free and unit-testable:
  `categorize.py` (Excel category/subcategory rules), `parsing.py`
  (amounts/dates/bank PDF/Excel/CSV/invoice OCR text), `imports.py`
  (bank/invoice use-cases), `reports.py` (monthly/annual/balance math).
- `routers/` — thin HTTP layer per resource: `auth`, `transactions`,
  `imports`, `balance`. Parse request -> call service/repository -> respond.

Each module has one reason to change (SRP). New import formats or
categorization rules extend services without touching routers (OCP).

## Frontend (`frontend/src/`)
- `api/` — HTTP client + endpoint services. Components never call fetch.
- `hooks/` — state/data hooks (auth, month data, annual, balance).
- `components/` — presentational components, props in / callbacks out.
- `utils/` — formatting helpers.
- `App.jsx` — thin composition/orchestration only.

## Tests
`backend/tests/` — categorize unit tests + full API flow test.
Run: `cd backend && python -m pytest tests/ -q`
