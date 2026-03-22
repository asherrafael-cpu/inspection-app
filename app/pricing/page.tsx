"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import {
  QuoteAnalysisResult,
  ServiceCategory,
  SERVICE_CATEGORY_LABELS,
  VERDICT_LABELS,
} from "@/types/pricing";
import {
  TrendingUp,
  TrendingDown,
  CheckCircle,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

export default function PricingPage() {
  const [serviceCategory, setServiceCategory] =
    useState<ServiceCategory>("CLEANING");
  const [quotedAmount, setQuotedAmount] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuoteAnalysisResult | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!quotedAmount || isNaN(Number(quotedAmount))) {
      setError("אנא הזן סכום תקין");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCategory,
          quotedAmount: Number(quotedAmount),
          supplierName,
          details,
        }),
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

  const chartData = result
    ? [
        { name: "מינימום שוק", value: result.marketMin, fill: "#86efac" },
        { name: "ממוצע שוק", value: result.marketAverage, fill: "#60a5fa" },
        { name: "מקסימום שוק", value: result.marketMax, fill: "#fca5a5" },
        {
          name: "הצעה שלך",
          value: Number(quotedAmount),
          fill:
            result.verdict === "FAIR"
              ? "#22c55e"
              : result.verdict === "OVERPRICED"
              ? "#ef4444"
              : "#f59e0b",
        },
      ]
    : [];

  return (
    <AppLayout
      title="השוואת מחירים"
      subtitle="בדוק האם הצעת המחיר הוגנת"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Input form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-blue" />
              הזן הצעת מחיר
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="קטגוריית שירות"
                value={serviceCategory}
                onChange={(e) =>
                  setServiceCategory(e.target.value as ServiceCategory)
                }
              >
                {Object.entries(SERVICE_CATEGORY_LABELS).map(
                  ([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  )
                )}
              </Select>
              <Input
                label="מחיר מוצע (₪)"
                type="number"
                placeholder="1,200"
                value={quotedAmount}
                onChange={(e) => setQuotedAmount(e.target.value)}
              />
            </div>
            <Input
              label="שם הספק (אופציונלי)"
              placeholder="חברת ניקיון לדוגמה"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
            />
            <Textarea
              label="פרטים נוספים (אופציונלי)"
              placeholder="ניקיון פעמיים בשבוע, בניין 12 קומות, 100 יחידות..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={2}
            />
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}
            <Button
              onClick={handleAnalyze}
              loading={loading}
              className="w-full"
            >
              נתח מחיר
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <>
            {/* Verdict */}
            <Card
              className={`border-2 ${
                result.verdict === "FAIR"
                  ? "border-green-300"
                  : result.verdict === "OVERPRICED"
                  ? "border-red-300"
                  : "border-yellow-300"
              }`}
            >
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div
                    className={`rounded-full p-3 ${
                      result.verdict === "FAIR"
                        ? "bg-green-100"
                        : result.verdict === "OVERPRICED"
                        ? "bg-red-100"
                        : "bg-yellow-100"
                    }`}
                  >
                    {result.verdict === "FAIR" ? (
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    ) : result.verdict === "OVERPRICED" ? (
                      <TrendingUp className="w-8 h-8 text-red-600" />
                    ) : (
                      <TrendingDown className="w-8 h-8 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <div
                      className={`text-2xl font-bold ${
                        result.verdict === "FAIR"
                          ? "text-green-700"
                          : result.verdict === "OVERPRICED"
                          ? "text-red-700"
                          : "text-yellow-700"
                      }`}
                    >
                      {VERDICT_LABELS[result.verdict]}
                    </div>
                    <div className="text-sm text-gray-500">
                      {result.percentageDeviation > 0 ? "+" : ""}
                      {result.percentageDeviation.toFixed(1)}% מממוצע השוק
                    </div>
                  </div>
                  <div className="ms-auto text-left">
                    <div className="text-2xl font-bold text-gray-900">
                      {formatCurrency(Number(quotedAmount))}
                    </div>
                    <div className="text-xs text-gray-500">הצעת המחיר</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Market range */}
            <Card>
              <CardHeader>
                <CardTitle>טווח מחירי שוק 2026</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="text-center p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="text-sm text-green-600 font-medium">
                      מינימום
                    </div>
                    <div className="text-lg font-bold text-green-700">
                      {formatCurrency(result.marketMin)}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="text-sm text-blue-600 font-medium">
                      ממוצע
                    </div>
                    <div className="text-lg font-bold text-blue-700">
                      {formatCurrency(result.marketAverage)}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-lg border border-red-100">
                    <div className="text-sm text-red-600 font-medium">
                      מקסימום
                    </div>
                    <div className="text-lg font-bold text-red-700">
                      {formatCurrency(result.marketMax)}
                    </div>
                  </div>
                </div>

                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis
                        tickFormatter={(v) => `₪${(v / 1000).toFixed(0)}K`}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          formatCurrency(value),
                          "מחיר",
                        ]}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Explanation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-brand-gold" />
                  ניתוח מקצועי
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {result.explanation}
                </p>
                <div className="bg-brand-blue/5 border border-brand-blue/20 rounded-lg p-3">
                  <div className="text-sm font-medium text-brand-blue mb-1">
                    המלצה:
                  </div>
                  <p className="text-sm text-gray-700">{result.recommendation}</p>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}
