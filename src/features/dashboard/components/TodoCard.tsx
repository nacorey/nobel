import Link from "next/link";
import type { TodoItem } from "@/lib/mock-data";

interface TodoCardProps {
  items: TodoItem[];
}

export default function TodoCard({ items }: TodoCardProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground mb-3">
        이번 달 할 일
      </h2>
      <div className="space-y-2">
        {items.map((todo, i) => (
          <Link
            key={i}
            href={todo.href}
            className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 hover:bg-muted/50 transition-colors"
          >
            <div
              className={`h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                todo.done
                  ? "border-success bg-success"
                  : "border-border"
              }`}
            >
              {todo.done && (
                <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span
                className={`text-sm ${
                  todo.done
                    ? "text-muted-foreground line-through"
                    : "text-foreground font-medium"
                }`}
              >
                {todo.label}
              </span>
            </div>
            {todo.dDay != null && !todo.done && (
              <span className="shrink-0 rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                D-{todo.dDay}
              </span>
            )}
            <svg
              className="h-4 w-4 shrink-0 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
