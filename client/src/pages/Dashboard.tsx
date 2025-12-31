import { useState } from "react";
import { StatsCard } from "@/components/StatsCard";
import { DashboardFilters } from "@/components/DashboardFilters";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { ExpenseCard } from "@/components/ExpenseCard";
import { PTOCard } from "@/components/PTOCard";
import { Clock, DollarSign, Calendar, CheckSquare, Heart, Users, FileCheck, AlertCircle, MapPin, Eye, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { TimeEntry, Expense, PTORequest, FundraisingEvent, Employee } from "@shared/schema";

interface DashboardProps {
  userRole?: "employee" | "manager";
}

const regions = ["All Regions", "Northeast", "Southwest", "West", "Southeast", "Midwest"] as const;

const regionColors: Record<string, string> = {
  Northeast: "bg-blue-500",
  Southwest: "bg-orange-500",
  West: "bg-purple-500",
  Southeast: "bg-green-500",
  Midwest: "bg-red-500",
};

type PendingItemType = "Time Entry" | "Expense" | "PTO Request" | "Fundraising Event";

interface PendingItem {
  id: string;
  type: PendingItemType;
  title: string;
  submittedBy: string;
  region: string;
  date: string;
  status: string;
  details?: Record<string, unknown>;
}

export default function Dashboard({ userRole = "employee" }: DashboardProps) {
  const { toast } = useToast();
  const isManager = userRole === "manager";
  const [selectedRegion, setSelectedRegion] = useState<string>("All Regions");
  const [selectedItem, setSelectedItem] = useState<PendingItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionNotes, setActionNotes] = useState("");

  const { data: timeEntries = [], isLoading: loadingTime } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: ptoRequests = [], isLoading: loadingPTO } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const { data: fundraisingEvents = [], isLoading: loadingEvents } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const getEmployeeName = (employeeId: string | null | undefined) => {
    if (!employeeId) return "Unknown";
    const emp = employees.find(e => e.id === employeeId);
    return emp?.name || "Unknown";
  };

  const getEmployeeRegion = (employeeId: string | null | undefined) => {
    if (!employeeId) return "Unknown";
    const emp = employees.find(e => e.id === employeeId);
    return emp?.region || "Unknown";
  };

  const pendingTimeEntries = timeEntries.filter(t => t.status === "pending");
  const pendingExpenses = expenses.filter(e => e.status === "pending");
  const pendingPTO = ptoRequests.filter(p => p.status === "pending");
  const pendingEvents = fundraisingEvents.filter(f => f.status === "pending");

  const allPendingItems: PendingItem[] = [
    ...pendingTimeEntries.map(t => ({
      id: t.id,
      type: "Time Entry" as PendingItemType,
      title: `${t.hours} hours - ${t.project || "Work"}`,
      submittedBy: getEmployeeName(t.employeeId),
      region: getEmployeeRegion(t.employeeId),
      date: t.date ? format(new Date(t.date), "MMM dd") : "N/A",
      status: t.status || "pending",
      details: { hours: t.hours, description: t.description, location: t.location },
    })),
    ...pendingExpenses.map(e => ({
      id: e.id,
      type: "Expense" as PendingItemType,
      title: `$${e.amount?.toFixed(2)} - ${e.description || "Expense"}`,
      submittedBy: getEmployeeName(e.employeeId),
      region: getEmployeeRegion(e.employeeId),
      date: e.date ? format(new Date(e.date), "MMM dd") : "N/A",
      status: e.status || "pending",
      details: { amount: e.amount, description: e.description, category: e.category },
    })),
    ...pendingPTO.map(p => ({
      id: p.id,
      type: "PTO Request" as PendingItemType,
      title: `${p.leaveType} - ${p.startDate ? format(new Date(p.startDate), "MMM dd") : "N/A"} to ${p.endDate ? format(new Date(p.endDate), "MMM dd") : "N/A"}`,
      submittedBy: getEmployeeName(p.employeeId),
      region: getEmployeeRegion(p.employeeId),
      date: p.startDate ? format(new Date(p.startDate), "MMM dd") : "N/A",
      status: p.status || "pending",
      details: { leaveType: p.leaveType, reason: p.reason },
    })),
    ...pendingEvents.map(f => ({
      id: f.id,
      type: "Fundraising Event" as PendingItemType,
      title: f.type || "Event",
      submittedBy: f.submittedBy || "Unknown",
      region: "All",
      date: f.date ? format(new Date(f.date), "MMM dd") : "N/A",
      status: f.status || "pending",
      details: { venue: f.venue, goal: f.goal, speaker: f.speaker },
    })),
  ];

  const filteredPendingItems = selectedRegion === "All Regions"
    ? allPendingItems
    : allPendingItems.filter(item => item.region === selectedRegion || item.region === "All");

  const getRegionCounts = () => {
    const counts: Record<string, number> = {};
    regions.slice(1).forEach(region => {
      counts[region] = allPendingItems.filter(item => item.region === region).length;
    });
    return counts;
  };

  const regionCounts = getRegionCounts();

  const approveMutation = useMutation({
    mutationFn: async ({ item, status }: { item: PendingItem; status: string }) => {
      let endpoint = "";
      if (item.type === "Time Entry") endpoint = `/api/time-entries/${item.id}`;
      else if (item.type === "Expense") endpoint = `/api/expenses/${item.id}`;
      else if (item.type === "PTO Request") endpoint = `/api/pto-requests/${item.id}`;
      else if (item.type === "Fundraising Event") endpoint = `/api/fundraising-events/${item.id}`;
      return apiRequest("PATCH", endpoint, { status });
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
      toast({
        title: status === "approved" ? "Approved" : "Rejected",
        description: `Item has been ${status}.`,
        variant: status === "approved" ? "default" : "destructive",
      });
      setDialogOpen(false);
      setActionNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleItemClick = (item: PendingItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const handleAction = (action: "approved" | "rejected") => {
    if (selectedItem) {
      approveMutation.mutate({ item: selectedItem, status: action });
    }
  };

  const isLoading = loadingTime || loadingExpenses || loadingPTO || loadingEvents;

  const activeEventsCount = fundraisingEvents.filter(f => f.status === "approved" && (f.collected || 0) < (f.goal || 0)).length;
  const completedEventsCount = fundraisingEvents.filter(f => (f.collected || 0) >= (f.goal || 0)).length;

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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          {isManager ? "Admin overview - Review pending items from your team" : "Welcome back! Here's your activity overview."}
        </p>
      </div>

      {isManager ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard 
              title="Pending Events" 
              value={pendingEvents.length.toString()} 
              icon={Heart} 
              description="Awaiting your review" 
            />
            <StatsCard 
              title="Active Events" 
              value={activeEventsCount.toString()} 
              icon={CheckSquare} 
              description="Currently in progress" 
            />
            <StatsCard 
              title="Pending Approvals" 
              value={allPendingItems.length.toString()} 
              icon={FileCheck} 
              description="Time entries, expenses & events" 
            />
            <StatsCard 
              title="Total Employees" 
              value={employees.length.toString()} 
              icon={Users} 
              description="Active team members" 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-chart-4" />
                    Pending Items from Employees
                  </CardTitle>
                  <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                    <SelectTrigger className="w-40" data-testid="select-region-filter">
                      <MapPin className="h-4 w-4 mr-1" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region} value={region}>
                          {region === "All Regions" ? region : `${region} (${regionCounts[region] || 0})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredPendingItems.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No pending items</p>
                  ) : (
                    filteredPendingItems.map((item, index) => (
                      <div 
                        key={`${item.type}-${item.id}`} 
                        className="flex items-center justify-between p-3 bg-muted rounded-md hover-elevate cursor-pointer transition-all" 
                        data-testid={`pending-item-${index}`}
                        onClick={() => handleItemClick(item)}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">{item.type}</Badge>
                            <span className="font-medium text-sm truncate max-w-xs">{item.title}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                            <span>Submitted by {item.submittedBy}</span>
                            <span>-</span>
                            <div className="flex items-center gap-1">
                              <div className={`h-2 w-2 rounded-full ${regionColors[item.region] || "bg-gray-500"}`}></div>
                              <span className="font-medium">{item.region}</span>
                            </div>
                            <span>-</span>
                            <span>{item.date}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-2">
                          <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); handleItemClick(item); }} data-testid={`button-view-item-${index}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Badge className="bg-chart-4 text-white">Pending</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  Status Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-4"></div>
                      <span>Pending Review</span>
                    </div>
                    <span className="font-bold text-lg">{allPendingItems.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-primary"></div>
                      <span>Active Events</span>
                    </div>
                    <span className="font-bold text-lg">{activeEventsCount}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-2"></div>
                      <span>Completed Events</span>
                    </div>
                    <span className="font-bold text-lg">{completedEventsCount}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <h4 className="text-sm font-semibold mb-3">Pending by Region</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(regionCounts).map(([region, count]) => (
                      <div key={region} className="flex items-center justify-between p-2 bg-muted rounded-md text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${regionColors[region]}`}></div>
                          <span>{region}</span>
                        </div>
                        <span className="font-bold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Review Item</DialogTitle>
              </DialogHeader>
              {selectedItem && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{selectedItem.type}</Badge>
                    <Badge className="bg-chart-4 text-white">Pending</Badge>
                  </div>
                  <div>
                    <p className="font-semibold">{selectedItem.title}</p>
                    <p className="text-sm text-muted-foreground">Submitted by {selectedItem.submittedBy} on {selectedItem.date}</p>
                  </div>
                  {selectedItem.details && (
                    <div className="bg-muted p-3 rounded-md space-y-1 text-sm">
                      {Object.entries(selectedItem.details)
                        .filter(([_, value]) => value !== null && value !== undefined && value !== "")
                        .map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}:</span>
                            <span className="font-medium">
                              {typeof value === "number" && key.includes("amount") ? `$${(value as number).toFixed(2)}` : String(value)}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea 
                      id="notes" 
                      value={actionNotes} 
                      onChange={(e) => setActionNotes(e.target.value)} 
                      placeholder="Add any notes for this decision..."
                    />
                  </div>
                </div>
              )}
              <DialogFooter className="gap-2">
                <Button 
                  variant="destructive" 
                  onClick={() => handleAction("rejected")}
                  disabled={approveMutation.isPending}
                  data-testid="button-reject"
                >
                  Reject
                </Button>
                <Button 
                  onClick={() => handleAction("approved")}
                  disabled={approveMutation.isPending}
                  data-testid="button-approve"
                >
                  {approveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Approve
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Hours This Week" value={timeEntries.reduce((sum, t) => sum + (t.hours || 0), 0).toFixed(1)} icon={Clock} description="Total logged hours" />
          <StatsCard title="Pending Expenses" value={pendingExpenses.length.toString()} icon={DollarSign} description={`$${pendingExpenses.reduce((sum, e) => sum + (e.amount || 0), 0).toFixed(2)} total`} />
          <StatsCard title="PTO Requests" value={ptoRequests.length.toString()} icon={Calendar} description={`${pendingPTO.length} pending`} />
          <StatsCard title="My Submissions" value={(timeEntries.length + expenses.length).toString()} icon={CheckSquare} description={`${pendingTimeEntries.length + pendingExpenses.length} pending approval`} />
        </div>
      )}

      <DashboardFilters isManager={isManager} />

      <Tabs defaultValue="time" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="time" data-testid="tab-time-entries">Time Entries</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
          <TabsTrigger value="pto" data-testid="tab-pto">PTO Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="time" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {timeEntries.slice(0, 6).map(entry => (
              <TimeEntryCard
                key={entry.id}
                id={entry.id}
                date={entry.date ? new Date(entry.date) : new Date()}
                hours={entry.hours || 0}
                location={entry.location || "N/A"}
                project={entry.project || "N/A"}
                priority={(entry.priority as "high" | "medium" | "low") || "medium"}
                status={(entry.status as "pending" | "approved" | "rejected") || "pending"}
                employeeName={isManager ? getEmployeeName(entry.employeeId) : undefined}
              />
            ))}
            {timeEntries.length === 0 && (
              <p className="text-muted-foreground col-span-3 text-center py-8">No time entries found</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {expenses.slice(0, 6).map(expense => (
              <ExpenseCard
                key={expense.id}
                id={expense.id}
                date={expense.date ? new Date(expense.date) : new Date()}
                amount={expense.amount || 0}
                description={expense.description || "N/A"}
                paymentMethod={expense.paymentMethod || "Cash"}
                status={(expense.status as "pending" | "approved" | "rejected") || "pending"}
                employeeName={isManager ? getEmployeeName(expense.employeeId) : undefined}
                hasAttachments={!!expense.hasAttachments}
              />
            ))}
            {expenses.length === 0 && (
              <p className="text-muted-foreground col-span-3 text-center py-8">No expenses found</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="pto" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ptoRequests.slice(0, 6).map(pto => {
              const start = pto.startDate ? new Date(pto.startDate) : new Date();
              const end = pto.endDate ? new Date(pto.endDate) : new Date();
              const duration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
              return (
                <PTOCard
                  key={pto.id}
                  id={pto.id}
                  startDate={start}
                  endDate={end}
                  leaveType={pto.leaveType || "Vacation"}
                  status={(pto.status as "pending" | "approved" | "rejected") || "pending"}
                  employeeName={isManager ? getEmployeeName(pto.employeeId) : undefined}
                  duration={duration}
                />
              );
            })}
            {ptoRequests.length === 0 && (
              <p className="text-muted-foreground col-span-3 text-center py-8">No PTO requests found</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
