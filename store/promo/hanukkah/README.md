# פרסומת חנוכה · דיל סיטי

| קובץ | למה |
| --- | --- |
| `hanukkah-story-1080x1920.mp4` | סטטוס בוואטסאפ, סטורי באינסטגרם ופייסבוק, טיקטוק, Reels, Shorts |
| `hanukkah-square-1080x1080.mp4` | פוסט בפיד (אינסטגרם, פייסבוק) |
| `hanukkah-story-1080x1920.jpg` | תמונת סטורי |
| `hanukkah-post-1080x1080.jpg` | תמונה לפוסט או לקבוצות וואטסאפ |
| `story-ad-1080x1920.mp4`, `story-ad-1080x1080.mp4` | פרסומת עם סיפור (24 שניות), לאורך ובריבוע |
| `story-ad-1080x1920.jpg`, `story-ad-1080x1080.jpg` | תמונת הסיום של פרסומת הסיפור |

17 שניות עם מוזיקה מקורית: מדליקים את החנוכייה, הסביבון נופל על ג׳ ("לוקחים את כל הקופה"), הלוח של המשחק בטלפון, ובסוף הלוגו, "חג אורים שמח!", כפתור "שחקו עכשיו" והכתובת.

**פרסומת הסיפור:** בערב חנוכה מישהו שמע שדיל סיטי הגיע לחנות המשחקים. הוא נכנס, אבל המדף ריק ("אזל מהמלאי!"). פתאום יש לו רעיון: הוא מחפש "דיל סיטי" בחנות האפליקציות, רואה "משחק לכל המשפחה", מתקין, והכל זורם. בסוף כל המשפחה משחקת ("דיל סיטי – תמיד במלאי!"), ואחרי זה הלוגו וכפתור "שחקו עכשיו". חנות האפליקציות בסרטון כללית, בלי סמל של גוגל או של אפל.

## בנייה מחדש

```bash
cd store/promo/hanukkah/src
python3 -m http.server 8766 &          # מגיש את התיקייה
python3 audio.py hanukkah.wav          # הפסקול
node render.mjs 1080 1920 ../hanukkah-story-1080x1920.mp4 hanukkah.wav ../hanukkah-story-1080x1920.jpg
node render.mjs 1080 1080 ../hanukkah-square-1080x1080.mp4 hanukkah.wav ../hanukkah-post-1080x1080.jpg
python3 story_audio.py story.wav
PAGE=story node render.mjs 1080 1920 ../story-ad-1080x1920.mp4 story.wav ../story-ad-1080x1920.jpg
PAGE=story node render.mjs 1080 1080 ../story-ad-1080x1080.mp4 story.wav ../story-ad-1080x1080.jpg
```

הטקסטים נמצאים ב-`src/hanukkah.html` וב-`src/story.html` (חיפוש לפי `headline(` ו-`'sub'`).
