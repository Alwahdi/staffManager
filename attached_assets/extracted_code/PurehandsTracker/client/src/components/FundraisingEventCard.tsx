import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ActionMenu } from "./ActionMenu";
import { Calendar, MapPin, Users, Target, MessageSquare, FileText, Mic, User, Check, RotateCcw, X } from "lucide-react";
import { format } from "date-fns";

interface FundraisingEventCardProps {
  id: string;
  type: string;
  date: Date;
  guest?: string;
  venue: string;
  speaker?: string;
  goal: number;
  collected?: number;
  comment?: string;
  hasDocuments?: boolean;
  status?: "pending" | "approved" | "revision" | "rejected";
  submittedBy?: string;
  onView?: () => void;
  onEdit?: () => void;
  onDownload?: () => void;
  onApprove?: () => void;
  onRevision?: () => void;
  onReject?: () => void;
  showActions?: boolean;
  showApprovalActions?: boolean;
}

const typeLabels: Record<string, string> = {
  dinner: "Dinner Event",
  ramadan_friday: "Ramadan Friday",
  ramadan_iftar: "Ramadan Iftar",
  taraweeh: "Taraweeh",
  quran_night: "Quran Night",
  emergency: "Emergency Fundraising",
  special_hamlah: "Special Projects Hamlah",
  small_gathering: "Small Gathering",
  sister_fundraising: "Sister Fundraising",
  other: "Other",
};

const statusConfig = {
  pending: { label: "Pending", className: "bg-chart-4 text-white" },
  approved: { label: "Approved", className: "bg-chart-2 text-white" },
  revision: { label: "Needs Revision", className: "bg-chart-4 text-white" },
  rejected: { label: "Rejected", className: "bg-destructive text-destructive-foreground" },
};

export function FundraisingEventCard({
  type,
  date,
  guest,
  venue,
  speaker,
  goal,
  collected = 0,
  comment,
  hasDocuments,
  status = "pending",
  submittedBy,
  onView,
  onEdit,
  onDownload,
  onApprove,
  onRevision,
  onReject,
  showActions = false,
  showApprovalActions = false,
}: FundraisingEventCardProps) {
  const progress = goal > 0 ? Math.min((collected / goal) * 100, 100) : 0;

  return (
    <Card className="hover-elevate" data-testid="card-fundraising-event">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-primary text-primary-foreground" data-testid="badge-type">
              {typeLabels[type] || type}
            </Badge>
            <Badge className={statusConfig[status].className} data-testid={`badge-status-${status}`}>
              {statusConfig[status].label}
            </Badge>
          </div>
          {submittedBy && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <User className="h-3 w-3" />
              <span data-testid="text-submitted-by">{submittedBy}</span>
            </div>
          )}
        </div>
        {showActions && <ActionMenu onView={onView} onEdit={onEdit} onDownload={hasDocuments ? onDownload : undefined} />}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span data-testid="text-date">{format(date, "MMM dd, yyyy")}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span data-testid="text-venue">{venue}</span>
        </div>

        {guest && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span data-testid="text-guest">Guest: {guest}</span>
          </div>
        )}

        {speaker && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mic className="h-4 w-4" />
            <span data-testid="text-speaker">Speaker: {speaker}</span>
          </div>
        )}

        <div className="space-y-2 pt-2 border-t">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span>Goal:</span>
            </div>
            <span className="font-semibold" data-testid="text-goal">${goal.toLocaleString()}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all" 
              style={{ width: `${progress}%` }}
              data-testid="progress-bar"
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span data-testid="text-collected">${collected.toLocaleString()} collected</span>
            <span>{progress.toFixed(0)}%</span>
          </div>
        </div>

        {comment && (
          <div className="flex items-start gap-2 p-3 bg-muted rounded-md">
            <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5" />
            <p className="text-sm" data-testid="text-comment">{comment}</p>
          </div>
        )}

        {hasDocuments && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>Documents attached</span>
          </div>
        )}
      </CardContent>
      {showApprovalActions && status === "pending" && (
        <CardFooter className="flex gap-2 pt-0">
          <Button size="sm" onClick={onApprove} className="flex-1" data-testid="button-approve">
            <Check className="h-4 w-4 mr-1" />
            Approve
          </Button>
          <Button size="sm" variant="outline" onClick={onRevision} data-testid="button-revision">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={onReject} data-testid="button-reject">
            <X className="h-4 w-4" />
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
