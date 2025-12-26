import { Badge } from "@/components/ui/badge";

interface PriorityBadgeProps {
  priority: "high" | "medium" | "low";
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const colors = {
    high: "bg-destructive text-destructive-foreground",
    medium: "bg-chart-4 text-white",
    low: "bg-muted text-muted-foreground",
  };

  return (
    <Badge className={colors[priority]} data-testid={`badge-priority-${priority}`}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  );
}
