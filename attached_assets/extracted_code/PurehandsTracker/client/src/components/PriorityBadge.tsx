import { Badge } from "@/components/ui/badge";

type Priority = "high" | "medium" | "low";

interface PriorityBadgeProps {
  priority: Priority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const variants: Record<Priority, { label: string; className: string }> = {
    high: { label: "High", className: "bg-destructive text-destructive-foreground" },
    medium: { label: "Medium", className: "bg-chart-4 text-white" },
    low: { label: "Low", className: "bg-muted text-muted-foreground" },
  };

  const { label, className } = variants[priority];

  return (
    <Badge className={className} data-testid={`badge-priority-${priority}`}>
      {label}
    </Badge>
  );
}
