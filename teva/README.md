# תיבה

אפליקציה בעברית (RTL מלא) לקריאה בתורה, תפילון, מצפן תפילה לכותל, לוח שנה עברי והקדשות.
קוד אחד ל-Android, ל-iPhone ולדפדפן: Expo (React Native) עם Expo Router.

## הרצה

```bash
cd teva
npm install
npx expo start          # סורקים את הקוד עם Expo Go, או: npx expo start --web
npm test                # בדיקות לחישובי המצפן, טקסט עברי וסנכרון מילים
npm run typecheck
```

המצפן וההקלטות עובדים במכשיר אמיתי. RTL מלא בטלפון נכנס לתוקף ב-development build (`npx expo run:android` / `run:ios` או `eas build --profile development`): הוא מוגדר בתוסף `expo-localization` (`forcesRTL`). ב-Expo Go ייתכן שיידרש רענון אחד אחרי ההפעלה הראשונה.

## מבנה

| תיקייה | מה יש בה |
| --- | --- |
| `src/app/(tabs)` | חמש הלשוניות: קריאה, תפילון, מצפן, לוח, פרופיל |
| `src/app` | מסכים נוספים: הקלטות (כולל סנכרון מילים), הקדשה, פרטיות ומחיקת חשבון |
| `src/components` | סרגל עליון, מגירה מימין, סרגל תחתון, גיליון תחתון, גלגלת בחירה, נגן, נרות |
| `src/lib` | ערכת צבעים, העדפות מקומיות, Hebcal (פרשות, מועדים, זמנים), Sefaria עם מטמון, גיאומטריית המצפן, Firebase |
| `src/data/prayers.ts` | נוסחי התפילות והברכות |

## מקורות נתונים

- **טקסט התנ״ך**: התורה, הנביאים, תהלים ואסתר כלולים באפליקציה (‏`src/data/tanakh`, כ-4MB, כל ספר נטען רק כשצריך), עם ניקוד וטעמים, ועובדים בלי רשת. המקור: Open Scriptures Hebrew Bible, על פי כתב יד לנינגרד (WLC), ברישיון CC BY 4.0 (הקרדיט מופיע במסך הפרטיות). כשיש כתיב וקרי מוצג הקרי המנוקד. לבנייה מחדש: `node scripts/build-tanakh.mjs <morphhb/wlc>`. ספרים אחרים נטענים מ-Sefaria ונשמרים במכשיר.
- **בחירת קריאה**: ״ספר״ הוא אחד מחמשת החומשים או ״מועדים״. בחומש אפשר לבחור כל אחת מ-54 הפרשות, עם העליות וההפטרה שלה, ומתאריך הקריאה הקרוב שלה.
- **פרשות, מועדים, עליות והפטרות**: `@hebcal/leyning`, עם הבחנה בין ארץ ישראל לחו״ל לפי העיר שנבחרה.
- **תאריכים עבריים וזמני היום**: `@hebcal/core`.
- **מצפן**: כיוון לפי great-circle bearing, מרחק לפי Haversine, אל הכותל ‎31.7767, 35.2345. כיוון הטלפון מ-`expo-location` (‏true heading כשזמין).

## Backend (Firebase)

בלי הגדרה האפליקציה עובדת במצב מקומי: העדפות, הקדשה והקלטות נשמרות במכשיר וההתחברות מוסתרת.

1. יוצרים פרויקט Firebase, מפעילים Authentication (ספק Google), Firestore ו-Storage.
2. מעתיקים את `.env.example` ל-`.env` וממלאים את הערכים ואת מזהי ה-OAuth של Google (web, iOS, Android).
3. מעלים את הכללים: `firebase deploy --only firestore:rules,storage` (הקבצים `firestore.rules`, `storage.rules`).

אוספים ב-Firestore:

| אוסף | שדות |
| --- | --- |
| `users/{uid}` | displayName, email, photoURL, tradition, location, readings, recordings, likesReceived, followers, following |
| `recordings/{id}` | uid, userName, ref (מזהה Sefaria של העלייה), refLabel, tradition, audioUrl, storagePath, wordTimings[] (שניות לכל מילה), likes |
| `recordings/{id}/likes/{uid}` | createdAt |
| `dedications/{id}` | uid, type, name, relation, parent |
| `follows/{follower_followed}` | follower, followed |

## מה עוד צריך לפני פרסום

- **הגהה של נוסחי התפילה** (`src/data/prayers.ts`) מול סידור מודפס של כל נוסח. שחרית, מנחה וערבית מקוצרות (בלי פסוקי דזמרה, ברכות קריאת שמע ותחנון), וההבדלים בין הנוסחים מכוסים רק בחלקם.
- **מסורות הקריאה**: חלוקת העליות היא זו של Hebcal (ברובה אשכנזית). הבחירה במסורת משפיעה כרגע על ההקלטות שמוצגות ועל נוסח התפילון.
- **כפתור טעמים**: ההעדפה `taamim` כבר קיימת ומשמשת להצגה; נשאר להוסיף את הכפתור לסרגל הכלים.
- כתובת פנייה למדיניות הפרטיות (`EXPO_PUBLIC_CONTACT_EMAIL`) ואייקון/מסך פתיחה של האפליקציה.
