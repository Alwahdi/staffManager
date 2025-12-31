import { useState } from "react";
import { DashboardFilters } from "@/components/DashboardFilters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Target, Calendar, TrendingUp, CheckCircle, Eye, Heart, MapPin, Users, DollarSign } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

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
  const { toast } = useToast();
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [viewEvent, setViewEvent] = useState<FundraisingEvent | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const [events, setEvents] = useState<FundraisingEvent[]>([
    {
      id: "1",
      type: "Annual Dinner",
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
      type: "Ramadan Iftar",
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
      type: "Emergency Relief",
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Event Submitted",
      description: "Your fundraising event has been submitted for approval.",
    });
    setIsEventDialogOpen(false);
  };

  const totalGoal = events.reduce((sum, e) => sum + e.goal, 0);
  const totalCollected = events.reduce((sum, e) => sum + (e.collected || 0), 0);
  const overallProgress = totalGoal > 0 ? (totalCollected / totalGoal) * 100 : 0;
  const completedEvents = events.filter(e => (e.collected || 0) >= e.goal).length;
  const activeEvents = events.filter(e => (e.collected || 0) < e.goal).length;

  const statusColors = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    revision: "bg-yellow-500 text-white",
    rejected: "bg-destructive text-destructive-foreground",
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="eventType">Event Type</Label>
                <Select>
                  <SelectTrigger data-testid="select-event-type">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <SelectItem value="major_donors">Major Donors, Personal visit, Drs, Professionals etc</SelectItem>
                    <SelectItem value="fundraising_dinner">Fundraising Dinner events</SelectItem>
                    <SelectItem value="quran_night">Quran Night Fundraising</SelectItem>
                    <SelectItem value="masjids_friday_fundraising">Masjids Friday fundraising</SelectItem>
                    <SelectItem value="ramadan_friday">Ramadan Friday</SelectItem>
                    <SelectItem value="ramadan_taraweeh">Ramadan Taraweeh</SelectItem>
                    <SelectItem value="ramadan_iftar">Ramadan Iftar Fundraising</SelectItem>
                    <SelectItem value="orphans_sponsorship">Orphans Sponsorship</SelectItem>
                    <SelectItem value="emergency_fundraising">Emergency fundraising for others</SelectItem>
                    <SelectItem value="zakah_sadaqah">Zakah, & Sadaqah from Mosques</SelectItem>
                    <SelectItem value="zakatul_fitr">Zakatul Fitr from Mosques</SelectItem>
                    <SelectItem value="online_donation">Online Donation</SelectItem>
                    <SelectItem value="special_projects">Special Projects Hamlah</SelectItem>
                    <SelectItem value="solicit_sponsorship">Solicit sponsorship for events</SelectItem>
                    <SelectItem value="masjid_outreach">Reach out to masjids via call, email, text etc</SelectItem>
                    <SelectItem value="personal_visit_masjids">Personal Visit to Masjids</SelectItem>
                    <SelectItem value="recruit_volunteers">Recruit new volunteers</SelectItem>
                    <SelectItem value="key_people_outreach">Reach out to key people</SelectItem>
                    <SelectItem value="create_team">Create team to help in Fundraising</SelectItem>
                    <SelectItem value="attend_workshop">Attend Workshop</SelectItem>
                    <SelectItem value="donors_appreciation">Donors appreciation and updates</SelectItem>
                    <SelectItem value="volunteer_event">Conduct event to attract volunteers</SelectItem>
                    <SelectItem value="imams_meeting">Imams Meeting, Amja, Convention, conference, events</SelectItem>
                    <SelectItem value="sisters_campaign">Sisters campaign</SelectItem>
                    <SelectItem value="youth_msa">Youth, MSA, student Camping</SelectItem>
                    <SelectItem value="company_visits">Visit with companies</SelectItem>
                    <SelectItem value="deliver_khutbah">Deliver Khutbah for other region</SelectItem>
                    <SelectItem value="other_region_events">Perform Fundraising events for other regions</SelectItem>
                    <SelectItem value="training_workshop">Conduct training workshop</SelectItem>
                    <SelectItem value="expand_offices">Establish and expand new offices</SelectItem>
                    <SelectItem value="other">Others</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Event Date</Label>
                  <Input type="date" id="date" required data-testid="input-date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal">Fundraising Goal ($)</Label>
                  <Input type="number" id="goal" min="0" required data-testid="input-goal" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue">Venue</Label>
                <Input id="venue" placeholder="Enter venue location" required data-testid="input-venue" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="speaker">Speaker (Optional)</Label>
                  <Input id="speaker" placeholder="Guest speaker name" data-testid="input-speaker" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest">Guest of Honor (Optional)</Label>
                  <Input id="guest" placeholder="Special guest" data-testid="input-guest" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Description</Label>
                <Textarea id="comment" placeholder="Event details and description..." data-testid="input-comment" />
              </div>
              <Button type="submit" className="w-full" data-testid="button-submit">Submit Event</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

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
            <Progress value={Math.min(overallProgress, 100)} className="h-4" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>${totalCollected.toLocaleString()} collected</span>
              <span>${totalGoal.toLocaleString()} goal</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <DashboardFilters />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((event) => {
          const progress = event.goal > 0 ? ((event.collected || 0) / event.goal) * 100 : 0;
          return (
            <Card key={event.id} className="hover-elevate" data-testid={`card-event-${event.id}`}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={statusColors[event.status]}>
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </Badge>
                    <Badge variant="outline">{event.type}</Badge>
                  </div>
                  {event.submittedBy && (
                    <p className="text-sm text-muted-foreground">by {event.submittedBy}</p>
                  )}
                </div>
                <Button size="icon" variant="ghost" onClick={() => handleView(event)} data-testid="button-view">
                  <Eye className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{format(event.date, "MMM dd, yyyy")}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="truncate">{event.venue}</span>
                </div>
                {event.speaker && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{event.speaker}</span>
                  </div>
                )}
                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-bold">{progress.toFixed(0)}%</span>
                  </div>
                  <Progress value={Math.min(progress, 100)} className="h-2" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>${(event.collected || 0).toLocaleString()}</span>
                    <span>${event.goal.toLocaleString()} goal</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-view-event">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              <DialogTitle>Event Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewEvent && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={statusColors[viewEvent.status]}>
                  {viewEvent.status.charAt(0).toUpperCase() + viewEvent.status.slice(1)}
                </Badge>
                <Badge variant="outline">{viewEvent.type}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Event Date</p>
                  <p className="font-medium">{format(viewEvent.date, "MMMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Submitted by</p>
                  <p className="font-medium">{viewEvent.submittedBy || "N/A"}</p>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-2">
                <h4 className="font-semibold text-sm">Venue & Speakers</h4>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{viewEvent.venue}</span>
                </div>
                {viewEvent.speaker && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>Speaker: {viewEvent.speaker}</span>
                  </div>
                )}
                {viewEvent.guest && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>Guest: {viewEvent.guest}</span>
                  </div>
                )}
              </div>

              <div className="bg-muted p-3 rounded-md space-y-3">
                <h4 className="font-semibold text-sm">Fundraising Progress</h4>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-lg font-bold">${(viewEvent.collected || 0).toLocaleString()}</span>
                  <span className="text-muted-foreground">/ ${viewEvent.goal.toLocaleString()}</span>
                </div>
                <Progress value={Math.min(((viewEvent.collected || 0) / viewEvent.goal) * 100, 100)} className="h-3" />
              </div>

              {viewEvent.comment && (
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm">{viewEvent.comment}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
