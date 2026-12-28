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
One thing per file, named after what it does — no giant files.
- `App.jsx` — thin composition root only; page routing in
  `components/PageRouter.jsx`, navigation state in
  `hooks/usePageNavigation.js`, cross-page actions in
  `hooks/useBudgetActions.js`.
- `api/` — `client.js` (HTTP/auth) + `services.js` (endpoint services).
  Components never call fetch.
- `hooks/` — one hook per file: auth, theme, toasts, month data,
  monthly extras, annual, balance, count-up, navigation, actions.
- `pages/` — one file per page (home, monthly, insights, planning,
  annual, balance, settings). Home pieces live in `pages/home/`
  (Greeting, BalanceHero, MiniKpis, QuickActions, QuickExpense,
  InsightChips, BudgetAlerts, HomeDonut, RecentTransactions).
- `components/` — presentational components, props in / callbacks out.
  Transactions pieces in `components/transactions/` (search bar, row,
  edit modal, filter hook).
- `components/icons/` — modern SVG icons, one icon per file
  (`HomeIcon.jsx`, `WalletIcon.jsx`, ...), `Icon.jsx` registry
  (`<Icon name="wallet"/>`), `CategoryIcon.jsx` for categories.
  No emojis in the UI; category/type/page icon fields in
  `domain/constants.js` are icon keys.
- `domain/constants.js` — category structure, type/page metadata, palette.
- Styling: **styled-components, zero CSS files.** `theme/themes.js` holds
  the 5 theme objects (light Google-clean default, dark Apple, ocean,
  sunset, forest); `theme/AppThemeProvider.jsx` wires ThemeProvider +
  `theme/GlobalStyle.js` (reset, Heebo, Hebrew-safe typography).
  Shared primitives in `components/ui/` (Button, Card, Input/fields,
  Chip, custom Select dropdown, ProgressBar, Dot, text, layout).
  Every component/page keeps its styled definitions in a sibling
  `*.styles.js` next to it (e.g. `Header.jsx` + `Header.styles.js`);
  dynamic colors/sizes flow through `$transient` props. Delete a
  component and its styles go with it — no dead classes.
- `utils/format.js` — money/date formatting helpers.

## Tests
`backend/tests/` — categorize unit tests + full API flow test.
Run: `cd backend && python -m pytest tests/ -q`
