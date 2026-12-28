# התקציב שלנו — Family Budget

מערכת תקציב משפחתי: React + FastAPI (Python) + PostgreSQL, הכול ב־Docker.
לוגין עם אימייל וסיסמה, כל משתמש רואה רק את הנתונים שלו.

## הרצה
```bash
cp .env.example .env   # וערוך סיסמאות
docker compose up --build
```
אז פתח http://localhost:5173 והירשם.
API docs: http://localhost:8000/docs

## מה יש
- הכנסות / הוצאות / חיסכונות לפי קטגוריות, סיכום חודשי ושיעור חיסכון
- ייבוא דף פירוט בנק/אשראי ב־CSV עם קטלוג אוטומטי לפי מילות מפתח
  (`backend/app/categorize.py` — שם מוסיפים חוקים)
- העלאת חשבונית: נשמרת, מוחזרת קטגוריה מוצעת. חיבור OCR/AI לחילוץ
  סכום ותאריך הוא השלב הבא, בתוך `POST /import/invoice`
- JWT auth, סיסמאות מגובבות (bcrypt), נתונים ב־Postgres עם volume

## פיתוח בלי Docker
Backend: `cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload`
(בלי DATABASE_URL עובד על SQLite מקומי)
Frontend: `cd frontend && npm install && npm run dev`
Tests: `cd backend && python -m pytest`

## מפת דרכים
הוצאות קבועות חוזרות · תקציב לקטגוריה עם התראות · מאזן נכסים/חובות ·
OCR לחשבוניות · ייבוא Excel ישן · גרפים שנתיים · גיבוי אוטומטי

## Windows
הכי פשוט: פתח את Docker Desktop, חכה שיהיה מוכן, ואז לחץ פעמיים על `start.bat`.
הוא יוצר `.env` אם חסר, מריץ `docker compose up --build -d` ופותח את האתר.
ידנית ב־CMD: `copy .env.example .env` (בווינדוס זה `copy`, לא `cp`).
לעדכון אחרי שינוי בקוד: `git pull`, ואז שוב `start.bat`.
