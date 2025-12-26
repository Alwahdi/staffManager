import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Target, MessageSquare, FileText, Mic, User } from "lucide-react";
import { format } from "date-fns";

const statusConfig = {
  pending: { label: "Pending", className: "bg-chart-4 text-white" },
  approved: { label: "Approved", className: "bg-chart-2 text-white" },
  revision: { label: "Needs Revision", className: "bg-chart-4 text-white" },
  rejected: { label: "Rejected", className: "bg-destructive text-destructive-foreground" },
};

interface FundraisingEvent {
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
  status: "pending" | "approved" | "revision" | "rejected";
  submittedBy?: string;
}

interface FundraisingEventViewDialogProps {
  event: FundraisingEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export function FundraisingEventViewDialog({
  event,
  open,
  onOpenChange,
}: FundraisingEventViewDialogProps) {
  if (!event) return null;

  const progress = event.goal > 0 ? Math.min(((event.collected || 0) / event.goal) * 100, 100) : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="dialog-view-event">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-primary text-primary-foreground">
              {typeLabels[event.type] || event.type}
            </Badge>
            <Badge className={statusConfig[event.status].className}>
              {statusConfig[event.status].label}
            </Badge>
          </DialogTitle>
          {event.submittedBy && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
              <User className="h-3 w-3" />
              <span>Submitted by {event.submittedBy}</span>
            </div>
          )}
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-medium" data-testid="view-date">{format(event.date, "MMMM dd, yyyy")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Venue</p>
              <p className="font-medium" data-testid="view-venue">{event.venue}</p>
            </div>
          </div>

          {event.guest && (
            <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Guest</p>
                <p className="font-medium" data-testid="view-guest">{event.guest}</p>
              </div>
            </div>
          )}

          {event.speaker && (
            <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
              <Mic className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Speaker</p>
                <p className="font-medium" data-testid="view-speaker">{event.speaker}</p>
              </div>
            </div>
          )}

          <div className="p-4 border rounded-md space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Fundraising Goal</span>
              </div>
              <span className="text-xl font-bold" data-testid="view-goal">${event.goal.toLocaleString()}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground" data-testid="view-collected">
                ${(event.collected || 0).toLocaleString()} collected
              </span>
              <span className="font-medium">{progress.toFixed(0)}% of goal</span>
            </div>
          </div>

          {event.comment && (
            <div className="p-3 bg-muted rounded-md">
              <div className="flex items-start gap-2">
                <MessageSquare className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Comments</p>
                  <p className="mt-1" data-testid="view-comment">{event.comment}</p>
                </div>
              </div>
            </div>
          )}

          {event.hasDocuments && (
            <div className="flex items-center gap-2 p-3 bg-accent rounded-md">
              <FileText className="h-5 w-5" />
              <span>Documents attached</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
