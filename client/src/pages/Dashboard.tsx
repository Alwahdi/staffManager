import { useState } from "react";
import { StatsCard } from "@/components/StatsCard";
import { DashboardFilters } from "@/components/DashboardFilters";
import { TimeEntryCard } from "@/components/TimeEntryCard";
import { ExpenseCard } from "@/components/ExpenseCard";
import { PTOCard } from "@/components/PTOCard";
import { PendingItemDialog } from "@/components/PendingItemDialog";
import { Clock, DollarSign, Calendar, CheckSquare, Heart, Users, FileCheck, AlertCircle, MapPin, Eye } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DashboardProps {
  userRole?: "employee" | "manager";
}

const regions = ["All Regions", "Northeast", "Southwest", "West", "Southeast", "Midwest"] as const;

const regionColors: Record<string, string> = {
  Northeast: "bg-blue-500",
  Southwest: "bg-orange-500",
  West: "bg-purple-500",
  Southeast: "bg-green-500",
  Midwest: "bg-red-500",
};

interface PendingItem {
  id: number;
  type: string;
  title: string;
  submittedBy: string;
  region: string;
  date: string;
  status: string;
  details?: {
    description?: string;
    hours?: number;
    amount?: number;
    venue?: string;
    goal?: number;
    guestCount?: number;
  };
}

export default function Dashboard({ userRole = "employee" }: DashboardProps) {
  const isManager = userRole === "manager";
  const [selectedRegion, setSelectedRegion] = useState<string>("All Regions");
  const [selectedItem, setSelectedItem] = useState<PendingItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const adminMetrics = {
    pendingEvents: 5,
    activeEvents: 3,
    completedEvents: 12,
    pendingTimeEntries: 8,
    pendingExpenses: 4,
    pendingPTO: 2,
    totalEmployees: 24,
  };

  const [pendingItems, setPendingItems] = useState<PendingItem[]>([
    { id: 1, type: "Fundraising Event", title: "Annual Charity Dinner", submittedBy: "Ahmed Hassan", region: "Northeast", date: "Nov 24", status: "pending", details: { venue: "Grand Ballroom", guestCount: 200, goal: 15000 } },
    { id: 2, type: "Fundraising Event", title: "Emergency Relief Campaign", submittedBy: "Omar Ibrahim", region: "Southwest", date: "Nov 23", status: "pending", details: { venue: "Community Center", guestCount: 150, goal: 10000 } },
    { id: 3, type: "Fundraising Event", title: "Ramadan Iftar", submittedBy: "Fatima Ahmed", region: "Northeast", date: "Nov 22", status: "pending", details: { venue: "Masjid Hall", guestCount: 300, goal: 8000 } },
    { id: 4, type: "Time Entry", title: "8 hours - Community Outreach", submittedBy: "Sarah Abdullah", region: "Northeast", date: "Nov 25", status: "pending", details: { hours: 8, description: "Door-to-door community engagement and survey collection" } },
    { id: 5, type: "Expense", title: "$245.50 - Marketing Materials", submittedBy: "Ahmed Hassan", region: "Northeast", date: "Nov 24", status: "pending", details: { amount: 245.50, description: "Printed flyers and banners for charity event promotion" } },
    { id: 6, type: "Fundraising Event", title: "Community Gala", submittedBy: "Maryam Rashid", region: "West", date: "Nov 21", status: "pending", details: { venue: "Riverside Convention", guestCount: 250, goal: 20000 } },
    { id: 7, type: "Time Entry", title: "6 hours - Education Program", submittedBy: "Tariq Johnson", region: "Southeast", date: "Nov 24", status: "pending", details: { hours: 6, description: "Youth mentorship and tutoring sessions" } },
    { id: 8, type: "Expense", title: "$150.00 - Event Supplies", submittedBy: "Zahra Williams", region: "Midwest", date: "Nov 23", status: "pending", details: { amount: 150.00, description: "Tablecloths, decorations, and serving supplies" } },
  ]);

  const filteredPendingItems = selectedRegion === "All Regions" 
    ? pendingItems.filter(item => item.status === "pending")
    : pendingItems.filter(item => item.region === selectedRegion && item.status === "pending");

  const getRegionCounts = () => {
    const counts: Record<string, number> = {};
    regions.slice(1).forEach(region => {
      counts[region] = pendingItems.filter(item => item.region === region && item.status === "pending").length;
    });
    return counts;
  };

  const regionCounts = getRegionCounts();

  const handleItemClick = (item: PendingItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const handleAction = (itemId: number, action: string, notes?: string) => {
    setPendingItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, status: action } : item
      )
    );
    console.log(`Action ${action} taken on item ${itemId}`, notes ? `Notes: ${notes}` : '');
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          {isManager ? "Admin overview - Review pending items from your team" : "Welcome back! Here's your activity overview."}
        </p>
      </div>

      {isManager ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard 
              title="Pending Events" 
              value={pendingItems.filter(i => i.type === "Fundraising Event" && i.status === "pending").length.toString()} 
              icon={Heart} 
              description="Awaiting your review" 
            />
            <StatsCard 
              title="Active Events" 
              value={adminMetrics.activeEvents.toString()} 
              icon={CheckSquare} 
              description="Currently in progress" 
            />
            <StatsCard 
              title="Pending Approvals" 
              value={pendingItems.filter(i => i.status === "pending").length.toString()} 
              icon={FileCheck} 
              description="Time entries, expenses & events" 
            />
            <StatsCard 
              title="Total Employees" 
              value={adminMetrics.totalEmployees.toString()} 
              icon={Users} 
              description="Active team members" 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-chart-4" />
                    Pending Items from Employees
                  </CardTitle>
                  <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                    <SelectTrigger className="w-40" data-testid="select-region-filter">
                      <MapPin className="h-4 w-4 mr-1" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region} value={region}>
                          {region === "All Regions" ? region : `${region} (${regionCounts[region] || 0})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredPendingItems.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No pending items in this region</p>
                  ) : (
                    filteredPendingItems.map((item, index) => (
                      <div 
                        key={item.id} 
                        className="flex items-center justify-between p-3 bg-muted rounded-md hover-elevate cursor-pointer transition-all" 
                        data-testid={`pending-item-${index}`}
                        onClick={() => handleItemClick(item)}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">{item.type}</Badge>
                            <span className="font-medium text-sm">{item.title}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                            <span>Submitted by {item.submittedBy}</span>
                            <span>-</span>
                            <div className="flex items-center gap-1">
                              <div className={`h-2 w-2 rounded-full ${regionColors[item.region]}`}></div>
                              <span className="font-medium">{item.region}</span>
                            </div>
                            <span>-</span>
                            <span>{item.date}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-2">
                          <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); handleItemClick(item); }} data-testid={`button-view-item-${index}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Badge className="bg-chart-4 text-white">Pending</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  Event Status Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-4"></div>
                      <span>Pending Review</span>
                    </div>
                    <span className="font-bold text-lg">{pendingItems.filter(i => i.status === "pending").length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-primary"></div>
                      <span>Active / In Progress</span>
                    </div>
                    <span className="font-bold text-lg">{adminMetrics.activeEvents}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-2"></div>
                      <span>Completed</span>
                    </div>
                    <span className="font-bold text-lg">{pendingItems.filter(i => i.status === "approved").length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <span>Needs Revision</span>
                    </div>
                    <span className="font-bold text-lg">{pendingItems.filter(i => i.status === "needs_revision").length}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <h4 className="text-sm font-semibold mb-3">Pending by Region</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(regionCounts).map(([region, count]) => (
                      <div key={region} className="flex items-center justify-between p-2 bg-muted rounded-md text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${regionColors[region]}`}></div>
                          <span>{region}</span>
                        </div>
                        <span className="font-bold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <PendingItemDialog
            item={selectedItem}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onAction={handleAction}
          />
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Hours This Week" value="32.5" icon={Clock} description="+2.5 from last week" />
          <StatsCard title="Pending Expenses" value="3" icon={DollarSign} description="$1,245.50 total" />
          <StatsCard title="PTO Days Left" value="12" icon={Calendar} description="Out of 20 days" />
          <StatsCard title="My Submissions" value="5" icon={CheckSquare} description="3 pending approval" />
        </div>
      )}

      <DashboardFilters isManager={isManager} />

      <Tabs defaultValue="time" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="time" data-testid="tab-time-entries">Time Entries</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
          <TabsTrigger value="pto" data-testid="tab-pto">PTO Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="time" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <TimeEntryCard
              id="1"
              date={new Date(2025, 10, 25)}
              hours={8}
              location="Downtown Office"
              project="Community Outreach"
              priority="high"
              status="pending"
              employeeName={isManager ? "Ahmed Hassan" : undefined}
              showActions
              onView={() => console.log('View time entry')}
            />
            <TimeEntryCard
              id="2"
              date={new Date(2025, 10, 24)}
              hours={6.5}
              location="Remote"
              project="Fundraising Campaign"
              priority="medium"
              status="approved"
              employeeName={isManager ? "Fatima Ahmed" : undefined}
            />
            <TimeEntryCard
              id="3"
              date={new Date(2025, 10, 23)}
              hours={7}
              location="North Branch"
              project="Education Program"
              priority="low"
              status="approved"
              employeeName={isManager ? "Omar Ibrahim" : undefined}
            />
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <ExpenseCard
              id="1"
              date={new Date(2025, 10, 24)}
              amount={245.50}
              description="Marketing materials"
              paymentMethod="Cash"
              status="pending"
              employeeName={isManager ? "Sarah Abdullah" : undefined}
              hasAttachments
              showActions
              onView={() => console.log('View expense')}
            />
            <ExpenseCard
              id="2"
              date={new Date(2025, 10, 20)}
              amount={89.99}
              description="Office supplies"
              paymentMethod="Credit Card"
              status="approved"
              employeeName={isManager ? "Ahmed Hassan" : undefined}
            />
          </div>
        </TabsContent>

        <TabsContent value="pto" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <PTOCard
              id="1"
              startDate={new Date(2025, 11, 15)}
              endDate={new Date(2025, 11, 20)}
              leaveType="Vacation"
              status="pending"
              employeeName={isManager ? "Omar Ibrahim" : undefined}
              duration={5}
              showActions
              onView={() => console.log('View PTO')}
            />
            <PTOCard
              id="2"
              startDate={new Date(2025, 10, 5)}
              endDate={new Date(2025, 10, 6)}
              leaveType="Sick"
              status="approved"
              employeeName={isManager ? "Fatima Ahmed" : undefined}
              duration={2}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
