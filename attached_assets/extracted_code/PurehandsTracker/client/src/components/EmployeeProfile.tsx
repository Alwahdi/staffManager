import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Mail, Phone, MapPin, Briefcase, Edit, Save, Calendar, CheckCircle, Clock, Heart, TrendingUp, Eye, DollarSign, X } from "lucide-react";
import type { Employee } from "@shared/schema";

interface EmployeeProfileProps {
  employee: Employee;
  canEdit?: boolean;
}

interface EventDetail {
  id: string;
  name: string;
  date: string;
  venue: string;
  type: string;
  goal?: number;
  collected?: number;
  status: "completed" | "pending" | "approved";
}

interface PTODetail {
  id: string;
  startDate: string;
  endDate: string;
  days: number;
  type: string;
  status: "approved" | "pending" | "rejected";
  reason?: string;
}

interface TimeDetail {
  id: string;
  date: string;
  hours: number;
  project: string;
  description: string;
}

interface ExpenseDetail {
  id: string;
  date: string;
  category: string;
  amount: number;
  description: string;
  status: "approved" | "pending" | "rejected";
}

const generateEventDetails = (count: number, status: "completed" | "pending"): EventDetail[] => {
  const eventTypes = ["Charity Dinner", "Community Iftar", "Fundraising Gala", "Youth Workshop", "Health Fair", "Education Drive", "Emergency Relief", "Food Distribution"];
  const venues = ["Grand Ballroom", "Community Center", "Islamic Center", "Convention Hall", "Hotel Conference", "School Auditorium", "Park Pavilion"];
  
  return Array.from({ length: count }, (_, i) => ({
    id: `event-${status}-${i}`,
    name: eventTypes[i % eventTypes.length],
    date: new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toLocaleDateString(),
    venue: venues[i % venues.length],
    type: status === "completed" ? "completed" : "upcoming",
    goal: Math.floor(Math.random() * 50000) + 10000,
    collected: status === "completed" ? Math.floor(Math.random() * 50000) + 10000 : undefined,
    status: status === "completed" ? "completed" : "pending",
  }));
};

const generatePTODetails = (days: number): PTODetail[] => {
  const ptoTypes = ["Vacation", "Sick Leave", "Personal Day", "Family Emergency", "Religious Holiday"];
  const details: PTODetail[] = [];
  let remainingDays = days;
  
  while (remainingDays > 0) {
    const daysForThis = Math.min(Math.floor(Math.random() * 5) + 1, remainingDays);
    const startDate = new Date(2025, Math.floor(Math.random() * 11), Math.floor(Math.random() * 28) + 1);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + daysForThis - 1);
    
    details.push({
      id: `pto-${details.length}`,
      startDate: startDate.toLocaleDateString(),
      endDate: endDate.toLocaleDateString(),
      days: daysForThis,
      type: ptoTypes[Math.floor(Math.random() * ptoTypes.length)],
      status: "approved",
      reason: "Time off request",
    });
    remainingDays -= daysForThis;
  }
  
  return details;
};

const generateTimeDetails = (totalHours: number): TimeDetail[] => {
  const projects = ["Community Outreach", "Donor Relations", "Event Planning", "Administrative", "Training", "Marketing Campaign", "Partner Coordination"];
  const descriptions = ["Team meeting and planning", "Stakeholder calls", "Documentation review", "Field work", "Report preparation", "Client presentation", "Data entry"];
  const details: TimeDetail[] = [];
  let remainingHours = totalHours;
  const daysInMonth = 22;
  
  for (let day = 1; day <= daysInMonth && remainingHours > 0; day++) {
    const hoursForDay = Math.min(Math.floor(Math.random() * 4) + 6, remainingHours);
    details.push({
      id: `time-${day}`,
      date: new Date(2025, 10, day).toLocaleDateString(),
      hours: hoursForDay,
      project: projects[Math.floor(Math.random() * projects.length)],
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
    });
    remainingHours -= hoursForDay;
  }
  
  return details.reverse();
};

const generateExpenseDetails = (count: number): ExpenseDetail[] => {
  const categories = ["Travel", "Meals", "Office Supplies", "Transportation", "Communication", "Event Costs", "Training Materials"];
  const descriptions = ["Client meeting lunch", "Uber to venue", "Conference supplies", "Monthly phone bill", "Office stationery", "Event catering deposit", "Workshop materials"];
  
  return Array.from({ length: count }, (_, i) => ({
    id: `expense-${i}`,
    date: new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toLocaleDateString(),
    category: categories[i % categories.length],
    amount: Math.floor(Math.random() * 500) + 25,
    description: descriptions[i % descriptions.length],
    status: Math.random() > 0.2 ? "approved" : "pending",
  }));
};

type DetailType = "eventsCompleted" | "eventsPending" | "pto" | "hours" | "expenses" | null;

export function EmployeeProfile({ employee, canEdit = false }: EmployeeProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [notes, setNotes] = useState("");
  const [detailView, setDetailView] = useState<DetailType>(null);

  const stats = { 
    eventsCompleted: 8 + Math.floor(Math.random() * 10), 
    eventsPending: Math.floor(Math.random() * 5), 
    ptoDaysUsed: employee.ptoDaysUsed, 
    ptoDaysTotal: employee.ptoDaysTotal, 
    hoursThisMonth: 140 + Math.floor(Math.random() * 40),
    expensesSubmitted: 5 + Math.floor(Math.random() * 15)
  };

  const handleSave = () => {
    console.log('Saving manager notes:', notes);
    setIsEditing(false);
  };

  const getDetailTitle = () => {
    switch (detailView) {
      case "eventsCompleted": return "Completed Events";
      case "eventsPending": return "Pending Events";
      case "pto": return "PTO History";
      case "hours": return "Time Entries This Month";
      case "expenses": return "Expense History";
      default: return "";
    }
  };

  const renderDetailContent = () => {
    switch (detailView) {
      case "eventsCompleted":
        const completedEvents = generateEventDetails(stats.eventsCompleted, "completed");
        return (
          <div className="space-y-3">
            {completedEvents.map((event) => (
              <Card key={event.id} className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium">{event.name}</h4>
                        <Badge variant="outline" className="text-chart-2 border-chart-2">Completed</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{event.venue}</p>
                      <p className="text-xs text-muted-foreground">{event.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-chart-2">${event.collected?.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">of ${event.goal?.toLocaleString()} goal</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );
      
      case "eventsPending":
        const pendingEvents = generateEventDetails(stats.eventsPending, "pending");
        return (
          <div className="space-y-3">
            {pendingEvents.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No pending events</p>
            ) : (
              pendingEvents.map((event) => (
                <Card key={event.id} className="bg-muted/50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium">{event.name}</h4>
                          <Badge variant="outline" className="text-chart-4 border-chart-4">Upcoming</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{event.venue}</p>
                        <p className="text-xs text-muted-foreground">{event.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">${event.goal?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">goal</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        );
      
      case "pto":
        const ptoDetails = generatePTODetails(stats.ptoDaysUsed);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-purple-500/10 rounded-md">
              <span className="text-sm font-medium">Total PTO Balance</span>
              <span className="font-bold">{stats.ptoDaysUsed} / {stats.ptoDaysTotal} days used</span>
            </div>
            {ptoDetails.map((pto) => (
              <Card key={pto.id} className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium">{pto.type}</h4>
                        <Badge variant="outline" className="text-green-500 border-green-500">{pto.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {pto.startDate} - {pto.endDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-purple-500">{pto.days}</p>
                      <p className="text-xs text-muted-foreground">days</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );
      
      case "hours":
        const timeDetails = generateTimeDetails(stats.hoursThisMonth);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-md">
              <span className="text-sm font-medium">Total Hours This Month</span>
              <span className="font-bold text-blue-500">{stats.hoursThisMonth} hours</span>
            </div>
            {timeDetails.slice(0, 15).map((time) => (
              <Card key={time.id} className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium">{time.project}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{time.description}</p>
                      <p className="text-xs text-muted-foreground">{time.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-500">{time.hours}h</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );
      
      case "expenses":
        const expenseDetails = generateExpenseDetails(stats.expensesSubmitted);
        const totalExpenses = expenseDetails.reduce((sum, e) => sum + e.amount, 0);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-orange-500/10 rounded-md">
              <span className="text-sm font-medium">Total Expenses</span>
              <span className="font-bold text-orange-500">${totalExpenses.toLocaleString()}</span>
            </div>
            {expenseDetails.map((expense) => (
              <Card key={expense.id} className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium">{expense.category}</h4>
                        <Badge 
                          variant="outline" 
                          className={expense.status === "approved" ? "text-green-500 border-green-500" : "text-yellow-500 border-yellow-500"}
                        >
                          {expense.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{expense.description}</p>
                      <p className="text-xs text-muted-foreground">{expense.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-orange-500">${expense.amount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4" data-testid="profile-employee">
      <Card>
        <CardHeader>
          <div className="flex items-start gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={employee.avatar || undefined} />
              <AvatarFallback className="text-xl">{employee.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <CardTitle data-testid="text-employee-name">{employee.name}</CardTitle>
                <Badge className={employee.status === "active" ? "bg-chart-2 text-white" : "bg-muted text-muted-foreground"} data-testid="badge-status">
                  {employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
                </Badge>
              </div>
              <p className="text-muted-foreground" data-testid="text-position">{employee.position}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span data-testid="text-email">{employee.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span data-testid="text-phone">{employee.phone || "Not provided"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span data-testid="text-department">{employee.department || "Not assigned"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span data-testid="text-region">{employee.region}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Performance Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <button
              onClick={() => setDetailView("eventsCompleted")}
              className="bg-muted p-3 rounded-md text-center hover-elevate cursor-pointer transition-all relative group"
              data-testid="button-view-events-completed"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <CheckCircle className="h-4 w-4 text-chart-2" />
              </div>
              <p className="text-2xl font-bold text-chart-2" data-testid="stat-events-completed">{stats.eventsCompleted}</p>
              <p className="text-xs text-muted-foreground">Events Completed</p>
            </button>
            <button
              onClick={() => setDetailView("eventsPending")}
              className="bg-muted p-3 rounded-md text-center hover-elevate cursor-pointer transition-all relative group"
              data-testid="button-view-events-pending"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Heart className="h-4 w-4 text-chart-4" />
              </div>
              <p className="text-2xl font-bold text-chart-4" data-testid="stat-events-pending">{stats.eventsPending}</p>
              <p className="text-xs text-muted-foreground">Events Pending</p>
            </button>
            <button
              onClick={() => setDetailView("hours")}
              className="bg-muted p-3 rounded-md text-center hover-elevate cursor-pointer transition-all relative group"
              data-testid="button-view-hours"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-2xl font-bold text-blue-500" data-testid="stat-hours-month">{stats.hoursThisMonth}</p>
              <p className="text-xs text-muted-foreground">Hours This Month</p>
            </button>
            <button
              onClick={() => setDetailView("pto")}
              className="bg-muted p-3 rounded-md text-center hover-elevate cursor-pointer transition-all relative group"
              data-testid="button-view-pto"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Calendar className="h-4 w-4 text-purple-500" />
              </div>
              <p className="text-2xl font-bold" data-testid="stat-pto-used">
                <span className="text-purple-500">{stats.ptoDaysUsed}</span>
                <span className="text-sm font-normal text-muted-foreground">/{stats.ptoDaysTotal}</span>
              </p>
              <p className="text-xs text-muted-foreground">PTO Days Used</p>
            </button>
            <button
              onClick={() => setDetailView("pto")}
              className="bg-muted p-3 rounded-md text-center hover-elevate cursor-pointer transition-all relative group"
              data-testid="button-view-pto-remaining"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Calendar className="h-4 w-4 text-green-500" />
              </div>
              <p className="text-2xl font-bold text-green-500" data-testid="stat-pto-remaining">{stats.ptoDaysTotal - stats.ptoDaysUsed}</p>
              <p className="text-xs text-muted-foreground">PTO Days Left</p>
            </button>
            <button
              onClick={() => setDetailView("expenses")}
              className="bg-muted p-3 rounded-md text-center hover-elevate cursor-pointer transition-all relative group"
              data-testid="button-view-expenses"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <DollarSign className="h-4 w-4 text-orange-500" />
              </div>
              <p className="text-2xl font-bold text-orange-500" data-testid="stat-expenses">{stats.expensesSubmitted}</p>
              <p className="text-xs text-muted-foreground">Expenses Submitted</p>
            </button>
          </div>
        </CardContent>
      </Card>

      {canEdit && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Manager Notes</CardTitle>
              {isEditing ? (
                <Button size="sm" onClick={handleSave} data-testid="button-save-notes">
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)} data-testid="button-edit-notes">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <Textarea 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this employee..."
                className="min-h-24"
                data-testid="input-manager-notes"
              />
            ) : (
              <p className="text-sm text-muted-foreground" data-testid="text-manager-notes">
                {notes || "No notes added yet."}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={detailView !== null} onOpenChange={() => setDetailView(null)}>
        <DialogContent className="max-w-lg max-h-[80vh]" data-testid="dialog-detail-view">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>{getDetailTitle()}</DialogTitle>
              <Button size="icon" variant="ghost" onClick={() => setDetailView(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {renderDetailContent()}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
