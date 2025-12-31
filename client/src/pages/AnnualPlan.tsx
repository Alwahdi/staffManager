import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Plus, Calendar, Target, TrendingUp, CheckCircle, Eye, Edit, MapPin } from "lucide-react";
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

interface AnnualPlanItem {
  id: string;
  title: string;
  description: string;
  region: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  category: string;
  goal: number;
  current: number;
  status: "on_track" | "at_risk" | "completed" | "not_started";
  approvalStatus: "approved" | "pending" | "rejected";
}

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

const statusColors: Record<string, string> = {
  on_track: "bg-chart-2 text-white",
  at_risk: "bg-chart-4 text-white",
  completed: "bg-primary text-primary-foreground",
  not_started: "bg-muted text-muted-foreground",
};

const statusLabels: Record<string, string> = {
  on_track: "On Track",
  at_risk: "At Risk",
  completed: "Completed",
  not_started: "Not Started",
};

export default function AnnualPlan({ isManager = false, userRegion }: AnnualPlanProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<string>(userRegion || "Northeast");
  const [viewItem, setViewItem] = useState<AnnualPlanItem | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const [planItems, setPlanItems] = useState<AnnualPlanItem[]>([
    { id: "1", title: "Community Outreach Program", description: "Expand community engagement through door-to-door initiatives", region: "Northeast", quarter: "Q1", category: "Outreach", goal: 500, current: 350, status: "on_track", approvalStatus: "approved" },
    { id: "2", title: "Youth Education Initiative", description: "Launch after-school tutoring programs", region: "Northeast", quarter: "Q1", category: "Education", goal: 200, current: 180, status: "on_track", approvalStatus: "approved" },
    { id: "3", title: "Annual Fundraising Gala", description: "Host major fundraising event", region: "Northeast", quarter: "Q2", category: "Fundraising", goal: 50000, current: 35000, status: "at_risk", approvalStatus: "approved" },
    { id: "4", title: "Food Drive Campaign", description: "Collect and distribute food to families in need", region: "Southwest", quarter: "Q1", category: "Relief", goal: 1000, current: 1200, status: "completed", approvalStatus: "approved" },
    { id: "5", title: "Volunteer Recruitment", description: "Recruit and train new volunteers", region: "Southwest", quarter: "Q2", category: "Operations", goal: 50, current: 25, status: "at_risk", approvalStatus: "approved" },
    { id: "6", title: "Emergency Relief Fund", description: "Establish rapid response fund for disasters", region: "West", quarter: "Q3", category: "Relief", goal: 100000, current: 45000, status: "on_track", approvalStatus: "approved" },
    { id: "7", title: "Healthcare Clinic Expansion", description: "Open new community health clinic", region: "Southeast", quarter: "Q4", category: "Healthcare", goal: 1, current: 0, status: "not_started", approvalStatus: "approved" },
    { id: "8", title: "Senior Care Program", description: "Launch services for elderly community members", region: "Midwest", quarter: "Q2", category: "Care", goal: 100, current: 75, status: "on_track", approvalStatus: "approved" },
  ]);

  const canEditItem = (item: AnnualPlanItem) => {
    if (isManager) return true;
    return item.region === userRegion;
  };

  const filteredItems = planItems.filter(item => item.region === selectedRegion);
  
  const getItemsByQuarter = (quarter: string) => filteredItems.filter(item => item.quarter === quarter);

  const handleView = (item: AnnualPlanItem) => {
    setViewItem(item);
    setIsViewDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Plan Item Submitted",
      description: isManager 
        ? "Your annual plan item has been added successfully." 
        : "Your plan item has been submitted for admin review.",
    });
    setIsDialogOpen(false);
  };

  const getProgress = (current: number, goal: number) => {
    return goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  };

  const regionStats = {
    totalItems: filteredItems.length,
    completed: filteredItems.filter(i => i.status === "completed").length,
    onTrack: filteredItems.filter(i => i.status === "on_track").length,
    atRisk: filteredItems.filter(i => i.status === "at_risk").length,
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Annual Plan 2026</h1>
          <p className="text-muted-foreground">Track goals and initiatives by region and quarter</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-plan-item">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Annual Plan Item</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="Plan item title" required data-testid="input-title" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Describe the initiative..." required data-testid="input-description" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    {isManager ? (
                      <Select>
                        <SelectTrigger data-testid="select-region">
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent>
                          {regions.map(region => (
                            <SelectItem key={region} value={region}>{region}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input 
                        value={userRegion || "Northeast"} 
                        disabled 
                        className="bg-muted"
                        data-testid="input-region-locked"
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quarter">Quarter</Label>
                    <Select>
                      <SelectTrigger data-testid="select-quarter">
                        <SelectValue placeholder="Select quarter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Q1">Q1 (Jan-Mar)</SelectItem>
                        <SelectItem value="Q2">Q2 (Apr-Jun)</SelectItem>
                        <SelectItem value="Q3">Q3 (Jul-Sep)</SelectItem>
                        <SelectItem value="Q4">Q4 (Oct-Dec)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="outreach">Outreach</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="fundraising">Fundraising</SelectItem>
                        <SelectItem value="relief">Relief</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="operations">Operations</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="goal">Goal (Numeric Target)</Label>
                    <Input type="number" id="goal" min="0" required data-testid="input-goal" />
                  </div>
                </div>
                <Button type="submit" className="w-full" data-testid="button-submit">Add Plan Item</Button>
              </form>
            </DialogContent>
          </Dialog>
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
                <p className="text-sm text-muted-foreground">Total Initiatives</p>
                <p className="text-2xl font-bold">{regionStats.totalItems}</p>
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
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{regionStats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">On Track</p>
                <p className="text-2xl font-bold">{regionStats.onTrack}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-chart-4/10 rounded-md">
                <Calendar className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">At Risk</p>
                <p className="text-2xl font-bold">{regionStats.atRisk}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="Q1" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-md">
          <TabsTrigger value="Q1" data-testid="tab-q1">Q1 ({getItemsByQuarter("Q1").length})</TabsTrigger>
          <TabsTrigger value="Q2" data-testid="tab-q2">Q2 ({getItemsByQuarter("Q2").length})</TabsTrigger>
          <TabsTrigger value="Q3" data-testid="tab-q3">Q3 ({getItemsByQuarter("Q3").length})</TabsTrigger>
          <TabsTrigger value="Q4" data-testid="tab-q4">Q4 ({getItemsByQuarter("Q4").length})</TabsTrigger>
        </TabsList>

        {["Q1", "Q2", "Q3", "Q4"].map(quarter => (
          <TabsContent key={quarter} value={quarter} className="mt-6">
            {getItemsByQuarter(quarter).length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No initiatives planned for {quarter} in {selectedRegion}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getItemsByQuarter(quarter).map(item => (
                  <Card key={item.id} className="hover-elevate" data-testid={`card-plan-item-${item.id}`}>
                    <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className={statusColors[item.status]}>
                            {statusLabels[item.status]}
                          </Badge>
                          <Badge variant="outline">{item.category}</Badge>
                          {item.approvalStatus === "pending" && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                              Pending Review
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-semibold">{item.title}</h3>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => handleView(item)} data-testid="button-view">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {canEditItem(item) && (
                          <Button size="icon" variant="ghost" data-testid="button-edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-bold">{getProgress(item.current, item.goal).toFixed(0)}%</span>
                        </div>
                        <Progress value={getProgress(item.current, item.goal)} className="h-2" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{item.current.toLocaleString()} current</span>
                          <span>{item.goal.toLocaleString()} goal</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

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
                <Badge className={statusColors[viewItem.status]}>
                  {statusLabels[viewItem.status]}
                </Badge>
                <Badge variant="outline">{viewItem.category}</Badge>
                <Badge variant="outline">{viewItem.quarter}</Badge>
                {viewItem.approvalStatus === "pending" && (
                  <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                    Pending Review
                  </Badge>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-lg">{viewItem.title}</h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <div className="flex items-center gap-1">
                    <div className={`h-2 w-2 rounded-full ${regionColors[viewItem.region]}`}></div>
                    <span>{viewItem.region}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">Description</p>
                <p className="text-sm">{viewItem.description}</p>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-3">
                <h4 className="font-semibold text-sm">Progress</h4>
                <div className="flex items-center justify-between text-sm">
                  <span>{viewItem.current.toLocaleString()} / {viewItem.goal.toLocaleString()}</span>
                  <span className="font-bold">{getProgress(viewItem.current, viewItem.goal).toFixed(0)}%</span>
                </div>
                <Progress value={getProgress(viewItem.current, viewItem.goal)} className="h-3" />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
