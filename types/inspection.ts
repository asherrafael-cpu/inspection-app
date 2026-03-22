export type UrgencyLevel = "CRITICAL" | "URGENT" | "ROUTINE";

export interface DefectInput {
  location: string;
  description: string;
  urgency?: UrgencyLevel;
}

export interface StructuredDefect {
  id?: string;
  location: string;
  description: string;
  urgency: UrgencyLevel;
  recommendedAction: string;
  estimatedCost?: number;
}

export interface StructuredReport {
  reportTitle: string;
  summary: string;
  totalDefects: number;
  criticalCount: number;
  urgentCount: number;
  routineCount: number;
  defects: StructuredDefect[];
}

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  CRITICAL: "קריטי",
  URGENT: "דחוף",
  ROUTINE: "שגרתי",
};

export const URGENCY_COLORS: Record<UrgencyLevel, string> = {
  CRITICAL: "urgency-critical",
  URGENT: "urgency-urgent",
  ROUTINE: "urgency-routine",
};
