import { UrgencyLevel, URGENCY_LABELS } from "@/types/inspection";
import { cn } from "@/lib/utils";
import { AlertTriangle, Clock, Wrench } from "lucide-react";

interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
  size?: "sm" | "md";
}

const icons = {
  CRITICAL: AlertTriangle,
  URGENT: Clock,
  ROUTINE: Wrench,
};

export function UrgencyBadge({ urgency, size = "md" }: UrgencyBadgeProps) {
  const Icon = icons[urgency];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-semibold",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-sm",
        urgency === "CRITICAL" &&
          "bg-red-100 text-red-700 border border-red-200",
        urgency === "URGENT" &&
          "bg-orange-100 text-orange-700 border border-orange-200",
        urgency === "ROUTINE" &&
          "bg-blue-100 text-blue-700 border border-blue-200"
      )}
    >
      <Icon className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />
      {URGENCY_LABELS[urgency]}
    </span>
  );
}
