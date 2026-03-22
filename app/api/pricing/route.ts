import { NextRequest, NextResponse } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { PRICING_SYSTEM_PROMPT, PRICING_TOOL_SCHEMA } from "@/lib/prompts/pricing";
import { QuoteAnalysisResult, ServiceCategory } from "@/types/pricing";

export async function POST(req: NextRequest) {
  try {
    const {
      serviceCategory,
      quotedAmount,
      details,
      supplierName,
      buildingId,
    }: {
      serviceCategory: ServiceCategory;
      quotedAmount: number;
      details?: string;
      supplierName?: string;
      buildingId?: string;
    } = await req.json();

    const SERVICE_LABELS: Record<ServiceCategory, string> = {
      CLEANING: "ניקיון",
      ELECTRICAL: "חשמל",
      ELEVATOR: "מעלית",
      SPARE_PARTS: "חלקי חילוף",
      PLUMBING: "אינסטלציה",
      GARDENING: "גינון",
      SECURITY: "אבטחה",
      PEST_CONTROL: "הדברה",
    };

    const userMessage = `
קטגוריה: ${SERVICE_LABELS[serviceCategory]}
מחיר מוצע: ${quotedAmount.toLocaleString("he-IL")} ₪
${supplierName ? `ספק: ${supplierName}` : ""}
${details ? `פרטים נוספים: ${details}` : ""}

האם המחיר הגון? נתח בהשוואה לשוק 2026.
`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: PRICING_SYSTEM_PROMPT,
      tools: [PRICING_TOOL_SCHEMA],
      tool_choice: { type: "tool", name: "analyze_price_quote" },
      messages: [{ role: "user", content: userMessage }],
    });

    const toolUse = response.content.find((c) => c.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      throw new Error("לא התקבלה תשובה מובנית");
    }

    const result = toolUse.input as QuoteAnalysisResult;

    // Save to DB if buildingId provided
    if (buildingId) {
      await prisma.quoteAnalysis.create({
        data: {
          buildingId,
          serviceCategory,
          supplierName,
          quotedAmount,
          marketMin: result.marketMin,
          marketMax: result.marketMax,
          marketAverage: result.marketAverage,
          verdict: result.verdict,
          percentageDeviation: result.percentageDeviation,
          claudeExplanation: result.explanation,
        },
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Pricing error:", error);
    return NextResponse.json(
      { error: "שגיאה בניתוח המחיר" },
      { status: 500 }
    );
  }
}
