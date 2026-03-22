"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import {
  MaintenanceAnalysisResult,
  MaintenanceAlert,
  Reading,
  ReadingType,
  READING_TYPE_LABELS,
  SEVERITY_LABELS,
} from "@/types/maintenance";
import {
  Bell,
  AlertTriangle,
  Plus,
  Trash2,
  Activity,
  ShieldAlert,
  Info,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ReadingInput {
  readingType: ReadingType;
  value: string;
  unit: string;
  date: string;
  notes: string;
}

const DEFAULT_UNITS: Record<ReadingType, string> = {
  ELECTRICITY_CONSUMPTION: 'קוט"ש',
  WATER_CONSUMPTION: 'מ"ק',
  ELEVATOR_FAULT_COUNT: "תקלות",
  ELEVATOR_CYCLES: "מחזורים",
  GENERATOR_RUNTIME: "שעות",
};

function AlertCard({ alert }: { alert: MaintenanceAlert }) {
  const severityConfig = {
    HIGH: {
      bg: "bg-red-50 border-red-200",
      badge: "bg-red-100 text-red-700",
      icon: <ShieldAlert className="w-5 h-5 text-red-600" />,
    },
    MEDIUM: {
      bg: "bg-orange-50 border-orange-200",
      badge: "bg-orange-100 text-orange-700",
      icon: <AlertTriangle className="w-5 h-5 text-orange-600" />,
    },
    LOW: {
      bg: "bg-blue-50 border-blue-200",
      badge: "bg-blue-100 text-blue-700",
      icon: <Info className="w-5 h-5 text-blue-600" />,
    },
  };

  const cfg = severityConfig[alert.severity];

  return (
    <div className={`rounded-xl border-2 p-4 ${cfg.bg}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{cfg.icon}</div>
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900">{alert.title}</span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}
            >
              חומרה: {SEVERITY_LABELS[alert.severity]}
            </span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {alert.alertSystem}
            </span>
          </div>
          <p className="text-sm text-gray-700">{alert.description}</p>
          <div className="text-sm text-gray-600">
            <span className="font-medium">פעולה מומלצת: </span>
            {alert.recommendedAction}
          </div>
          {alert.estimatedUrgencyDays && (
            <div className="text-xs text-gray-500">
              זמן משוער לכשל: {alert.estimatedUrgencyDays} ימים
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MaintenancePage() {
  const [readings, setReadings] = useState<ReadingInput[]>([
    {
      readingType: "ELECTRICITY_CONSUMPTION",
      value: "",
      unit: 'קוט"ש',
      date: new Date().toISOString().split("T")[0],
      notes: "",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MaintenanceAnalysisResult | null>(null);
  const [error, setError] = useState("");

  const addReading = () => {
    setReadings([
      ...readings,
      {
        readingType: "ELECTRICITY_CONSUMPTION",
        value: "",
        unit: 'קוט"ש',
        date: new Date().toISOString().split("T")[0],
        notes: "",
      },
    ]);
  };

  const removeReading = (idx: number) => {
    setReadings(readings.filter((_, i) => i !== idx));
  };

  const updateReading = (
    idx: number,
    field: keyof ReadingInput,
    value: string
  ) => {
    const updated = [...readings];
    if (field === "readingType") {
      updated[idx].unit = DEFAULT_UNITS[value as ReadingType];
    }
    (updated[idx] as unknown as Record<string, string>)[field] = value;
    setReadings(updated);
  };

  const handleAnalyze = async () => {
    const valid = readings.filter(
      (r) => r.value.trim() && !isNaN(Number(r.value))
    );
    if (valid.length === 0) {
      setError("אנא הזן לפחות קריאה אחת");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    const readingsPayload: Reading[] = valid.map((r) => ({
      readingType: r.readingType,
      value: Number(r.value),
      unit: r.unit,
      recordedAt: new Date(r.date).toISOString(),
      notes: r.notes || undefined,
    }));

    try {
      const res = await fetch("/api/maintenance/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ readings: readingsPayload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה לא צפויה");
    } finally {
      setLoading(false);
    }
  };

  // Chart data from readings
  const chartData = readings
    .filter((r) => r.value && !isNaN(Number(r.value)))
    .map((r) => ({
      date: r.date,
      value: Number(r.value),
      type: READING_TYPE_LABELS[r.readingType],
    }));

  return (
    <AppLayout
      title="תחזוקה מונעת"
      subtitle="ניתוח מגמות והתראות לפני כשלים"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Data entry */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-brand-blue" />
                הזנת קריאות ניטור
              </CardTitle>
              <Button variant="outline" size="sm" onClick={addReading}>
                <Plus className="w-4 h-4" />
                הוסף קריאה
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {readings.map((reading, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200 items-end"
              >
                <Select
                  label={idx === 0 ? "סוג קריאה" : undefined}
                  value={reading.readingType}
                  onChange={(e) =>
                    updateReading(idx, "readingType", e.target.value)
                  }
                >
                  {Object.entries(READING_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </Select>
                <Input
                  label={idx === 0 ? `ערך (${reading.unit})` : undefined}
                  type="number"
                  placeholder="0"
                  value={reading.value}
                  onChange={(e) => updateReading(idx, "value", e.target.value)}
                />
                <Input
                  label={idx === 0 ? "תאריך" : undefined}
                  type="date"
                  value={reading.date}
                  onChange={(e) => updateReading(idx, "date", e.target.value)}
                />
                <div className="flex items-end gap-2">
                  <Input
                    label={idx === 0 ? "הערות" : undefined}
                    placeholder="הערה..."
                    value={reading.notes}
                    onChange={(e) =>
                      updateReading(idx, "notes", e.target.value)
                    }
                    className="flex-1"
                  />
                  {readings.length > 1 && (
                    <button
                      onClick={() => removeReading(idx)}
                      className="text-red-400 hover:text-red-600 pb-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <Button onClick={handleAnalyze} loading={loading} className="w-full">
              {loading ? "מנתח נתונים..." : "נתח ויצור התראות"}
            </Button>
          </CardContent>
        </Card>

        {/* Chart preview */}
        {chartData.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle>תצוגת נתונים</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#1B3A6B"
                      strokeWidth={2}
                      dot={{ fill: "#1B3A6B" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analysis results */}
        {result && (
          <>
            <Card className="border-2 border-brand-blue/30">
              <CardHeader className="bg-brand-blue/5 rounded-t-xl">
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-brand-blue" />
                  תוצאות הניתוח
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-2">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {result.summary}
                </p>
                {result.mainRisk && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
                    <span className="font-semibold text-amber-800">
                      סיכון מרכזי:{" "}
                    </span>
                    <span className="text-amber-700">{result.mainRisk}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {result.alerts?.length > 0 ? (
              <div className="space-y-3">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  התראות ({result.alerts.length})
                </h3>
                {result.alerts.map((alert, idx) => (
                  <AlertCard key={idx} alert={alert} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6 text-center text-gray-500 text-sm">
                  לא נמצאו חריגות בנתונים שהוזנו
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
