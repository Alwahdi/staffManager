import { useState } from "react";
import { TimeEntryForm } from "@/components/TimeEntryForm";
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

interface TimeEntriesProps {
  isManager?: boolean;
}

export default function TimeEntries({ isManager = false }: TimeEntriesProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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
            <TimeEntryForm isManager={isManager} />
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
