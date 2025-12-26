import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { Clock, DollarSign, Calendar, User, MapPin, Briefcase, Check, X, Edit, Save, Heart } from "lucide-react";

interface TimeEntry {
  id: string;
  date: Date;
  hours: number;
  location: string;
  project: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "approved" | "rejected";
  employeeName: string;
  description?: string;
}

interface ExpenseEntry {
  id: string;
  date: Date;
  amount: number;
  description: string;
  paymentMethod: string;
  status: "pending" | "approved" | "rejected";
  employeeName: string;
  hasAttachments: boolean;
  category?: string;
}

interface PTOEntry {
  id: string;
  startDate: Date;
  endDate: Date;
  leaveType: string;
  status: "pending" | "approved" | "rejected";
  employeeName: string;
  duration: number;
}

export default function Approvals() {
  const { toast } = useToast();
  
  const [viewTimeEntry, setViewTimeEntry] = useState<TimeEntry | null>(null);
  const [isTimeDialogOpen, setIsTimeDialogOpen] = useState(false);
  const [isTimeEditing, setIsTimeEditing] = useState(false);
  
  const [viewExpense, setViewExpense] = useState<ExpenseEntry | null>(null);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [isExpenseEditing, setIsExpenseEditing] = useState(false);
  
  const [viewPTO, setViewPTO] = useState<PTOEntry | null>(null);
  const [isPTODialogOpen, setIsPTODialogOpen] = useState(false);

  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([
    { id: "1", date: new Date(2025, 10, 25), hours: 8, location: "Downtown Office", project: "Community Outreach", priority: "high", status: "pending", employeeName: "Ahmed Hassan", description: "Door-to-door community engagement" },
    { id: "2", date: new Date(2025, 10, 24), hours: 6, location: "Remote", project: "Fundraising", priority: "medium", status: "pending", employeeName: "Fatima Ahmed" },
    { id: "3", date: new Date(2025, 10, 23), hours: 7, location: "North Branch", project: "Education", priority: "low", status: "pending", employeeName: "Omar Ibrahim" },
  ]);

  const [expenses, setExpenses] = useState<ExpenseEntry[]>([
    { id: "1", date: new Date(2025, 10, 24), amount: 245.50, description: "Marketing materials", paymentMethod: "Cash", status: "pending", employeeName: "Sarah Abdullah", hasAttachments: true, category: "Marketing" },
    { id: "2", date: new Date(2025, 10, 22), amount: 150.00, description: "Event supplies", paymentMethod: "Credit Card", status: "pending", employeeName: "Zahra Williams", hasAttachments: false, category: "Events" },
  ]);

  const [ptoRequests, setPTORequests] = useState<PTOEntry[]>([
    { id: "1", startDate: new Date(2025, 11, 15), endDate: new Date(2025, 11, 20), leaveType: "Vacation", status: "pending", employeeName: "Omar Ibrahim", duration: 5 },
    { id: "2", startDate: new Date(2025, 11, 1), endDate: new Date(2025, 11, 2), leaveType: "Personal", status: "pending", employeeName: "Maryam Rashid", duration: 2 },
  ]);

  const handleApprove = (type: string, id: string) => {
    if (type === "Time entry") {
      setTimeEntries(entries => entries.map(e => e.id === id ? { ...e, status: "approved" as const } : e));
      setIsTimeDialogOpen(false);
    } else if (type === "Expense") {
      setExpenses(entries => entries.map(e => e.id === id ? { ...e, status: "approved" as const } : e));
      setIsExpenseDialogOpen(false);
    } else if (type === "PTO request") {
      setPTORequests(entries => entries.map(e => e.id === id ? { ...e, status: "approved" as const } : e));
      setIsPTODialogOpen(false);
    }
    toast({
      title: "Approved",
      description: `${type} has been approved successfully.`,
    });
  };

  const handleReject = (type: string, id: string) => {
    if (type === "Time entry") {
      setTimeEntries(entries => entries.map(e => e.id === id ? { ...e, status: "rejected" as const } : e));
      setIsTimeDialogOpen(false);
    } else if (type === "Expense") {
      setExpenses(entries => entries.map(e => e.id === id ? { ...e, status: "rejected" as const } : e));
      setIsExpenseDialogOpen(false);
    } else if (type === "PTO request") {
      setPTORequests(entries => entries.map(e => e.id === id ? { ...e, status: "rejected" as const } : e));
      setIsPTODialogOpen(false);
    }
    toast({
      title: "Rejected",
      description: `${type} has been rejected.`,
      variant: "destructive",
    });
  };

  const handleViewTimeEntry = (entry: TimeEntry) => {
    setViewTimeEntry(entry);
    setIsTimeEditing(false);
    setIsTimeDialogOpen(true);
  };

  const handleViewExpense = (expense: ExpenseEntry) => {
    setViewExpense(expense);
    setIsExpenseEditing(false);
    setIsExpenseDialogOpen(true);
  };

  const handleViewPTO = (pto: PTOEntry) => {
    setViewPTO(pto);
    setIsPTODialogOpen(true);
  };

  const pendingTimeEntries = timeEntries.filter(e => e.status === "pending");
  const pendingExpenses = expenses.filter(e => e.status === "pending");
  const pendingPTORequests = ptoRequests.filter(e => e.status === "pending");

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
                  date={entry.date}
                  hours={entry.hours}
                  location={entry.location}
                  project={entry.project}
                  priority={entry.priority}
                  status={entry.status}
                  employeeName={entry.employeeName}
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
                  date={expense.date}
                  amount={expense.amount}
                  description={expense.description}
                  paymentMethod={expense.paymentMethod}
                  status={expense.status}
                  employeeName={expense.employeeName}
                  hasAttachments={expense.hasAttachments}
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
                  id={request.id}
                  startDate={request.startDate}
                  endDate={request.endDate}
                  leaveType={request.leaveType}
                  status={request.status}
                  employeeName={request.employeeName}
                  duration={request.duration}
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
                    <p className="font-medium">{format(viewTimeEntry.date, "MMM dd, yyyy")}</p>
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
                    <p className="font-medium">{format(viewExpense.date, "MMM dd, yyyy")}</p>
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
                <Button onClick={() => handleApprove('Expense', viewExpense.id)} className="bg-chart-2 hover:bg-chart-2/90">
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button onClick={() => handleReject('Expense', viewExpense.id)} variant="destructive">
                  <X className="h-4 w-4 mr-1" />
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
                    <p className="font-medium">{viewPTO.employeeName}</p>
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
                <p>{format(viewPTO.startDate, "MMMM dd, yyyy")} - {format(viewPTO.endDate, "MMMM dd, yyyy")}</p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button onClick={() => handleApprove('PTO request', viewPTO.id)} className="bg-chart-2 hover:bg-chart-2/90">
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button onClick={() => handleReject('PTO request', viewPTO.id)} variant="destructive">
                  <X className="h-4 w-4 mr-1" />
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
