export type AlertSeverity = "HIGH" | "MEDIUM" | "LOW";
export type ReadingType =
  | "ELECTRICITY_CONSUMPTION"
  | "WATER_CONSUMPTION"
  | "ELEVATOR_FAULT_COUNT"
  | "ELEVATOR_CYCLES"
  | "GENERATOR_RUNTIME";

export interface MaintenanceAlert {
  alertSystem: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  recommendedAction: string;
  estimatedUrgencyDays?: number;
}

export interface MaintenanceAnalysisResult {
  summary: string;
  mainRisk: string;
  alerts: MaintenanceAlert[];
}

export interface Reading {
  readingType: ReadingType;
  value: number;
  unit: string;
  recordedAt: string;
  notes?: string;
}

export const READING_TYPE_LABELS: Record<ReadingType, string> = {
  ELECTRICITY_CONSUMPTION: "צריכת חשמל (קוט\"ש)",
  WATER_CONSUMPTION: "צריכת מים (מ\"ק)",
  ELEVATOR_FAULT_COUNT: "תקלות מעלית",
  ELEVATOR_CYCLES: "מחזורי מעלית",
  GENERATOR_RUNTIME: "זמן ריצה גנרטור (שעות)",
};

export const SEVERITY_LABELS: Record<AlertSeverity, string> = {
  HIGH: "גבוהה",
  MEDIUM: "בינונית",
  LOW: "נמוכה",
};
