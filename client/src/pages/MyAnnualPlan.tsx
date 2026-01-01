import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Target, Loader2, Save, Calendar } from "lucide-react";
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

type MonthKey = "jan" | "feb" | "mar" | "apr" | "may" | "jun" | "jul" | "aug" | "sep" | "oct" | "nov" | "dec";

interface EditedValues {
  [eventType: string]: {
    numEvents: number;
    numPeople: number;
    expectedPerPerson: number;
    goal: number;
  };
}

export default function MyAnnualPlan() {
  const currentMonthIndex = new Date().getMonth();
  const currentMonthValue = MONTHS[currentMonthIndex]?.value || "jan";
  const [selectedMonth, setSelectedMonth] = useState<MonthKey>(currentMonthValue as MonthKey);
  const [editedValues, setEditedValues] = useState<EditedValues>({});
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();
  const currentYear = new Date().getFullYear();

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: planItems = [], isLoading } = useQuery<AnnualPlanItem[]>({
    queryKey: ["/api/annual-plan"],
  });

  const currentEmployee = employees[0];

  const getRowData = (eventType: string) => {
    if (editedValues[eventType]) {
      return editedValues[eventType];
    }
    
    const existingItem = planItems.find(
      item => item.eventType === eventType && 
      (item.employeeId === currentEmployee?.id || 
       (item.region === currentEmployee?.region && !item.employeeId))
    );
    
    const monthValue = existingItem ? (existingItem[selectedMonth] as number) || 0 : 0;
    
    return {
      numEvents: existingItem?.eventsOrPeople || 0,
      numPeople: monthValue,
      expectedPerPerson: existingItem?.expectedPerEventPerson || 0,
      goal: existingItem?.goal || 0,
    };
  };

  const handleValueChange = (eventType: string, field: string, value: number) => {
    const currentData = getRowData(eventType);
    setEditedValues(prev => ({
      ...prev,
      [eventType]: {
        ...currentData,
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month as MonthKey);
    setEditedValues({});
    setHasChanges(false);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const promises = Object.entries(editedValues)
        .filter(([_, data]) => data.numEvents > 0 || data.numPeople > 0 || data.expectedPerPerson > 0 || data.goal > 0)
        .map(([eventType, data]) => {
          const existingItem = planItems.find(
            item => item.eventType === eventType && 
            item.employeeId === currentEmployee?.id
          );
          
          const monthData = {
            [selectedMonth]: data.numPeople,
          };

          if (existingItem) {
            return apiRequest("PATCH", `/api/annual-plan/${existingItem.id}`, {
              eventsOrPeople: data.numEvents,
              expectedPerEventPerson: data.expectedPerPerson,
              goal: data.goal,
              ...monthData,
            });
          } else {
            return apiRequest("POST", "/api/annual-plan", {
              eventType,
              eventsOrPeople: data.numEvents,
              expectedPerEventPerson: data.expectedPerPerson,
              goal: data.goal,
              region: currentEmployee?.region || "West",
              year: currentYear,
              employeeId: currentEmployee?.id,
              ...monthData,
            });
          }
        });
      
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/annual-plan"] });
      setEditedValues({});
      setHasChanges(false);
      toast({ title: "Plan saved successfully" });
    },
    onError: () => {
      toast({ title: "Failed to save plan", variant: "destructive" });
    },
  });

  const handleSave = () => {
    saveMutation.mutate();
  };

  const allRowData = EVENT_TYPES.map(eventType => ({
    eventType,
    ...getRowData(eventType),
  }));

  const totalEvents = allRowData.reduce((sum, row) => sum + row.numEvents, 0);
  const totalPeople = allRowData.reduce((sum, row) => sum + row.numPeople, 0);
  const totalGoal = allRowData.reduce((sum, row) => sum + row.goal, 0);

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
            Fill out your monthly fundraising plan for {currentYear}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedMonth} onValueChange={handleMonthChange}>
              <SelectTrigger className="w-[160px]" data-testid="select-month">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map(month => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={handleSave}
            disabled={!hasChanges || saveMutation.isPending}
            data-testid="button-save-plan"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Plan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-selected-month">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-lg font-bold text-primary">
                {MONTHS.find(m => m.value === selectedMonth)?.label}
              </p>
              <p className="text-sm text-muted-foreground">Selected Month</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-events">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{totalEvents}</p>
              <p className="text-sm text-muted-foreground">Total Events</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-people">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{totalPeople}</p>
              <p className="text-sm text-muted-foreground">Total People</p>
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
          <CardTitle className="text-lg flex items-center gap-2">
            Monthly Plan - {MONTHS.find(m => m.value === selectedMonth)?.label} {currentYear}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5">
                  <TableHead className="font-semibold min-w-[300px]">Event Type</TableHead>
                  <TableHead className="text-center font-semibold w-[100px]"># of Events</TableHead>
                  <TableHead className="text-center font-semibold w-[120px]"># of People</TableHead>
                  <TableHead className="text-center font-semibold w-[140px]">Expected $/Person</TableHead>
                  <TableHead className="text-center font-semibold w-[120px]">Goal ($)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allRowData.map((row, index) => (
                  <TableRow 
                    key={row.eventType}
                    className={index % 2 === 0 ? "bg-green-50/50 dark:bg-green-950/20" : ""}
                    data-testid={`row-event-${index}`}
                  >
                    <TableCell className="font-medium text-sm">{row.eventType}</TableCell>
                    <TableCell className="p-1">
                      <Input
                        type="number"
                        min={0}
                        value={row.numEvents || ""}
                        onChange={(e) => handleValueChange(row.eventType, "numEvents", Number(e.target.value) || 0)}
                        className="h-8 text-center text-sm"
                        data-testid={`input-events-${index}`}
                      />
                    </TableCell>
                    <TableCell className="p-1">
                      <Input
                        type="number"
                        min={0}
                        value={row.numPeople || ""}
                        onChange={(e) => handleValueChange(row.eventType, "numPeople", Number(e.target.value) || 0)}
                        className="h-8 text-center text-sm"
                        data-testid={`input-people-${index}`}
                      />
                    </TableCell>
                    <TableCell className="p-1">
                      <Input
                        type="number"
                        min={0}
                        value={row.expectedPerPerson || ""}
                        onChange={(e) => handleValueChange(row.eventType, "expectedPerPerson", Number(e.target.value) || 0)}
                        className="h-8 text-center text-sm"
                        data-testid={`input-expected-${index}`}
                      />
                    </TableCell>
                    <TableCell className="p-1">
                      <Input
                        type="number"
                        min={0}
                        value={row.goal || ""}
                        onChange={(e) => handleValueChange(row.eventType, "goal", Number(e.target.value) || 0)}
                        className="h-8 text-center text-sm"
                        data-testid={`input-goal-${index}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-primary/10 font-bold">
                  <TableCell className="font-bold">Total</TableCell>
                  <TableCell className="text-center font-bold">{totalEvents}</TableCell>
                  <TableCell className="text-center font-bold">{totalPeople}</TableCell>
                  <TableCell className="text-center font-bold">-</TableCell>
                  <TableCell className="text-center font-bold">${totalGoal.toLocaleString()}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {hasChanges && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button 
            size="lg"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="shadow-lg"
            data-testid="button-save-floating"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}
