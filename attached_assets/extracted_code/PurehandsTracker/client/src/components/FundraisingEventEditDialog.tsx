import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

interface FundraisingEventEditDialogProps {
  event: FundraisingEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (event: FundraisingEvent) => void;
}

const fundraisingEventSchema = z.object({
  type: z.string().min(1, "Type of fundraising is required"),
  date: z.date({ required_error: "Date is required" }),
  guest: z.string().optional(),
  venue: z.string().min(1, "Venue is required"),
  speaker: z.string().optional(),
  goal: z.string().min(1, "Goal amount is required"),
  collected: z.string().optional(),
  comment: z.string().optional(),
});

type FormValues = z.infer<typeof fundraisingEventSchema>;

export function FundraisingEventEditDialog({
  event,
  open,
  onOpenChange,
  onSave,
}: FundraisingEventEditDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(fundraisingEventSchema),
    defaultValues: {
      type: "",
      date: undefined,
      guest: "",
      venue: "",
      speaker: "",
      goal: "",
      collected: "",
      comment: "",
    },
  });

  useEffect(() => {
    if (event) {
      form.reset({
        type: event.type,
        date: event.date,
        guest: event.guest || "",
        venue: event.venue,
        speaker: event.speaker || "",
        goal: event.goal.toString(),
        collected: (event.collected || 0).toString(),
        comment: event.comment || "",
      });
    }
  }, [event, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const onSubmit = async (data: FormValues) => {
    if (!event) return;
    
    setIsSubmitting(true);
    
    const updatedEvent: FundraisingEvent = {
      ...event,
      type: data.type,
      date: data.date,
      guest: data.guest,
      venue: data.venue,
      speaker: data.speaker,
      goal: parseFloat(data.goal),
      collected: data.collected ? parseFloat(data.collected) : 0,
      comment: data.comment,
      hasDocuments: files.length > 0 || event.hasDocuments,
    };

    setTimeout(() => {
      onSave(updatedEvent);
      setIsSubmitting(false);
      onOpenChange(false);
      toast({
        title: "Event Updated",
        description: "Fundraising event has been updated successfully.",
      });
    }, 500);
  };

  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-edit-event">
        <DialogHeader>
          <DialogTitle>Edit Fundraising Event</DialogTitle>
        </DialogHeader>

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
                      <SelectTrigger data-testid="edit-input-type">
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
                        <Button variant="outline" className="w-full justify-start" data-testid="edit-input-date">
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
                      <Input placeholder="Guest name(s)" {...field} data-testid="edit-input-guest" />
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
                      <Input placeholder="Speaker name" {...field} data-testid="edit-input-speaker" />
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
                    <Input placeholder="Event venue location" {...field} data-testid="edit-input-venue" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="goal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Goal Amount *</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="10000" {...field} data-testid="edit-input-goal" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="collected"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount Collected</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0" {...field} data-testid="edit-input-collected" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comments</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Additional comments about the event..." {...field} data-testid="edit-input-comment" />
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
                  id="edit-donation-file-upload"
                  data-testid="edit-input-file-upload"
                />
                <label htmlFor="edit-donation-file-upload" className="cursor-pointer">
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
                <div className="text-sm text-muted-foreground">
                  {files.length} new file(s) selected
                </div>
              )}
              {event.hasDocuments && files.length === 0 && (
                <div className="text-sm text-muted-foreground">
                  Existing documents attached
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} data-testid="button-save">
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
