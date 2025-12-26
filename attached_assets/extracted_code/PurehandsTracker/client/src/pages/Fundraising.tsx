import { useState } from "react";
import { FundraisingEventForm } from "@/components/FundraisingEventForm";
import { FundraisingEventCard } from "@/components/FundraisingEventCard";
import { FundraisingEventViewDialog } from "@/components/FundraisingEventViewDialog";
import { FundraisingEventEditDialog } from "@/components/FundraisingEventEditDialog";
import { DashboardFilters } from "@/components/DashboardFilters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Target, Calendar, TrendingUp, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface FundraisingEvent {
  id: string;
  type: string;
  date: Date;
  guest?: string;
  venue: string;
  speaker?: string;
  goal: number;
  collected?: number;
  comment?: string;
  hasDocuments?: boolean;
  status: "pending" | "approved" | "revision" | "rejected";
  submittedBy?: string;
}

interface FundraisingProps {
  isManager?: boolean;
}

export default function Fundraising({ isManager = false }: FundraisingProps) {
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [viewEvent, setViewEvent] = useState<FundraisingEvent | null>(null);
  const [editEvent, setEditEvent] = useState<FundraisingEvent | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [events, setEvents] = useState<FundraisingEvent[]>([
    {
      id: "1",
      type: "dinner",
      date: new Date(2025, 11, 15),
      guest: "Community Leaders",
      venue: "Grand Ballroom, Downtown Hotel",
      speaker: "Sheikh Ahmad Al-Farsi",
      goal: 50000,
      collected: 32500,
      comment: "Annual charity dinner with live auction",
      hasDocuments: true,
      status: "approved",
      submittedBy: "Ahmed Hassan",
    },
    {
      id: "2",
      type: "ramadan_iftar",
      date: new Date(2025, 2, 10),
      venue: "Islamic Center Main Hall",
      speaker: "Imam Mohammed Ali",
      goal: 25000,
      collected: 25000,
      hasDocuments: true,
      status: "approved",
      submittedBy: "Fatima Ahmed",
    },
    {
      id: "3",
      type: "emergency",
      date: new Date(2025, 10, 20),
      venue: "Online / Virtual",
      goal: 100000,
      collected: 78000,
      comment: "Emergency relief fund for disaster victims",
      hasDocuments: false,
      status: "pending",
      submittedBy: "Omar Ibrahim",
    },
  ]);

  const handleView = (event: FundraisingEvent) => {
    setViewEvent(event);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (event: FundraisingEvent) => {
    setEditEvent(event);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = (updatedEvent: FundraisingEvent) => {
    setEvents(events.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const handleAddEvent = (newEvent: FundraisingEvent) => {
    setEvents([newEvent, ...events]);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Fundraising Events</h1>
          <p className="text-muted-foreground">Manage and track fundraising events</p>
        </div>
        <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-event">
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Fundraising Event</DialogTitle>
            </DialogHeader>
            <FundraisingEventForm 
              onSuccess={() => setIsEventDialogOpen(false)} 
              onAdd={handleAddEvent}
            />
          </DialogContent>
        </Dialog>
      </div>

      {(() => {
        const totalGoal = events.reduce((sum, e) => sum + e.goal, 0);
        const totalCollected = events.reduce((sum, e) => sum + (e.collected || 0), 0);
        const overallProgress = totalGoal > 0 ? (totalCollected / totalGoal) * 100 : 0;
        const completedEvents = events.filter(e => (e.collected || 0) >= e.goal).length;
        const activeEvents = events.filter(e => (e.collected || 0) < e.goal).length;

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card data-testid="card-total-goal">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-md">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Goal</p>
                    <p className="text-2xl font-bold">${totalGoal.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-total-collected">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-chart-2/10 rounded-md">
                    <TrendingUp className="h-5 w-5 text-chart-2" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Collected</p>
                    <p className="text-2xl font-bold">${totalCollected.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-completed-events">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-chart-2/10 rounded-md">
                    <CheckCircle className="h-5 w-5 text-chart-2" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Completed Events</p>
                    <p className="text-2xl font-bold">{completedEvents}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-active-events">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-chart-4/10 rounded-md">
                    <Calendar className="h-5 w-5 text-chart-4" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Active Events</p>
                    <p className="text-2xl font-bold">{activeEvents}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 lg:col-span-4" data-testid="card-overall-progress">
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Overall Fundraising Progress</p>
                  <p className="text-sm font-bold">{overallProgress.toFixed(1)}%</p>
                </div>
                <div className="w-full bg-muted rounded-full h-4">
                  <div 
                    className="bg-primary h-4 rounded-full transition-all" 
                    style={{ width: `${Math.min(overallProgress, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>${totalCollected.toLocaleString()} collected</span>
                  <span>${totalGoal.toLocaleString()} goal</span>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      <DashboardFilters />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((event) => (
          <FundraisingEventCard
            key={event.id}
            {...event}
            showActions
            onView={() => handleView(event)}
            onEdit={() => handleEdit(event)}
            onDownload={() => console.log('Download docs', event.id)}
          />
        ))}
      </div>

      <FundraisingEventViewDialog
        event={viewEvent}
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
      />

      <FundraisingEventEditDialog
        event={editEvent}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSave={handleSaveEdit}
      />
    </div>
  );
}
