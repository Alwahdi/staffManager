import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Check, X, Edit, RotateCcw, Calendar, User, MapPin, Clock, DollarSign, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PendingItem {
  id: number;
  type: string;
  title: string;
  submittedBy: string;
  region: string;
  date: string;
  status: string;
  details?: {
    description?: string;
    hours?: number;
    amount?: number;
    venue?: string;
    goal?: number;
    guestCount?: number;
    project?: string;
    location?: string;
  };
}

interface PendingItemDialogProps {
  item: PendingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAction: (itemId: number, action: string, notes?: string) => void;
}

const regionColors: Record<string, string> = {
  Northeast: "bg-blue-500",
  Southwest: "bg-orange-500",
  West: "bg-purple-500",
  Southeast: "bg-green-500",
  Midwest: "bg-red-500",
};

export function PendingItemDialog({ item, open, onOpenChange, onAction }: PendingItemDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [showRevisionInput, setShowRevisionInput] = useState(false);
  const { toast } = useToast();

  if (!item) return null;

  const getTypeIcon = () => {
    switch (item.type) {
      case "Fundraising Event":
        return <Heart className="h-5 w-5 text-primary" />;
      case "Activity":
        return <Clock className="h-5 w-5 text-blue-500" />;
      case "Expense":
        return <DollarSign className="h-5 w-5 text-green-500" />;
      default:
        return <Calendar className="h-5 w-5" />;
    }
  };

  const handleApprove = () => {
    onAction(item.id, "approved");
    toast({
      title: "Item Approved",
      description: `${item.title} has been approved successfully.`,
    });
    onOpenChange(false);
  };

  const handleReject = () => {
    onAction(item.id, "rejected");
    toast({
      title: "Item Rejected",
      description: `${item.title} has been rejected.`,
      variant: "destructive",
    });
    onOpenChange(false);
  };

  const handleSendForRevision = () => {
    if (!revisionNotes.trim()) {
      toast({
        title: "Notes Required",
        description: `Please provide revision notes for ${item.submittedBy}.`,
        variant: "destructive",
      });
      return;
    }
    onAction(item.id, "needs_revision", revisionNotes);
    toast({
      title: "Sent to " + item.submittedBy,
      description: `Revision request sent. ${item.submittedBy} will be notified to update and resubmit.`,
    });
    setRevisionNotes("");
    setShowRevisionInput(false);
    onOpenChange(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    toast({
      title: "Edit Mode",
      description: "You can now edit this item.",
    });
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    toast({
      title: "Changes Saved",
      description: "Your edits have been saved successfully.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            {getTypeIcon()}
            <DialogTitle>{item.title}</DialogTitle>
          </div>
          <DialogDescription>
            Review and take action on this submission
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline">{item.type}</Badge>
            <Badge className="bg-chart-4 text-white">Pending</Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground text-xs">Submitted by</p>
                <p className="font-medium">{item.submittedBy}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground text-xs">Region</p>
                <div className="flex items-center gap-1">
                  <div className={`h-2 w-2 rounded-full ${regionColors[item.region]}`}></div>
                  <span className="font-medium">{item.region}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground text-xs">Submitted on</p>
                <p className="font-medium">{item.date}</p>
              </div>
            </div>
          </div>

          {item.type === "Fundraising Event" && (
            <div className="bg-muted p-3 rounded-md space-y-2">
              <h4 className="font-semibold text-sm">Event Details</h4>
              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Venue</Label>
                    <Input defaultValue={item.details?.venue || "Community Center"} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Expected Guests</Label>
                    <Input type="number" defaultValue={item.details?.guestCount || 100} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Fundraising Goal ($)</Label>
                    <Input type="number" defaultValue={item.details?.goal || 5000} className="mt-1" />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Venue</p>
                    <p>{item.details?.venue || "Community Center"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Expected Guests</p>
                    <p>{item.details?.guestCount || 100}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Fundraising Goal</p>
                    <p>${(item.details?.goal || 5000).toLocaleString()}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {item.type === "Activity" && (
            <div className="bg-muted p-3 rounded-md space-y-2">
              <h4 className="font-semibold text-sm">Activity Details</h4>
              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Project</Label>
                    <Input type="text" defaultValue={item.details?.project || "Community Outreach"} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Description</Label>
                    <Textarea defaultValue={item.details?.description || "Community outreach activities"} className="mt-1" />
                  </div>
                </div>
              ) : (
                <div className="text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Project</p>
                    <p className="font-semibold">{item.details?.project || "Community Outreach"}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-muted-foreground text-xs">Description</p>
                    <p>{item.details?.description || "Community outreach activities"}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {item.type === "Expense" && (
            <div className="bg-muted p-3 rounded-md space-y-2">
              <h4 className="font-semibold text-sm">Expense Details</h4>
              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Amount ($)</Label>
                    <Input type="number" step="0.01" defaultValue={item.details?.amount || 245.50} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Description</Label>
                    <Textarea defaultValue={item.details?.description || "Marketing materials for event"} className="mt-1" />
                  </div>
                </div>
              ) : (
                <div className="text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Amount</p>
                    <p className="font-semibold text-lg">${(item.details?.amount || 245.50).toFixed(2)}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-muted-foreground text-xs">Description</p>
                    <p>{item.details?.description || "Marketing materials for event"}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {showRevisionInput && (
            <div className="space-y-3 bg-yellow-50 dark:bg-yellow-950/30 p-4 rounded-md border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-yellow-600" />
                <p className="text-sm font-medium">
                  Send revision request to <span className="text-primary">{item.submittedBy}</span>
                </p>
              </div>
              <div className="space-y-2">
                <Label>Revision Notes for {item.submittedBy}</Label>
                <Textarea
                  placeholder={`Describe what ${item.submittedBy} needs to revise or correct...`}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  data-testid="textarea-revision-notes"
                  className="min-h-[100px]"
                />
                <p className="text-xs text-muted-foreground">
                  {item.submittedBy} will receive a notification with these notes and can resubmit the updated {item.type.toLowerCase()}.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {isEditing ? (
              <>
                <Button onClick={handleSaveEdit} data-testid="button-save-edit">
                  <Check className="h-4 w-4 mr-1" />
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)} data-testid="button-cancel-edit">
                  Cancel
                </Button>
              </>
            ) : showRevisionInput ? (
              <>
                <Button onClick={handleSendForRevision} variant="secondary" data-testid="button-send-revision">
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Send to {item.submittedBy}
                </Button>
                <Button variant="outline" onClick={() => setShowRevisionInput(false)} data-testid="button-cancel-revision">
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button onClick={handleApprove} className="bg-chart-2 hover:bg-chart-2/90" data-testid="button-approve">
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button onClick={() => setShowRevisionInput(true)} variant="secondary" data-testid="button-revision">
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Send for Revision
                </Button>
                <Button onClick={handleReject} variant="destructive" data-testid="button-reject">
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button onClick={handleEdit} variant="outline" data-testid="button-edit">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
