import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardFilters } from "@/components/DashboardFilters";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { ExpenseCard } from "@/components/ExpenseCard";
import { PTOCard } from "@/components/PTOCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Clock, DollarSign, Calendar, User, MapPin, Briefcase, Check, X, Banknote, Building2, Phone, FileText } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TimeEntry, Expense, PTORequest, CashCount } from "@shared/schema";

export default function Approvals() {
  const { toast } = useToast();
  
  const [viewTimeEntry, setViewTimeEntry] = useState<TimeEntry | null>(null);
  const [isTimeDialogOpen, setIsTimeDialogOpen] = useState(false);
  
  const [viewExpense, setViewExpense] = useState<Expense | null>(null);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  
  const [viewPTO, setViewPTO] = useState<PTORequest | null>(null);
  const [isPTODialogOpen, setIsPTODialogOpen] = useState(false);
  
  const [viewCashCount, setViewCashCount] = useState<CashCount | null>(null);
  const [isCashCountDialogOpen, setIsCashCountDialogOpen] = useState(false);

  const { data: timeEntries = [], isLoading: loadingTime } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: ptoRequests = [], isLoading: loadingPTO } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const { data: cashCounts = [], isLoading: loadingCashCounts } = useQuery<CashCount[]>({
    queryKey: ["/api/cash-counts"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const approveTimeEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/time-entries/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({ title: "Approved", description: "Activity has been approved." });
      setIsTimeDialogOpen(false);
    },
  });

  const rejectTimeEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/time-entries/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({ title: "Rejected", description: "Activity has been rejected.", variant: "destructive" });
      setIsTimeDialogOpen(false);
    },
  });

  const approveExpenseMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/expenses/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      toast({ title: "Approved", description: "Expense has been approved." });
      setIsExpenseDialogOpen(false);
    },
  });

  const rejectExpenseMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/expenses/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      toast({ title: "Rejected", description: "Expense has been rejected.", variant: "destructive" });
      setIsExpenseDialogOpen(false);
    },
  });

  const approvePTOMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/pto-requests/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      toast({ title: "Approved", description: "PTO request has been approved." });
      setIsPTODialogOpen(false);
    },
  });

  const rejectPTOMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/pto-requests/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      toast({ title: "Rejected", description: "PTO request has been rejected.", variant: "destructive" });
      setIsPTODialogOpen(false);
    },
  });

  const approveCashCountMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/cash-counts/${id}`, { status: "approved", editReason: "Manager approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cash-counts"] });
      toast({ title: "Approved", description: "Cash count has been approved." });
      setIsCashCountDialogOpen(false);
    },
  });

  const rejectCashCountMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/cash-counts/${id}`, { status: "rejected", editReason: "Manager rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cash-counts"] });
      toast({ title: "Rejected", description: "Cash count has been rejected.", variant: "destructive" });
      setIsCashCountDialogOpen(false);
    },
  });

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find((e: any) => e.id === employeeId);
    return emp?.name || "Unknown";
  };

  const pendingTimeEntries = timeEntries.filter(e => e.status === "pending");
  const pendingExpenses = expenses.filter(e => e.status === "pending");
  const pendingPTORequests = ptoRequests.filter(e => e.status === "pending");
  const pendingCashCounts = cashCounts.filter(e => e.status === "pending");

  const isLoading = loadingTime || loadingExpenses || loadingPTO || loadingCashCounts;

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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Approvals</h1>
        <p className="text-muted-foreground">Review and approve submissions from your team</p>
      </div>

      <DashboardFilters isManager />

      <Tabs defaultValue="time" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-2xl">
          <TabsTrigger value="time" data-testid="tab-time-entries">
            Activities ({pendingTimeEntries.length})
          </TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">
            Expenses ({pendingExpenses.length})
          </TabsTrigger>
          <TabsTrigger value="pto" data-testid="tab-pto">
            PTO ({pendingPTORequests.length})
          </TabsTrigger>
          <TabsTrigger value="cash-counts" data-testid="tab-cash-counts">
            Cash Counts ({pendingCashCounts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="time" className="space-y-4 mt-6">
          {pendingTimeEntries.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No pending activities to review.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingTimeEntries.map((entry) => (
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
                  showActions
                  onView={() => { setViewTimeEntry(entry); setIsTimeDialogOpen(true); }}
                  onApprove={() => approveTimeEntryMutation.mutate(entry.id)}
                  onReject={() => rejectTimeEntryMutation.mutate(entry.id)}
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
                  date={new Date(expense.date)}
                  amount={expense.amount}
                  description={expense.description}
                  paymentMethod={expense.paymentMethod}
                  status={expense.status as "pending" | "approved" | "rejected"}
                  employeeName={getEmployeeName(expense.employeeId)}
                  hasAttachments={expense.hasAttachments || false}
                  showActions
                  onView={() => { setViewExpense(expense); setIsExpenseDialogOpen(true); }}
                  onApprove={() => approveExpenseMutation.mutate(expense.id)}
                  onReject={() => rejectExpenseMutation.mutate(expense.id)}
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
                  id={request.id}
                  startDate={new Date(request.startDate)}
                  endDate={new Date(request.endDate)}
                  leaveType={request.leaveType}
                  status={request.status as "pending" | "approved" | "rejected"}
                  employeeName={getEmployeeName(request.employeeId)}
                  duration={request.duration}
                  showActions
                  onView={() => { setViewPTO(request); setIsPTODialogOpen(true); }}
                  onApprove={() => approvePTOMutation.mutate(request.id)}
                  onReject={() => rejectPTOMutation.mutate(request.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="cash-counts" className="space-y-4 mt-6">
          {pendingCashCounts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No pending cash counts to review.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingCashCounts.map((cashCount) => {
                const formData = cashCount.formData as any;
                return (
                  <Card key={cashCount.id} className="hover-elevate cursor-pointer" onClick={() => { setViewCashCount(cashCount); setIsCashCountDialogOpen(true); }} data-testid={`card-cash-count-${cashCount.id}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Banknote className="h-4 w-4 text-green-500" />
                          <CardTitle className="text-sm font-medium truncate">{formData?.masjidPlace || "Cash Count"}</CardTitle>
                        </div>
                        <Badge className="bg-chart-4 text-white">Pending</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span>{getEmployeeName(cashCount.employeeId)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{format(new Date(cashCount.date), "MMM dd, yyyy")}</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-green-600 dark:text-green-400">
                        <DollarSign className="h-3 w-3" />
                        <span>Total: ${(formData?.fundraiseTotal || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button 
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); approveCashCountMutation.mutate(cashCount.id); }}
                          className="bg-chart-2"
                          disabled={approveCashCountMutation.isPending}
                          data-testid={`button-approve-cash-count-${cashCount.id}`}
                        >
                          <Check className="h-3 w-3 mr-1" /> Approve
                        </Button>
                        <Button 
                          size="sm"
                          variant="destructive"
                          onClick={(e) => { e.stopPropagation(); rejectCashCountMutation.mutate(cashCount.id); }}
                          disabled={rejectCashCountMutation.isPending}
                          data-testid={`button-reject-cash-count-${cashCount.id}`}
                        >
                          <X className="h-3 w-3 mr-1" /> Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isTimeDialogOpen} onOpenChange={setIsTimeDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-time-entry">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-500" />
              <DialogTitle>Activity Details</DialogTitle>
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
                    <p className="font-medium">{getEmployeeName(viewTimeEntry.employeeId)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Date</p>
                    <p className="font-medium">{format(new Date(viewTimeEntry.date), "MMM dd, yyyy")}</p>
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                <h4 className="font-semibold text-sm">Activity Details</h4>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Project:</span>
                  <span className="font-semibold">{viewTimeEntry.project}</span>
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

              <div className="flex flex-wrap gap-2 pt-2">
                <Button 
                  onClick={() => approveTimeEntryMutation.mutate(viewTimeEntry.id)} 
                  className="bg-chart-2 hover:bg-chart-2/90"
                  disabled={approveTimeEntryMutation.isPending}
                >
                  {approveTimeEntryMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                  Approve
                </Button>
                <Button 
                  onClick={() => rejectTimeEntryMutation.mutate(viewTimeEntry.id)} 
                  variant="destructive"
                  disabled={rejectTimeEntryMutation.isPending}
                >
                  {rejectTimeEntryMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                  Reject
                </Button>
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
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Submitted by</p>
                    <p className="font-medium">{getEmployeeName(viewExpense.employeeId)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Date</p>
                    <p className="font-medium">{format(new Date(viewExpense.date), "MMM dd, yyyy")}</p>
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                <h4 className="font-semibold text-sm">Expense Details</h4>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-bold text-lg">${viewExpense.amount.toFixed(2)}</span>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Description</p>
                  <p>{viewExpense.description}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Payment Method</p>
                  <p>{viewExpense.paymentMethod}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button 
                  onClick={() => approveExpenseMutation.mutate(viewExpense.id)} 
                  className="bg-chart-2 hover:bg-chart-2/90"
                  disabled={approveExpenseMutation.isPending}
                >
                  {approveExpenseMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                  Approve
                </Button>
                <Button 
                  onClick={() => rejectExpenseMutation.mutate(viewExpense.id)} 
                  variant="destructive"
                  disabled={rejectExpenseMutation.isPending}
                >
                  {rejectExpenseMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isPTODialogOpen} onOpenChange={setIsPTODialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-pto">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <DialogTitle>PTO Request Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewPTO && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-chart-4 text-white">Pending</Badge>
                <Badge variant="outline">{viewPTO.leaveType}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Requested by</p>
                    <p className="font-medium">{getEmployeeName(viewPTO.employeeId)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Duration</p>
                    <p className="font-medium">{viewPTO.duration} {viewPTO.duration === 1 ? 'day' : 'days'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                <h4 className="font-semibold text-sm">Leave Period</h4>
                <p>{format(new Date(viewPTO.startDate), "MMMM dd, yyyy")} - {format(new Date(viewPTO.endDate), "MMMM dd, yyyy")}</p>
                {viewPTO.reason && (
                  <div className="mt-2 pt-2 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Reason</p>
                    <p>{viewPTO.reason}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button 
                  onClick={() => approvePTOMutation.mutate(viewPTO.id)} 
                  className="bg-chart-2 hover:bg-chart-2/90"
                  disabled={approvePTOMutation.isPending}
                >
                  {approvePTOMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                  Approve
                </Button>
                <Button 
                  onClick={() => rejectPTOMutation.mutate(viewPTO.id)} 
                  variant="destructive"
                  disabled={rejectPTOMutation.isPending}
                >
                  {rejectPTOMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCashCountDialogOpen} onOpenChange={setIsCashCountDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh]" data-testid="dialog-cash-count">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-green-500" />
              <DialogTitle>Cash Count Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewCashCount && (() => {
            const formData = viewCashCount.formData as any;
            const bills = formData?.bills || {};
            return (
              <ScrollArea className="max-h-[60vh] pr-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="bg-chart-4 text-white">Pending</Badge>
                    {viewCashCount.fundraisingEventId && (
                      <Badge variant="outline">Event Linked</Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground text-xs">Submitted by</p>
                        <p className="font-medium">{getEmployeeName(viewCashCount.employeeId)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground text-xs">Date</p>
                        <p className="font-medium">{format(new Date(viewCashCount.date), "MMM dd, yyyy")}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                    <h4 className="font-semibold text-sm">Event Details</h4>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Location:</span>
                      <span>{formData?.masjidPlace || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Address:</span>
                      <span>{formData?.address || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Contact:</span>
                      <span>{formData?.contactPhone || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Purpose:</span>
                      <span>{formData?.purpose || "N/A"}</span>
                    </div>
                  </div>

                  <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                    <h4 className="font-semibold text-sm">Cash Breakdown</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      <div>$1 bills: {bills.ones || 0}</div>
                      <div>$5 bills: {bills.fives || 0}</div>
                      <div>$10 bills: {bills.tens || 0}</div>
                      <div>$20 bills: {bills.twenties || 0}</div>
                      <div>$50 bills: {bills.fifties || 0}</div>
                      <div>$100 bills: {bills.hundreds || 0}</div>
                    </div>
                    <div className="pt-2 border-t font-semibold text-green-600 dark:text-green-400">
                      Total Cash: ${(formData?.totalCash || 0).toFixed(2)}
                    </div>
                  </div>

                  <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                    <h4 className="font-semibold text-sm">Other Collections</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div>Checks: {formData?.checks?.count || 0} = ${parseFloat(formData?.checks?.total || "0").toFixed(2)}</div>
                      <div>Square: {formData?.square?.count || 0} = ${parseFloat(formData?.square?.total || "0").toFixed(2)}</div>
                      <div>Zelle: {formData?.zelle?.count || 0} = ${parseFloat(formData?.zelle?.total || "0").toFixed(2)}</div>
                      <div>Online: ${parseFloat(formData?.online || "0").toFixed(2)}</div>
                    </div>
                    <div className="pt-2 border-t font-bold text-lg text-green-600 dark:text-green-400">
                      Total Fundraise: ${(formData?.fundraiseTotal || 0).toFixed(2)}
                    </div>
                  </div>

                  {(formData?.counter1?.name || formData?.counter2?.name) && (
                    <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                      <h4 className="font-semibold text-sm">Signatures</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <div>Counter 1: {formData?.counter1?.name || "N/A"}</div>
                        <div>Counter 2: {formData?.counter2?.name || "N/A"}</div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button 
                      onClick={() => approveCashCountMutation.mutate(viewCashCount.id)} 
                      className="bg-chart-2"
                      disabled={approveCashCountMutation.isPending}
                    >
                      {approveCashCountMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                      Approve
                    </Button>
                    <Button 
                      onClick={() => rejectCashCountMutation.mutate(viewCashCount.id)} 
                      variant="destructive"
                      disabled={rejectCashCountMutation.isPending}
                    >
                      {rejectCashCountMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                      Reject
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
