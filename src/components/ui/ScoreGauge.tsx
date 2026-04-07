"use client";

import { cn } from "@/lib/utils/format";

interface ScoreGaugeProps {
  score: number;
  maxScore?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-nobel-gold";
  if (score >= 40) return "text-warning";
  return "text-destructive";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "우수";
  if (score >= 60) return "양호";
  if (score >= 40) return "보통";
  return "개선 필요";
}

const sizeMap = {
  sm: { box: "w-20 h-20", text: "text-xl", label: "text-[10px]" },
  md: { box: "w-28 h-28", text: "text-3xl", label: "text-xs" },
  lg: { box: "w-36 h-36", text: "text-4xl", label: "text-sm" },
};

export default function ScoreGauge({
  score,
  maxScore = 100,
  size = "md",
  className,
}: ScoreGaugeProps) {
  const normalized = Math.min(Math.max(score, 0), maxScore);
  const percentage = (normalized / maxScore) * 100;
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (percentage / 100) * circumference;
  const s = sizeMap[size];

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <div className={cn("relative", s.box)}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={cn("transition-all duration-700", getScoreColor(normalized))}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-bold", s.text, getScoreColor(normalized))}>
            {normalized}
          </span>
        </div>
      </div>
      <span className={cn("font-medium text-muted-foreground", s.label)}>
        {getScoreLabel(normalized)}
      </span>
    </div>
  );
}
