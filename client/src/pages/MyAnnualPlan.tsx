import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Target, Plus, Loader2, Edit2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AnnualPlanItem, Employee } from "@shared/schema";

const EVENT_TYPES = [
  "Major Donors, Personal visit, Drs, Professionals etc",
  "Fundraising Dinner events",
  "Quran Night Fundraising",
  "Masjids Friday fundraising",
  "Ramadan Friday",
  "Ramadan Taraweeh",
  "Ramadan Iftar Fundraising",
  "Orphans Sponsorship",
  "Emergency fundraising for others",
  "Zakah, & Sadaqah from Mosques",
  "Zakatul Fitr from Mosques",
  "Online Donation",
  "Special Projects Hamlah",
  "Sollicet sponsorship for events",
  "Reach out to masjids via call, email, text etc",
  "Personal Visit to Masjids",
  "Recrute new volunteers",
  "reach out to key people",
  "Create team to help in Fundraising",
  "Attend Workshop",
  "Donors appriciation and updates",
  "Conduct event to attract volunteers",
  "Imams Meeting, Amja, Convention, conference, events",
  "Sisters campaighn",
  "Youth, MSA, student Camping",
  "Visit with companies",
  "Deliver Khutbah for other region",
  "Perform Fundraisin events for other regions",
  "Conduct trainin workshop",
  "Establish and expand new offices",
  "Others",
];

const MONTHS = [
  { value: "all", label: "All Months" },
  { value: "jan", label: "January" },
  { value: "feb", label: "February" },
  { value: "mar", label: "March" },
  { value: "apr", label: "April" },
  { value: "may", label: "May" },
  { value: "jun", label: "June" },
  { value: "jul", label: "July" },
  { value: "aug", label: "August" },
  { value: "sep", label: "September" },
  { value: "oct", label: "October" },
  { value: "nov", label: "November" },
  { value: "dec", label: "December" },
];

const planItemSchema = z.object({
  eventType: z.string().min(1, "Event type is required"),
  eventsOrPeople: z.number().min(0).default(0),
  expectedPerEventPerson: z.number().min(0).default(0),
  goal: z.number().min(0).default(0),
  jan: z.number().min(0).default(0),
  feb: z.number().min(0).default(0),
  mar: z.number().min(0).default(0),
  apr: z.number().min(0).default(0),
  may: z.number().min(0).default(0),
  jun: z.number().min(0).default(0),
  jul: z.number().min(0).default(0),
  aug: z.number().min(0).default(0),
  sep: z.number().min(0).default(0),
  oct: z.number().min(0).default(0),
  nov: z.number().min(0).default(0),
  dec: z.number().min(0).default(0),
});

type PlanItemFormData = z.infer<typeof planItemSchema>;

export default function MyAnnualPlan() {
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnnualPlanItem | null>(null);
  const { toast } = useToast();
  const currentYear = new Date().getFullYear();

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: planItems = [], isLoading } = useQuery<AnnualPlanItem[]>({
    queryKey: ["/api/annual-plan"],
  });

  const currentEmployee = employees[0];
  const myPlanItems = planItems.filter(item => 
    item.employeeId === currentEmployee?.id || 
    (item.region === currentEmployee?.region && !item.employeeId)
  );

  const form = useForm<PlanItemFormData>({
    resolver: zodResolver(planItemSchema),
    defaultValues: {
      eventType: "",
      eventsOrPeople: 0,
      expectedPerEventPerson: 0,
      goal: 0,
      jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0,
      jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: PlanItemFormData) => {
      return apiRequest("POST", "/api/annual-plan", {
        ...data,
        region: currentEmployee?.region || "West",
        year: currentYear,
        employeeId: currentEmployee?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/annual-plan"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({ title: "Plan item added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add plan item", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<PlanItemFormData> }) => {
      return apiRequest("PATCH", `/api/annual-plan/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/annual-plan"] });
      setEditingItem(null);
      toast({ title: "Plan item updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update plan item", variant: "destructive" });
    },
  });

  const handleSubmit = (data: PlanItemFormData) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openEditDialog = (item: AnnualPlanItem) => {
    setEditingItem(item);
    form.reset({
      eventType: item.eventType,
      eventsOrPeople: item.eventsOrPeople || 0,
      expectedPerEventPerson: item.expectedPerEventPerson || 0,
      goal: item.goal || 0,
      jan: item.jan || 0,
      feb: item.feb || 0,
      mar: item.mar || 0,
      apr: item.apr || 0,
      may: item.may || 0,
      jun: item.jun || 0,
      jul: item.jul || 0,
      aug: item.aug || 0,
      sep: item.sep || 0,
      oct: item.oct || 0,
      nov: item.nov || 0,
      dec: item.dec || 0,
    });
  };

  const getMonthValue = (item: AnnualPlanItem, month: string): number => {
    const monthMap: Record<string, keyof AnnualPlanItem> = {
      jan: "jan", feb: "feb", mar: "mar", apr: "apr",
      may: "may", jun: "jun", jul: "jul", aug: "aug",
      sep: "sep", oct: "oct", nov: "nov", dec: "dec",
    };
    return (item[monthMap[month]] as number) || 0;
  };

  const filteredItems = selectedMonth === "all" 
    ? myPlanItems 
    : myPlanItems.filter(item => getMonthValue(item, selectedMonth) > 0);

  const totalGoal = myPlanItems.reduce((sum, item) => sum + (item.goal || 0), 0);
  const totalEvents = myPlanItems.reduce((sum, item) => sum + (item.eventsOrPeople || 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            My Annual Plan
          </h1>
          <p className="text-muted-foreground">
            Track your fundraising goals and activities for {currentYear}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[160px]" data-testid="select-month-filter">
              <SelectValue placeholder="Filter by month" />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map(month => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-plan-item">
                <Plus className="h-4 w-4 mr-2" />
                Add Plan Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Plan Item</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="eventType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-event-type">
                              <SelectValue placeholder="Select event type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {EVENT_TYPES.map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="eventsOrPeople"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel># of Events/People</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={e => field.onChange(Number(e.target.value))}
                              data-testid="input-events-people"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="expectedPerEventPerson"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expected $/Event</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={e => field.onChange(Number(e.target.value))}
                              data-testid="input-expected-amount"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="goal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Goal ($)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={e => field.onChange(Number(e.target.value))}
                              data-testid="input-goal"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="pt-4">
                    <Label className="text-sm font-medium">Monthly Targets (Optional)</Label>
                    <div className="grid grid-cols-4 gap-3 mt-2">
                      {MONTHS.slice(1).map(month => (
                        <FormField
                          key={month.value}
                          control={form.control}
                          name={month.value as keyof PlanItemFormData}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">{month.label.slice(0, 3)}</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  className="h-8 text-sm"
                                  {...field}
                                  value={field.value as number}
                                  onChange={e => field.onChange(Number(e.target.value))}
                                  data-testid={`input-${month.value}`}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-plan">
                      {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Add Item
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-total-items">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{myPlanItems.length}</p>
              <p className="text-sm text-muted-foreground">Plan Items</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-events">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{totalEvents}</p>
              <p className="text-sm text-muted-foreground">Total Events/People</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-goal">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">${totalGoal.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Goal</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">
            {selectedMonth === "all" ? "All Plan Items" : `${MONTHS.find(m => m.value === selectedMonth)?.label} Plan Items`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5">
                  <TableHead className="font-semibold">Event Type</TableHead>
                  <TableHead className="text-right font-semibold"># Events/People</TableHead>
                  <TableHead className="text-right font-semibold">Expected $/Event</TableHead>
                  <TableHead className="text-right font-semibold">Goal</TableHead>
                  {selectedMonth !== "all" && (
                    <TableHead className="text-right font-semibold">
                      {MONTHS.find(m => m.value === selectedMonth)?.label} Target
                    </TableHead>
                  )}
                  <TableHead className="w-[60px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={selectedMonth === "all" ? 5 : 6} className="text-center py-8 text-muted-foreground">
                      No plan items found. Click "Add Plan Item" to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {filteredItems.map((item, index) => (
                      <TableRow 
                        key={item.id} 
                        className={index % 2 === 0 ? "bg-green-50/50 dark:bg-green-950/20" : ""}
                        data-testid={`row-plan-item-${item.id}`}
                      >
                        <TableCell className="font-medium">{item.eventType}</TableCell>
                        <TableCell className="text-right">{item.eventsOrPeople || 0}</TableCell>
                        <TableCell className="text-right">
                          ${(item.expectedPerEventPerson || 0).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ${(item.goal || 0).toLocaleString()}
                        </TableCell>
                        {selectedMonth !== "all" && (
                          <TableCell className="text-right">
                            ${getMonthValue(item, selectedMonth).toLocaleString()}
                          </TableCell>
                        )}
                        <TableCell>
                          <Dialog open={editingItem?.id === item.id} onOpenChange={(open) => !open && setEditingItem(null)}>
                            <DialogTrigger asChild>
                              <Button 
                                size="icon" 
                                variant="ghost"
                                onClick={() => openEditDialog(item)}
                                data-testid={`button-edit-${item.id}`}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Edit Plan Item</DialogTitle>
                              </DialogHeader>
                              <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                                  <FormField
                                    control={form.control}
                                    name="eventType"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Event Type</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select event type" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            {EVENT_TYPES.map(type => (
                                              <SelectItem key={type} value={type}>{type}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <div className="grid grid-cols-3 gap-4">
                                    <FormField
                                      control={form.control}
                                      name="eventsOrPeople"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel># of Events/People</FormLabel>
                                          <FormControl>
                                            <Input 
                                              type="number" 
                                              {...field} 
                                              onChange={e => field.onChange(Number(e.target.value))}
                                            />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <FormField
                                      control={form.control}
                                      name="expectedPerEventPerson"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Expected $/Event</FormLabel>
                                          <FormControl>
                                            <Input 
                                              type="number" 
                                              {...field} 
                                              onChange={e => field.onChange(Number(e.target.value))}
                                            />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <FormField
                                      control={form.control}
                                      name="goal"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Goal ($)</FormLabel>
                                          <FormControl>
                                            <Input 
                                              type="number" 
                                              {...field} 
                                              onChange={e => field.onChange(Number(e.target.value))}
                                            />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                  </div>
                                  <div className="pt-4">
                                    <Label className="text-sm font-medium">Monthly Targets</Label>
                                    <div className="grid grid-cols-4 gap-3 mt-2">
                                      {MONTHS.slice(1).map(month => (
                                        <FormField
                                          key={month.value}
                                          control={form.control}
                                          name={month.value as keyof PlanItemFormData}
                                          render={({ field }) => (
                                            <FormItem>
                                              <FormLabel className="text-xs">{month.label.slice(0, 3)}</FormLabel>
                                              <FormControl>
                                                <Input 
                                                  type="number" 
                                                  className="h-8 text-sm"
                                                  {...field}
                                                  value={field.value as number}
                                                  onChange={e => field.onChange(Number(e.target.value))}
                                                />
                                              </FormControl>
                                            </FormItem>
                                          )}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex justify-end gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>
                                      Cancel
                                    </Button>
                                    <Button type="submit" disabled={updateMutation.isPending}>
                                      {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                      Save Changes
                                    </Button>
                                  </div>
                                </form>
                              </Form>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-primary/10 font-bold">
                      <TableCell>Total</TableCell>
                      <TableCell className="text-right">{totalEvents}</TableCell>
                      <TableCell className="text-right">-</TableCell>
                      <TableCell className="text-right">${totalGoal.toLocaleString()}</TableCell>
                      {selectedMonth !== "all" && (
                        <TableCell className="text-right">
                          ${filteredItems.reduce((sum, item) => sum + getMonthValue(item, selectedMonth), 0).toLocaleString()}
                        </TableCell>
                      )}
                      <TableCell></TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
