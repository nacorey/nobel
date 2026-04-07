import { cn } from "@/lib/utils/format";

interface ResultBoxProps {
  label: string;
  value: string;
  highlight?: boolean;
  className?: string;
}

export default function ResultBox({
  label,
  value,
  highlight = false,
  className,
}: ResultBoxProps) {
  return (
    <div
      className={cn(
        "rounded-xl px-4 py-3",
        highlight
          ? "bg-primary/10 border border-primary/20"
          : "bg-muted/50",
        className
      )}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-lg font-bold tabular-nums",
          highlight && "text-primary"
        )}
      >
        {value}
      </p>
    </div>
  );
}
