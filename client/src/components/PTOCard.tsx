import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActionMenu } from "./ActionMenu";
import { Calendar, Clock } from "lucide-react";
import { format } from "date-fns";

interface PTOCardProps {
  id: string;
  startDate: Date;
  endDate: Date;
  leaveType: string;
  status: "pending" | "approved" | "rejected";
  employeeName?: string;
  duration: number;
  onView?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  showActions?: boolean;
}

export function PTOCard({
  startDate,
  endDate,
  leaveType,
  status,
  employeeName,
  duration,
  onView,
  onApprove,
  onReject,
  showActions = false,
}: PTOCardProps) {
  const statusColors = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    rejected: "bg-destructive text-destructive-foreground",
  };

  const leaveTypeColors: Record<string, string> = {
    Vacation: "bg-primary text-primary-foreground",
    Sick: "bg-destructive text-destructive-foreground",
    Personal: "bg-accent text-accent-foreground",
  };

  return (
    <Card className="hover-elevate" data-testid="card-pto">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={statusColors[status]} data-testid={`badge-status-${status}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            <Badge className={leaveTypeColors[leaveType] || "bg-muted text-muted-foreground"} data-testid="badge-leave-type">
              {leaveType}
            </Badge>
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
          <span data-testid="text-dates">
            {format(startDate, "MMM dd")} - {format(endDate, "MMM dd, yyyy")}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span data-testid="text-duration">{duration} {duration === 1 ? 'day' : 'days'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
