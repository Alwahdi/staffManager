import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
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
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TimeEntry } from "@shared/schema";

interface TimeEntriesProps {
  isManager?: boolean;
}

export default function TimeEntries({ isManager = false }: TimeEntriesProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: "",
    hours: "",
    project: "",
    location: "",
    priority: "medium",
    description: "",
  });
  const { toast } = useToast();

  const { data: timeEntries = [], isLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/time-entries", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({
        title: "Time Entry Submitted",
        description: "Your time entry has been submitted for approval.",
      });
      setIsDialogOpen(false);
      setFormData({ date: "", hours: "", project: "", location: "", priority: "medium", description: "" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit time entry.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const employeeId = employees[0]?.id || "unknown";
    createMutation.mutate({
      employeeId,
      date: formData.date,
      hours: parseFloat(formData.hours),
      project: formData.project,
      location: formData.location,
      priority: formData.priority,
      description: formData.description,
      status: "pending",
    });
  };

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find((e: any) => e.id === employeeId);
    return emp?.name;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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
                  <Input 
                    type="date" 
                    id="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    required 
                    data-testid="input-date" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Hours</Label>
                  <Input 
                    type="number" 
                    id="hours" 
                    step="0.5" 
                    min="0.5" 
                    max="24" 
                    value={formData.hours}
                    onChange={(e) => setFormData({...formData, hours: e.target.value})}
                    required 
                    data-testid="input-hours" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Select value={formData.project} onValueChange={(v) => setFormData({...formData, project: v})}>
                  <SelectTrigger data-testid="select-project">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Community Outreach">Community Outreach</SelectItem>
                    <SelectItem value="Fundraising Campaign">Fundraising Campaign</SelectItem>
                    <SelectItem value="Education Program">Education Program</SelectItem>
                    <SelectItem value="Event Coordination">Event Coordination</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select value={formData.location} onValueChange={(v) => setFormData({...formData, location: v})}>
                  <SelectTrigger data-testid="select-location">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Downtown Office">Downtown Office</SelectItem>
                    <SelectItem value="North Branch">North Branch</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="Field Work">Field Work</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData({...formData, priority: v})}>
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
                <Textarea 
                  id="description" 
                  placeholder="Describe your work activities..." 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  data-testid="input-description" 
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit">
                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Submit Time Entry
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {timeEntries.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No time entries yet. Click "New Entry" to add your first time entry.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {timeEntries.map((entry) => (
            <TimeEntryCard
              key={entry.id}
              id={entry.id}
              date={new Date(entry.date)}
              hours={entry.hours}
              location={entry.location}
              project={entry.project}
              priority={entry.priority as "high" | "medium" | "low"}
              status={entry.status as "pending" | "approved" | "rejected"}
              employeeName={getEmployeeName(entry.employeeId)}
              onView={() => console.log('View entry', entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
