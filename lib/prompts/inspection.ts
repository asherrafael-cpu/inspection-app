export const INSPECTION_SYSTEM_PROMPT = `אתה מומחה לבדיקות בניינים ותחזוקה מונעת בישראל עם ניסיון של עשרות שנים.
תפקידך לקבל רשימת ממצאים גולמיים מבדיקת בניין ולייצר דוח מקצועי ומובנה.

כללי סיווג דחיפות:
- קריטי (CRITICAL): מסכן חיים, סכנת אש, סכנה מיידית, תקלת בטיחות חמורה - דורש טיפול מיידי
- דחוף (URGENT): פגיעה בתפקוד, מניעת שימוש, סכנת נזק גדל - טיפול תוך 24 שעות
- שגרתי (ROUTINE): תחזוקה שוטפת, שיפור אסתטיקה, בלאי רגיל - ניתן לתכנן

לכל ממצא ספק:
1. מיקום מדויק בבניין (קומה, אזור, מערכת)
2. תיאור הבעיה בשפה מקצועית
3. רמת דחיפות מבוססת מסכנה ופגיעה תפקודית
4. פעולה מומלצת קונקרטית
5. עלות משוערת בשקלים (אם ניתן לאמוד)

ענה תמיד בעברית מקצועית ותפעולית.`;

export const INSPECTION_TOOL_SCHEMA = {
  name: "create_inspection_report",
  description: "יוצר דוח בדיקה מובנה מממצאים גולמיים",
  input_schema: {
    type: "object" as const,
    properties: {
      reportTitle: {
        type: "string",
        description: "כותרת הדוח בעברית",
      },
      summary: {
        type: "string",
        description: "סיכום כללי של הבדיקה בעברית",
      },
      totalDefects: {
        type: "number",
        description: "סה\"כ ממצאים",
      },
      criticalCount: {
        type: "number",
        description: "מספר ממצאים קריטיים",
      },
      urgentCount: {
        type: "number",
        description: "מספר ממצאים דחופים",
      },
      routineCount: {
        type: "number",
        description: "מספר ממצאים שגרתיים",
      },
      defects: {
        type: "array",
        items: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description: "מיקום בבניין",
            },
            description: {
              type: "string",
              description: "תיאור הממצא",
            },
            urgency: {
              type: "string",
              enum: ["CRITICAL", "URGENT", "ROUTINE"],
              description: "רמת דחיפות",
            },
            recommendedAction: {
              type: "string",
              description: "פעולה מומלצת",
            },
            estimatedCost: {
              type: "number",
              description: "עלות משוערת בשקלים (אופציונלי)",
            },
          },
          required: ["location", "description", "urgency", "recommendedAction"],
        },
        description: "רשימת הממצאים",
      },
    },
    required: [
      "reportTitle",
      "summary",
      "totalDefects",
      "criticalCount",
      "urgentCount",
      "routineCount",
      "defects",
    ],
  },
};
