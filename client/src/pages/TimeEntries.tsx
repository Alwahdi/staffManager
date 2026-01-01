import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Calendar, CheckCircle, XCircle, Clock, FileText, Heart, Briefcase, Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, formatDistanceToNow } from "date-fns";
import type { TimeEntry, FormSubmission, FundraisingEvent, PTORequest, Expense } from "@shared/schema";

interface TimeEntriesProps {
  isManager?: boolean;
}

interface ActivityItem {
  id: string;
  type: "activity" | "form" | "fundraising" | "pto" | "expense";
  title: string;
  description: string;
  date: Date;
  status: string;
  details?: string;
}

export default function TimeEntries({ isManager = false }: TimeEntriesProps) {
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const { data: timeEntries = [], isLoading: loadingTime } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: formSubmissions = [], isLoading: loadingForms } = useQuery<FormSubmission[]>({
    queryKey: ["/api/form-submissions"],
  });

  const { data: fundraisingEvents = [], isLoading: loadingFundraising } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const { data: ptoRequests = [], isLoading: loadingPTO } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const isLoading = loadingTime || loadingForms || loadingFundraising || loadingPTO || loadingExpenses;

  const currentEmployee = employees[0];

  const myTimeEntries = timeEntries.filter(t => t.employeeId === currentEmployee?.id);
  const myFormSubmissions = formSubmissions.filter(f => f.employeeId === currentEmployee?.id);
  const myFundraisingEvents = fundraisingEvents.filter(f => f.employeeId === currentEmployee?.id);
  const myPTORequests = ptoRequests.filter(p => p.employeeId === currentEmployee?.id);
  const myExpenses = expenses.filter(e => e.employeeId === currentEmployee?.id);

  const allActivities: ActivityItem[] = [];

  myTimeEntries.forEach(entry => {
    allActivities.push({
      id: `activity-${entry.id}`,
      type: "activity",
      title: entry.project,
      description: `${entry.location} - ${entry.hours} hour${entry.hours !== 1 ? 's' : ''}`,
      date: new Date(entry.createdAt || entry.date),
      status: entry.status,
      details: entry.description || undefined,
    });
  });

  myFormSubmissions.forEach(form => {
    allActivities.push({
      id: `form-${form.id}`,
      type: "form",
      title: `${form.formType} Form`,
      description: form.formType,
      date: new Date(form.createdAt || form.submittedAt),
      status: form.status,
    });
  });

  myFundraisingEvents.forEach(event => {
    allActivities.push({
      id: `fundraising-${event.id}`,
      type: "fundraising",
      title: `Fundraising: ${event.type}`,
      description: `${event.venue} - Goal: $${event.goal?.toLocaleString()}`,
      date: new Date(event.createdAt || event.date),
      status: event.status,
      details: event.collected ? `Collected: $${event.collected.toLocaleString()}` : undefined,
    });
  });

  myPTORequests.forEach(pto => {
    allActivities.push({
      id: `pto-${pto.id}`,
      type: "pto",
      title: `PTO: ${pto.leaveType}`,
      description: `${pto.duration} day${pto.duration !== 1 ? 's' : ''} off`,
      date: new Date(pto.createdAt || pto.startDate),
      status: pto.status,
      details: pto.reason || undefined,
    });
  });

  myExpenses.forEach(expense => {
    allActivities.push({
      id: `expense-${expense.id}`,
      type: "expense",
      title: `Expense: $${expense.amount?.toFixed(2)}`,
      description: expense.description,
      date: new Date(expense.createdAt || expense.date),
      status: expense.status,
      details: expense.category || undefined,
    });
  });

  const sortedActivities = allActivities.sort((a, b) => b.date.getTime() - a.date.getTime());

  const filteredActivities = sortedActivities.filter(activity => {
    const matchesType = filterType === "all" || activity.type === filterType;
    const matchesStatus = filterStatus === "all" || activity.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "rejected") return <XCircle className="h-4 w-4 text-red-500" />;
    return <Clock className="h-4 w-4 text-yellow-500" />;
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-chart-4 text-white",
      approved: "bg-chart-2 text-white",
      rejected: "bg-destructive text-destructive-foreground",
    };
    return (
      <Badge className={colors[status] || "bg-muted"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "activity": return <Briefcase className="h-4 w-4" />;
      case "form": return <FileText className="h-4 w-4" />;
      case "fundraising": return <Heart className="h-4 w-4" />;
      case "pto": return <Calendar className="h-4 w-4" />;
      case "expense": return <span className="text-sm font-bold">$</span>;
      default: return <Briefcase className="h-4 w-4" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      activity: "Activity",
      form: "Form",
      fundraising: "Fundraising",
      pto: "PTO",
      expense: "Expense",
    };
    const colors: Record<string, string> = {
      activity: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      form: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
      fundraising: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      pto: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
      expense: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    };
    return (
      <Badge variant="outline" className={colors[type]}>
        {labels[type]}
      </Badge>
    );
  };

  const pendingCount = allActivities.filter(a => a.status === "pending").length;
  const approvedCount = allActivities.filter(a => a.status === "approved").length;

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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">My Activity History</h1>
        <p className="text-muted-foreground">Track all your submissions, events, and requests</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card data-testid="card-total">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold">{allActivities.length}</p>
            <p className="text-sm text-muted-foreground">Total Activities</p>
          </CardContent>
        </Card>
        <Card data-testid="card-pending">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card data-testid="card-approved">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
            <p className="text-sm text-muted-foreground">Approved</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[160px]" data-testid="filter-type">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="activity">Activities</SelectItem>
            <SelectItem value="form">Forms</SelectItem>
            <SelectItem value="fundraising">Fundraising</SelectItem>
            <SelectItem value="pto">PTO</SelectItem>
            <SelectItem value="expense">Expenses</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[140px]" data-testid="filter-status">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredActivities.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No activities found. Start by submitting an activity, form, or request.
        </div>
      ) : (
        <Card>
          <ScrollArea className="h-[500px]">
            <div className="divide-y">
              {filteredActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 hover-elevate"
                  data-testid={`activity-${activity.id}`}
                >
                  <div className="p-2 bg-muted rounded-md mt-0.5">
                    {getTypeIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-medium">{activity.title}</span>
                      {getStatusIcon(activity.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                    {activity.details && (
                      <p className="text-xs text-muted-foreground mt-1">{activity.details}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {getTypeBadge(activity.type)}
                      {getStatusBadge(activity.status)}
                      <span className="text-xs text-muted-foreground">
                        {format(activity.date, "MMM dd, yyyy")} ({formatDistanceToNow(activity.date, { addSuffix: true })})
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      )}

      <div className="text-sm text-muted-foreground">
        Showing {filteredActivities.length} of {allActivities.length} activities
      </div>
    </div>
  );
}
