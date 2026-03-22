import { NextRequest, NextResponse } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { MAINTENANCE_SYSTEM_PROMPT, MAINTENANCE_TOOL_SCHEMA } from "@/lib/prompts/maintenance";
import { MaintenanceAnalysisResult, Reading } from "@/types/maintenance";

export async function POST(req: NextRequest) {
  try {
    const {
      buildingId,
      readings,
    }: { buildingId?: string; readings: Reading[] } = await req.json();

    // Group readings by type for analysis
    const readingsSummary = readings
      .map(
        (r) =>
          `${r.readingType}: ${r.value} ${r.unit} (${new Date(r.recordedAt).toLocaleDateString("he-IL")})`
      )
      .join("\n");

    const userMessage = `
נתוני ניטור בניין:
${readingsSummary}

נתח את הנתונים, זהה חריגות ומגמות, והמלץ על פעולות תחזוקה מונעת.
`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: MAINTENANCE_SYSTEM_PROMPT,
      tools: [MAINTENANCE_TOOL_SCHEMA],
      tool_choice: { type: "tool", name: "analyze_maintenance_data" },
      messages: [{ role: "user", content: userMessage }],
    });

    const toolUse = response.content.find((c) => c.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      throw new Error("לא התקבלה תשובה מובנית");
    }

    const result = toolUse.input as MaintenanceAnalysisResult;

    // Save alerts to DB if buildingId provided
    if (buildingId && result.alerts?.length > 0) {
      await prisma.maintenanceAlert.createMany({
        data: result.alerts.map((alert) => ({
          buildingId,
          alertSystem: alert.alertSystem,
          severity: alert.severity,
          title: alert.title,
          description: alert.description,
          recommendedAction: alert.recommendedAction,
          estimatedUrgencyDays: alert.estimatedUrgencyDays,
        })),
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Maintenance analyze error:", error);
    return NextResponse.json(
      { error: "שגיאה בניתוח הנתונים" },
      { status: 500 }
    );
  }
}
