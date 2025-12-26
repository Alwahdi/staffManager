import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PriorityBadge } from "./PriorityBadge";
import { ActionMenu } from "./ActionMenu";
import { Calendar, MapPin, Briefcase } from "lucide-react";
import { format } from "date-fns";

interface TimeEntryCardProps {
  id: string;
  date: Date;
  hours: number;
  location: string;
  project: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "approved" | "rejected";
  employeeName?: string;
  onView?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  showActions?: boolean;
}

export function TimeEntryCard({
  date,
  hours,
  location,
  project,
  priority,
  status,
  employeeName,
  onView,
  onApprove,
  onReject,
  showActions = false,
}: TimeEntryCardProps) {
  const statusColors = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    rejected: "bg-destructive text-destructive-foreground",
  };

  return (
    <Card className="hover-elevate" data-testid="card-time-entry">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={statusColors[status]} data-testid={`badge-status-${status}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            <PriorityBadge priority={priority} />
          </div>
          {employeeName && (
            <p className="text-sm font-semibold" data-testid="text-employee-name">
              {employeeName}
            </p>
          )}
        </div>
        {showActions && <ActionMenu onView={onView} onApprove={onApprove} onReject={onReject} showApproval />}
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span data-testid="text-date">{format(date, "MMM dd, yyyy")}</span>
          <span className="font-semibold ml-auto" data-testid="text-hours">{hours}h</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span data-testid="text-location">{location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Briefcase className="h-4 w-4" />
          <span data-testid="text-project">{project}</span>
        </div>
      </CardContent>
    </Card>
  );
}
