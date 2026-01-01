import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Clock, DollarSign, Calendar, Activity, FileText, Loader2,
  CheckCircle, XCircle, AlertCircle, Plus, ArrowRight, Heart
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import type { TimeEntry, Expense, PTORequest, Employee, FundraisingEvent } from "@shared/schema";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

interface EmployeeDashboardProps {
  employeeId?: string;
}

export default function EmployeeDashboard({ employeeId }: EmployeeDashboardProps) {
  const { buildPath } = useOrgSlug();
  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: timeEntries = [], isLoading: loadingTime } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: ptoRequests = [], isLoading: loadingPTO } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const { data: fundraisingEvents = [], isLoading: loadingFundraising } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const isLoading = loadingEmployees || loadingTime || loadingExpenses || loadingPTO || loadingFundraising;

  const currentEmployee = employees.find(e => e.id === employeeId) || employees[0];
  
  const myTimeEntries = timeEntries.filter(t => t.employeeId === currentEmployee?.id);
  const myExpenses = expenses.filter(e => e.employeeId === currentEmployee?.id);
  const myPTORequests = ptoRequests.filter(p => p.employeeId === currentEmployee?.id);
  const myFundraisingEvents = fundraisingEvents.filter(f => f.employeeId === currentEmployee?.id);

  const pendingTimeEntries = myTimeEntries.filter(t => t.status === "pending").length;
  const approvedTimeEntries = myTimeEntries.filter(t => t.status === "approved").length;
  const pendingExpenses = myExpenses.filter(e => e.status === "pending").length;
  const approvedExpenses = myExpenses.filter(e => e.status === "approved").length;
  const pendingPTO = myPTORequests.filter(p => p.status === "pending").length;
  const approvedPTO = myPTORequests.filter(p => p.status === "approved").length;

  const pendingFundraising = myFundraisingEvents.filter(f => f.status === "pending").length;
  const approvedFundraising = myFundraisingEvents.filter(f => f.status === "approved").length;
  const totalFundraisingCollected = myFundraisingEvents
    .filter(f => f.status === "approved")
    .reduce((sum, f) => sum + (f.collected || 0), 0);

  const totalPendingItems = pendingTimeEntries + pendingExpenses + pendingPTO + pendingFundraising;
  const totalApprovedItems = approvedTimeEntries + approvedExpenses + approvedPTO + approvedFundraising;
  
  const totalExpenseAmount = myExpenses
    .filter(e => e.status === "approved")
    .reduce((sum, e) => sum + (e.amount || 0), 0);

  const ptoBalance = currentEmployee?.ptoDaysTotal || 0;
  const ptoUsed = currentEmployee?.ptoDaysUsed || 0;

  const getStatusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "rejected") return <XCircle className="h-4 w-4 text-red-500" />;
    return <AlertCircle className="h-4 w-4 text-yellow-500" />;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      approved: "default",
      rejected: "destructive",
    };
    return (
      <Badge variant={variants[status] || "outline"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getActivityFeed = () => {
    const activities: Array<{
      id: string;
      type: "time" | "expense" | "pto" | "fundraising";
      title: string;
      description: string;
      status: string;
      timestamp: Date;
    }> = [];

    myTimeEntries.forEach(entry => {
      activities.push({
        id: `time-${entry.id}`,
        type: "time",
        title: "Activity Entry",
        description: `${entry.project} at ${entry.location}`,
        status: entry.status,
        timestamp: new Date(entry.createdAt || entry.date),
      });
    });

    myExpenses.forEach(expense => {
      activities.push({
        id: `expense-${expense.id}`,
        type: "expense",
        title: "Expense",
        description: `$${(expense.amount || 0).toFixed(2)} - ${expense.description}`,
        status: expense.status,
        timestamp: new Date(expense.createdAt || expense.date),
      });
    });

    myPTORequests.forEach(pto => {
      activities.push({
        id: `pto-${pto.id}`,
        type: "pto",
        title: "PTO Request",
        description: `${pto.leaveType} - ${pto.duration} day(s)`,
        status: pto.status,
        timestamp: new Date(pto.createdAt || pto.startDate),
      });
    });

    myFundraisingEvents.forEach(event => {
      activities.push({
        id: `fundraising-${event.id}`,
        type: "fundraising",
        title: "Fundraising Event",
        description: `${event.venue} - $${(event.collected || 0).toLocaleString()} collected`,
        status: event.status,
        timestamp: new Date(event.createdAt || event.date),
      });
    });

    return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 15);
  };

  const activityFeed = getActivityFeed();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "time": return <Clock className="h-4 w-4" />;
      case "expense": return <DollarSign className="h-4 w-4" />;
      case "pto": return <Calendar className="h-4 w-4" />;
      case "fundraising": return <Heart className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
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
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2" data-testid="text-welcome">
          Welcome, {currentEmployee?.name || "Employee"}
        </h1>
        <p className="text-muted-foreground" data-testid="text-region">
          {currentEmployee?.position} - {currentEmployee?.region} Region
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-pending-items">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-md">
                <AlertCircle className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-bold">{totalPendingItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-approved-items">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-md">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Approved</p>
                <p className="text-xl font-bold">{totalApprovedItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-expenses-total">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 rounded-md">
                <DollarSign className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Approved Expenses</p>
                <p className="text-xl font-bold">${totalExpenseAmount.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-pto-balance">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-md">
                <Calendar className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">PTO Balance</p>
                <p className="text-xl font-bold">{ptoBalance - ptoUsed} days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href={buildPath("/time-entries")}>
          <Card className="hover-elevate cursor-pointer" data-testid="card-quick-time">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-md">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Activities</p>
                    <p className="text-sm text-muted-foreground">
                      {myTimeEntries.length} entries ({pendingTimeEntries} pending)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href={buildPath("/expenses")}>
          <Card className="hover-elevate cursor-pointer" data-testid="card-quick-expenses">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/10 rounded-md">
                    <DollarSign className="h-5 w-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="font-medium">Expenses</p>
                    <p className="text-sm text-muted-foreground">
                      {myExpenses.length} reports ({pendingExpenses} pending)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href={buildPath("/pto-requests")}>
          <Card className="hover-elevate cursor-pointer" data-testid="card-quick-pto">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-md">
                    <Calendar className="h-5 w-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="font-medium">PTO Requests</p>
                    <p className="text-sm text-muted-foreground">
                      {myPTORequests.length} requests ({pendingPTO} pending)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href={buildPath("/my-fundraising")}>
          <Card className="hover-elevate cursor-pointer" data-testid="card-quick-fundraising">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-500/10 rounded-md">
                    <Heart className="h-5 w-5 text-rose-500" />
                  </div>
                  <div>
                    <p className="font-medium">Fundraising Events</p>
                    <p className="text-sm text-muted-foreground">
                      {myFundraisingEvents.length} events ({pendingFundraising} pending)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-recent-activity">
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              My Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[350px]">
              <div className="space-y-1 p-4">
                {activityFeed.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No recent activity</p>
                ) : (
                  activityFeed.map(activity => (
                    <div 
                      key={activity.id} 
                      className="flex items-start gap-3 p-2 rounded-md hover-elevate"
                      data-testid={`activity-item-${activity.id}`}
                    >
                      <div className="p-1.5 bg-muted rounded-md mt-0.5">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{activity.title}</span>
                          {getStatusIcon(activity.status)}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Link href={buildPath("/time-entries")}>
                <Button className="w-full justify-start gap-2" variant="outline" data-testid="button-new-activity">
                  <Clock className="h-4 w-4" />
                  Log New Activity
                </Button>
              </Link>
              <Link href={buildPath("/expenses")}>
                <Button className="w-full justify-start gap-2" variant="outline" data-testid="button-new-expense">
                  <DollarSign className="h-4 w-4" />
                  Submit Expense Report
                </Button>
              </Link>
              <Link href={buildPath("/pto-requests")}>
                <Button className="w-full justify-start gap-2" variant="outline" data-testid="button-new-pto">
                  <Calendar className="h-4 w-4" />
                  Request Time Off
                </Button>
              </Link>
              <Link href={buildPath("/my-fundraising")}>
                <Button className="w-full justify-start gap-2" variant="outline" data-testid="button-new-fundraising">
                  <Heart className="h-4 w-4" />
                  Log Fundraising Event
                </Button>
              </Link>
              <Link href={buildPath("/documents")}>
                <Button className="w-full justify-start gap-2" variant="outline" data-testid="button-documents">
                  <FileText className="h-4 w-4" />
                  View Forms & Documents
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-time-summary">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Activity Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Entries</span>
                <span className="font-medium">{myTimeEntries.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Approved</span>
                <span className="font-medium text-green-600">{approvedTimeEntries}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pending</span>
                <span className="font-medium text-yellow-600">{pendingTimeEntries}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-expense-summary">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Expense Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Reports</span>
                <span className="font-medium">{myExpenses.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Approved Amount</span>
                <span className="font-medium text-green-600">${totalExpenseAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pending</span>
                <span className="font-medium text-yellow-600">{pendingExpenses}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-pto-summary">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              PTO Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Balance</span>
                <span className="font-medium">{ptoBalance} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Used</span>
                <span className="font-medium">{ptoUsed} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Remaining</span>
                <span className="font-medium text-green-600">{ptoBalance - ptoUsed} days</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-fundraising-summary">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Fundraising Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Events</span>
                <span className="font-medium">{myFundraisingEvents.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Approved</span>
                <span className="font-medium text-green-600">{approvedFundraising}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Collected</span>
                <span className="font-medium text-green-600">${totalFundraisingCollected.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
