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
import { Plus, X, Upload, User } from "lucide-react";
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

const expenseItemSchema = z.object({
  description: z.string().min(1, "Description required"),
  amount: z.string().min(1, "Amount required"),
});

const expenseSchema = z.object({
  onBehalfOf: z.string().optional(),
  items: z.array(expenseItemSchema).min(1, "At least one item required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  notes: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpenseFormProps {
  onSuccess?: () => void;
  isManager?: boolean;
}

export function ExpenseForm({ onSuccess, isManager = false }: ExpenseFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      onBehalfOf: "",
      items: [{ description: "", amount: "" }],
      paymentMethod: "",
      notes: "",
    },
  });

  const items = form.watch("items");
  const selectedEmployee = form.watch("onBehalfOf");
  const employeeInfo = employees.find(e => e.id === selectedEmployee);

  const addItem = () => {
    form.setValue("items", [...items, { description: "", amount: "" }]);
  };

  const removeItem = (index: number) => {
    form.setValue("items", items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => {
    const amount = parseFloat(item.amount) || 0;
    return sum + amount;
  }, 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      console.log('Files selected:', e.target.files.length);
    }
  };

  const onSubmit = async (data: ExpenseFormValues) => {
    setIsSubmitting(true);
    console.log('Expense submitted:', { ...data, files, totalAmount });
    setTimeout(() => {
      setIsSubmitting(false);
      form.reset();
      setFiles([]);
      onSuccess?.();
    }, 1000);
  };

  return (
    <Card data-testid="form-expense">
      <CardHeader>
        <CardTitle>Submit Expense Report</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                        This expense will be submitted for {employeeInfo.name} ({employeeInfo.region} region)
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Itemized Details</h3>
                <Button type="button" variant="outline" size="sm" onClick={addItem} data-testid="button-add-item">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>

              {items.map((_, index) => (
                <div key={index} className="flex gap-2">
                  <FormField
                    control={form.control}
                    name={`items.${index}.description`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        {index === 0 && <FormLabel>Description</FormLabel>}
                        <FormControl>
                          <Input placeholder="Item description" {...field} data-testid={`input-item-description-${index}`} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.amount`}
                    render={({ field }) => (
                      <FormItem className="w-32">
                        {index === 0 && <FormLabel>Amount</FormLabel>}
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid={`input-item-amount-${index}`} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {items.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(index)}
                      className={index === 0 ? "mt-8" : ""}
                      data-testid={`button-remove-item-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}

              <div className="flex justify-end pt-2 border-t">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="text-2xl font-bold" data-testid="text-total-amount">${totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="input-payment-method">
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="card">Credit/Debit Card</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                      <SelectItem value="transfer">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Additional notes..." {...field} data-testid="input-notes" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>Attachments (Receipts/Invoices)</FormLabel>
              <div className="border-2 border-dashed rounded-md p-6 text-center hover-elevate">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  data-testid="input-file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG, PDF up to 10MB
                  </p>
                </label>
              </div>
              {files.length > 0 && (
                <div className="text-sm text-muted-foreground" data-testid="text-file-count">
                  {files.length} file(s) selected
                </div>
              )}
            </div>

            <Button type="submit" className="w-full md:w-auto md:ml-auto md:flex" disabled={isSubmitting} data-testid="button-submit">
              {isSubmitting ? "Submitting..." : employeeInfo ? `Submit for ${employeeInfo.name}` : "Submit Expense Report"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
