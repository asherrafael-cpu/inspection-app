import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
        size === "sm" && "px-3 py-1.5 text-sm",
        size === "md" && "px-4 py-2 text-sm",
        size === "lg" && "px-6 py-3 text-base",
        variant === "primary" &&
          "bg-brand-blue text-white hover:bg-brand-blue-light focus:ring-brand-blue shadow-sm",
        variant === "secondary" &&
          "bg-brand-gold text-brand-blue hover:bg-brand-gold-light focus:ring-brand-gold shadow-sm",
        variant === "outline" &&
          "border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-300",
        variant === "ghost" &&
          "text-gray-600 hover:bg-gray-100 focus:ring-gray-300",
        variant === "danger" &&
          "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
