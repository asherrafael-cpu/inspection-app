import { NextRequest, NextResponse } from "next/server";
import { StructuredReport } from "@/types/inspection";
import { formatDate, formatCurrency } from "@/lib/utils";

const URGENCY_LABELS = { CRITICAL: "קריטי", URGENT: "דחוף", ROUTINE: "שגרתי" };

export async function POST(req: NextRequest) {
  try {
    const {
      report,
      buildingName,
      inspectorName,
    }: {
      report: StructuredReport;
      reportId?: string;
      buildingName?: string;
      inspectorName?: string;
    } = await req.json();

    // Dynamically import jsPDF (server-side only)
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    // Page dimensions
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let y = margin;

    // Colors
    const brandBlue: [number, number, number] = [27, 58, 107];
    const white: [number, number, number] = [255, 255, 255];
    const gray100: [number, number, number] = [248, 250, 252];
    const gray600: [number, number, number] = [75, 85, 99];
    const red: [number, number, number] = [220, 38, 38];
    const orange: [number, number, number] = [234, 88, 12];
    const blue: [number, number, number] = [37, 99, 235];
    const redBg: [number, number, number] = [254, 242, 242];
    const orangeBg: [number, number, number] = [255, 247, 237];
    const blueBg: [number, number, number] = [239, 246, 255];

    // Helper: draw a filled rectangle
    const fillRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: [number, number, number]
    ) => {
      doc.setFillColor(...color);
      doc.rect(x, y, w, h, "F");
    };

    // Helper: add text (LTR - Hebrew characters will render via Unicode)
    const addText = (
      text: string,
      x: number,
      y: number,
      size: number,
      color: [number, number, number] = [0, 0, 0],
      align: "left" | "center" | "right" = "right"
    ) => {
      doc.setFontSize(size);
      doc.setTextColor(...color);
      doc.text(text, x, y, { align });
    };

    // Helper: check and add new page
    const checkPage = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
    };

    // ─── HEADER ──────────────────────────────────────────
    fillRect(0, 0, pageWidth, 35, brandBlue);

    addText("שובל פרימיום AI", pageWidth - margin, 12, 18, white, "right");
    addText("מערכת ניהול מתחמים חכמה", pageWidth - margin, 20, 9, [
      180, 195, 220,
    ], "right");
    addText(formatDate(new Date()), margin, 20, 9, [180, 195, 220], "left");

    y = 45;

    // ─── REPORT TITLE ─────────────────────────────────────
    addText(report.reportTitle, pageWidth - margin, y, 15, brandBlue, "right");
    y += 7;

    if (buildingName) {
      addText(`בניין: ${buildingName}`, pageWidth - margin, y, 10, gray600, "right");
      y += 5;
    }
    if (inspectorName) {
      addText(`מפקח: ${inspectorName}`, pageWidth - margin, y, 10, gray600, "right");
      y += 5;
    }

    y += 3;

    // Summary box
    fillRect(margin, y, contentWidth, 16, gray100);
    doc.setDrawColor(220, 220, 220);
    doc.rect(margin, y, contentWidth, 16, "S");
    addText(report.summary, pageWidth - margin - 3, y + 10, 9, gray600, "right");
    y += 20;

    // ─── STATS ROW ────────────────────────────────────────
    const statW = contentWidth / 3 - 2;

    const drawStat = (
      label: string,
      count: number,
      x: number,
      bg: [number, number, number],
      color: [number, number, number]
    ) => {
      fillRect(x, y, statW, 22, bg);
      doc.setDrawColor(...color);
      doc.rect(x, y, statW, 22, "S");
      addText(String(count), x + statW / 2, y + 11, 16, color, "center");
      addText(label, x + statW / 2, y + 19, 7, color, "center");
    };

    drawStat("קריטי", report.criticalCount, margin, redBg, red);
    drawStat("דחוף", report.urgentCount, margin + statW + 3, orangeBg, orange);
    drawStat("שגרתי", report.routineCount, margin + (statW + 3) * 2, blueBg, blue);

    y += 28;

    // ─── DEFECTS ──────────────────────────────────────────
    const sections: Array<{
      title: string;
      defects: StructuredReport["defects"];
      bg: [number, number, number];
      color: [number, number, number];
      headerBg: [number, number, number];
    }> = [];

    const criticalDefects = report.defects.filter(
      (d) => d.urgency === "CRITICAL"
    );
    const urgentDefects = report.defects.filter((d) => d.urgency === "URGENT");
    const routineDefects = report.defects.filter(
      (d) => d.urgency === "ROUTINE"
    );

    if (criticalDefects.length)
      sections.push({
        title: "ממצאים קריטיים - טיפול מיידי",
        defects: criticalDefects,
        bg: redBg,
        color: red,
        headerBg: [254, 226, 226],
      });
    if (urgentDefects.length)
      sections.push({
        title: "ממצאים דחופים - טיפול תוך 24 שעות",
        defects: urgentDefects,
        bg: orangeBg,
        color: orange,
        headerBg: [254, 243, 199],
      });
    if (routineDefects.length)
      sections.push({
        title: "תחזוקה שוטפת",
        defects: routineDefects,
        bg: blueBg,
        color: blue,
        headerBg: [219, 234, 254],
      });

    for (const section of sections) {
      checkPage(25);

      // Section header
      fillRect(margin, y, contentWidth, 10, section.headerBg);
      doc.setDrawColor(...section.color);
      doc.rect(margin, y, contentWidth, 10, "S");
      addText(
        `${section.title} (${section.defects.length})`,
        pageWidth - margin - 3,
        y + 7,
        10,
        section.color,
        "right"
      );
      y += 13;

      for (const defect of section.defects) {
        const estimatedLines = Math.ceil(
          (defect.description.length + defect.recommendedAction.length) / 60
        );
        const rowHeight = 8 + estimatedLines * 5;
        checkPage(rowHeight + 4);

        fillRect(margin, y, contentWidth, rowHeight, section.bg);
        doc.setDrawColor(230, 230, 230);
        doc.rect(margin, y, contentWidth, rowHeight, "S");

        // Location + urgency badge
        addText(defect.location, pageWidth - margin - 3, y + 5.5, 9, [
          30, 30, 30,
        ], "right");

        const badgeLabel = URGENCY_LABELS[defect.urgency];
        doc.setFontSize(7);
        doc.setTextColor(...section.color);
        const badgeX = margin + 3;
        doc.text(`[${badgeLabel}]`, badgeX, y + 5.5);

        // Description
        const descLines = doc.splitTextToSize(defect.description, contentWidth - 10);
        addText(descLines.join("\n"), pageWidth - margin - 3, y + 11, 8, gray600, "right");

        // Action
        const actionLines = doc.splitTextToSize(
          `פעולה: ${defect.recommendedAction}`,
          contentWidth - 10
        );
        const actionY = y + 11 + descLines.length * 4.5;
        addText(actionLines.join("\n"), pageWidth - margin - 3, actionY, 7.5, [
          80, 80, 80,
        ], "right");

        // Cost
        if (defect.estimatedCost) {
          addText(
            formatCurrency(defect.estimatedCost),
            margin + 3,
            actionY,
            8,
            section.color,
            "left"
          );
        }

        y += rowHeight + 3;
      }

      y += 5;
    }

    // ─── FOOTER ──────────────────────────────────────────
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      fillRect(0, pageHeight - 10, pageWidth, 10, [245, 245, 245]);
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text(`עמוד ${i} מתוך ${totalPages}`, pageWidth / 2, pageHeight - 4, {
        align: "center",
      });
      doc.text("נוצר על ידי שובל פרימיום AI", margin, pageHeight - 4);
      doc.text(formatDate(new Date()), pageWidth - margin, pageHeight - 4, {
        align: "right",
      });
    }

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="inspection-report-${Date.now()}.pdf"`,
      },
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "שגיאה ביצירת ה-PDF" },
      { status: 500 }
    );
  }
}
