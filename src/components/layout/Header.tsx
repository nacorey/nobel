import { cn } from "@/lib/utils/format";

interface HeaderProps {
  title: string;
  backHref?: string;
  className?: string;
  action?: React.ReactNode;
}

export default function Header({ title, backHref, className, action }: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 backdrop-blur-md px-4",
        className
      )}
    >
      <div className="flex items-center gap-3">
        {backHref && (
          <a
            href={backHref}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
        )}
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      {action && <div>{action}</div>}
    </header>
  );
}
