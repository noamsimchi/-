# Gemini Yemot IVR

שרת IVR בעברית: מקבל שאלה משלוחת ימות המשיח, שולח אותה ל-Gemini, מייצר תשובת קול באמצעות Google Cloud Text-to-Speech, מעלה את קובץ השמע לימות המשיח ושומר היסטוריית שיחות ב-PostgreSQL כאשר `DATABASE_URL` מוגדר.

## פריסה ב-Render

1. ב-Render בחרו **New → Blueprint** וחברו את המאגר הזה.
2. Render יקרא את `render.yaml`, יתקין את התלויות ויפעיל את `npm start`.
3. הגדירו ב-Render את משתני הסביבה: `GEMINI_API_KEY`, `GOOGLE_CREDENTIALS_JSON`, `YEMOT_TOKEN` ו-`DATABASE_URL`.
4. בדקו שכתובת `/health` מחזירה `{"status":"ok"}`.

## משתני סביבה

- `GEMINI_API_KEY` – מפתח Gemini (חובה).
- `GEMINI_MODEL` – מודל Gemini; ברירת מחדל `gemini-2.5-flash`.
- `GOOGLE_VOICE` – קול Google TTS; ברירת מחדל `he-IL-Chirp3-HD-Orus`.
- `GOOGLE_CREDENTIALS_JSON` – פרטי Service Account של Google Cloud כ-JSON או Base64 של JSON.
- `YEMOT_TOKEN` – אסימון API של ימות המשיח.
- `DATABASE_URL` – כתובת PostgreSQL; בלעדיה היסטוריית השיחות כבויה.

יש להפעיל בפרויקט Google Cloud את Cloud Text-to-Speech API ולתת ל-Service Account הרשאה להשתמש בו. אין להעלות קובץ `.env` או מפתחות סודיים ל-GitHub.

## נקודות קצה

- `GET /health` – בדיקת תקינות.
- `GET או POST /ivr` – נקודת הכניסה לשלוחה. השאלה מתקבלת בפרמטר `QUESTION` או `question`.

## הרצה מקומית

```bash
npm install
cp .env.example .env
# מלאו את הערכים ב-.env
npm start
```

## חשוב לגבי שלוחת ימות המשיח

יש לוודא שהפרמטר `QUESTION` ופורמט הוראת ההשמעה `id_list_message` תואמים להגדרות השלוחה והחשבון שלכם. בדיקת `/health` מאשרת שהשרת פועל, אך אינה בודקת את תקינות מפתחות Google או ימות המשיח.