import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, MapPin, Briefcase, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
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

  const { data: timeEntries = [], isLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Activity Log</h1>
        <p className="text-muted-foreground">View and track all work activities</p>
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
            <SelectValue placeholder="Project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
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
                <TableHead>Employee</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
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
                  <TableCell>{getEmployeeName(entry.employeeId)}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="text-sm text-muted-foreground">
        Showing {filteredEntries.length} of {timeEntries.length} activities
      </div>
    </div>
  );
}
