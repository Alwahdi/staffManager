import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Heart, Calendar, MapPin, DollarSign, Loader2, Eye, Users, Clock, CheckCircle, Archive } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

export default function MyFundraisingEvents() {
  const { toast } = useToast();
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [viewEvent, setViewEvent] = useState<FundraisingEvent | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    type: "",
    date: "",
    goal: "",
    collected: "",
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
        goal: parseFloat(data.goal) || 0,
        collected: parseFloat(data.collected) || 0,
        venue: data.venue,
        speaker: data.speaker || null,
        guest: data.guest || null,
        comment: data.comment || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
      toast({
        title: "Event Submitted",
        description: "Your fundraising event has been submitted for review.",
      });
      setIsEventDialogOpen(false);
      setFormData({
        type: "",
        date: "",
        goal: "",
        collected: "",
        venue: "",
        speaker: "",
        guest: "",
        comment: "",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleView = (event: FundraisingEvent) => {
    setViewEvent(event);
    setIsViewDialogOpen(true);
  };

  const getEventTypeLabel = (value: string) => {
    return EVENT_TYPES.find(t => t.value === value)?.label || value;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      approved: "default",
      rejected: "destructive",
      completed: "outline",
    };
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      completed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    };
    return (
      <Badge className={colors[status] || ""}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const pendingEvents = events.filter(e => e.status === "pending");
  const upcomingEvents = events.filter(e => {
    if (e.status !== "approved") return false;
    const eventDate = new Date(e.date);
    eventDate.setHours(0, 0, 0, 0);
    return eventDate >= today;
  });
  const archivedEvents = events.filter(e => {
    if (e.status === "completed" || e.status === "rejected") return true;
    if (e.status === "approved") {
      const eventDate = new Date(e.date);
      eventDate.setHours(0, 0, 0, 0);
      return eventDate < today;
    }
    return false;
  });
  
  const pendingCount = pendingEvents.length;
  const upcomingCount = upcomingEvents.length;
  const archivedCount = archivedEvents.length;
  const totalCollected = events.filter(e => e.status === "approved" || e.status === "completed").reduce((sum, e) => sum + (e.collected || 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-page-title">My Fundraising Events</h1>
          <p className="text-muted-foreground">Log and track your fundraising activities</p>
        </div>
        <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-event">
              <Plus className="h-4 w-4 mr-2" />
              Log New Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Log Fundraising Event</DialogTitle>
              <DialogDescription>
                Submit a fundraising event for review
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Event Type *</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger data-testid="select-event-type">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Event Date *</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  data-testid="input-event-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Venue/Location *</Label>
                <Input
                  placeholder="Enter venue or location"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  data-testid="input-venue"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Goal Amount ($)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    data-testid="input-goal"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Amount Collected ($)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.collected}
                    onChange={(e) => setFormData({ ...formData, collected: e.target.value })}
                    data-testid="input-collected"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Speaker (optional)</Label>
                <Input
                  placeholder="Speaker name"
                  value={formData.speaker}
                  onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
                  data-testid="input-speaker"
                />
              </div>
              <div className="space-y-2">
                <Label>Guest (optional)</Label>
                <Input
                  placeholder="Special guest"
                  value={formData.guest}
                  onChange={(e) => setFormData({ ...formData, guest: e.target.value })}
                  data-testid="input-guest"
                />
              </div>
              <div className="space-y-2">
                <Label>Notes/Comments</Label>
                <Textarea
                  placeholder="Additional notes about the event..."
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  data-testid="input-comment"
                />
              </div>
              <Button
                className="w-full"
                onClick={() => createMutation.mutate(formData)}
                disabled={!formData.type || !formData.date || !formData.venue || createMutation.isPending}
                data-testid="button-submit-event"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit for Review"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-pending-events">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-md">
                <Clock className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-bold">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-upcoming-events">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-md">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Upcoming</p>
                <p className="text-xl font-bold">{upcomingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-archived-events">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-md">
                <Archive className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Archived</p>
                <p className="text-xl font-bold">{archivedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-collected">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Collected</p>
                <p className="text-xl font-bold">${totalCollected.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" data-testid="tab-pending">
            <Clock className="h-4 w-4 mr-2" />
            Pending ({pendingCount})
          </TabsTrigger>
          <TabsTrigger value="upcoming" data-testid="tab-upcoming">
            <CheckCircle className="h-4 w-4 mr-2" />
            Upcoming ({upcomingCount})
          </TabsTrigger>
          <TabsTrigger value="archived" data-testid="tab-archived">
            <Archive className="h-4 w-4 mr-2" />
            Archived ({archivedCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pending Review</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>No pending events</p>
                  <p className="text-sm">All your events have been reviewed</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Venue</TableHead>
                        <TableHead className="text-right">Goal</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingEvents.map((event) => (
                        <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                          <TableCell className="font-medium max-w-[200px] truncate">
                            {getEventTypeLabel(event.type)}
                          </TableCell>
                          <TableCell>{format(new Date(event.date), "MMM d, yyyy")}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{event.venue}</TableCell>
                          <TableCell className="text-right">${(event.goal || 0).toLocaleString()}</TableCell>
                          <TableCell>{getStatusBadge(event.status)}</TableCell>
                          <TableCell>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleView(event)}
                              data-testid={`button-view-${event.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Upcoming Approved Events</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>No upcoming events</p>
                  <p className="text-sm">Approved events will appear here</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Venue</TableHead>
                        <TableHead className="text-right">Goal</TableHead>
                        <TableHead className="text-right">Collected</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {upcomingEvents.map((event) => (
                        <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                          <TableCell className="font-medium max-w-[200px] truncate">
                            {getEventTypeLabel(event.type)}
                          </TableCell>
                          <TableCell>{format(new Date(event.date), "MMM d, yyyy")}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{event.venue}</TableCell>
                          <TableCell className="text-right">${(event.goal || 0).toLocaleString()}</TableCell>
                          <TableCell className="text-right">${(event.collected || 0).toLocaleString()}</TableCell>
                          <TableCell>{getStatusBadge(event.status)}</TableCell>
                          <TableCell>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleView(event)}
                              data-testid={`button-view-${event.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archived">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Archived / Completed Events</CardTitle>
            </CardHeader>
            <CardContent>
              {archivedEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Archive className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>No archived events</p>
                  <p className="text-sm">Completed and past events will appear here</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Venue</TableHead>
                        <TableHead className="text-right">Goal</TableHead>
                        <TableHead className="text-right">Collected</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {archivedEvents.map((event) => (
                        <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                          <TableCell className="font-medium max-w-[200px] truncate">
                            {getEventTypeLabel(event.type)}
                          </TableCell>
                          <TableCell>{format(new Date(event.date), "MMM d, yyyy")}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{event.venue}</TableCell>
                          <TableCell className="text-right">${(event.goal || 0).toLocaleString()}</TableCell>
                          <TableCell className="text-right">${(event.collected || 0).toLocaleString()}</TableCell>
                          <TableCell>{getStatusBadge(event.status)}</TableCell>
                          <TableCell>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleView(event)}
                              data-testid={`button-view-${event.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Event Details</DialogTitle>
            <DialogDescription>
              View fundraising event information
            </DialogDescription>
          </DialogHeader>
          {viewEvent && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                {getStatusBadge(viewEvent.status)}
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Event Type</span>
                <p className="font-medium">{getEventTypeLabel(viewEvent.type)}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-muted-foreground">Date</span>
                  <p className="font-medium">{format(new Date(viewEvent.date), "MMMM d, yyyy")}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Venue</span>
                  <p className="font-medium">{viewEvent.venue}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-muted-foreground">Goal</span>
                  <p className="font-medium">${(viewEvent.goal || 0).toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Collected</span>
                  <p className="font-medium">${(viewEvent.collected || 0).toLocaleString()}</p>
                </div>
              </div>
              {viewEvent.speaker && (
                <div>
                  <span className="text-sm text-muted-foreground">Speaker</span>
                  <p className="font-medium">{viewEvent.speaker}</p>
                </div>
              )}
              {viewEvent.guest && (
                <div>
                  <span className="text-sm text-muted-foreground">Guest</span>
                  <p className="font-medium">{viewEvent.guest}</p>
                </div>
              )}
              {viewEvent.comment && (
                <div>
                  <span className="text-sm text-muted-foreground">Notes</span>
                  <p className="font-medium">{viewEvent.comment}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
