import { useState } from "react";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface TimeEntriesProps {
  isManager?: boolean;
}

export default function TimeEntries({ isManager = false }: TimeEntriesProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const mockEntries = [
    {
      id: "1",
      date: new Date(2025, 10, 25),
      hours: 8,
      location: "Downtown Office",
      project: "Community Outreach",
      priority: "high" as const,
      status: "pending" as const,
    },
    {
      id: "2",
      date: new Date(2025, 10, 24),
      hours: 6.5,
      location: "Remote",
      project: "Fundraising Campaign",
      priority: "medium" as const,
      status: "approved" as const,
    },
    {
      id: "3",
      date: new Date(2025, 10, 23),
      hours: 7,
      location: "North Branch",
      project: "Education Program",
      priority: "low" as const,
      status: "approved" as const,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Time Entry Submitted",
      description: "Your time entry has been submitted for approval.",
    });
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Time Entries</h1>
          <p className="text-muted-foreground">Track your work hours and activities</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-time-entry">
              <Plus className="h-4 w-4 mr-2" />
              New Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Submit Time Entry</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input type="date" id="date" required data-testid="input-date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Hours</Label>
                  <Input type="number" id="hours" step="0.5" min="0.5" max="24" required data-testid="input-hours" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Select>
                  <SelectTrigger data-testid="select-project">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="community">Community Outreach</SelectItem>
                    <SelectItem value="fundraising">Fundraising Campaign</SelectItem>
                    <SelectItem value="education">Education Program</SelectItem>
                    <SelectItem value="events">Event Coordination</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select>
                  <SelectTrigger data-testid="select-location">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="downtown">Downtown Office</SelectItem>
                    <SelectItem value="north">North Branch</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="field">Field Work</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select>
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Describe your work activities..." data-testid="input-description" />
              </div>
              <Button type="submit" className="w-full" data-testid="button-submit">Submit Time Entry</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockEntries.map((entry) => (
          <TimeEntryCard
            key={entry.id}
            {...entry}
            onView={() => console.log('View entry', entry.id)}
          />
        ))}
      </div>
    </div>
  );
}
