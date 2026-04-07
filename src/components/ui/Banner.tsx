import { cn } from "@/lib/utils/format";

type BannerVariant = "info" | "success" | "warning" | "accent";

interface BannerProps {
  variant?: BannerVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BannerVariant, string> = {
  info: "bg-primary/10 text-primary border-primary/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  accent: "bg-nobel-gold/10 text-nobel-gold border-nobel-gold/20",
};

export default function Banner({
  variant = "accent",
  children,
  className,
}: BannerProps) {
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 text-sm font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </div>
  );
}
