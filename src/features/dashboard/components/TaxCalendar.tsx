import type { TaxEvent } from "@/types/common";

interface TaxCalendarProps {
  events: TaxEvent[];
}

const CATEGORY_COLORS: Record<string, { dot: string; badge: string }> = {
  deadline: { dot: "bg-destructive", badge: "bg-destructive/10 text-destructive" },
  reminder: { dot: "bg-warning", badge: "bg-warning/10 text-warning" },
  info: { dot: "bg-primary", badge: "bg-primary/10 text-primary" },
};

function getDDay(dateStr: string): number {
  const target = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export default function TaxCalendar({ events }: TaxCalendarProps) {
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground mb-3">
        다가오는 일정
      </h2>
      <div className="space-y-0">
        {sorted.map((ev, i) => {
          const colors = CATEGORY_COLORS[ev.category] || CATEGORY_COLORS.info;
          const dDay = getDDay(ev.date);
          const isLast = i === sorted.length - 1;

          return (
            <div key={ev.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={`h-3 w-3 rounded-full shrink-0 mt-1 ${colors.dot}`} />
                {!isLast && <div className="w-px flex-1 bg-border my-1" />}
              </div>

              <div className={`flex-1 pb-4`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    {ev.title}
                  </p>
                  {dDay > 0 && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${colors.badge}`}
                    >
                      D-{dDay}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatDate(ev.date)} · {ev.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
