import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils/format";

interface CalculatorCardProps {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: "default" | "success" | "accent";
}

export default function CalculatorCard({
  title,
  description,
  href,
  icon,
  badge,
  badgeVariant = "default",
}: CalculatorCardProps) {
  return (
    <Link href={href}>
      <Card hover className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-card-foreground">{title}</h3>
            {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">
            {description}
          </p>
        </div>
        <svg
          className={cn("h-5 w-5 shrink-0 text-muted-foreground mt-1")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Card>
    </Link>
  );
}
