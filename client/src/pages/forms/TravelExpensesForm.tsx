import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, CheckCircle, FileText, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

export default function TravelExpensesForm() {
  const { buildPath } = useOrgSlug();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [employeeName, setEmployeeName] = useState("");
  const [event, setEvent] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [travelDatesFrom, setTravelDatesFrom] = useState("");
  const [travelDatesTo, setTravelDatesTo] = useState("");
  const [signature, setSignature] = useState("");
  const [signatureDate, setSignatureDate] = useState("");
  const [expenses, setExpenses] = useState({
    travelTickets: "",
    cabFare: "",
    lodging: "",
    meals: "",
    phone: "",
    miscellaneous: "",
  });
  const { toast } = useToast();

  const calculateTotal = () => {
    return Object.values(expenses).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  };

  const handleExpenseChange = (field: string, value: string) => {
    setExpenses(prev => ({ ...prev, [field]: value }));
  };

  const submitMutation = useMutation({
    mutationFn: async (formData: Record<string, unknown>) => {
      return apiRequest('POST', '/api/form-submissions', {
        formType: 'travel_expenses',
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
      event,
      phone,
      city,
      travelDatesFrom,
      travelDatesTo,
      expenses,
      totalExpenses: calculateTotal(),
      signature,
      signatureDate,
    };
    submitMutation.mutate(formData);
  };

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
                Your travel expenses reimbursement form has been submitted for approval.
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
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Travel Expenses Reimbursement Form</h1>
          <p className="text-muted-foreground">Pure Hands Organization</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="text-right text-sm text-muted-foreground mb-4">
            <p>Pure Hand, Inc.</p>
            <p>PO Box 941112</p>
            <p>Plano, TX 75094</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input 
                  id="name" 
                  placeholder="Enter your full name" 
                  required 
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  data-testid="input-name" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="event">Event</Label>
                <Input 
                  id="event" 
                  placeholder="Event name" 
                  required 
                  value={event}
                  onChange={(e) => setEvent(e.target.value)}
                  data-testid="input-event" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input 
                  id="phone" 
                  type="tel" 
                  placeholder="Your phone number" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  data-testid="input-phone" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input 
                  id="city" 
                  placeholder="City" 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  data-testid="input-city" 
                />
              </div>
            </div>

            <div className="border rounded-md p-4 space-y-4">
              <h3 className="font-semibold">Summary of Expenses</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="travelDatesFrom">Travel Dates From</Label>
                  <Input 
                    id="travelDatesFrom" 
                    type="date" 
                    value={travelDatesFrom}
                    onChange={(e) => setTravelDatesFrom(e.target.value)}
                    data-testid="input-travel-from" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="travelDatesTo">To</Label>
                  <Input 
                    id="travelDatesTo" 
                    type="date" 
                    value={travelDatesTo}
                    onChange={(e) => setTravelDatesTo(e.target.value)}
                    data-testid="input-travel-to" 
                  />
                </div>
              </div>
            </div>

            <div className="border rounded-md p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 font-semibold text-sm border-b pb-2">
                <span>Expenses</span>
                <span>Amount</span>
              </div>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label htmlFor="travelTickets">Travel Tickets</Label>
                  <Input 
                    id="travelTickets" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={expenses.travelTickets}
                    onChange={(e) => handleExpenseChange("travelTickets", e.target.value)}
                    data-testid="input-travel-tickets"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label htmlFor="cabFare">Cab Fare/Transportation</Label>
                  <Input 
                    id="cabFare" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={expenses.cabFare}
                    onChange={(e) => handleExpenseChange("cabFare", e.target.value)}
                    data-testid="input-cab-fare"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label htmlFor="lodging">Lodging</Label>
                  <Input 
                    id="lodging" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={expenses.lodging}
                    onChange={(e) => handleExpenseChange("lodging", e.target.value)}
                    data-testid="input-lodging"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label htmlFor="meals">Meals</Label>
                  <Input 
                    id="meals" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={expenses.meals}
                    onChange={(e) => handleExpenseChange("meals", e.target.value)}
                    data-testid="input-meals"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phoneExpense" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={expenses.phone}
                    onChange={(e) => handleExpenseChange("phone", e.target.value)}
                    data-testid="input-phone-expense"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Label htmlFor="miscellaneous">Miscellaneous</Label>
                  <Input 
                    id="miscellaneous" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={expenses.miscellaneous}
                    onChange={(e) => handleExpenseChange("miscellaneous", e.target.value)}
                    data-testid="input-miscellaneous"
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="grid grid-cols-2 gap-4 items-center font-semibold">
                  <span>Total Expenses:</span>
                  <span className="text-lg">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-muted p-4 rounded-md">
              <p className="text-sm">
                I declare that the total expenses amount mentioned above is true to my knowledge. 
                I confirm that I have not claimed any of these expenses before from any other source.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="signature">Signature</Label>
                <Input 
                  id="signature" 
                  placeholder="Type your name as signature" 
                  required 
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  data-testid="input-signature" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signatureDate">Date</Label>
                <Input 
                  id="signatureDate" 
                  type="date" 
                  required 
                  value={signatureDate}
                  onChange={(e) => setSignatureDate(e.target.value)}
                  data-testid="input-date" 
                />
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold mb-4">For Office Use Only</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/50 p-4 rounded-md">
                <div className="space-y-2">
                  <Label htmlFor="approvedBy">Approved by</Label>
                  <Input id="approvedBy" disabled className="bg-background" data-testid="input-approved-by" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="approvalDate">Date</Label>
                  <Input id="approvalDate" disabled className="bg-background" data-testid="input-approval-date" />
                </div>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-md border border-amber-200 dark:border-amber-800">
              <p className="text-sm font-medium">Please attach all Receipts.</p>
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
                    Submit Form
                  </>
                )}
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t">
            <p>Form TRV-001</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
