import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, DollarSign, TrendingUp, Heart, Calendar, MapPin, Target } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import type { FundraisingEvent } from "@shared/schema";

export default function BudgetTracker() {
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    status: "all",
  });

  const { data: events = [], isLoading } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const uniqueTypes = Array.from(new Set(events.map(e => e.type)));

  const filteredEvents = events.filter((event) => {
    const matchesSearch = 
      event.type.toLowerCase().includes(filters.search.toLowerCase()) ||
      event.venue.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesType = filters.type === "all" || event.type === filters.type;
    const matchesStatus = filters.status === "all" || event.status === filters.status;

    return matchesSearch && matchesType && matchesStatus;
  });

  const approvedEvents = events.filter(e => e.status === "approved" || e.status === "archived");
  const totalCollected = approvedEvents.reduce((sum, e) => sum + (e.collected || 0), 0);
  const totalGoal = approvedEvents.reduce((sum, e) => sum + (e.goal || 0), 0);
  const overallProgress = totalGoal > 0 ? (totalCollected / totalGoal) * 100 : 0;

  const revenueByType = uniqueTypes.map(type => {
    const typeEvents = approvedEvents.filter(e => e.type === type);
    const collected = typeEvents.reduce((sum, e) => sum + (e.collected || 0), 0);
    const goal = typeEvents.reduce((sum, e) => sum + (e.goal || 0), 0);
    return { type, collected, goal, count: typeEvents.length };
  }).sort((a, b) => b.collected - a.collected);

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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Budget Tracker</h1>
        <p className="text-muted-foreground">Track revenue from fundraising events</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">${totalCollected.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From {approvedEvents.length} events</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Goal</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalGoal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Combined target</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallProgress.toFixed(1)}%</div>
            <Progress value={overallProgress} className="mt-2 h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Event Types</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueTypes.length}</div>
            <p className="text-xs text-muted-foreground">Fundraising categories</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Revenue by Event Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {revenueByType.map(({ type, collected, goal, count }) => {
              const progress = goal > 0 ? (collected / goal) * 100 : 0;
              return (
                <div key={type} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-primary" />
                      <span className="font-medium">{type}</span>
                      <Badge variant="outline" className="text-xs">{count} event{count > 1 ? "s" : ""}</Badge>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-chart-2">${collected.toLocaleString()}</span>
                      <span className="text-muted-foreground"> / ${goal.toLocaleString()}</span>
                    </div>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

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
        <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
          <SelectTrigger className="w-[140px]" data-testid="filter-status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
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
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.map((event) => {
                const progress = event.goal && event.goal > 0 ? ((event.collected || 0) / event.goal) * 100 : 0;
                return (
                  <TableRow key={event.id} data-testid={`row-budget-${event.id}`}>
                    <TableCell>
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
                    <TableCell>${(event.goal || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <span className="font-semibold text-chart-2">${(event.collected || 0).toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 min-w-[100px]">
                        <Progress value={progress} className="h-2 flex-1" />
                        <span className="text-xs text-muted-foreground">{progress.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={
                          event.status === "approved" ? "bg-chart-2 text-white" :
                          event.status === "archived" ? "bg-muted text-muted-foreground" :
                          event.status === "pending" ? "bg-chart-4 text-white" :
                          "bg-destructive text-destructive-foreground"
                        }
                      >
                        {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="text-sm text-muted-foreground">
        Showing {filteredEvents.length} of {events.length} events
      </div>
    </div>
  );
}
