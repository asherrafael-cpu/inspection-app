import { NextRequest, NextResponse } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { INSPECTION_SYSTEM_PROMPT, INSPECTION_TOOL_SCHEMA } from "@/lib/prompts/inspection";
import { StructuredReport } from "@/types/inspection";

export async function POST(req: NextRequest) {
  try {
    const { buildingId, inspectorName, rawNotes, defects } = await req.json();

    // Build the user message from raw input
    const userMessage = `
בדיקת בניין - ${new Date().toLocaleDateString("he-IL")}
מפקח: ${inspectorName || "לא צוין"}

ממצאים גולמיים:
${rawNotes || ""}

${
  defects && defects.length > 0
    ? `ממצאים מפורטים:
${defects
  .map(
    (d: { location: string; description: string }, i: number) =>
      `${i + 1}. מיקום: ${d.location}\n   תיאור: ${d.description}`
  )
  .join("\n")}`
    : ""
}

אנא ייצר דוח מקצועי מסווג לפי דחיפות.
`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: INSPECTION_SYSTEM_PROMPT,
      tools: [INSPECTION_TOOL_SCHEMA],
      tool_choice: { type: "tool", name: "create_inspection_report" },
      messages: [{ role: "user", content: userMessage }],
    });

    // Extract tool use result
    const toolUse = response.content.find((c) => c.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      throw new Error("לא התקבלה תשובה מובנית מהמערכת");
    }

    const report = toolUse.input as StructuredReport;

    // Save to database if buildingId provided
    let reportId: string | undefined;
    if (buildingId) {
      const savedReport = await prisma.inspectionReport.create({
        data: {
          buildingId,
          inspectorName: inspectorName || "לא צוין",
          rawNotes: rawNotes || "",
          reportJson: JSON.stringify(report),
          defects: {
            create: report.defects.map((d) => ({
              location: d.location,
              description: d.description,
              urgency: d.urgency as "CRITICAL" | "URGENT" | "ROUTINE",
              recommendedAction: d.recommendedAction || "",
              estimatedCost: d.estimatedCost,
            })),
          },
        },
      });
      reportId = savedReport.id;
    }

    return NextResponse.json({ reportId, report });
  } catch (error) {
    console.error("Inspection generate error:", error);
    return NextResponse.json(
      { error: "שגיאה ביצירת הדוח. אנא נסה שוב." },
      { status: 500 }
    );
  }
}
