# פרסומת חנוכה · דיל סיטי

| קובץ | למה |
| --- | --- |
| `hanukkah-story-1080x1920.mp4` | סטטוס בוואטסאפ, סטורי באינסטגרם ופייסבוק, טיקטוק, Reels, Shorts |
| `hanukkah-square-1080x1080.mp4` | פוסט בפיד (אינסטגרם, פייסבוק) |
| `hanukkah-story-1080x1920.jpg` | תמונת סטורי |
| `hanukkah-post-1080x1080.jpg` | תמונה לפוסט או לקבוצות וואטסאפ |

17 שניות עם מוזיקה מקורית: מדליקים את החנוכייה, הסביבון נופל על ג׳ ("לוקחים את כל הקופה"), הלוח של המשחק בטלפון, ובסוף הלוגו, "חג אורים שמח!", כפתור "שחקו עכשיו" והכתובת.

## בנייה מחדש

```bash
cd store/promo/hanukkah/src
python3 -m http.server 8766 &          # מגיש את התיקייה
python3 audio.py hanukkah.wav          # הפסקול
node render.mjs 1080 1920 ../hanukkah-story-1080x1920.mp4 hanukkah.wav ../hanukkah-story-1080x1920.jpg
node render.mjs 1080 1080 ../hanukkah-square-1080x1080.mp4 hanukkah.wav ../hanukkah-post-1080x1080.jpg
```

הטקסטים נמצאים ב-`src/hanukkah.html` (חיפוש לפי `headline(` ו-`'sub'`).
