import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "critical" | "urgent" | "routine" | "success" | "warning";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold",
        variant === "default" && "bg-gray-100 text-gray-700",
        variant === "critical" && "bg-red-100 text-red-700 border border-red-200",
        variant === "urgent" && "bg-orange-100 text-orange-700 border border-orange-200",
        variant === "routine" && "bg-blue-100 text-blue-700 border border-blue-200",
        variant === "success" && "bg-green-100 text-green-700 border border-green-200",
        variant === "warning" && "bg-yellow-100 text-yellow-700 border border-yellow-200",
        className
      )}
    >
      {children}
    </span>
  );
}
