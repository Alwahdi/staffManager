import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Users, Clock, DollarSign, Calendar, Target, MapPin, 
  TrendingUp, Activity, FileText, Building2, Loader2,
  CheckCircle, XCircle, AlertCircle, ArrowUpRight, ExternalLink
} from "lucide-react";
import { formatDistanceToNow, subDays, isAfter } from "date-fns";
import type { TimeEntry, Expense, PTORequest, FundraisingEvent, Employee, FormSubmission, MasjidOutreach } from "@shared/schema";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

interface DashboardProps {
  isManager?: boolean;
  userRegion?: string;
}

const regions = ["Northeast", "Southwest", "West", "Southeast", "Midwest"] as const;

const regionColors: Record<string, string> = {
  Northeast: "bg-blue-500",
  Southwest: "bg-orange-500",
  West: "bg-purple-500",
  Southeast: "bg-green-500",
  Midwest: "bg-red-500",
};

export default function Dashboard({ isManager = false, userRegion }: DashboardProps) {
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

  const { data: formSubmissions = [], isLoading: loadingForms } = useQuery<FormSubmission[]>({
    queryKey: ["/api/form-submissions"],
  });

  const { data: masjidOutreach = [], isLoading: loadingOutreach } = useQuery<MasjidOutreach[]>({
    queryKey: ["/api/masjid-outreach"],
  });

  const isLoading = loadingEmployees || loadingTime || loadingExpenses || loadingPTO || loadingFundraising || loadingForms || loadingOutreach;

  const totalEmployees = employees.length;
  const totalTasksCompleted = timeEntries.filter(t => t.status === "approved").length +
                              expenses.filter(e => e.status === "approved").length +
                              formSubmissions.filter(f => f.status === "approved").length +
                              ptoRequests.filter(p => p.status === "approved").length;
  const totalExpenseSubmissions = expenses.length;
  const activePTORequests = ptoRequests.filter(p => p.status === "approved").length;
  const pendingApprovals = timeEntries.filter(t => t.status === "pending").length +
                          expenses.filter(e => e.status === "pending").length +
                          ptoRequests.filter(p => p.status === "pending").length;
  
  const fundraisingGoal = fundraisingEvents.reduce((sum, e) => sum + (e.goal || 0), 0);
  const fundraisingCollected = fundraisingEvents.reduce((sum, e) => sum + (e.collected || 0), 0);
  const fundraisingProgress = fundraisingGoal > 0 ? (fundraisingCollected / fundraisingGoal) * 100 : 0;

  const sevenDaysAgo = subDays(new Date(), 7);
  const recentTimeEntries = timeEntries.filter(t => isAfter(new Date(t.date), sevenDaysAgo));
  const recentExpenses = expenses.filter(e => isAfter(new Date(e.date), sevenDaysAgo));

  const getRegionStats = (region: string) => {
    const regionEmployees = employees.filter(e => e.region === region);
    const employeeIds = regionEmployees.map(e => e.id);
    
    const regionTimeEntries = timeEntries.filter(t => employeeIds.includes(t.employeeId));
    const regionExpenses = expenses.filter(e => employeeIds.includes(e.employeeId));
    const regionPTO = ptoRequests.filter(p => employeeIds.includes(p.employeeId));
    const regionOutreach = masjidOutreach.filter(m => m.region === region);

    return {
      employees: regionEmployees.length,
      timeEntryCount: regionTimeEntries.length,
      expenseCount: regionExpenses.length,
      ptoCount: regionPTO.length,
      pendingApprovals: regionTimeEntries.filter(t => t.status === "pending").length +
                       regionExpenses.filter(e => e.status === "pending").length +
                       regionPTO.filter(p => p.status === "pending").length,
      outreachCount: regionOutreach.length,
    };
  };

  const getActivityFeed = () => {
    const activities: Array<{
      id: string;
      type: "time" | "expense" | "pto" | "fundraising" | "form" | "outreach";
      title: string;
      description: string;
      status: string;
      region: string;
      timestamp: Date;
      employeeName?: string;
    }> = [];

    timeEntries.slice(0, 20).forEach(entry => {
      const emp = employees.find(e => e.id === entry.employeeId);
      activities.push({
        id: `time-${entry.id}`,
        type: "time",
        title: "Activity",
        description: `${entry.project} at ${entry.location}`,
        status: entry.status,
        region: emp?.region || "Unknown",
        timestamp: new Date(entry.createdAt || entry.date),
        employeeName: emp?.name,
      });
    });

    expenses.slice(0, 20).forEach(expense => {
      const emp = employees.find(e => e.id === expense.employeeId);
      activities.push({
        id: `expense-${expense.id}`,
        type: "expense",
        title: "Expense Report",
        description: `$${(expense.amount || 0).toFixed(2)} - ${expense.description}`,
        status: expense.status,
        region: emp?.region || "Unknown",
        timestamp: new Date(expense.createdAt || expense.date),
        employeeName: emp?.name,
      });
    });

    ptoRequests.slice(0, 20).forEach(pto => {
      const emp = employees.find(e => e.id === pto.employeeId);
      activities.push({
        id: `pto-${pto.id}`,
        type: "pto",
        title: "PTO Request",
        description: `${pto.leaveType} - ${pto.duration} day(s)`,
        status: pto.status,
        region: emp?.region || "Unknown",
        timestamp: new Date(pto.createdAt || pto.startDate),
        employeeName: emp?.name,
      });
    });

    fundraisingEvents.slice(0, 10).forEach(event => {
      activities.push({
        id: `fund-${event.id}`,
        type: "fundraising",
        title: "Fundraising Event",
        description: `${event.type} - Goal: $${event.goal?.toLocaleString()}`,
        status: event.status,
        region: "Organization",
        timestamp: new Date(event.createdAt || event.date),
      });
    });

    formSubmissions.slice(0, 10).forEach(form => {
      activities.push({
        id: `form-${form.id}`,
        type: "form",
        title: "Form Submission",
        description: `${form.formType} by ${form.employeeName}`,
        status: form.status,
        region: "Organization",
        timestamp: new Date(form.submittedAt || new Date()),
        employeeName: form.employeeName,
      });
    });

    masjidOutreach.slice(0, 10).forEach(outreach => {
      activities.push({
        id: `outreach-${outreach.id}`,
        type: "outreach",
        title: "Masjid Outreach",
        description: `${outreach.name} - ${outreach.city || outreach.region}`,
        status: "active",
        region: outreach.region,
        timestamp: new Date(outreach.createdAt || new Date()),
      });
    });

    return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 30);
  };

  const activityFeed = getActivityFeed();

  const getStatusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "rejected") return <XCircle className="h-4 w-4 text-red-500" />;
    return <AlertCircle className="h-4 w-4 text-yellow-500" />;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "time": return <Clock className="h-4 w-4" />;
      case "expense": return <DollarSign className="h-4 w-4" />;
      case "pto": return <Calendar className="h-4 w-4" />;
      case "fundraising": return <Target className="h-4 w-4" />;
      case "form": return <FileText className="h-4 w-4" />;
      case "outreach": return <Building2 className="h-4 w-4" />;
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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Admin Portal</h1>
        <p className="text-muted-foreground">Complete overview of all employee activities across all regions</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card data-testid="card-total-employees">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Employees</p>
                <p className="text-xl font-bold">{totalEmployees}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-tasks-completed">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-chart-2/10 rounded-md">
                <CheckCircle className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tasks Done</p>
                <p className="text-xl font-bold">{totalTasksCompleted}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-expenses">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 rounded-md">
                <DollarSign className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Expenses</p>
                <p className="text-xl font-bold">{totalExpenseSubmissions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-active-pto">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-md">
                <Calendar className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active PTO</p>
                <p className="text-xl font-bold">{activePTORequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Link href={buildPath("/approvals")}>
          <Card className="hover-elevate cursor-pointer" data-testid="card-pending-approvals">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/10 rounded-md">
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Pending</p>
                  <p className="text-xl font-bold">{pendingApprovals}</p>
                </div>
                {pendingApprovals > 0 && <ExternalLink className="h-4 w-4 text-muted-foreground" />}
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card data-testid="card-outreach">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-500/10 rounded-md">
                <Building2 className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outreach</p>
                <p className="text-xl font-bold">{masjidOutreach.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-fundraising-progress">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Fundraising Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">${fundraisingCollected.toLocaleString()}</span>
              <span className="text-muted-foreground">of ${fundraisingGoal.toLocaleString()} goal</span>
            </div>
            <Progress value={fundraisingProgress} className="h-3" />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{fundraisingProgress.toFixed(1)}% complete</span>
              <span>{fundraisingEvents.length} events</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" data-testid="card-regional-breakdown">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Regional Activity Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {regions.map(region => {
                const stats = getRegionStats(region);
                return (
                  <div key={region} className="p-3 bg-muted/50 rounded-md" data-testid={`region-stats-${region.toLowerCase()}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`h-3 w-3 rounded-full ${regionColors[region]}`}></div>
                        <span className="font-semibold">{region}</span>
                        <Badge variant="outline" className="text-xs">{stats.employees} employees</Badge>
                      </div>
                      {stats.pendingApprovals > 0 && (
                        <Badge className="bg-yellow-500 text-white">{stats.pendingApprovals} pending</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Activities</p>
                        <p className="font-semibold">{stats.timeEntryCount}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Expenses</p>
                        <p className="font-semibold">{stats.expenseCount}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">PTO Requests</p>
                        <p className="font-semibold">{stats.ptoCount}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Outreach</p>
                        <p className="font-semibold">{stats.outreachCount}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-activity-feed">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px]">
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
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          {activity.employeeName && (
                            <span>{activity.employeeName}</span>
                          )}
                          <span>{formatDistanceToNow(activity.timestamp, { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-employee-activities">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Employee Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-4 flex-wrap">
              <TabsTrigger value="all" data-testid="tab-all-employees">All Employees</TabsTrigger>
              {regions.map(region => (
                <TabsTrigger key={region} value={region} data-testid={`tab-region-${region.toLowerCase()}`}>
                  {region}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="all">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {employees.slice(0, 12).map(employee => {
                  const empTimeEntries = timeEntries.filter(t => t.employeeId === employee.id);
                  const empExpenses = expenses.filter(e => e.employeeId === employee.id);
                  const empPTO = ptoRequests.filter(p => p.employeeId === employee.id);
                  const totalTasks = empTimeEntries.length + empExpenses.length;

                  return (
                    <div 
                      key={employee.id} 
                      className="p-3 bg-muted/50 rounded-md"
                      data-testid={`employee-card-${employee.id}`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`h-2 w-2 rounded-full ${regionColors[employee.region]}`}></div>
                        <span className="font-semibold text-sm">{employee.name}</span>
                        <Badge variant="outline" className="text-xs ml-auto">{employee.region}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Tasks</p>
                          <p className="font-semibold">{totalTasks}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Expenses</p>
                          <p className="font-semibold">{empExpenses.length}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">PTO</p>
                          <p className="font-semibold">{empPTO.length}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            {regions.map(region => (
              <TabsContent key={region} value={region}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {employees.filter(e => e.region === region).map(employee => {
                    const empTimeEntries = timeEntries.filter(t => t.employeeId === employee.id);
                    const empExpenses = expenses.filter(e => e.employeeId === employee.id);
                    const empPTO = ptoRequests.filter(p => p.employeeId === employee.id);
                    const totalTasks = empTimeEntries.length + empExpenses.length;

                    return (
                      <div 
                        key={employee.id} 
                        className="p-3 bg-muted/50 rounded-md"
                        data-testid={`employee-card-${employee.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-sm">{employee.name}</span>
                          <Badge variant="outline" className="text-xs ml-auto">{employee.position}</Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-muted-foreground">Tasks</p>
                            <p className="font-semibold">{totalTasks}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Expenses</p>
                            <p className="font-semibold">{empExpenses.length}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">PTO Requests</p>
                            <p className="font-semibold">{empPTO.length}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {employees.filter(e => e.region === region).length === 0 && (
                    <div className="col-span-3 text-center py-8 text-muted-foreground">
                      No employees in this region
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Activities (7d)</p>
                <p className="text-2xl font-bold">{recentTimeEntries.length}</p>
              </div>
              <div className="flex items-center text-green-500">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expenses (7d)</p>
                <p className="text-2xl font-bold">{recentExpenses.length}</p>
              </div>
              <div className="flex items-center text-green-500">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Form Submissions</p>
                <p className="text-2xl font-bold">{formSubmissions.length}</p>
              </div>
              <div className="flex items-center text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Fundraising Events</p>
                <p className="text-2xl font-bold">{fundraisingEvents.length}</p>
              </div>
              <div className="flex items-center text-green-500">
                <Target className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
