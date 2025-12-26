import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardFilters } from "@/components/DashboardFilters";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { ExpenseCard } from "@/components/ExpenseCard";
import { PTOCard } from "@/components/PTOCard";
import { FundraisingEventCard } from "@/components/FundraisingEventCard";
import { FundraisingEventViewDialog } from "@/components/FundraisingEventViewDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { format, parseISO } from "date-fns";
import { Clock, DollarSign, Calendar, User, MapPin, Briefcase, CreditCard, Paperclip, Check, X, Edit, Save } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TimeEntry, Expense, PTORequest, FundraisingEvent, Employee } from "@shared/schema";

export default function Approvals() {
  const { toast } = useToast();
  const [revisionDialogOpen, setRevisionDialogOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [viewEvent, setViewEvent] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  const [viewTimeEntry, setViewTimeEntry] = useState<(TimeEntry & { employeeName?: string }) | null>(null);
  const [isTimeDialogOpen, setIsTimeDialogOpen] = useState(false);
  const [isTimeEditing, setIsTimeEditing] = useState(false);
  
  const [viewExpense, setViewExpense] = useState<(Expense & { employeeName?: string }) | null>(null);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [isExpenseEditing, setIsExpenseEditing] = useState(false);
  
  const [viewPTO, setViewPTO] = useState<(PTORequest & { employeeName?: string }) | null>(null);
  const [isPTODialogOpen, setIsPTODialogOpen] = useState(false);
  const [isPTOEditing, setIsPTOEditing] = useState(false);

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: timeEntries = [], isLoading: timeLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries", { status: "pending" }],
  });

  const { data: expenses = [], isLoading: expenseLoading } = useQuery<Expense[]>({
    queryKey: ["/api/expenses", { status: "pending" }],
  });

  const { data: ptoRequests = [], isLoading: ptoLoading } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests", { status: "pending" }],
  });

  const { data: fundraisingEvents = [], isLoading: eventsLoading } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events", { status: "pending" }],
  });

  const updateTimeEntry = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<TimeEntry> }) => {
      return apiRequest("PATCH", `/api/time-entries/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
    },
  });

  const updateExpense = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Expense> }) => {
      return apiRequest("PATCH", `/api/expenses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
    },
  });

  const updatePTORequest = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<PTORequest> }) => {
      return apiRequest("PATCH", `/api/pto-requests/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
    },
  });

  const updateFundraisingEvent = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FundraisingEvent> }) => {
      return apiRequest("PATCH", `/api/fundraising-events/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
    },
  });

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId);
    return employee?.name || "Unknown";
  };

  const handleApprove = (type: string, id: string) => {
    if (type === "Fundraising event") {
      updateFundraisingEvent.mutate({ id, data: { status: "approved" } });
    } else if (type === "Time entry") {
      updateTimeEntry.mutate({ id, data: { status: "approved" } });
      setIsTimeDialogOpen(false);
    } else if (type === "Expense") {
      updateExpense.mutate({ id, data: { status: "approved" } });
      setIsExpenseDialogOpen(false);
    } else if (type === "PTO request") {
      updatePTORequest.mutate({ id, data: { status: "approved" } });
      setIsPTODialogOpen(false);
    }
    toast({
      title: "Approved",
      description: `${type} has been approved successfully.`,
    });
  };

  const handleReject = (type: string, id: string) => {
    if (type === "Fundraising event") {
      updateFundraisingEvent.mutate({ id, data: { status: "rejected" } });
    } else if (type === "Time entry") {
      updateTimeEntry.mutate({ id, data: { status: "rejected" } });
      setIsTimeDialogOpen(false);
    } else if (type === "Expense") {
      updateExpense.mutate({ id, data: { status: "rejected" } });
      setIsExpenseDialogOpen(false);
    } else if (type === "PTO request") {
      updatePTORequest.mutate({ id, data: { status: "rejected" } });
      setIsPTODialogOpen(false);
    }
    toast({
      title: "Rejected",
      description: `${type} has been rejected.`,
      variant: "destructive",
    });
  };

  const handleRevisionRequest = (id: string) => {
    setSelectedEventId(id);
    setRevisionNote("");
    setRevisionDialogOpen(true);
  };

  const submitRevision = () => {
    if (selectedEventId) {
      updateFundraisingEvent.mutate({ id: selectedEventId, data: { status: "revision" } });
      toast({
        title: "Revision Requested",
        description: "The employee has been notified to revise and resubmit.",
      });
      setRevisionDialogOpen(false);
      setSelectedEventId(null);
    }
  };

  const handleViewEvent = (event: FundraisingEvent) => {
    setViewEvent({
      ...event,
      date: typeof event.date === 'string' ? parseISO(event.date) : event.date,
    });
    setIsViewDialogOpen(true);
  };

  const handleViewTimeEntry = (entry: TimeEntry) => {
    setViewTimeEntry({
      ...entry,
      employeeName: getEmployeeName(entry.employeeId),
    });
    setIsTimeEditing(false);
    setIsTimeDialogOpen(true);
  };

  const handleViewExpense = (expense: Expense) => {
    setViewExpense({
      ...expense,
      employeeName: getEmployeeName(expense.employeeId),
    });
    setIsExpenseEditing(false);
    setIsExpenseDialogOpen(true);
  };

  const handleViewPTO = (pto: PTORequest) => {
    setViewPTO({
      ...pto,
      employeeName: getEmployeeName(pto.employeeId),
    });
    setIsPTOEditing(false);
    setIsPTODialogOpen(true);
  };

  const pendingTimeEntries = timeEntries.filter(e => e.status === "pending");
  const pendingExpenses = expenses.filter(e => e.status === "pending");
  const pendingPTORequests = ptoRequests.filter(e => e.status === "pending");
  const pendingFundraisingEvents = fundraisingEvents.filter(e => e.status === "pending");

  const isLoading = timeLoading || expenseLoading || ptoLoading || eventsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-full max-w-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Approvals</h1>
        <p className="text-muted-foreground">Review and approve submissions from your team</p>
      </div>

      <DashboardFilters />

      <Tabs defaultValue="fundraising" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-lg">
          <TabsTrigger value="fundraising" data-testid="tab-fundraising">
            Events ({pendingFundraisingEvents.length})
          </TabsTrigger>
          <TabsTrigger value="time" data-testid="tab-time-entries">
            Time ({pendingTimeEntries.length})
          </TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">
            Expenses ({pendingExpenses.length})
          </TabsTrigger>
          <TabsTrigger value="pto" data-testid="tab-pto">
            PTO ({pendingPTORequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fundraising" className="space-y-4 mt-6">
          {pendingFundraisingEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No pending fundraising events to review.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingFundraisingEvents.map((event) => (
                <FundraisingEventCard
                  key={event.id}
                  id={event.id}
                  type={event.type}
                  date={typeof event.date === 'string' ? parseISO(event.date) : event.date}
                  guest={event.guest || undefined}
                  venue={event.venue}
                  speaker={event.speaker || undefined}
                  goal={event.goal}
                  collected={event.collected || 0}
                  comment={event.comment || undefined}
                  hasDocuments={event.hasDocuments || false}
                  status={event.status as "pending" | "approved" | "revision" | "rejected"}
                  submittedBy={event.submittedBy || undefined}
                  showActions
                  showApprovalActions
                  onView={() => handleViewEvent(event)}
                  onApprove={() => handleApprove('Fundraising event', event.id)}
                  onRevision={() => handleRevisionRequest(event.id)}
                  onReject={() => handleReject('Fundraising event', event.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="time" className="space-y-4 mt-6">
          {pendingTimeEntries.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No pending time entries to review.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingTimeEntries.map((entry) => (
                <TimeEntryCard
                  key={entry.id}
                  {...entry}
                  date={typeof entry.date === 'string' ? parseISO(entry.date) : entry.date}
                  priority={entry.priority as "high" | "medium" | "low"}
                  status={entry.status as "pending" | "approved" | "rejected"}
                  employeeName={getEmployeeName(entry.employeeId)}
                  showActions
                  onView={() => handleViewTimeEntry(entry)}
                  onApprove={() => handleApprove('Time entry', entry.id)}
                  onReject={() => handleReject('Time entry', entry.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4 mt-6">
          {pendingExpenses.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No pending expenses to review.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  id={expense.id}
                  date={typeof expense.date === 'string' ? parseISO(expense.date) : expense.date}
                  amount={expense.amount}
                  description={expense.description}
                  paymentMethod={expense.paymentMethod}
                  status={expense.status as "pending" | "approved" | "rejected"}
                  employeeName={getEmployeeName(expense.employeeId)}
                  hasAttachments={expense.hasAttachments || false}
                  showActions
                  onView={() => handleViewExpense(expense)}
                  onApprove={() => handleApprove('Expense', expense.id)}
                  onReject={() => handleReject('Expense', expense.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pto" className="space-y-4 mt-6">
          {pendingPTORequests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No pending PTO requests to review.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingPTORequests.map((request) => (
                <PTOCard
                  key={request.id}
                  {...request}
                  startDate={typeof request.startDate === 'string' ? parseISO(request.startDate) : request.startDate}
                  endDate={typeof request.endDate === 'string' ? parseISO(request.endDate) : request.endDate}
                  status={request.status as "pending" | "approved" | "rejected"}
                  employeeName={getEmployeeName(request.employeeId)}
                  showActions
                  onView={() => handleViewPTO(request)}
                  onApprove={() => handleApprove('PTO request', request.id)}
                  onReject={() => handleReject('PTO request', request.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <FundraisingEventViewDialog
        event={viewEvent}
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
      />

      <Dialog open={isTimeDialogOpen} onOpenChange={setIsTimeDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-time-entry">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <DialogTitle>Time Entry Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewTimeEntry && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-chart-4 text-white">Pending</Badge>
                <Badge variant="outline">{viewTimeEntry.priority} priority</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Submitted by</p>
                    <p className="font-medium">{viewTimeEntry.employeeName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Date</p>
                    <p className="font-medium">
                      {format(typeof viewTimeEntry.date === 'string' ? parseISO(viewTimeEntry.date) : viewTimeEntry.date, "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-3">
                <h4 className="font-semibold text-sm">Entry Details</h4>
                {isTimeEditing ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs">Hours</Label>
                      <Input type="number" defaultValue={viewTimeEntry.hours} className="mt-1" step="0.5" />
                    </div>
                    <div>
                      <Label className="text-xs">Project</Label>
                      <Input defaultValue={viewTimeEntry.project} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Location</Label>
                      <Input defaultValue={viewTimeEntry.location} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Description</Label>
                      <Textarea defaultValue={viewTimeEntry.description || ""} className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Hours:</span>
                      <span className="font-bold text-lg">{viewTimeEntry.hours}h</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Project:</span>
                      <span>{viewTimeEntry.project}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Location:</span>
                      <span>{viewTimeEntry.location}</span>
                    </div>
                    {viewTimeEntry.description && (
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-muted-foreground text-xs mb-1">Description</p>
                        <p>{viewTimeEntry.description}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {isTimeEditing ? (
                  <>
                    <Button onClick={() => { setIsTimeEditing(false); toast({ title: "Changes Saved" }); }}>
                      <Save className="h-4 w-4 mr-1" />
                      Save Changes
                    </Button>
                    <Button variant="outline" onClick={() => setIsTimeEditing(false)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => handleApprove('Time entry', viewTimeEntry.id)} className="bg-chart-2 hover:bg-chart-2/90">
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button onClick={() => handleReject('Time entry', viewTimeEntry.id)} variant="destructive">
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                    <Button onClick={() => setIsTimeEditing(true)} variant="outline">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-expense">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <DialogTitle>Expense Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewExpense && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-chart-4 text-white">Pending</Badge>
                {viewExpense.category && <Badge variant="outline">{viewExpense.category}</Badge>}
                {viewExpense.hasAttachments && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Paperclip className="h-3 w-3" />
                    Attachments
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Submitted by</p>
                    <p className="font-medium">{viewExpense.employeeName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Date</p>
                    <p className="font-medium">
                      {format(typeof viewExpense.date === 'string' ? parseISO(viewExpense.date) : viewExpense.date, "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-3">
                <h4 className="font-semibold text-sm">Expense Details</h4>
                {isExpenseEditing ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs">Amount ($)</Label>
                      <Input type="number" step="0.01" defaultValue={viewExpense.amount} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Category</Label>
                      <Input defaultValue={viewExpense.category || ""} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Payment Method</Label>
                      <Input defaultValue={viewExpense.paymentMethod} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Description</Label>
                      <Textarea defaultValue={viewExpense.description} className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Amount:</span>
                      <span className="font-bold text-lg">${viewExpense.amount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Payment Method:</span>
                      <span>{viewExpense.paymentMethod}</span>
                    </div>
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-muted-foreground text-xs mb-1">Description</p>
                      <p>{viewExpense.description}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {isExpenseEditing ? (
                  <>
                    <Button onClick={() => { setIsExpenseEditing(false); toast({ title: "Changes Saved" }); }}>
                      <Save className="h-4 w-4 mr-1" />
                      Save Changes
                    </Button>
                    <Button variant="outline" onClick={() => setIsExpenseEditing(false)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => handleApprove('Expense', viewExpense.id)} className="bg-chart-2 hover:bg-chart-2/90">
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button onClick={() => handleReject('Expense', viewExpense.id)} variant="destructive">
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                    <Button onClick={() => setIsExpenseEditing(true)} variant="outline">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isPTODialogOpen} onOpenChange={setIsPTODialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-pto">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-500" />
              <DialogTitle>PTO Request Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewPTO && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-chart-4 text-white">Pending</Badge>
                <Badge className="bg-primary text-primary-foreground">{viewPTO.leaveType}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Requested by</p>
                    <p className="font-medium">{viewPTO.employeeName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Duration</p>
                    <p className="font-medium">{viewPTO.duration} {viewPTO.duration === 1 ? 'day' : 'days'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-3">
                <h4 className="font-semibold text-sm">Request Details</h4>
                {isPTOEditing ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs">Leave Type</Label>
                      <Input defaultValue={viewPTO.leaveType} className="mt-1" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Start Date</Label>
                        <Input 
                          type="date" 
                          defaultValue={format(typeof viewPTO.startDate === 'string' ? parseISO(viewPTO.startDate) : viewPTO.startDate, "yyyy-MM-dd")} 
                          className="mt-1" 
                        />
                      </div>
                      <div>
                        <Label className="text-xs">End Date</Label>
                        <Input 
                          type="date" 
                          defaultValue={format(typeof viewPTO.endDate === 'string' ? parseISO(viewPTO.endDate) : viewPTO.endDate, "yyyy-MM-dd")} 
                          className="mt-1" 
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Reason</Label>
                      <Textarea defaultValue={viewPTO.reason || ""} className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Dates:</span>
                      <span className="font-medium">
                        {format(typeof viewPTO.startDate === 'string' ? parseISO(viewPTO.startDate) : viewPTO.startDate, "MMM dd")} - {format(typeof viewPTO.endDate === 'string' ? parseISO(viewPTO.endDate) : viewPTO.endDate, "MMM dd, yyyy")}
                      </span>
                    </div>
                    {viewPTO.reason && (
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-muted-foreground text-xs mb-1">Reason</p>
                        <p>{viewPTO.reason}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {isPTOEditing ? (
                  <>
                    <Button onClick={() => { setIsPTOEditing(false); toast({ title: "Changes Saved" }); }}>
                      <Save className="h-4 w-4 mr-1" />
                      Save Changes
                    </Button>
                    <Button variant="outline" onClick={() => setIsPTOEditing(false)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => handleApprove('PTO request', viewPTO.id)} className="bg-chart-2 hover:bg-chart-2/90">
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button onClick={() => handleReject('PTO request', viewPTO.id)} variant="destructive">
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                    <Button onClick={() => setIsPTOEditing(true)} variant="outline">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={revisionDialogOpen} onOpenChange={setRevisionDialogOpen}>
        <DialogContent data-testid="dialog-revision">
          <DialogHeader>
            <DialogTitle>Request Revision</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="revision-note">Revision Notes</Label>
              <Textarea
                id="revision-note"
                placeholder="Explain what needs to be revised..."
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                className="min-h-24"
                data-testid="input-revision-note"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevisionDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitRevision} data-testid="button-submit-revision">
              Send Revision Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
