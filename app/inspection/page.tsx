"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ReportPreview } from "@/components/inspection/ReportPreview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { StructuredReport } from "@/types/inspection";
import { Plus, Trash2, Mic, MicOff, ClipboardList } from "lucide-react";

interface DefectInput {
  location: string;
  description: string;
}

export default function InspectionPage() {
  const [inspectorName, setInspectorName] = useState("");
  const [rawNotes, setRawNotes] = useState("");
  const [defects, setDefects] = useState<DefectInput[]>([
    { location: "", description: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<StructuredReport | null>(null);
  const [error, setError] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const addDefect = () => {
    setDefects([...defects, { location: "", description: "" }]);
  };

  const removeDefect = (idx: number) => {
    setDefects(defects.filter((_, i) => i !== idx));
  };

  const updateDefect = (
    idx: number,
    field: keyof DefectInput,
    value: string
  ) => {
    const updated = [...defects];
    updated[idx][field] = value;
    setDefects(updated);
  };

  const startVoiceInput = () => {
    const win = window as unknown as Record<string, unknown>;
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("הדפדפן שלך אינו תומך בזיהוי קול");
      return;
    }
    const SpeechRecognitionClass = (win["SpeechRecognition"] || win["webkitSpeechRecognition"]) as new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      start: () => void;
      onresult: (e: { results: Array<Array<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
    };
    const recognition = new SpeechRecognitionClass();
    recognition.lang = "he-IL";
    recognition.continuous = false;
    recognition.interimResults = false;
    setIsRecording(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setRawNotes((prev) => prev + (prev ? " " : "") + transcript);
      setIsRecording(false);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const handleGenerate = async () => {
    const validDefects = defects.filter(
      (d) => d.location.trim() && d.description.trim()
    );
    if (!rawNotes.trim() && validDefects.length === 0) {
      setError("אנא הזן הערות בדיקה או לפחות ממצא אחד");
      return;
    }
    setError("");
    setLoading(true);
    setReport(null);
    try {
      const res = await fetch("/api/inspection/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inspectorName,
          rawNotes,
          defects: validDefects,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setReport(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה לא צפויה");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout
      title="דוח סיור"
      subtitle="ייצר דוח מקצועי מממצאי הבדיקה"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {!report ? (
          <>
            {/* Inspector details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-brand-blue" />
                  פרטי הבדיקה
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  label="שם המפקח"
                  placeholder="ישראל ישראלי"
                  value={inspectorName}
                  onChange={(e) => setInspectorName(e.target.value)}
                />
              </CardContent>
            </Card>

            {/* Raw notes */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>הערות בדיקה חופשיות</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={startVoiceInput}
                    className={isRecording ? "text-red-600 border-red-300 animate-pulse" : ""}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        מקליט...
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        קלט קולי
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="תאר את ממצאי הבדיקה בחופשיות... לדוגמה: 'נמצאה נזילה בחדר מדרגות קומה 3, הדלת לגג פרוצה, תאורת חירום לא פועלת בקומה 7'"
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Structured defects */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>ממצאים מפורטים (אופציונלי)</CardTitle>
                  <Button variant="outline" size="sm" onClick={addDefect}>
                    <Plus className="w-4 h-4" />
                    הוסף ממצא
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {defects.map((defect, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <Input
                      label={`מיקום ${idx + 1}`}
                      placeholder="קומה 3, חדר מדרגות"
                      value={defect.location}
                      onChange={(e) =>
                        updateDefect(idx, "location", e.target.value)
                      }
                    />
                    <div className="relative">
                      <Textarea
                        label="תיאור הממצא"
                        placeholder="תיאור הבעיה..."
                        value={defect.description}
                        onChange={(e) =>
                          updateDefect(idx, "description", e.target.value)
                        }
                        rows={2}
                      />
                      {defects.length > 1 && (
                        <button
                          onClick={() => removeDefect(idx)}
                          className="absolute -top-1 -left-1 text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleGenerate}
              loading={loading}
              size="lg"
              className="w-full"
            >
              {loading ? "מנתח ממצאים..." : "ייצר דוח מקצועי"}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={() => setReport(null)}
            >
              ← חזור לטופס
            </Button>
            <ReportPreview
              report={report}
              inspectorName={inspectorName}
            />
          </>
        )}
      </div>
    </AppLayout>
  );
}
