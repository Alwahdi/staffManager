import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Send, CheckCircle, FileText, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

export default function CashCountForm() {
  const { buildPath } = useOrgSlug();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [date, setDate] = useState("");
  const [masjidPlace, setMasjidPlace] = useState("");
  const [address, setAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [purpose, setPurpose] = useState("");
  const [name1, setName1] = useState("");
  const [signature1, setSignature1] = useState("");
  const [name2, setName2] = useState("");
  const [signature2, setSignature2] = useState("");
  const [bills, setBills] = useState({
    ones: "",
    fives: "",
    tens: "",
    twenties: "",
    fifties: "",
    hundreds: "",
  });
  const [checks, setChecks] = useState({ count: "", total: "" });
  const [pledges, setPledges] = useState({ count: "", total: "", charged: "" });
  const [uncollectedPledges, setUncollectedPledges] = useState("");
  const [square, setSquare] = useState({ count: "", total: "" });
  const [zelle, setZelle] = useState({ count: "", total: "" });
  const [online, setOnline] = useState("");
  const [uncollectedPromises, setUncollectedPromises] = useState("");
  const { toast } = useToast();

  const calculateBillAmount = (denomination: number, quantity: string) => {
    return denomination * (parseInt(quantity) || 0);
  };

  const calculateTotalCash = () => {
    return calculateBillAmount(1, bills.ones) +
           calculateBillAmount(5, bills.fives) +
           calculateBillAmount(10, bills.tens) +
           calculateBillAmount(20, bills.twenties) +
           calculateBillAmount(50, bills.fifties) +
           calculateBillAmount(100, bills.hundreds);
  };

  const calculateFundraiseTotal = () => {
    return calculateTotalCash() +
           (parseFloat(checks.total) || 0) +
           (parseFloat(pledges.charged) || 0) +
           (parseFloat(square.total) || 0) +
           (parseFloat(zelle.total) || 0) +
           (parseFloat(online) || 0);
  };

  const handleBillChange = (denomination: string, value: string) => {
    setBills(prev => ({ ...prev, [denomination]: value }));
  };

  const submitMutation = useMutation({
    mutationFn: async (formData: Record<string, unknown>) => {
      return apiRequest('POST', '/api/form-submissions', {
        formType: 'cash_count',
        employeeName: name1,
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
      date,
      masjidPlace,
      address,
      contactPhone,
      purpose,
      bills,
      totalCash: calculateTotalCash(),
      checks,
      pledges,
      uncollectedPledges,
      square,
      zelle,
      online,
      fundraiseTotal: calculateFundraiseTotal(),
      uncollectedPromises,
      counter1: { name: name1, signature: signature1 },
      counter2: { name: name2, signature: signature2 },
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
              <h2 className="text-2xl font-bold">Cash Count Submitted Successfully</h2>
              <p className="text-muted-foreground">
                Your cash count form has been submitted successfully.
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
                Submit Another Count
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
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Cash Count</h1>
          <p className="text-muted-foreground">Pure Hands, Inc.</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input 
                  id="date" 
                  type="date" 
                  required 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  data-testid="input-date" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="masjidPlace">Name of Masjid/Place</Label>
                <Input 
                  id="masjidPlace" 
                  placeholder="Enter location name" 
                  required 
                  value={masjidPlace}
                  onChange={(e) => setMasjidPlace(e.target.value)}
                  data-testid="input-masjid" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address, City, State</Label>
                <Input 
                  id="address" 
                  placeholder="Full address" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  data-testid="input-address" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Event Contact & Phone</Label>
                <Input 
                  id="contactPhone" 
                  placeholder="Contact name and phone" 
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  data-testid="input-contact" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose of Fundraising</Label>
              <Input 
                id="purpose" 
                placeholder="Describe the purpose" 
                required 
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                data-testid="input-purpose" 
              />
            </div>

            <div className="border rounded-md p-4 space-y-4">
              <h3 className="font-semibold">Bills</h3>
              <div className="grid grid-cols-3 gap-2 text-sm font-medium border-b pb-2 mb-2">
                <span>Denomination</span>
                <span>Quantity</span>
                <span>Amount</span>
              </div>
              
              {[
                { label: "$1", key: "ones", multiplier: 1 },
                { label: "$5", key: "fives", multiplier: 5 },
                { label: "$10", key: "tens", multiplier: 10 },
                { label: "$20", key: "twenties", multiplier: 20 },
                { label: "$50", key: "fifties", multiplier: 50 },
                { label: "$100", key: "hundreds", multiplier: 100 },
              ].map(({ label, key, multiplier }) => (
                <div key={key} className="grid grid-cols-3 gap-2 items-center">
                  <span className="font-medium">{label} x</span>
                  <Input 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={bills[key as keyof typeof bills]}
                    onChange={(e) => handleBillChange(key, e.target.value)}
                    data-testid={`input-bills-${key}`}
                  />
                  <span className="text-right">
                    ${calculateBillAmount(multiplier, bills[key as keyof typeof bills]).toFixed(2)}
                  </span>
                </div>
              ))}

              <div className="border-t pt-3 grid grid-cols-3 gap-2 items-center font-semibold">
                <span className="col-span-2">Total Cash $</span>
                <span className="text-right text-lg">${calculateTotalCash().toFixed(2)}</span>
              </div>
            </div>

            <div className="border rounded-md p-4 space-y-4">
              <h3 className="font-semibold">Collected</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="checksCount">Number of Checks</Label>
                  <Input 
                    id="checksCount" 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={checks.count}
                    onChange={(e) => setChecks(prev => ({ ...prev, count: e.target.value }))}
                    data-testid="input-checks-count"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checksTotal">Total Checks $</Label>
                  <Input 
                    id="checksTotal" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={checks.total}
                    onChange={(e) => setChecks(prev => ({ ...prev, total: e.target.value }))}
                    data-testid="input-checks-total"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pledgesCount">Number of Pledges/Credit Cards</Label>
                  <Input 
                    id="pledgesCount" 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={pledges.count}
                    onChange={(e) => setPledges(prev => ({ ...prev, count: e.target.value }))}
                    data-testid="input-pledges-count"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pledgesTotal">Total Credit Cards $</Label>
                  <Input 
                    id="pledgesTotal" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={pledges.total}
                    onChange={(e) => setPledges(prev => ({ ...prev, total: e.target.value }))}
                    data-testid="input-pledges-total"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pledgesCharged">Credit Cards Total Charged $</Label>
                  <Input 
                    id="pledgesCharged" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={pledges.charged}
                    onChange={(e) => setPledges(prev => ({ ...prev, charged: e.target.value }))}
                    data-testid="input-pledges-charged"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="uncollectedPledges">Uncollected Pledges Amount $</Label>
                <Input 
                  id="uncollectedPledges" 
                  type="number" 
                  step="0.01"
                  placeholder="$0.00"
                  value={uncollectedPledges}
                  onChange={(e) => setUncollectedPledges(e.target.value)}
                  data-testid="input-uncollected-pledges"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="squareCount">Square (count)</Label>
                  <Input 
                    id="squareCount" 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={square.count}
                    onChange={(e) => setSquare(prev => ({ ...prev, count: e.target.value }))}
                    data-testid="input-square-count"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="squareTotal">Total Square $</Label>
                  <Input 
                    id="squareTotal" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={square.total}
                    onChange={(e) => setSquare(prev => ({ ...prev, total: e.target.value }))}
                    data-testid="input-square-total"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="zelleCount">Zelle (count)</Label>
                  <Input 
                    id="zelleCount" 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={zelle.count}
                    onChange={(e) => setZelle(prev => ({ ...prev, count: e.target.value }))}
                    data-testid="input-zelle-count"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zelleTotal">Total Zelle $</Label>
                  <Input 
                    id="zelleTotal" 
                    type="number" 
                    step="0.01"
                    placeholder="$0.00"
                    value={zelle.total}
                    onChange={(e) => setZelle(prev => ({ ...prev, total: e.target.value }))}
                    data-testid="input-zelle-total"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="online">Online $</Label>
                <Input 
                  id="online" 
                  type="number" 
                  step="0.01"
                  placeholder="$0.00"
                  value={online}
                  onChange={(e) => setOnline(e.target.value)}
                  data-testid="input-online"
                />
              </div>

              <div className="border-t pt-4 grid grid-cols-2 gap-4 items-center">
                <span className="font-semibold text-lg">Fundraise Total</span>
                <span className="text-right text-xl font-bold">${calculateFundraiseTotal().toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="uncollectedPromises">Uncollected Amount from Promises $</Label>
              <Input 
                id="uncollectedPromises" 
                type="number" 
                step="0.01"
                placeholder="$0.00"
                value={uncollectedPromises}
                onChange={(e) => setUncollectedPromises(e.target.value)}
                data-testid="input-uncollected-promises"
              />
            </div>

            <div className="bg-muted p-4 rounded-md">
              <p className="font-semibold">I ATTEST THAT THE ABOVE CASH COUNT IS CORRECT</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name1">Name</Label>
                  <Input 
                    id="name1" 
                    placeholder="First counter name" 
                    required 
                    value={name1}
                    onChange={(e) => setName1(e.target.value)}
                    data-testid="input-name1" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signature1">Signature</Label>
                  <Input 
                    id="signature1" 
                    placeholder="Type name as signature" 
                    required 
                    value={signature1}
                    onChange={(e) => setSignature1(e.target.value)}
                    data-testid="input-signature1" 
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name2">Name</Label>
                  <Input 
                    id="name2" 
                    placeholder="Second counter name" 
                    required 
                    value={name2}
                    onChange={(e) => setName2(e.target.value)}
                    data-testid="input-name2" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signature2">Signature</Label>
                  <Input 
                    id="signature2" 
                    placeholder="Type name as signature" 
                    required 
                    value={signature2}
                    onChange={(e) => setSignature2(e.target.value)}
                    data-testid="input-signature2" 
                  />
                </div>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-md border border-amber-200 dark:border-amber-800">
              <p className="text-sm font-medium">***Please attach the deposit slip for cash & checks.</p>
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
                    Submit Cash Count
                  </>
                )}
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t space-y-1">
            <p>Address: 2320 Los Rios Blvd., Suite 102, Plano, TX 75074 - P.O. Box 941112, Plano, TX 75094</p>
            <p>Telephone: 1-800-425-1647 - FAX: 972-372-0325</p>
            <p>www.purehands.org | Email: info@purehands.org | crehands.org</p>
            <p className="mt-2">Pure Hands is non-profit charitable organization with Tax ID 45-4810098</p>
            <p>Form PH-005</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
