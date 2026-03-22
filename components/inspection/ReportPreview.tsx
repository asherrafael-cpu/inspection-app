"use client";

import { StructuredReport } from "@/types/inspection";
import { UrgencyBadge } from "./UrgencyBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, AlertTriangle, Clock, Wrench } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useState } from "react";

interface ReportPreviewProps {
  report: StructuredReport;
  reportId?: string;
  buildingName?: string;
  inspectorName?: string;
}

export function ReportPreview({
  report,
  reportId,
  buildingName,
  inspectorName,
}: ReportPreviewProps) {
  const [downloading, setDownloading] = useState(false);

  const critical = report.defects.filter((d) => d.urgency === "CRITICAL");
  const urgent = report.defects.filter((d) => d.urgency === "URGENT");
  const routine = report.defects.filter((d) => d.urgency === "ROUTINE");

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const res = await fetch("/api/inspection/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report, reportId, buildingName, inspectorName }),
      });
      if (!res.ok) throw new Error("שגיאה ביצירת PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `דוח-סיור-${new Date().toLocaleDateString("he-IL").replace(/\//g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Report header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="bg-brand-blue/10 rounded-xl p-3">
                <FileText className="w-6 h-6 text-brand-blue" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-gray-900">
                  {report.reportTitle}
                </h2>
                <p className="text-sm text-gray-500">{report.summary}</p>
              </div>
            </div>
            <Button
              onClick={handleDownloadPDF}
              loading={downloading}
              className="flex-shrink-0"
            >
              <Download className="w-4 h-4" />
              הורד PDF
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="bg-red-50 rounded-lg p-3 text-center border border-red-100">
              <div className="text-2xl font-bold text-red-600">
                {report.criticalCount}
              </div>
              <div className="text-xs text-red-500 font-medium mt-0.5 flex items-center justify-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                קריטי
              </div>
            </div>
            <div className="bg-orange-50 rounded-lg p-3 text-center border border-orange-100">
              <div className="text-2xl font-bold text-orange-600">
                {report.urgentCount}
              </div>
              <div className="text-xs text-orange-500 font-medium mt-0.5 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                דחוף
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-100">
              <div className="text-2xl font-bold text-blue-600">
                {report.routineCount}
              </div>
              <div className="text-xs text-blue-500 font-medium mt-0.5 flex items-center justify-center gap-1">
                <Wrench className="w-3 h-3" />
                שגרתי
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Defect sections */}
      {critical.length > 0 && (
        <DefectSection
          title="ממצאים קריטיים - טיפול מיידי"
          defects={critical}
          urgency="CRITICAL"
          borderColor="border-red-300"
          headerBg="bg-red-50"
          headerText="text-red-700"
        />
      )}
      {urgent.length > 0 && (
        <DefectSection
          title="ממצאים דחופים - טיפול תוך 24 שעות"
          defects={urgent}
          urgency="URGENT"
          borderColor="border-orange-300"
          headerBg="bg-orange-50"
          headerText="text-orange-700"
        />
      )}
      {routine.length > 0 && (
        <DefectSection
          title="תחזוקה שוטפת"
          defects={routine}
          urgency="ROUTINE"
          borderColor="border-blue-300"
          headerBg="bg-blue-50"
          headerText="text-blue-700"
        />
      )}
    </div>
  );
}

function DefectSection({
  title,
  defects,
  urgency,
  borderColor,
  headerBg,
  headerText,
}: {
  title: string;
  defects: StructuredReport["defects"];
  urgency: "CRITICAL" | "URGENT" | "ROUTINE";
  borderColor: string;
  headerBg: string;
  headerText: string;
}) {
  return (
    <Card className={`border-2 ${borderColor}`}>
      <CardHeader className={`${headerBg} rounded-t-xl`}>
        <div className="flex items-center justify-between">
          <CardTitle className={headerText}>{title}</CardTitle>
          <span
            className={`text-sm font-bold ${headerText} bg-white/60 rounded-full px-2.5 py-0.5`}
          >
            {defects.length}
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-gray-100">
          {defects.map((defect, idx) => (
            <div key={idx} className="p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900">
                      {defect.location}
                    </span>
                    <UrgencyBadge urgency={urgency} size="sm" />
                  </div>
                  <p className="text-sm text-gray-600">{defect.description}</p>
                  <div className="flex items-start gap-1.5 text-sm text-gray-500">
                    <span className="font-medium flex-shrink-0">פעולה:</span>
                    <span>{defect.recommendedAction}</span>
                  </div>
                </div>
                {defect.estimatedCost && (
                  <div className="text-sm font-semibold text-gray-700 bg-gray-50 rounded-lg px-3 py-1.5 whitespace-nowrap">
                    {formatCurrency(defect.estimatedCost)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
