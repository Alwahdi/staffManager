import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, TrendingUp, CheckCircle, Calendar, Eye, Edit, Loader2, Trash2, MapPin } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AnnualPlanItem, PlanEventDetail } from "@shared/schema";

interface AnnualPlanProps {
  isManager?: boolean;
  userRegion?: string;
}

const regions = ["Northeast", "Southwest", "West", "Southeast", "Midwest"] as const;

const regionColors: Record<string, string> = {
  Northeast: "bg-blue-500",
  Southwest: "bg-orange-500",
  West: "bg-purple-500",
  Southeast: "bg-green-500",
  Midwest: "bg-red-500",
};

const EVENT_TYPES = [
  { value: "major_donors", label: "Major Donors" },
  { value: "fundraising_dinner", label: "Fundraising Dinner" },
  { value: "quran_night", label: "Quran Night" },
  { value: "masjids_friday", label: "Masjids Friday" },
  { value: "ramadan_events", label: "Ramadan Events" },
  { value: "orphans_sponsorship", label: "Orphans Sponsorship" },
  { value: "emergency_fundraising", label: "Emergency Fundraising" },
  { value: "zakah_sadaqah", label: "Zakah & Sadaqah" },
  { value: "online_donation", label: "Online Donation" },
  { value: "special_projects", label: "Special Projects" },
  { value: "volunteer_recruitment", label: "Volunteer Recruitment" },
  { value: "outreach", label: "Outreach Programs" },
  { value: "education", label: "Education" },
  { value: "relief", label: "Relief" },
  { value: "healthcare", label: "Healthcare" },
  { value: "operations", label: "Operations" },
];

const MONTHS = [
  { key: "jan", label: "Jan", full: "January" },
  { key: "feb", label: "Feb", full: "February" },
  { key: "mar", label: "Mar", full: "March" },
  { key: "apr", label: "Apr", full: "April" },
  { key: "may", label: "May", full: "May" },
  { key: "jun", label: "Jun", full: "June" },
  { key: "jul", label: "Jul", full: "July" },
  { key: "aug", label: "Aug", full: "August" },
  { key: "sep", label: "Sep", full: "September" },
  { key: "oct", label: "Oct", full: "October" },
  { key: "nov", label: "Nov", full: "November" },
  { key: "dec", label: "Dec", full: "December" },
];

export default function AnnualPlan({ isManager = false, userRegion }: AnnualPlanProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<string>(userRegion || "Northeast");
  const [selectedYear] = useState<number>(2026);
  const [viewItem, setViewItem] = useState<AnnualPlanItem | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<AnnualPlanItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const [selectedMonthCell, setSelectedMonthCell] = useState<{ item: AnnualPlanItem; month: string } | null>(null);
  const [isMonthDetailDialogOpen, setIsMonthDetailDialogOpen] = useState(false);
  const [isAddEventDialogOpen, setIsAddEventDialogOpen] = useState(false);
  const [newEventData, setNewEventData] = useState({
    location: "",
    expectedAmount: "",
    actualAmount: "",
    eventDate: "",
    notes: "",
  });

  const [formData, setFormData] = useState({
    eventType: "",
    eventsOrPeople: "",
    expectedPerEventPerson: "",
    goal: "",
    region: userRegion || "Northeast",
  });

  const { data: planItems = [], isLoading } = useQuery<AnnualPlanItem[]>({
    queryKey: ["/api/annual-plan", selectedRegion, selectedYear],
  });

  const { data: monthDetails = [], isLoading: isLoadingDetails } = useQuery<PlanEventDetail[]>({
    queryKey: ["/api/plan-event-details", selectedMonthCell?.item.id, selectedMonthCell?.month],
    enabled: !!selectedMonthCell,
  });

  const initializeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/annual-plan/initialize", { 
        region: selectedRegion, 
        year: selectedYear 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/annual-plan", selectedRegion, selectedYear] });
      toast({ title: "Initialized", description: "Annual plan initialized with default event types." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to initialize plan.", variant: "destructive" });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/annual-plan", {
        region: isManager ? data.region : userRegion,
        year: selectedYear,
        eventType: data.eventType,
        eventsOrPeople: parseInt(data.eventsOrPeople) || 0,
        expectedPerEventPerson: parseFloat(data.expectedPerEventPerson) || 0,
        goal: parseFloat(data.goal) || 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/annual-plan", selectedRegion, selectedYear] });
      toast({ title: "Added", description: "Plan item added successfully." });
      setIsDialogOpen(false);
      setFormData({ eventType: "", eventsOrPeople: "", expectedPerEventPerson: "", goal: "", region: userRegion || "Northeast" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add plan item.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AnnualPlanItem> }) => {
      return apiRequest("PATCH", `/api/annual-plan/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/annual-plan", selectedRegion, selectedYear] });
      toast({ title: "Updated", description: "Plan item updated successfully." });
      setIsEditDialogOpen(false);
      setEditItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update plan item.", variant: "destructive" });
    },
  });

  const createEventDetailMutation = useMutation({
    mutationFn: async (data: { planItemId: string; month: string; location: string; expectedAmount: number; actualAmount: number; eventDate?: string; notes?: string }) => {
      return apiRequest("POST", "/api/plan-event-details", data);
    },
    onSuccess: () => {
      if (selectedMonthCell) {
        queryClient.invalidateQueries({ queryKey: ["/api/plan-event-details", selectedMonthCell.item.id, selectedMonthCell.month] });
        queryClient.invalidateQueries({ queryKey: ["/api/annual-plan", selectedRegion, selectedYear] });
      }
      toast({ title: "Added", description: "Event detail added successfully." });
      setIsAddEventDialogOpen(false);
      setNewEventData({ location: "", expectedAmount: "", actualAmount: "", eventDate: "", notes: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add event detail.", variant: "destructive" });
    },
  });

  const deleteEventDetailMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/plan-event-details/${id}`);
    },
    onSuccess: () => {
      if (selectedMonthCell) {
        queryClient.invalidateQueries({ queryKey: ["/api/plan-event-details", selectedMonthCell.item.id, selectedMonthCell.month] });
        queryClient.invalidateQueries({ queryKey: ["/api/annual-plan", selectedRegion, selectedYear] });
      }
      toast({ title: "Deleted", description: "Event detail deleted." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete event detail.", variant: "destructive" });
    },
  });

  const canEditItem = (item: AnnualPlanItem) => {
    if (isManager) return true;
    return item.region === userRegion;
  };

  const getQuarterTotal = (item: AnnualPlanItem, quarter: "Q1" | "Q2" | "Q3" | "Q4") => {
    if (quarter === "Q1") return (item.jan || 0) + (item.feb || 0) + (item.mar || 0);
    if (quarter === "Q2") return (item.apr || 0) + (item.may || 0) + (item.jun || 0);
    if (quarter === "Q3") return (item.jul || 0) + (item.aug || 0) + (item.sep || 0);
    if (quarter === "Q4") return (item.oct || 0) + (item.nov || 0) + (item.dec || 0);
    return 0;
  };

  const getYearTotal = (item: AnnualPlanItem) => {
    return (item.jan || 0) + (item.feb || 0) + (item.mar || 0) +
           (item.apr || 0) + (item.may || 0) + (item.jun || 0) +
           (item.jul || 0) + (item.aug || 0) + (item.sep || 0) +
           (item.oct || 0) + (item.nov || 0) + (item.dec || 0);
  };

  const getProgress = (current: number, goal: number) => {
    return goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  };

  const getEventTypeLabel = (value: string) => {
    return EVENT_TYPES.find(t => t.value === value)?.label || value;
  };

  const getMonthLabel = (key: string) => {
    return MONTHS.find(m => m.key === key)?.full || key;
  };

  const handleView = (item: AnnualPlanItem) => {
    setViewItem(item);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (item: AnnualPlanItem) => {
    setEditItem(item);
    setIsEditDialogOpen(true);
  };

  const handleMonthClick = (item: AnnualPlanItem, month: string) => {
    setSelectedMonthCell({ item, month });
    setIsMonthDetailDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.eventType) {
      toast({ title: "Error", description: "Please select an event type.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    const form = e.target as HTMLFormElement;
    const formElements = form.elements as HTMLFormControlsCollection;
    updateMutation.mutate({
      id: editItem.id,
      data: {
        jan: parseFloat((formElements.namedItem('jan') as HTMLInputElement)?.value) || 0,
        feb: parseFloat((formElements.namedItem('feb') as HTMLInputElement)?.value) || 0,
        mar: parseFloat((formElements.namedItem('mar') as HTMLInputElement)?.value) || 0,
        apr: parseFloat((formElements.namedItem('apr') as HTMLInputElement)?.value) || 0,
        may: parseFloat((formElements.namedItem('may') as HTMLInputElement)?.value) || 0,
        jun: parseFloat((formElements.namedItem('jun') as HTMLInputElement)?.value) || 0,
        jul: parseFloat((formElements.namedItem('jul') as HTMLInputElement)?.value) || 0,
        aug: parseFloat((formElements.namedItem('aug') as HTMLInputElement)?.value) || 0,
        sep: parseFloat((formElements.namedItem('sep') as HTMLInputElement)?.value) || 0,
        oct: parseFloat((formElements.namedItem('oct') as HTMLInputElement)?.value) || 0,
        nov: parseFloat((formElements.namedItem('nov') as HTMLInputElement)?.value) || 0,
        dec: parseFloat((formElements.namedItem('dec') as HTMLInputElement)?.value) || 0,
        goal: parseFloat((formElements.namedItem('goal') as HTMLInputElement)?.value) || 0,
      }
    });
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMonthCell || !newEventData.location) {
      toast({ title: "Error", description: "Please enter a location.", variant: "destructive" });
      return;
    }
    createEventDetailMutation.mutate({
      planItemId: selectedMonthCell.item.id,
      month: selectedMonthCell.month,
      location: newEventData.location,
      expectedAmount: parseFloat(newEventData.expectedAmount) || 0,
      actualAmount: parseFloat(newEventData.actualAmount) || 0,
      eventDate: newEventData.eventDate || undefined,
      notes: newEventData.notes || undefined,
    });
  };

  const totalGoal = planItems.reduce((sum, item) => sum + (item.goal || 0), 0);
  const totalCollected = planItems.reduce((sum, item) => sum + getYearTotal(item), 0);
  const overallProgress = getProgress(totalCollected, totalGoal);

  const formatCurrency = (value: number) => {
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value.toLocaleString()}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Annual Plan {selectedYear}</h1>
          <p className="text-muted-foreground">Track fundraising goals and progress by region. Click any month cell to see event details.</p>
        </div>
        <div className="flex gap-2">
          {isManager && planItems.length === 0 && (
            <Button 
              variant="outline" 
              onClick={() => initializeMutation.mutate()}
              disabled={initializeMutation.isPending}
              data-testid="button-initialize"
            >
              {initializeMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Initialize Plan
            </Button>
          )}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-plan-item">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Annual Plan Item</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="eventType">Event Type</Label>
                  <Select value={formData.eventType} onValueChange={(v) => setFormData({ ...formData, eventType: v })}>
                    <SelectTrigger data-testid="select-event-type">
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {isManager && (
                  <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Select value={formData.region} onValueChange={(v) => setFormData({ ...formData, region: v })}>
                      <SelectTrigger data-testid="select-region">
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        {regions.map(region => (
                          <SelectItem key={region} value={region}>{region}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="eventsOrPeople">Events/People</Label>
                    <Input 
                      type="number" 
                      id="eventsOrPeople" 
                      value={formData.eventsOrPeople}
                      onChange={(e) => setFormData({ ...formData, eventsOrPeople: e.target.value })}
                      placeholder="Number" 
                      data-testid="input-events" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expectedPerEventPerson">Expected per Event</Label>
                    <Input 
                      type="number" 
                      id="expectedPerEventPerson"
                      value={formData.expectedPerEventPerson}
                      onChange={(e) => setFormData({ ...formData, expectedPerEventPerson: e.target.value })}
                      placeholder="$0.00" 
                      data-testid="input-expected" 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal">Annual Goal ($)</Label>
                  <Input 
                    type="number" 
                    id="goal"
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    placeholder="$0.00" 
                    data-testid="input-goal" 
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit">
                  {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Add Plan Item
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {regions.map(region => (
          <Button
            key={region}
            variant={selectedRegion === region ? "default" : "outline"}
            onClick={() => setSelectedRegion(region)}
            className="flex items-center gap-2"
            data-testid={`button-region-${region.toLowerCase()}`}
          >
            <div className={`h-3 w-3 rounded-full ${regionColors[region]}`}></div>
            {region}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Goal</p>
                <p className="text-2xl font-bold" data-testid="text-total-goal">${totalGoal.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-chart-2/10 rounded-md">
                <TrendingUp className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Collected</p>
                <p className="text-2xl font-bold" data-testid="text-collected">${totalCollected.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-chart-2/10 rounded-md">
                <CheckCircle className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Progress</p>
                <p className="text-2xl font-bold" data-testid="text-progress">{overallProgress.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Event Types</p>
                <p className="text-2xl font-bold" data-testid="text-event-types">{planItems.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {planItems.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Plan Items</h3>
            <p className="text-muted-foreground mb-4">
              {isManager 
                ? "Click 'Initialize Plan' to set up default event types, or add items manually."
                : "No annual plan items have been set up for this region yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold sticky left-0 bg-muted/50 z-10">Event Type</TableHead>
                    <TableHead className="text-right font-semibold">Jan</TableHead>
                    <TableHead className="text-right font-semibold">Feb</TableHead>
                    <TableHead className="text-right font-semibold">Mar</TableHead>
                    <TableHead className="text-right font-semibold bg-muted">Q1</TableHead>
                    <TableHead className="text-right font-semibold">Apr</TableHead>
                    <TableHead className="text-right font-semibold">May</TableHead>
                    <TableHead className="text-right font-semibold">Jun</TableHead>
                    <TableHead className="text-right font-semibold bg-muted">Q2</TableHead>
                    <TableHead className="text-right font-semibold">Jul</TableHead>
                    <TableHead className="text-right font-semibold">Aug</TableHead>
                    <TableHead className="text-right font-semibold">Sep</TableHead>
                    <TableHead className="text-right font-semibold bg-muted">Q3</TableHead>
                    <TableHead className="text-right font-semibold">Oct</TableHead>
                    <TableHead className="text-right font-semibold">Nov</TableHead>
                    <TableHead className="text-right font-semibold">Dec</TableHead>
                    <TableHead className="text-right font-semibold bg-muted">Q4</TableHead>
                    <TableHead className="text-right font-semibold bg-primary/10">Total</TableHead>
                    <TableHead className="text-right font-semibold">Goal</TableHead>
                    <TableHead className="text-center font-semibold">Progress</TableHead>
                    <TableHead className="text-center font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {planItems.map((item) => {
                    const yearTotal = getYearTotal(item);
                    const goal = item.goal || 0;
                    const progress = getProgress(yearTotal, goal);
                    const q1 = getQuarterTotal(item, "Q1");
                    const q2 = getQuarterTotal(item, "Q2");
                    const q3 = getQuarterTotal(item, "Q3");
                    const q4 = getQuarterTotal(item, "Q4");
                    
                    return (
                      <TableRow key={item.id} data-testid={`row-plan-item-${item.id}`}>
                        <TableCell className="font-medium sticky left-0 bg-background z-10">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {getEventTypeLabel(item.eventType)}
                            </Badge>
                          </div>
                        </TableCell>
                        {MONTHS.map((month) => {
                          const value = (item[month.key as keyof AnnualPlanItem] as number) || 0;
                          const isQuarterEnd = ["mar", "jun", "sep", "dec"].includes(month.key);
                          return (
                            <TableCell 
                              key={month.key}
                              className={`text-right text-sm cursor-pointer hover:bg-accent/50 transition-colors ${isQuarterEnd ? "" : ""}`}
                              onClick={() => handleMonthClick(item, month.key)}
                              data-testid={`cell-${item.id}-${month.key}`}
                            >
                              <span className="underline decoration-dotted">{formatCurrency(value)}</span>
                            </TableCell>
                          );
                        }).reduce((acc: JSX.Element[], cell, index) => {
                          acc.push(cell);
                          if ((index + 1) % 3 === 0) {
                            const quarterNum = Math.floor(index / 3) + 1;
                            const quarterKey = `Q${quarterNum}` as "Q1" | "Q2" | "Q3" | "Q4";
                            const quarterTotal = getQuarterTotal(item, quarterKey);
                            acc.push(
                              <TableCell key={`q${quarterNum}`} className="text-right text-sm font-medium bg-muted/30">
                                {formatCurrency(quarterTotal)}
                              </TableCell>
                            );
                          }
                          return acc;
                        }, [])}
                        <TableCell className="text-right text-sm font-bold bg-primary/5">{formatCurrency(yearTotal)}</TableCell>
                        <TableCell className="text-right text-sm font-medium">{formatCurrency(goal)}</TableCell>
                        <TableCell className="min-w-[120px]">
                          <div className="flex items-center gap-2">
                            <Progress value={progress} className="h-2 flex-1" />
                            <span className="text-xs font-medium w-10 text-right">{progress.toFixed(0)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              onClick={() => handleView(item)} 
                              data-testid={`button-view-${item.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {canEditItem(item) && (
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                onClick={() => handleEdit(item)} 
                                data-testid={`button-edit-${item.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell className="sticky left-0 bg-muted/50 z-10">Total</TableCell>
                    {MONTHS.map((month) => {
                      const total = planItems.reduce((s, i) => s + ((i[month.key as keyof AnnualPlanItem] as number) || 0), 0);
                      return (
                        <TableCell key={month.key} className="text-right">{formatCurrency(total)}</TableCell>
                      );
                    }).reduce((acc: JSX.Element[], cell, index) => {
                      acc.push(cell);
                      if ((index + 1) % 3 === 0) {
                        const quarterNum = Math.floor(index / 3) + 1;
                        const quarterKey = `Q${quarterNum}` as "Q1" | "Q2" | "Q3" | "Q4";
                        const quarterTotal = planItems.reduce((s, i) => s + getQuarterTotal(i, quarterKey), 0);
                        acc.push(
                          <TableCell key={`total-q${quarterNum}`} className="text-right bg-muted">
                            {formatCurrency(quarterTotal)}
                          </TableCell>
                        );
                      }
                      return acc;
                    }, [])}
                    <TableCell className="text-right bg-primary/10">{formatCurrency(totalCollected)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(totalGoal)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={overallProgress} className="h-2 flex-1" />
                        <span className="text-xs font-medium w-10 text-right">{overallProgress.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={isMonthDetailDialogOpen} onOpenChange={setIsMonthDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {selectedMonthCell && (
                <>
                  {getEventTypeLabel(selectedMonthCell.item.eventType)} - {getMonthLabel(selectedMonthCell.month)} Events
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedMonthCell && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Monthly Total: <span className="font-semibold text-foreground">
                    ${((selectedMonthCell.item[selectedMonthCell.month as keyof AnnualPlanItem] as number) || 0).toLocaleString()}
                  </span>
                </div>
                <Button size="sm" onClick={() => setIsAddEventDialogOpen(true)} data-testid="button-add-event">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Event
                </Button>
              </div>

              {isLoadingDetails ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : monthDetails.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No events added for this month yet.</p>
                  <p className="text-sm">Click "Add Event" to add locations and details.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right">Expected</TableHead>
                      <TableHead className="text-right">Actual</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthDetails.map((detail) => (
                      <TableRow key={detail.id} data-testid={`row-detail-${detail.id}`}>
                        <TableCell className="font-medium">{detail.location}</TableCell>
                        <TableCell className="text-right">${(detail.expectedAmount || 0).toLocaleString()}</TableCell>
                        <TableCell className="text-right">${(detail.actualAmount || 0).toLocaleString()}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {detail.eventDate ? new Date(detail.eventDate).toLocaleDateString() : "-"}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                          {detail.notes || "-"}
                        </TableCell>
                        <TableCell>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => deleteEventDetailMutation.mutate(detail.id)}
                            disabled={deleteEventDetailMutation.isPending}
                            data-testid={`button-delete-detail-${detail.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isAddEventDialogOpen} onOpenChange={setIsAddEventDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Event Detail</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddEventSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location / Masjid</Label>
              <Input 
                id="location"
                value={newEventData.location}
                onChange={(e) => setNewEventData({ ...newEventData, location: e.target.value })}
                placeholder="e.g., Islamic Center of Detroit"
                data-testid="input-location"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expectedAmount">Expected Amount ($)</Label>
                <Input 
                  type="number"
                  id="expectedAmount"
                  value={newEventData.expectedAmount}
                  onChange={(e) => setNewEventData({ ...newEventData, expectedAmount: e.target.value })}
                  placeholder="0"
                  data-testid="input-expected-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="actualAmount">Actual Amount ($)</Label>
                <Input 
                  type="number"
                  id="actualAmount"
                  value={newEventData.actualAmount}
                  onChange={(e) => setNewEventData({ ...newEventData, actualAmount: e.target.value })}
                  placeholder="0"
                  data-testid="input-actual-amount"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="eventDate">Event Date (optional)</Label>
              <Input 
                type="date"
                id="eventDate"
                value={newEventData.eventDate}
                onChange={(e) => setNewEventData({ ...newEventData, eventDate: e.target.value })}
                data-testid="input-event-date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea 
                id="notes"
                value={newEventData.notes}
                onChange={(e) => setNewEventData({ ...newEventData, notes: e.target.value })}
                placeholder="Any additional details..."
                rows={3}
                data-testid="input-notes"
              />
            </div>
            <Button type="submit" className="w-full" disabled={createEventDetailMutation.isPending} data-testid="button-save-event">
              {createEventDetailMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Event
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Plan Item Details</DialogTitle>
          </DialogHeader>
          {viewItem && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{getEventTypeLabel(viewItem.eventType)}</Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <div className={`h-2 w-2 rounded-full ${regionColors[viewItem.region]}`}></div>
                  <span>{viewItem.region}</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Events/People</p>
                  <p className="font-semibold">{viewItem.eventsOrPeople || 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Expected per Event</p>
                  <p className="font-semibold">${(viewItem.expectedPerEventPerson || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Annual Goal</p>
                  <p className="font-semibold">${(viewItem.goal || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="border rounded-md p-4">
                <h4 className="font-semibold mb-3">Monthly Breakdown</h4>
                <div className="grid grid-cols-4 gap-3 text-sm">
                  {MONTHS.map((month) => {
                    const key = month.key as keyof AnnualPlanItem;
                    return (
                      <div key={month.key} className="text-center p-2 bg-muted/30 rounded">
                        <p className="text-muted-foreground text-xs">{month.label}</p>
                        <p className="font-semibold">${((viewItem[key] as number) || 0).toLocaleString()}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Year Total</span>
                  <span className="font-bold">${getYearTotal(viewItem).toLocaleString()}</span>
                </div>
                <Progress value={getProgress(getYearTotal(viewItem), viewItem.goal || 0)} className="h-3" />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{getProgress(getYearTotal(viewItem), viewItem.goal || 0).toFixed(1)}% complete</span>
                  <span>${(viewItem.goal || 0).toLocaleString()} goal</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Plan Item</DialogTitle>
          </DialogHeader>
          {editItem && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{getEventTypeLabel(editItem.eventType)}</Badge>
                <span className="text-sm text-muted-foreground">{editItem.region}</span>
              </div>
              <div className="border rounded-md p-4">
                <h4 className="font-semibold mb-3">Monthly Values ($)</h4>
                <div className="grid grid-cols-4 gap-3">
                  {MONTHS.map((month) => (
                    <div key={month.key} className="space-y-1">
                      <Label htmlFor={month.key} className="text-xs">{month.label}</Label>
                      <Input
                        type="number"
                        id={month.key}
                        name={month.key}
                        defaultValue={(editItem[month.key as keyof AnnualPlanItem] as number) || 0}
                        className="text-sm"
                        data-testid={`input-${month.key}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal">Annual Goal ($)</Label>
                <Input
                  type="number"
                  id="goal"
                  name="goal"
                  defaultValue={editItem.goal || 0}
                  data-testid="input-edit-goal"
                />
              </div>
              <Button type="submit" className="w-full" disabled={updateMutation.isPending} data-testid="button-save">
                {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
