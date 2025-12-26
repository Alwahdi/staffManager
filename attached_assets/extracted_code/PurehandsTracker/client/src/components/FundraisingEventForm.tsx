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
import { CalendarIcon, Upload } from "lucide-react";

const fundraisingEventSchema = z.object({
  type: z.string().min(1, "Type of fundraising is required"),
  date: z.date({ required_error: "Date is required" }),
  guest: z.string().optional(),
  venue: z.string().min(1, "Venue is required"),
  speaker: z.string().optional(),
  goal: z.string().min(1, "Goal amount is required"),
  comment: z.string().optional(),
});

type FundraisingEventFormValues = z.infer<typeof fundraisingEventSchema>;

interface FundraisingEvent {
  id: string;
  type: string;
  date: Date;
  guest?: string;
  venue: string;
  speaker?: string;
  goal: number;
  collected?: number;
  comment?: string;
  hasDocuments?: boolean;
  status: "pending" | "approved" | "revision" | "rejected";
  submittedBy?: string;
}

interface FundraisingEventFormProps {
  onSuccess?: () => void;
  onAdd?: (event: FundraisingEvent) => void;
}

export function FundraisingEventForm({ onSuccess, onAdd }: FundraisingEventFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<FundraisingEventFormValues>({
    resolver: zodResolver(fundraisingEventSchema),
    defaultValues: {
      type: "",
      date: undefined,
      guest: "",
      venue: "",
      speaker: "",
      goal: "",
      comment: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      console.log('Files selected:', e.target.files.length);
    }
  };

  const onSubmit = async (data: FundraisingEventFormValues) => {
    setIsSubmitting(true);
    
    const newEvent: FundraisingEvent = {
      id: Date.now().toString(),
      type: data.type,
      date: data.date,
      guest: data.guest || undefined,
      venue: data.venue,
      speaker: data.speaker || undefined,
      goal: parseFloat(data.goal),
      collected: 0,
      comment: data.comment || undefined,
      hasDocuments: files.length > 0,
      status: "pending",
      submittedBy: "Current User",
    };

    setTimeout(() => {
      onAdd?.(newEvent);
      setIsSubmitting(false);
      form.reset();
      setFiles([]);
      onSuccess?.();
    }, 500);
  };

  return (
    <Card data-testid="form-fundraising-event">
      <CardHeader>
        <CardTitle>Add Fundraising Event</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type of Fundraising *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="input-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="dinner">Dinner Event</SelectItem>
                      <SelectItem value="ramadan_friday">Ramadan Friday</SelectItem>
                      <SelectItem value="ramadan_iftar">Ramadan Iftar Fundraising</SelectItem>
                      <SelectItem value="taraweeh">Taraweeh</SelectItem>
                      <SelectItem value="quran_night">Quran Night</SelectItem>
                      <SelectItem value="emergency">Emergency Fundraising</SelectItem>
                      <SelectItem value="special_hamlah">Special Projects Hamlah</SelectItem>
                      <SelectItem value="small_gathering">Small Gathering</SelectItem>
                      <SelectItem value="sister_fundraising">Sister Fundraising</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className="w-full justify-start" data-testid="input-date">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="guest"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guest</FormLabel>
                    <FormControl>
                      <Input placeholder="Guest name(s)" {...field} data-testid="input-guest" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="speaker"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Speaker</FormLabel>
                    <FormControl>
                      <Input placeholder="Speaker name" {...field} data-testid="input-speaker" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="venue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Venue *</FormLabel>
                  <FormControl>
                    <Input placeholder="Event venue location" {...field} data-testid="input-venue" />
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
                  <FormLabel>Goal Amount *</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="10000" {...field} data-testid="input-goal" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comments</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Additional comments about the event..." {...field} data-testid="input-comment" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>Cash & Donation Documents</FormLabel>
              <div className="border-2 border-dashed rounded-md p-6 text-center hover-elevate">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="donation-file-upload"
                  data-testid="input-file-upload"
                />
                <label htmlFor="donation-file-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Upload cash & donation collected documents
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG, PDF, Excel up to 10MB
                  </p>
                </label>
              </div>
              {files.length > 0 && (
                <div className="text-sm text-muted-foreground" data-testid="text-file-count">
                  {files.length} file(s) selected
                </div>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-submit">
              {isSubmitting ? "Saving..." : "Save Fundraising Event"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
