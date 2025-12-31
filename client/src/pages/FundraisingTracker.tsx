import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, MapPin, Search, Check, X, Eye, Heart, Archive, Users, DollarSign } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { FundraisingEvent } from "@shared/schema";

interface FundraisingTrackerProps {
  isManager?: boolean;
}

export default function FundraisingTracker({ isManager = false }: FundraisingTrackerProps) {
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    type: "all",
  });
  const [viewEvent, setViewEvent] = useState<FundraisingEvent | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/fundraising-events/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
      toast({ title: "Approved", description: "Event has been approved." });
      setIsDialogOpen(false);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/fundraising-events/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
      toast({ title: "Rejected", description: "Event has been rejected.", variant: "destructive" });
      setIsDialogOpen(false);
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/fundraising-events/${id}`, { status: "archived" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraising-events"] });
      toast({ title: "Archived", description: "Event has been archived." });
      setIsDialogOpen(false);
    },
  });

  const statusColors: Record<string, string> = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    rejected: "bg-destructive text-destructive-foreground",
    archived: "bg-muted text-muted-foreground",
  };

  const uniqueTypes = Array.from(new Set(events.map(e => e.type)));

  const filteredEvents = events.filter((event) => {
    const matchesSearch = 
      event.type.toLowerCase().includes(filters.search.toLowerCase()) ||
      event.venue.toLowerCase().includes(filters.search.toLowerCase()) ||
      (event.guest || "").toLowerCase().includes(filters.search.toLowerCase()) ||
      (event.speaker || "").toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === "all" || event.status === filters.status;
    const matchesType = filters.type === "all" || event.type === filters.type;

    return matchesSearch && matchesStatus && matchesType;
  });

  const pendingCount = events.filter(e => e.status === "pending").length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Fundraising Tracker</h1>
          <p className="text-muted-foreground">Track and manage all fundraising events</p>
        </div>
        {isManager && pendingCount > 0 && (
          <Badge className="bg-chart-4 text-white">
            {pendingCount} Pending Approval{pendingCount > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
          <SelectTrigger className="w-[140px]" data-testid="filter-status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.type} onValueChange={(v) => setFilters({ ...filters, type: v })}>
          <SelectTrigger className="w-[180px]" data-testid="filter-type">
            <SelectValue placeholder="Event Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {uniqueTypes.map((type) => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {events.length === 0 
            ? "No fundraising events yet."
            : "No events match your filters."}
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Venue</TableHead>
                <TableHead>Goal</TableHead>
                <TableHead>Collected</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.map((event) => (
                <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      {format(new Date(event.date), "MMM dd, yyyy")}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-muted-foreground" />
                      {event.type}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {event.venue}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground">$</span>
                    {(event.goal || 0).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-chart-2">$</span>
                    <span className="font-medium text-chart-2">{(event.collected || 0).toLocaleString()}</span>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[event.status]} data-testid={`badge-status-${event.status}`}>
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => { setViewEvent(event); setIsDialogOpen(true); }}
                        data-testid={`button-view-${event.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {isManager && event.status === "pending" && (
                        <>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                            onClick={() => approveMutation.mutate(event.id)}
                            disabled={approveMutation.isPending}
                            data-testid={`button-approve-${event.id}`}
                          >
                            {approveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                            onClick={() => rejectMutation.mutate(event.id)}
                            disabled={rejectMutation.isPending}
                            data-testid={`button-reject-${event.id}`}
                          >
                            {rejectMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                          </Button>
                        </>
                      )}
                      {isManager && event.status === "approved" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-muted-foreground"
                          onClick={() => archiveMutation.mutate(event.id)}
                          disabled={archiveMutation.isPending}
                          data-testid={`button-archive-${event.id}`}
                        >
                          {archiveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="text-sm text-muted-foreground">
        Showing {filteredEvents.length} of {events.length} events
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-event-details">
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
                <Badge variant="outline">
                  {viewEvent.type}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Date</p>
                  <p className="font-medium">{format(new Date(viewEvent.date), "MMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Venue</p>
                  <p className="font-medium">{viewEvent.venue}</p>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Goal:</span>
                  </div>
                  <span className="font-semibold">${(viewEvent.goal || 0).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-chart-2" />
                    <span className="text-muted-foreground">Collected:</span>
                  </div>
                  <span className="font-semibold text-chart-2">${(viewEvent.collected || 0).toLocaleString()}</span>
                </div>
                {viewEvent.guest && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Guest:</span>
                    <span>{viewEvent.guest}</span>
                  </div>
                )}
                {viewEvent.speaker && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Speaker:</span>
                    <span>{viewEvent.speaker}</span>
                  </div>
                )}
                {viewEvent.comment && (
                  <div className="mt-2 pt-2 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Comments</p>
                    <p>{viewEvent.comment}</p>
                  </div>
                )}
              </div>

              {isManager && viewEvent.status === "pending" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => approveMutation.mutate(viewEvent.id)}
                    className="bg-chart-2 hover:bg-chart-2/90"
                    disabled={approveMutation.isPending}
                    data-testid="button-dialog-approve"
                  >
                    {approveMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                    Approve
                  </Button>
                  <Button
                    onClick={() => rejectMutation.mutate(viewEvent.id)}
                    variant="destructive"
                    disabled={rejectMutation.isPending}
                    data-testid="button-dialog-reject"
                  >
                    {rejectMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                    Reject
                  </Button>
                </div>
              )}

              {isManager && viewEvent.status === "approved" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => archiveMutation.mutate(viewEvent.id)}
                    variant="outline"
                    disabled={archiveMutation.isPending}
                    data-testid="button-dialog-archive"
                  >
                    {archiveMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Archive className="h-4 w-4 mr-1" />}
                    Archive
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
