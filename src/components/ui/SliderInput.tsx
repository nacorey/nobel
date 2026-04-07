"use client";

import { cn } from "@/lib/utils/format";
import { useCallback, useId } from "react";

interface SliderInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  tooltip?: string;
}

export default function SliderInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = "원",
  tooltip,
}: SliderInputProps) {
  const id = useId();

  const handleSliderChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value));
    },
    [onChange]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^0-9]/g, "");
      const num = raw === "" ? 0 : parseInt(raw, 10);
      onChange(Math.min(Math.max(num, min), max));
    },
    [onChange, min, max]
  );

  const percentage = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {tooltip && (
            <span
              className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-muted text-[10px] text-muted-foreground cursor-help"
              title={tooltip}
            >
              ?
            </span>
          )}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={value.toLocaleString("ko-KR")}
            onChange={handleInputChange}
            className={cn(
              "w-32 rounded-lg border border-border bg-background px-3 py-1.5 text-right text-sm font-medium",
              "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            )}
          />
          <span className="text-sm text-muted-foreground">{unit}</span>
        </div>
      </div>

      <div className="relative">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleSliderChange}
          className="w-full h-2 rounded-full appearance-none cursor-pointer bg-muted accent-primary"
          style={{
            background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${percentage}%, var(--muted) ${percentage}%, var(--muted) 100%)`,
          }}
        />
        <div className="flex justify-between mt-1">
          <span className="text-xs text-muted-foreground">
            {min.toLocaleString("ko-KR")}
          </span>
          <span className="text-xs text-muted-foreground">
            {max.toLocaleString("ko-KR")}
          </span>
        </div>
      </div>
    </div>
  );
}
