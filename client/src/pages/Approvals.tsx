import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardFilters } from "@/components/DashboardFilters";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { ExpenseCard } from "@/components/ExpenseCard";
import { PTOCard } from "@/components/PTOCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Clock, DollarSign, Calendar, User, MapPin, Briefcase, Check, X } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TimeEntry, Expense, PTORequest } from "@shared/schema";

export default function Approvals() {
  const { toast } = useToast();
  
  const [viewTimeEntry, setViewTimeEntry] = useState<TimeEntry | null>(null);
  const [isTimeDialogOpen, setIsTimeDialogOpen] = useState(false);
  
  const [viewExpense, setViewExpense] = useState<Expense | null>(null);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  
  const [viewPTO, setViewPTO] = useState<PTORequest | null>(null);
  const [isPTODialogOpen, setIsPTODialogOpen] = useState(false);

  const { data: timeEntries = [], isLoading: loadingTime } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: ptoRequests = [], isLoading: loadingPTO } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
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
      toast({ title: "Approved", description: "Time entry has been approved." });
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
      toast({ title: "Rejected", description: "Time entry has been rejected.", variant: "destructive" });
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

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find((e: any) => e.id === employeeId);
    return emp?.name || "Unknown";
  };

  const pendingTimeEntries = timeEntries.filter(e => e.status === "pending");
  const pendingExpenses = expenses.filter(e => e.status === "pending");
  const pendingPTORequests = ptoRequests.filter(e => e.status === "pending");

  const isLoading = loadingTime || loadingExpenses || loadingPTO;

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
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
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
      </Tabs>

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
                <h4 className="font-semibold text-sm">Entry Details</h4>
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
    </div>
  );
}
