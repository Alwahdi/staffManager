import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Send, 
  CheckCircle, 
  Loader2, 
  History,
  Edit,
  Eye,
  DollarSign,
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

interface FundraisingEvent {
  id: string;
  type: string;
  date: string;
  venue: string;
  guest: string | null;
  speaker: string | null;
  goal: number;
  collected: number;
  status: string;
}

interface CashCountData {
  id: string;
  employeeId: string;
  fundraisingEventId: string | null;
  date: string;
  formData: {
    masjidPlace: string;
    address: string;
    contactPhone: string;
    purpose: string;
    bills: {
      ones: string;
      fives: string;
      tens: string;
      twenties: string;
      fifties: string;
      hundreds: string;
    };
    totalCash: number;
    checks: { count: string; total: string };
    pledges: { count: string; total: string; charged: string };
    uncollectedPledges: string;
    square: { count: string; total: string };
    zelle: { count: string; total: string };
    online: string;
    fundraiseTotal: number;
    uncollectedPromises: string;
    counter1: { name: string; signature: string };
    counter2: { name: string; signature: string };
  };
  version: number;
  editReason: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CashCountVersion {
  id: string;
  cashCountId: string;
  version: number;
  formData: CashCountData["formData"];
  editReason: string | null;
  createdAt: string;
}

export default function CashCountPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [selectedCashCount, setSelectedCashCount] = useState<CashCountData | null>(null);
  const [editReason, setEditReason] = useState("");
  const { toast } = useToast();

  const [date, setDate] = useState("");
  const [selectedFundraisingEventId, setSelectedFundraisingEventId] = useState<string>("");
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

  const { data: cashCounts = [], isLoading } = useQuery<CashCountData[]>({
    queryKey: ["/api/cash-counts"],
  });

  const { data: fundraisingEvents = [] } = useQuery<FundraisingEvent[]>({
    queryKey: ["/api/fundraising-events"],
  });

  const { data: versions = [] } = useQuery<CashCountVersion[]>({
    queryKey: ["/api/cash-counts", selectedCashCount?.id, "versions"],
    enabled: !!selectedCashCount?.id && isHistoryDialogOpen,
  });

  const calculateBillAmount = (denomination: number, quantity: string) => {
    return denomination * (parseInt(quantity) || 0);
  };

  const calculateTotalCash = (billsData: typeof bills) => {
    return calculateBillAmount(1, billsData.ones) +
           calculateBillAmount(5, billsData.fives) +
           calculateBillAmount(10, billsData.tens) +
           calculateBillAmount(20, billsData.twenties) +
           calculateBillAmount(50, billsData.fifties) +
           calculateBillAmount(100, billsData.hundreds);
  };

  const calculateFundraiseTotal = () => {
    return calculateTotalCash(bills) +
           (parseFloat(checks.total) || 0) +
           (parseFloat(pledges.charged) || 0) +
           (parseFloat(square.total) || 0) +
           (parseFloat(zelle.total) || 0) +
           (parseFloat(online) || 0);
  };

  const handleBillChange = (denomination: string, value: string) => {
    setBills(prev => ({ ...prev, [denomination]: value }));
  };

  const resetForm = () => {
    setDate("");
    setSelectedFundraisingEventId("");
    setMasjidPlace("");
    setAddress("");
    setContactPhone("");
    setPurpose("");
    setName1("");
    setSignature1("");
    setName2("");
    setSignature2("");
    setBills({ ones: "", fives: "", tens: "", twenties: "", fifties: "", hundreds: "" });
    setChecks({ count: "", total: "" });
    setPledges({ count: "", total: "", charged: "" });
    setUncollectedPledges("");
    setSquare({ count: "", total: "" });
    setZelle({ count: "", total: "" });
    setOnline("");
    setUncollectedPromises("");
  };

  const populateFormFromData = (data: CashCountData) => {
    setDate(data.date);
    setSelectedFundraisingEventId(data.fundraisingEventId || "");
    setMasjidPlace(data.formData.masjidPlace || "");
    setAddress(data.formData.address || "");
    setContactPhone(data.formData.contactPhone || "");
    setPurpose(data.formData.purpose || "");
    setName1(data.formData.counter1?.name || "");
    setSignature1(data.formData.counter1?.signature || "");
    setName2(data.formData.counter2?.name || "");
    setSignature2(data.formData.counter2?.signature || "");
    setBills(data.formData.bills || { ones: "", fives: "", tens: "", twenties: "", fifties: "", hundreds: "" });
    setChecks(data.formData.checks || { count: "", total: "" });
    setPledges(data.formData.pledges || { count: "", total: "", charged: "" });
    setUncollectedPledges(data.formData.uncollectedPledges || "");
    setSquare(data.formData.square || { count: "", total: "" });
    setZelle(data.formData.zelle || { count: "", total: "" });
    setOnline(data.formData.online || "");
    setUncollectedPromises(data.formData.uncollectedPromises || "");
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const formData = {
        masjidPlace,
        address,
        contactPhone,
        purpose,
        bills,
        totalCash: calculateTotalCash(bills),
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
      return apiRequest("POST", "/api/cash-counts", {
        date,
        fundraisingEventId: selectedFundraisingEventId && selectedFundraisingEventId !== "none" ? selectedFundraisingEventId : null,
        formData,
        version: 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cash-counts"] });
      toast({
        title: "Cash Count Submitted",
        description: "Your cash count has been submitted successfully.",
      });
      setIsFormOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit cash count. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const formData = {
        masjidPlace,
        address,
        contactPhone,
        purpose,
        bills,
        totalCash: calculateTotalCash(bills),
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
      return apiRequest("PATCH", `/api/cash-counts/${id}`, {
        date,
        fundraisingEventId: selectedFundraisingEventId && selectedFundraisingEventId !== "none" ? selectedFundraisingEventId : null,
        formData,
        editReason,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cash-counts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cash-counts", variables.id, "versions"] });
      toast({
        title: "Cash Count Updated",
        description: "Your cash count has been updated with a new version.",
      });
      setIsEditDialogOpen(false);
      setSelectedCashCount(null);
      setEditReason("");
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update cash count. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editReason.trim()) {
      toast({
        title: "Edit Reason Required",
        description: "Please provide a reason for editing this cash count.",
        variant: "destructive",
      });
      return;
    }
    if (selectedCashCount) {
      updateMutation.mutate({ id: selectedCashCount.id });
    }
  };

  const openEditDialog = (cashCount: CashCountData) => {
    setSelectedCashCount(cashCount);
    populateFormFromData(cashCount);
    setEditReason("");
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (cashCount: CashCountData) => {
    setSelectedCashCount(cashCount);
    setIsViewDialogOpen(true);
  };

  const openHistoryDialog = (cashCount: CashCountData) => {
    setSelectedCashCount(cashCount);
    setIsHistoryDialogOpen(true);
  };

  const getLinkedEvent = (eventId: string | null) => {
    if (!eventId) return null;
    return fundraisingEvents.find(e => e.id === eventId);
  };

  const renderCashCountForm = (isEdit: boolean = false) => (
    <form onSubmit={isEdit ? handleEditSubmit : handleSubmit} className="space-y-6">
      {isEdit && (
        <div className="space-y-2">
          <Label htmlFor="editReason" className="text-destructive">Reason for Edit (Required)</Label>
          <Textarea
            id="editReason"
            placeholder="Please explain why you are editing this cash count..."
            value={editReason}
            onChange={(e) => setEditReason(e.target.value)}
            required
            data-testid="input-edit-reason"
          />
        </div>
      )}

      <div className="space-y-2">
          <Label htmlFor="fundraisingEvent">Link to Fundraising Event</Label>
          <Select 
            value={selectedFundraisingEventId} 
            onValueChange={setSelectedFundraisingEventId}
          >
            <SelectTrigger data-testid="select-fundraising-event">
              <SelectValue placeholder="Select a fundraising event (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No linked event</SelectItem>
              {fundraisingEvents.map((event) => (
                <SelectItem key={event.id} value={event.id}>
                  {event.type} - {event.venue} ({format(new Date(event.date), "MMM d, yyyy")})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedFundraisingEventId && selectedFundraisingEventId !== "none" && (
            <p className="text-xs text-muted-foreground">
              Event ID: {selectedFundraisingEventId.slice(0, 8)}...
            </p>
          )}
        </div>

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
          <span className="text-right text-lg">${calculateTotalCash(bills).toFixed(2)}</span>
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
        <Button 
          variant="outline" 
          type="button" 
          onClick={() => {
            if (isEdit) {
              setIsEditDialogOpen(false);
              setSelectedCashCount(null);
            } else {
              setIsFormOpen(false);
            }
            resetForm();
            setEditReason("");
          }}
          data-testid="button-cancel"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isEdit ? updateMutation.isPending : createMutation.isPending} 
          data-testid="button-submit"
        >
          {(isEdit ? updateMutation.isPending : createMutation.isPending) ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              {isEdit ? "Update Cash Count" : "Submit Cash Count"}
            </>
          )}
        </Button>
      </div>

      <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t space-y-1">
        <p>Address: 2320 Los Rios Blvd., Suite 102, Plano, TX 75074 - P.O. Box 941112, Plano, TX 75094</p>
        <p>Telephone: 1-800-425-1647 - FAX: 972-372-0325</p>
        <p>www.purehands.org | Email: info@purehands.org</p>
        <p className="mt-2">Pure Hands is non-profit charitable organization with Tax ID 45-4810098</p>
        <p>Form PH-005</p>
      </div>
    </form>
  );

  if (isFormOpen) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Cash Count</h1>
            <p className="text-muted-foreground">Pure Hands, Inc.</p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            {renderCashCountForm(false)}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Cash Count</h1>
          <p className="text-muted-foreground">Track and manage your cash count submissions</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} data-testid="button-new-cash-count">
          <Plus className="h-4 w-4 mr-2" />
          New Cash Count
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : cashCounts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Cash Counts Yet</h3>
            <p className="text-muted-foreground mb-4">
              Submit your first cash count to start tracking.
            </p>
            <Button onClick={() => setIsFormOpen(true)} data-testid="button-first-cash-count">
              <Plus className="h-4 w-4 mr-2" />
              New Cash Count
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {cashCounts.map((cashCount) => {
            const linkedEvent = getLinkedEvent(cashCount.fundraisingEventId);
            return (
            <Card key={cashCount.id} data-testid={`card-cash-count-${cashCount.id}`}>
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <CardTitle className="text-lg">
                    {cashCount.formData?.masjidPlace || "Cash Count"}
                  </CardTitle>
                  {cashCount.version > 1 && (
                    <Badge variant="secondary" data-testid={`badge-version-${cashCount.id}`}>
                      v{cashCount.version}
                    </Badge>
                  )}
                  {linkedEvent && (
                    <Badge variant="outline" data-testid={`badge-event-${cashCount.id}`}>
                      Event: {linkedEvent.type}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => openViewDialog(cashCount)}
                    data-testid={`button-view-${cashCount.id}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => openEditDialog(cashCount)}
                    data-testid={`button-edit-${cashCount.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  {cashCount.version > 1 && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => openHistoryDialog(cashCount)}
                      data-testid={`button-history-${cashCount.id}`}
                    >
                      <History className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Date</span>
                    <p className="font-medium">{format(new Date(cashCount.date), "MMM d, yyyy")}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Total Cash</span>
                    <p className="font-medium">${(cashCount.formData?.totalCash || 0).toFixed(2)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Fundraise Total</span>
                    <p className="font-medium">${(cashCount.formData?.fundraiseTotal || 0).toFixed(2)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Submitted</span>
                    <p className="font-medium">{format(new Date(cashCount.createdAt), "MMM d, yyyy")}</p>
                  </div>
                </div>
                {cashCount.editReason && (
                  <div className="mt-3 pt-3 border-t">
                    <span className="text-muted-foreground text-sm">Last Edit Reason: </span>
                    <span className="text-sm">{cashCount.editReason}</span>
                  </div>
                )}
              </CardContent>
            </Card>
            );
          })}
        </div>
      )}

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cash Count Details</DialogTitle>
            <DialogDescription>
              {selectedCashCount?.formData?.masjidPlace} - {selectedCashCount && format(new Date(selectedCashCount.date), "MMM d, yyyy")}
            </DialogDescription>
          </DialogHeader>
          {selectedCashCount && (
            <div className="space-y-4">
              {selectedCashCount.fundraisingEventId && (
                <div className="border rounded-md p-3 bg-muted/50">
                  <h4 className="font-semibold text-sm mb-2">Linked Fundraising Event</h4>
                  {(() => {
                    const event = getLinkedEvent(selectedCashCount.fundraisingEventId);
                    return event ? (
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Event Type:</span>
                          <p className="font-medium capitalize">{event.type}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Venue:</span>
                          <p className="font-medium">{event.venue}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Event Date:</span>
                          <p className="font-medium">{format(new Date(event.date), "MMM d, yyyy")}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Event ID:</span>
                          <p className="font-medium font-mono text-xs">{event.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Event not found (ID: {selectedCashCount.fundraisingEventId.slice(0, 8)}...)</p>
                    );
                  })()}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-muted-foreground text-sm">Location</span>
                  <p className="font-medium">{selectedCashCount.formData?.masjidPlace}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Purpose</span>
                  <p className="font-medium">{selectedCashCount.formData?.purpose}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Address</span>
                  <p className="font-medium">{selectedCashCount.formData?.address || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Contact</span>
                  <p className="font-medium">{selectedCashCount.formData?.contactPhone || "N/A"}</p>
                </div>
              </div>

              <div className="border rounded-md p-4">
                <h4 className="font-semibold mb-2">Cash Breakdown</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <span>$1 x {selectedCashCount.formData?.bills?.ones || 0}</span>
                  <span>$5 x {selectedCashCount.formData?.bills?.fives || 0}</span>
                  <span>$10 x {selectedCashCount.formData?.bills?.tens || 0}</span>
                  <span>$20 x {selectedCashCount.formData?.bills?.twenties || 0}</span>
                  <span>$50 x {selectedCashCount.formData?.bills?.fifties || 0}</span>
                  <span>$100 x {selectedCashCount.formData?.bills?.hundreds || 0}</span>
                </div>
                <div className="mt-2 pt-2 border-t font-semibold">
                  Total Cash: ${(selectedCashCount.formData?.totalCash || 0).toFixed(2)}
                </div>
              </div>

              <div className="border rounded-md p-4">
                <h4 className="font-semibold mb-2">Other Collections</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span>Checks: ${parseFloat(selectedCashCount.formData?.checks?.total || "0").toFixed(2)}</span>
                  <span>Square: ${parseFloat(selectedCashCount.formData?.square?.total || "0").toFixed(2)}</span>
                  <span>Zelle: ${parseFloat(selectedCashCount.formData?.zelle?.total || "0").toFixed(2)}</span>
                  <span>Online: ${parseFloat(selectedCashCount.formData?.online || "0").toFixed(2)}</span>
                  <span>Credit Cards: ${parseFloat(selectedCashCount.formData?.pledges?.charged || "0").toFixed(2)}</span>
                </div>
                <div className="mt-2 pt-2 border-t font-semibold">
                  Fundraise Total: ${(selectedCashCount.formData?.fundraiseTotal || 0).toFixed(2)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-muted-foreground text-sm">Counter 1</span>
                  <p className="font-medium">{selectedCashCount.formData?.counter1?.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Counter 2</span>
                  <p className="font-medium">{selectedCashCount.formData?.counter2?.name}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
        setIsEditDialogOpen(open);
        if (!open) {
          setSelectedCashCount(null);
          resetForm();
          setEditReason("");
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Cash Count</DialogTitle>
            <DialogDescription>
              Editing will create a new version. Please provide a reason for the changes.
            </DialogDescription>
          </DialogHeader>
          {renderCashCountForm(true)}
        </DialogContent>
      </Dialog>

      <Dialog open={isHistoryDialogOpen} onOpenChange={setIsHistoryDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Version History</DialogTitle>
            <DialogDescription>
              {selectedCashCount?.formData?.masjidPlace} - All versions
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="border rounded-md p-4 bg-muted/50">
              <div className="flex items-center justify-between mb-2">
                <Badge>Current - v{selectedCashCount?.version}</Badge>
                <span className="text-sm text-muted-foreground">
                  {selectedCashCount && format(new Date(selectedCashCount.updatedAt), "MMM d, yyyy h:mm a")}
                </span>
              </div>
              <p className="text-sm">
                <span className="font-medium">Total: </span>
                ${(selectedCashCount?.formData?.fundraiseTotal || 0).toFixed(2)}
              </p>
              {selectedCashCount?.editReason && (
                <p className="text-sm mt-1">
                  <span className="font-medium">Reason: </span>
                  {selectedCashCount.editReason}
                </p>
              )}
            </div>

            {versions.length > 0 ? (
              versions.map((version) => (
                <div key={version.id} className="border rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">v{version.version}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(version.createdAt), "MMM d, yyyy h:mm a")}
                    </span>
                  </div>
                  <p className="text-sm">
                    <span className="font-medium">Total: </span>
                    ${(version.formData?.fundraiseTotal || 0).toFixed(2)}
                  </p>
                  {version.editReason && (
                    <p className="text-sm mt-1">
                      <span className="font-medium">Reason: </span>
                      {version.editReason}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">No previous versions</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
