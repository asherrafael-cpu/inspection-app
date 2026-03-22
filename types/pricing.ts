export type PriceVerdict = "FAIR" | "OVERPRICED" | "BELOW_MARKET";

export type ServiceCategory =
  | "CLEANING"
  | "ELECTRICAL"
  | "ELEVATOR"
  | "SPARE_PARTS"
  | "PLUMBING"
  | "GARDENING"
  | "SECURITY"
  | "PEST_CONTROL";

export interface QuoteAnalysisResult {
  verdict: PriceVerdict;
  marketMin: number;
  marketMax: number;
  marketAverage: number;
  percentageDeviation: number;
  explanation: string;
  recommendation: string;
}

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
  CLEANING: "ניקיון",
  ELECTRICAL: "חשמל",
  ELEVATOR: "מעלית",
  SPARE_PARTS: "חלקי חילוף",
  PLUMBING: "אינסטלציה",
  GARDENING: "גינון",
  SECURITY: "אבטחה",
  PEST_CONTROL: "הדברה",
};

export const VERDICT_LABELS: Record<PriceVerdict, string> = {
  FAIR: "מחיר הוגן",
  OVERPRICED: "יקר מהשוק",
  BELOW_MARKET: "זול מהשוק",
};
