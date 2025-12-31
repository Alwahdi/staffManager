import { useState } from "react";
import { DashboardFilters } from "@/components/DashboardFilters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Target, Calendar, TrendingUp, CheckCircle, Eye, Heart, MapPin, Users, DollarSign, Loader2 } from "lucide-react";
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
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { FundraisingEvent } from "@shared/schema";

const EVENT_TYPES = [
  { value: "major_donors", label: "Major Donors, Personal visit, Drs, Professionals etc" },
  { value: "fundraising_dinner", label: "Fundraising Dinner events" },
  { value: "quran_night", label: "Quran Night Fundraising" },
  { value: "masjids_friday_fundraising", label: "Masjids Friday fundraising" },
  { value: "ramadan_friday", label: "Ramadan Friday" },
  { value: "ramadan_taraweeh", label: "Ramadan Taraweeh" },
  { value: "ramadan_iftar", label: "Ramadan Iftar Fundraising" },
  { value: "orphans_sponsorship", label: "Orphans Sponsorship" },
  { value: "emergency_fundraising", label: "Emergency fundraising for others" },
  { value: "zakah_sadaqah", label: "Zakah, & Sadaqah from Mosques" },
  { value: "zakatul_fitr", label: "Zakatul Fitr from Mosques" },
  { value: "online_donation", label: "Online Donation" },
  { value: "special_projects", label: "Special Projects Hamlah" },
  { value: "solicit_sponsorship", label: "Solicit sponsorship for events" },
  { value: "masjid_outreach", label: "Reach out to masjids via call, email, text etc" },
  { value: "personal_visit_masjids", label: "Personal Visit to Masjids" },
  { value: "recruit_volunteers", label: "Recruit new volunteers" },
  { value: "key_people_outreach", label: "Reach out to key people" },
  { value: "create_team", label: "Create team to help in Fundraising" },
  { value: "attend_workshop", label: "Attend Workshop" },
  { value: "donors_appreciation", label: "Donors appreciation and updates" },
  { value: "volunteer_event", label: "Conduct event to attract volunteers" },
  { value: "imams_meeting", label: "Imams Meeting, Amja, Convention, conference, events" },
  { value: "sisters_campaign", label: "Sisters campaign" },
  { value: "youth_msa", label: "Youth, MSA, student Camping" },
  { value: "company_visits", label: "Visit with companies" },
  { value: "deliver_khutbah", label: "Deliver Khutbah for other region" },
  { value: "other_region_events", label: "Perform Fundraising events for other regions" },
  { value: "training_workshop", label: "Conduct training workshop" },
  { value: "expand_offices", label: "Establish and expand new offices" },
  { value: "other", label: "Others" },
];

interface FundraisingProps {
  isManager?: boolean;
}

export default function Fundraising({ isManager = false }: FundraisingProps) {
  const { toast } = useToast();
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [viewEvent, setViewEvent] = useState<FundraisingEvent | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    type: "",
    date: "",
    goal: "",
    venue: "",
    speaker: "",
    guest: "",
    comment: "",
  });

  const { data: events = [], isLoading } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/fundraising-events", {
        type: data.type,
        date: data.date,
        goal: parseFloat(data.goal),
        venue: data.venue,
        speaker: data.speaker || null,
        guest: data.guest || null,
        comment: data.comment || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
      toast({
        title: "Event Created",
        description: "Your fundraising event has been submitted for approval.",
      });
      setIsEventDialogOpen(false);
      setFormData({
        type: "",
        date: "",
        goal: "",
        venue: "",
        speaker: "",
        guest: "",
        comment: "",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleView = (event: FundraisingEvent) => {
    setViewEvent(event);
    setIsViewDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.type || !formData.date || !formData.goal || !formData.venue) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(formData);
  };

  const getEventTypeLabel = (value: string) => {
    return EVENT_TYPES.find(t => t.value === value)?.label || value;
  };

  const totalGoal = events.reduce((sum, e) => sum + (e.goal || 0), 0);
  const totalCollected = events.reduce((sum, e) => sum + (e.collected || 0), 0);
  const overallProgress = totalGoal > 0 ? (totalCollected / totalGoal) * 100 : 0;
  const completedEvents = events.filter(e => (e.collected || 0) >= (e.goal || 0)).length;
  const activeEvents = events.filter(e => (e.collected || 0) < (e.goal || 0)).length;

  const statusColors: Record<string, string> = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    revision: "bg-yellow-500 text-white",
    rejected: "bg-destructive text-destructive-foreground",
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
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
                <Label htmlFor="eventType">Event Type *</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger data-testid="select-event-type">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {EVENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Event Date *</Label>
                  <Input 
                    type="date" 
                    id="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required 
                    data-testid="input-date" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal">Fundraising Goal ($) *</Label>
                  <Input 
                    type="number" 
                    id="goal" 
                    min="0" 
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    required 
                    data-testid="input-goal" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue">Venue *</Label>
                <Input 
                  id="venue" 
                  placeholder="Enter venue location" 
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  required 
                  data-testid="input-venue" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="speaker">Speaker (Optional)</Label>
                  <Input 
                    id="speaker" 
                    placeholder="Guest speaker name" 
                    value={formData.speaker}
                    onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
                    data-testid="input-speaker" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest">Guest of Honor (Optional)</Label>
                  <Input 
                    id="guest" 
                    placeholder="Special guest" 
                    value={formData.guest}
                    onChange={(e) => setFormData({ ...formData, guest: e.target.value })}
                    data-testid="input-guest" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Description</Label>
                <Textarea 
                  id="comment" 
                  placeholder="Event details and description..." 
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  data-testid="input-comment" 
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit">
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Submit Event
              </Button>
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

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : events.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Events Yet</h3>
            <p className="text-muted-foreground mb-4">Create your first fundraising event to get started.</p>
            <Button onClick={() => setIsEventDialogOpen(true)} data-testid="button-add-first-event">
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => {
            const progress = (event.goal || 0) > 0 ? ((event.collected || 0) / (event.goal || 1)) * 100 : 0;
            const eventDate = typeof event.date === 'string' ? new Date(event.date) : event.date;
            return (
              <Card key={event.id} className="hover-elevate" data-testid={`card-event-${event.id}`}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={statusColors[event.status || "pending"]}>
                        {(event.status || "pending").charAt(0).toUpperCase() + (event.status || "pending").slice(1)}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {getEventTypeLabel(event.type)}
                      </Badge>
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
                    <span>{format(eventDate, "MMM dd, yyyy")}</span>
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
                      <span>${(event.goal || 0).toLocaleString()} goal</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
                <Badge className={statusColors[viewEvent.status || "pending"]}>
                  {(viewEvent.status || "pending").charAt(0).toUpperCase() + (viewEvent.status || "pending").slice(1)}
                </Badge>
                <Badge variant="outline">{getEventTypeLabel(viewEvent.type)}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Event Date</p>
                  <p className="font-medium">{format(typeof viewEvent.date === 'string' ? new Date(viewEvent.date) : viewEvent.date, "MMMM dd, yyyy")}</p>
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
                  <span className="text-muted-foreground">/ ${(viewEvent.goal || 0).toLocaleString()}</span>
                </div>
                <Progress value={Math.min(((viewEvent.collected || 0) / (viewEvent.goal || 1)) * 100, 100)} className="h-3" />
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
