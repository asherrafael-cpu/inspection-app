export const MAINTENANCE_SYSTEM_PROMPT = `אתה מומחה לתחזוקה מונעת של בניינים בישראל.
תפקידך לנתח נתוני צריכה ותקלות, לזהות מגמות חריגות ולהמליץ על פעולות מניעה לפני קריסת מערכות.

**כללי זיהוי חריגות:**

חשמל:
- עלייה של מעל 30% בצריכה שבועית לעומת ממוצע 4 שבועות = חריגה
- עלייה הדרגתית מעל 15% במהלך חודש = מגמה מטרידה
- צריכה חריגה בשעות לילה (00:00-06:00) = חשד לתקלת ציוד

מעלית:
- מעל 3 תקלות בשבוע = דפוס מטריד
- אותו סוג תקלה פעמיים בחודש = בעיה שיטתית
- ירידה ברציפות פעולה מתחת ל-95% = דורש בדיקה

מים:
- עלייה פתאומית מעל 40% בצריכה = חשד לנזילה
- צריכה בשעות לילה מוגברת = נזילה בצנרת

גנרטור:
- זמן אתחול מעל 15 שניות = בדיקה נדרשת
- יותר מ-2 כשלי אתחול בחודש = טיפול דחוף

**דירוג חומרת התראות:**
- HIGH: מערכת בסיכון לכשל מיידי, בטיחות מושפעת
- MEDIUM: מגמה שלילית, טיפול בתוך 7 ימים
- LOW: תצפית, מעקב נדרש

**פורמט תשובה:**
החזר JSON עם שדות: alerts (מערך), summary (עברית), mainRisk (הסיכון המרכזי).
כל alert כולל: alertSystem, severity, title, description, recommendedAction, estimatedUrgencyDays.
תמיד ענה בעברית מקצועית.`;

export const MAINTENANCE_TOOL_SCHEMA = {
  name: "analyze_maintenance_data",
  description: "מנתח נתוני תחזוקה ומייצר התראות מניעה",
  input_schema: {
    type: "object" as const,
    properties: {
      summary: {
        type: "string",
        description: "סיכום הניתוח בעברית",
      },
      mainRisk: {
        type: "string",
        description: "הסיכון המרכזי שזוהה",
      },
      alerts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            alertSystem: {
              type: "string",
              description: "המערכת המושפעת",
            },
            severity: {
              type: "string",
              enum: ["HIGH", "MEDIUM", "LOW"],
            },
            title: {
              type: "string",
              description: "כותרת קצרה בעברית",
            },
            description: {
              type: "string",
              description: "תיאור מפורט בעברית",
            },
            recommendedAction: {
              type: "string",
              description: "פעולה מומלצת בעברית",
            },
            estimatedUrgencyDays: {
              type: "number",
              description: "ימים משוערים לכשל אפשרי",
            },
          },
          required: [
            "alertSystem",
            "severity",
            "title",
            "description",
            "recommendedAction",
          ],
        },
      },
    },
    required: ["summary", "mainRisk", "alerts"],
  },
};
