import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Plus, Calendar, Target, TrendingUp, CheckCircle, Eye, Edit, MapPin, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AnnualPlanItem } from "@shared/schema";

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

export default function AnnualPlan({ isManager = false, userRegion }: AnnualPlanProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<string>(userRegion || "Northeast");
  const [selectedYear] = useState<number>(2026);
  const [viewItem, setViewItem] = useState<AnnualPlanItem | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<AnnualPlanItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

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

  const handleView = (item: AnnualPlanItem) => {
    setViewItem(item);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (item: AnnualPlanItem) => {
    setEditItem(item);
    setIsEditDialogOpen(true);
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

  const totalGoal = planItems.reduce((sum, item) => sum + (item.goal || 0), 0);
  const totalCollected = planItems.reduce((sum, item) => sum + getYearTotal(item), 0);
  const overallProgress = getProgress(totalCollected, totalGoal);

  const getItemsByQuarter = (quarter: "Q1" | "Q2" | "Q3" | "Q4") => {
    return planItems.filter(item => getQuarterTotal(item, quarter) > 0 || item.goal);
  };

  const regionStats = {
    totalItems: planItems.length,
    totalGoal: totalGoal,
    totalCollected: totalCollected,
    progress: overallProgress,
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
          <p className="text-muted-foreground">Track fundraising goals and progress by region</p>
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
                <p className="text-2xl font-bold">${regionStats.totalGoal.toLocaleString()}</p>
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
                <p className="text-2xl font-bold">${regionStats.totalCollected.toLocaleString()}</p>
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
                <p className="text-2xl font-bold">{regionStats.progress.toFixed(1)}%</p>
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
                <p className="text-2xl font-bold">{regionStats.totalItems}</p>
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
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-5 max-w-xl">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="Q1" data-testid="tab-q1">Q1</TabsTrigger>
            <TabsTrigger value="Q2" data-testid="tab-q2">Q2</TabsTrigger>
            <TabsTrigger value="Q3" data-testid="tab-q3">Q3</TabsTrigger>
            <TabsTrigger value="Q4" data-testid="tab-q4">Q4</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {planItems.map(item => {
                const yearTotal = getYearTotal(item);
                const goal = item.goal || 0;
                const progress = getProgress(yearTotal, goal);
                return (
                  <Card key={item.id} className="hover-elevate" data-testid={`card-plan-item-${item.id}`}>
                    <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline">{getEventTypeLabel(item.eventType)}</Badge>
                          {progress >= 100 && (
                            <Badge className="bg-chart-2 text-white">Complete</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <div className={`h-2 w-2 rounded-full ${regionColors[item.region]}`}></div>
                          <span>{item.region}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => handleView(item)} data-testid="button-view">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {canEditItem(item) && (
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(item)} data-testid="button-edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Events/People</p>
                          <p className="font-semibold">{item.eventsOrPeople || 0}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Per Event</p>
                          <p className="font-semibold">${(item.expectedPerEventPerson || 0).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-bold">{progress.toFixed(0)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>${yearTotal.toLocaleString()}</span>
                          <span>${goal.toLocaleString()} goal</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {(["Q1", "Q2", "Q3", "Q4"] as const).map(quarter => (
            <TabsContent key={quarter} value={quarter} className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {planItems.map(item => {
                  const quarterTotal = getQuarterTotal(item, quarter);
                  const quarterGoal = (item.goal || 0) / 4;
                  const progress = getProgress(quarterTotal, quarterGoal);
                  const months = quarter === "Q1" ? ["Jan", "Feb", "Mar"] :
                                quarter === "Q2" ? ["Apr", "May", "Jun"] :
                                quarter === "Q3" ? ["Jul", "Aug", "Sep"] :
                                ["Oct", "Nov", "Dec"];
                  const monthKeys = quarter === "Q1" ? ["jan", "feb", "mar"] :
                                   quarter === "Q2" ? ["apr", "may", "jun"] :
                                   quarter === "Q3" ? ["jul", "aug", "sep"] :
                                   ["oct", "nov", "dec"];
                  return (
                    <Card key={item.id} className="hover-elevate">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{getEventTypeLabel(item.eventType)}</Badge>
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(item)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-3 gap-2 text-center text-sm">
                          {months.map((month, i) => (
                            <div key={month}>
                              <p className="text-muted-foreground text-xs">{month}</p>
                              <p className="font-semibold">${((item as any)[monthKeys[i]] || 0).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-2 pt-2 border-t">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{quarter} Total</span>
                            <span className="font-bold">${quarterTotal.toLocaleString()}</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-view-plan-item">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <DialogTitle>Plan Item Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewItem && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline">{getEventTypeLabel(viewItem.eventType)}</Badge>
                <div className="flex items-center gap-1 text-sm">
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
                  <p className="text-muted-foreground">Per Event</p>
                  <p className="font-semibold">${(viewItem.expectedPerEventPerson || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Goal</p>
                  <p className="font-semibold">${(viewItem.goal || 0).toLocaleString()}</p>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md">
                <h4 className="font-semibold text-sm mb-3">Monthly Breakdown</h4>
                <div className="grid grid-cols-4 gap-2 text-xs text-center">
                  {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => {
                    const key = month.toLowerCase() as keyof AnnualPlanItem;
                    return (
                      <div key={month}>
                        <p className="text-muted-foreground">{month}</p>
                        <p className="font-semibold">${((viewItem[key] as number) || 0).toLocaleString()}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Total Collected</span>
                  <span className="font-bold">${getYearTotal(viewItem).toLocaleString()}</span>
                </div>
                <Progress value={getProgress(getYearTotal(viewItem), viewItem.goal || 0)} className="h-3" />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-edit-plan-item">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              <DialogTitle>Edit Monthly Values</DialogTitle>
            </div>
          </DialogHeader>
          {editItem && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{getEventTypeLabel(editItem.eventType)}</Badge>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].map(month => (
                  <div key={month} className="space-y-1">
                    <Label className="text-xs capitalize">{month}</Label>
                    <Input 
                      type="number" 
                      name={month}
                      defaultValue={(editItem as any)[month] || 0}
                      className="text-sm"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal">Annual Goal</Label>
                <Input type="number" name="goal" defaultValue={editItem.goal || 0} />
              </div>
              <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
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
