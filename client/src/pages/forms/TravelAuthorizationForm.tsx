import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Send, CheckCircle, FileText, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

interface ExpenseItem {
  name: string;
  paymentMethod: string;
  estimatedCost: string;
}

export default function TravelAuthorizationForm() {
  const { buildPath } = useOrgSlug();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [employeeName, setEmployeeName] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [destination, setDestination] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [explanation, setExplanation] = useState("");
  const [employeeSignature, setEmployeeSignature] = useState("");
  const [employeeDate, setEmployeeDate] = useState("");
  const [businessPurpose, setBusinessPurpose] = useState<string[]>([]);
  const [expenses, setExpenses] = useState<Record<string, ExpenseItem>>({
    airfare: { name: "Airfare", paymentMethod: "", estimatedCost: "" },
    mileage: { name: "Mileage (personal vehicle)", paymentMethod: "", estimatedCost: "" },
    rentalVehicle: { name: "Rental Vehicle", paymentMethod: "", estimatedCost: "" },
    otherTransport: { name: "Other Transportation", paymentMethod: "", estimatedCost: "" },
    lodging: { name: "Lodging", paymentMethod: "", estimatedCost: "" },
    meals: { name: "Meals", paymentMethod: "", estimatedCost: "" },
    registrationFee: { name: "Registration Fee", paymentMethod: "", estimatedCost: "" },
    otherExpenses: { name: "Other Expenses", paymentMethod: "", estimatedCost: "" },
  });
  const { toast } = useToast();

  const handlePurposeChange = (purpose: string, checked: boolean) => {
    if (checked) {
      setBusinessPurpose([...businessPurpose, purpose]);
    } else {
      setBusinessPurpose(businessPurpose.filter(p => p !== purpose));
    }
  };

  const handleExpenseChange = (key: string, field: keyof ExpenseItem, value: string) => {
    setExpenses(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value }
    }));
  };

  const calculateTotal = () => {
    return Object.values(expenses).reduce((sum, exp) => sum + (parseFloat(exp.estimatedCost) || 0), 0);
  };

  const submitMutation = useMutation({
    mutationFn: async (formData: Record<string, unknown>) => {
      return apiRequest('POST', '/api/form-submissions', {
        formType: 'travel_authorization',
        employeeName,
        formData,
        status: 'pending',
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      employeeName,
      departureDate,
      destination,
      returnDate,
      businessPurpose,
      explanation,
      expenses,
      totalEstimatedCosts: calculateTotal(),
      employeeSignature,
      employeeDate,
    };
    submitMutation.mutate(formData);
  };

  const paymentMethods = ["Employee Reimb.", "Dept. Prepaid", "Third-Party"];

  if (isSubmitted) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Form Submitted Successfully</h2>
              <p className="text-muted-foreground">
                Your travel authorization request has been submitted for approval.
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-4">
              <Link href={buildPath("/documents")}>
                <Button className="w-full" data-testid="button-return-documents">
                  <FileText className="h-4 w-4 mr-2" />
                  Return to Documents
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setIsSubmitted(false)} data-testid="button-submit-another">
                Submit Another Form
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center gap-4">
        <Link href={buildPath("/documents")}>
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Travel Authorization Form</h1>
          <p className="text-muted-foreground">Pure Hands - Yemen Relief</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employeeName">Employee Name</Label>
                <Input 
                  id="employeeName" 
                  placeholder="Enter your full name" 
                  required 
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  data-testid="input-employee-name" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="departureDate">Departure Date</Label>
                <Input 
                  id="departureDate" 
                  type="date" 
                  required 
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  data-testid="input-departure-date" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="destination">Destination (City, State/Country)</Label>
                <Input 
                  id="destination" 
                  placeholder="Enter destination" 
                  required 
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  data-testid="input-destination" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="returnDate">Return Date</Label>
                <Input 
                  id="returnDate" 
                  type="date" 
                  required 
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  data-testid="input-return-date" 
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">Business Purpose (check one)</Label>
              <div className="flex flex-wrap gap-4">
                {["Workshop", "Conference", "Meeting", "Field office visit", "General Expense/Fundraising/Others"].map((purpose) => (
                  <div key={purpose} className="flex items-center space-x-2">
                    <Checkbox 
                      id={purpose.toLowerCase().replace(/\s+/g, '-')} 
                      checked={businessPurpose.includes(purpose)}
                      onCheckedChange={(checked) => handlePurposeChange(purpose, checked as boolean)}
                      data-testid={`checkbox-${purpose.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <Label htmlFor={purpose.toLowerCase().replace(/\s+/g, '-')} className="font-normal text-sm">{purpose}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="explanation">Explanation of Travel (attach additional information as necessary)</Label>
              <Textarea 
                id="explanation" 
                placeholder="Describe the purpose and details of this travel..."
                className="min-h-24"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                data-testid="input-explanation"
              />
            </div>

            <div className="border rounded-md p-4 space-y-4">
              <h3 className="font-semibold">Expenses</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {Object.entries(expenses).map(([key, expense]) => (
                  <div key={key} className="border rounded-md p-3 space-y-3">
                    <Label className="font-medium">{expense.name}</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Payment Method</Label>
                        <select 
                          className="w-full border rounded-md px-2 py-1 text-sm bg-background"
                          value={expense.paymentMethod}
                          onChange={(e) => handleExpenseChange(key, "paymentMethod", e.target.value)}
                          data-testid={`select-${key}-payment`}
                        >
                          <option value="">Select...</option>
                          {paymentMethods.map(method => (
                            <option key={method} value={method}>{method}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Est. Cost</Label>
                        <Input 
                          type="number"
                          step="0.01"
                          placeholder="$0.00"
                          value={expense.estimatedCost}
                          onChange={(e) => handleExpenseChange(key, "estimatedCost", e.target.value)}
                          data-testid={`input-${key}-cost`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-semibold">Total Estimated Costs:</span>
                <span className="text-xl font-bold">${calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-md border border-amber-200 dark:border-amber-800">
              <p className="text-sm">
                <strong>Important:</strong> When applicable, complete "Authorization of Employee Expenses 
                to be Paid by a Third-Party Organization" form.
              </p>
            </div>

            <div className="border rounded-md p-4 space-y-4">
              <h3 className="font-semibold">Employee Certification</h3>
              <p className="text-sm text-muted-foreground">
                By signing below, I certify the requested travel is appropriate and necessary for conducting 
                official PH business and agree to comply with the PH Travel Policy. (Please attach all the 
                receipts to this form)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeSignature">Signature</Label>
                  <Input 
                    id="employeeSignature" 
                    placeholder="Type your name as signature" 
                    required 
                    value={employeeSignature}
                    onChange={(e) => setEmployeeSignature(e.target.value)}
                    data-testid="input-employee-signature" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employeeDate">Date</Label>
                  <Input 
                    id="employeeDate" 
                    type="date" 
                    required 
                    value={employeeDate}
                    onChange={(e) => setEmployeeDate(e.target.value)}
                    data-testid="input-employee-date" 
                  />
                </div>
              </div>
            </div>

            <div className="border rounded-md p-4 space-y-4 bg-muted/50">
              <h3 className="font-semibold">Department Head, Supervisor (or Designee) Authorization</h3>
              <div className="space-y-2">
                <Label htmlFor="printedNameTitle">Printed Name & Title</Label>
                <Input id="printedNameTitle" disabled className="bg-background" data-testid="input-printed-name" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supervisorSignature">Signature</Label>
                  <Input id="supervisorSignature" disabled className="bg-background" data-testid="input-supervisor-signature" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supervisorDate">Date</Label>
                  <Input id="supervisorDate" disabled className="bg-background" data-testid="input-supervisor-date" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href={buildPath("/documents")}>
                <Button variant="outline" type="button" data-testid="button-cancel">Cancel</Button>
              </Link>
              <Button type="submit" disabled={submitMutation.isPending} data-testid="button-submit">
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Authorization
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
