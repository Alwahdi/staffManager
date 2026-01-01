import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, MapPin, Briefcase, Search, Check, X, Eye, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TimeEntry } from "@shared/schema";

interface TimeEntriesProps {
  isManager?: boolean;
}

export default function TimeEntries({ isManager = false }: TimeEntriesProps) {
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    project: "all",
    priority: "all",
  });
  const [viewEntry, setViewEntry] = useState<TimeEntry | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: timeEntries = [], isLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/time-entries/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({ title: "Approved", description: "Activity has been approved." });
      setIsDialogOpen(false);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/time-entries/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({ title: "Rejected", description: "Activity has been rejected.", variant: "destructive" });
      setIsDialogOpen(false);
    },
  });

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find((e: any) => e.id === employeeId);
    return emp?.name || "Unknown";
  };

  const statusColors: Record<string, string> = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    rejected: "bg-destructive text-destructive-foreground",
  };

  const priorityColors: Record<string, string> = {
    high: "bg-red-500/10 text-red-600 dark:text-red-400",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    low: "bg-green-500/10 text-green-600 dark:text-green-400",
  };

  const filteredEntries = timeEntries.filter((entry) => {
    const matchesSearch = 
      entry.project.toLowerCase().includes(filters.search.toLowerCase()) ||
      entry.location.toLowerCase().includes(filters.search.toLowerCase()) ||
      (entry.description || "").toLowerCase().includes(filters.search.toLowerCase()) ||
      getEmployeeName(entry.employeeId).toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === "all" || entry.status === filters.status;
    const matchesProject = filters.project === "all" || entry.project === filters.project;
    const matchesPriority = filters.priority === "all" || entry.priority === filters.priority;

    return matchesSearch && matchesStatus && matchesProject && matchesPriority;
  });

  const uniqueProjects = Array.from(new Set(timeEntries.map(e => e.project)));
  const pendingCount = timeEntries.filter(e => e.status === "pending").length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Activity Log</h1>
          <p className="text-muted-foreground">View and manage all work activities</p>
        </div>
        {isManager && pendingCount > 0 && (
          <Badge className="bg-chart-4 text-white">
            {pendingCount} Pending Approval{pendingCount > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search activities..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
          <SelectTrigger className="w-[140px]" data-testid="filter-status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.project} onValueChange={(v) => setFilters({ ...filters, project: v })}>
          <SelectTrigger className="w-[180px]" data-testid="filter-project">
            <SelectValue placeholder="Event Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Event Types</SelectItem>
            {uniqueProjects.map((project) => (
              <SelectItem key={project} value={project}>{project}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.priority} onValueChange={(v) => setFilters({ ...filters, priority: v })}>
          <SelectTrigger className="w-[140px]" data-testid="filter-priority">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {timeEntries.length === 0 
            ? "No activities logged yet."
            : "No activities match your filters."}
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Event Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id} data-testid={`row-activity-${entry.id}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      {format(new Date(entry.date), "MMM dd, yyyy")}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      {entry.project}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {entry.location}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={priorityColors[entry.priority]} variant="outline">
                      {entry.priority.charAt(0).toUpperCase() + entry.priority.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[entry.status]} data-testid={`badge-status-${entry.status}`}>
                      {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => { setViewEntry(entry); setIsDialogOpen(true); }}
                        data-testid={`button-view-${entry.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {isManager && entry.status === "pending" && (
                        <>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                            onClick={() => approveMutation.mutate(entry.id)}
                            disabled={approveMutation.isPending}
                            data-testid={`button-approve-${entry.id}`}
                          >
                            {approveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                            onClick={() => rejectMutation.mutate(entry.id)}
                            disabled={rejectMutation.isPending}
                            data-testid={`button-reject-${entry.id}`}
                          >
                            {rejectMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="text-sm text-muted-foreground">
        Showing {filteredEntries.length} of {timeEntries.length} activities
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-activity-details">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <DialogTitle>Activity Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewEntry && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={statusColors[viewEntry.status]}>
                  {viewEntry.status.charAt(0).toUpperCase() + viewEntry.status.slice(1)}
                </Badge>
                <Badge className={priorityColors[viewEntry.priority]} variant="outline">
                  {viewEntry.priority.charAt(0).toUpperCase() + viewEntry.priority.slice(1)} Priority
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Activity Date</p>
                  <p className="font-medium">{format(new Date(viewEntry.date), "EEEE, MMMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Hours</p>
                  <p className="font-medium">{viewEntry.hours} hour{viewEntry.hours !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-md space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">Event Type:</span>
                  <span className="font-semibold">{viewEntry.project}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">Location:</span>
                  <span className="font-medium">{viewEntry.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="font-medium">{viewEntry.hours} hour{viewEntry.hours !== 1 ? 's' : ''}</span>
                </div>
                {viewEntry.description && (
                  <div className="mt-2 pt-3 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Description / Notes</p>
                    <p className="whitespace-pre-wrap">{viewEntry.description}</p>
                  </div>
                )}
              </div>

              {viewEntry.createdAt && (
                <div className="text-xs text-muted-foreground">
                  Submitted on {format(new Date(viewEntry.createdAt), "MMMM dd, yyyy 'at' h:mm a")}
                </div>
              )}

              {isManager && viewEntry.status === "pending" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => approveMutation.mutate(viewEntry.id)}
                    className="bg-chart-2 hover:bg-chart-2/90"
                    disabled={approveMutation.isPending}
                    data-testid="button-dialog-approve"
                  >
                    {approveMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                    Approve
                  </Button>
                  <Button
                    onClick={() => rejectMutation.mutate(viewEntry.id)}
                    variant="destructive"
                    disabled={rejectMutation.isPending}
                    data-testid="button-dialog-reject"
                  >
                    {rejectMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
