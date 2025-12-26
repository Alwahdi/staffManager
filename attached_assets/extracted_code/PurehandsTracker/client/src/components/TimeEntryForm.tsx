import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, User } from "lucide-react";
import { DateRange } from "react-day-picker";
import { Badge } from "@/components/ui/badge";

const employees = [
  { id: "1", name: "Ahmed Hassan", region: "Northeast" },
  { id: "2", name: "Omar Ibrahim", region: "Southwest" },
  { id: "3", name: "Fatima Ahmed", region: "Northeast" },
  { id: "4", name: "Sarah Abdullah", region: "Northeast" },
  { id: "5", name: "Maryam Rashid", region: "West" },
  { id: "6", name: "Tariq Johnson", region: "Southeast" },
  { id: "7", name: "Zahra Williams", region: "Midwest" },
  { id: "8", name: "Yusuf Khan", region: "Southwest" },
  { id: "9", name: "Aisha Patel", region: "West" },
  { id: "10", name: "Ibrahim Ali", region: "Southeast" },
];

const timeEntrySchema = z.object({
  onBehalfOf: z.string().optional(),
  dateRange: z.object({
    from: z.date({ required_error: "Start date is required" }),
    to: z.date().optional(),
  }),
  hours: z.string().min(1, "Hours is required"),
  location: z.string().min(1, "Location is required"),
  project: z.string().min(1, "Project is required"),
  priority: z.enum(["high", "medium", "low"]),
  comment: z.string().optional(),
});

type TimeEntryFormValues = z.infer<typeof timeEntrySchema>;

interface TimeEntryFormProps {
  isManager?: boolean;
}

export function TimeEntryForm({ isManager = false }: TimeEntryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<TimeEntryFormValues>({
    resolver: zodResolver(timeEntrySchema),
    defaultValues: {
      onBehalfOf: "",
      dateRange: {
        from: new Date(),
        to: undefined,
      },
      hours: "",
      location: "",
      project: "",
      priority: "medium",
      comment: "",
    },
  });

  const selectedEmployee = form.watch("onBehalfOf");
  const employeeInfo = employees.find(e => e.id === selectedEmployee);

  const onSubmit = async (data: TimeEntryFormValues) => {
    setIsSubmitting(true);
    console.log('Time entry submitted:', data);
    setTimeout(() => {
      setIsSubmitting(false);
      form.reset();
    }, 1000);
  };

  return (
    <Card data-testid="form-time-entry">
      <CardHeader>
        <CardTitle>Submit Time Entry</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {isManager && (
              <FormField
                control={form.control}
                name="onBehalfOf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Submit on Behalf of Employee
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-employee" className="border-primary/50">
                          <SelectValue placeholder="Select employee (optional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {employees.map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>
                            <div className="flex items-center gap-2">
                              <span>{emp.name}</span>
                              <Badge variant="outline" className="text-xs">{emp.region}</Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {employeeInfo && (
                      <p className="text-sm text-muted-foreground">
                        This entry will be submitted for {employeeInfo.name} ({employeeInfo.region} region)
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="dateRange"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date Range *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className="w-full justify-start" data-testid="input-date-range">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value?.from ? (
                            field.value.to ? (
                              <>
                                {format(field.value.from, "LLL dd, y")} - {format(field.value.to, "LLL dd, y")}
                              </>
                            ) : (
                              format(field.value.from, "LLL dd, y")
                            )
                          ) : (
                            "Select date range"
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={field.value as DateRange}
                        onSelect={(range) => field.onChange(range || { from: undefined, to: undefined })}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="hours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hours *</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.5" placeholder="8" {...field} data-testid="input-hours" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Work Location *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="input-location">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="downtown">Downtown Office</SelectItem>
                      <SelectItem value="north">North Branch</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="project"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project/Task *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="input-project">
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="outreach">Community Outreach</SelectItem>
                      <SelectItem value="fundraising">Fundraising Campaign</SelectItem>
                      <SelectItem value="education">Education Program</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="input-priority">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add any additional notes or comments..." 
                      {...field} 
                      data-testid="input-comment"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-submit">
              {isSubmitting ? "Submitting..." : employeeInfo ? `Submit for ${employeeInfo.name}` : "Submit for Approval"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
