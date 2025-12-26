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
import { format, differenceInDays } from "date-fns";
import { CalendarIcon, User, Clock } from "lucide-react";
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

const ptoSchema = z.object({
  onBehalfOf: z.string().optional(),
  leaveType: z.string().min(1, "Leave type is required"),
  startDate: z.date({ required_error: "Start date is required" }),
  endDate: z.date({ required_error: "End date is required" }),
  hours: z.string().optional(),
  reason: z.string().optional(),
}).refine((data) => data.endDate >= data.startDate, {
  message: "End date must be after start date",
  path: ["endDate"],
});

type PTOFormValues = z.infer<typeof ptoSchema>;

interface PTORequestFormProps {
  isManager?: boolean;
}

export function PTORequestForm({ isManager = false }: PTORequestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PTOFormValues>({
    resolver: zodResolver(ptoSchema),
    defaultValues: {
      onBehalfOf: "",
      leaveType: "",
      startDate: undefined,
      endDate: undefined,
      hours: "",
      reason: "",
    },
  });

  const startDate = form.watch("startDate");
  const endDate = form.watch("endDate");
  const selectedEmployee = form.watch("onBehalfOf");
  const employeeInfo = employees.find(e => e.id === selectedEmployee);

  const duration = startDate && endDate ? differenceInDays(endDate, startDate) + 1 : 0;

  const onSubmit = async (data: PTOFormValues) => {
    setIsSubmitting(true);
    console.log('PTO request submitted:', { ...data, duration });
    setTimeout(() => {
      setIsSubmitting(false);
      form.reset();
    }, 1000);
  };

  return (
    <Card data-testid="form-pto">
      <CardHeader>
        <CardTitle>Request Time Off</CardTitle>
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
                        This PTO request will be submitted for {employeeInfo.name} ({employeeInfo.region} region)
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="leaveType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leave Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="input-leave-type">
                        <SelectValue placeholder="Select leave type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="vacation">Vacation</SelectItem>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="personal">Personal Leave</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" className="w-full justify-start" data-testid="input-start-date">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP") : "Select date"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" className="w-full justify-start" data-testid="input-end-date">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP") : "Select date"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="hours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Hours (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Enter hours (for partial day leave)" 
                      min="0.5"
                      max="8"
                      step="0.5"
                      {...field} 
                      data-testid="input-hours" 
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">Leave blank for full day(s). Enter hours for partial day off (e.g., 4 for half day).</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            {duration > 0 && (
              <div className="p-4 bg-accent rounded-md">
                <p className="text-sm font-semibold" data-testid="text-duration">
                  Duration: {duration} {duration === 1 ? 'day' : 'days'}
                  {form.watch("hours") && <span className="ml-1">({form.watch("hours")} hours)</span>}
                  {employeeInfo && <span className="font-normal text-muted-foreground ml-2">for {employeeInfo.name}</span>}
                </p>
              </div>
            )}

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Reason for leave..." {...field} data-testid="input-reason" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-submit">
              {isSubmitting ? "Submitting..." : employeeInfo ? `Submit for ${employeeInfo.name}` : "Submit Request"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
