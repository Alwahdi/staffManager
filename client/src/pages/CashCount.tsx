import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, DollarSign, Loader2, Eye, History, Edit, Banknote, Coins } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { CashCount, CashCountVersion } from "@shared/schema";

interface FormData {
  date: string;
  location: string;
  ones: string;
  fives: string;
  tens: string;
  twenties: string;
  fifties: string;
  hundreds: string;
  coins: string;
  checks: string;
  notes: string;
}

const initialFormData: FormData = {
  date: new Date().toISOString().split("T")[0],
  location: "",
  ones: "0",
  fives: "0",
  tens: "0",
  twenties: "0",
  fifties: "0",
  hundreds: "0",
  coins: "0",
  checks: "0",
  notes: "",
};

export default function CashCountPage() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false);
  const [selectedCashCount, setSelectedCashCount] = useState<CashCount | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [editReason, setEditReason] = useState("");

  const { data: cashCounts = [], isLoading } = useQuery<CashCount[]>({
    queryKey: ["/api/cash-counts"],
  });

  const { data: versions = [] } = useQuery<CashCountVersion[]>({
    queryKey: ["/api/cash-counts", selectedCashCount?.id, "versions"],
    enabled: !!selectedCashCount && isVersionHistoryOpen,
  });

  const calculateTotal = (data: FormData) => {
    const ones = parseInt(data.ones) || 0;
    const fives = parseInt(data.fives) || 0;
    const tens = parseInt(data.tens) || 0;
    const twenties = parseInt(data.twenties) || 0;
    const fifties = parseInt(data.fifties) || 0;
    const hundreds = parseInt(data.hundreds) || 0;
    const coins = parseFloat(data.coins) || 0;
    const checks = parseFloat(data.checks) || 0;

    return (
      ones * 1 +
      fives * 5 +
      tens * 10 +
      twenties * 20 +
      fifties * 50 +
      hundreds * 100 +
      coins +
      checks
    );
  };

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/cash-counts", {
        date: data.date,
        location: data.location,
        ones: parseInt(data.ones) || 0,
        fives: parseInt(data.fives) || 0,
        tens: parseInt(data.tens) || 0,
        twenties: parseInt(data.twenties) || 0,
        fifties: parseInt(data.fifties) || 0,
        hundreds: parseInt(data.hundreds) || 0,
        coins: parseFloat(data.coins) || 0,
        checks: parseFloat(data.checks) || 0,
        total: calculateTotal(data),
        notes: data.notes || null,
        version: 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cash-counts"] });
      toast({
        title: "Cash Count Submitted",
        description: "Your cash count has been submitted successfully.",
      });
      setIsAddDialogOpen(false);
      setFormData(initialFormData);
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
    mutationFn: async ({ id, data, reason }: { id: string; data: FormData; reason: string }) => {
      return apiRequest("PATCH", `/api/cash-counts/${id}`, {
        ones: parseInt(data.ones) || 0,
        fives: parseInt(data.fives) || 0,
        tens: parseInt(data.tens) || 0,
        twenties: parseInt(data.twenties) || 0,
        fifties: parseInt(data.fifties) || 0,
        hundreds: parseInt(data.hundreds) || 0,
        coins: parseFloat(data.coins) || 0,
        checks: parseFloat(data.checks) || 0,
        total: calculateTotal(data),
        notes: data.notes || null,
        editReason: reason,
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
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update cash count. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleView = (cashCount: CashCount) => {
    setSelectedCashCount(cashCount);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (cashCount: CashCount) => {
    setSelectedCashCount(cashCount);
    setFormData({
      date: cashCount.date,
      location: cashCount.location,
      ones: String(cashCount.ones || 0),
      fives: String(cashCount.fives || 0),
      tens: String(cashCount.tens || 0),
      twenties: String(cashCount.twenties || 0),
      fifties: String(cashCount.fifties || 0),
      hundreds: String(cashCount.hundreds || 0),
      coins: String(cashCount.coins || 0),
      checks: String(cashCount.checks || 0),
      notes: cashCount.notes || "",
    });
    setEditReason("");
    setIsEditDialogOpen(true);
  };

  const handleViewVersions = (cashCount: CashCount) => {
    setSelectedCashCount(cashCount);
    setIsVersionHistoryOpen(true);
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return "$0.00";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    };
    return (
      <Badge className={colors[status] || ""}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const pendingCount = cashCounts.filter((c) => c.status === "pending").length;
  const approvedCount = cashCounts.filter((c) => c.status === "approved").length;
  const totalAmount = cashCounts.reduce((sum, c) => sum + (c.total || 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary" data-testid="text-page-title">
            Cash Count
          </h1>
          <p className="text-muted-foreground">Submit and track your cash counts</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-cash-count">
              <Plus className="h-4 w-4 mr-2" />
              New Cash Count
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Banknote className="h-5 w-5" />
                Submit Cash Count
              </DialogTitle>
              <DialogDescription>
                Enter the cash count details for your location
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    data-testid="input-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Main Office"
                    data-testid="input-location"
                  />
                </div>
              </div>

              <div className="border rounded-md p-4">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <Banknote className="h-4 w-4" />
                  Bills (Enter quantity)
                </h4>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="ones" className="text-sm">$1 Bills</Label>
                    <Input
                      id="ones"
                      type="number"
                      min="0"
                      value={formData.ones}
                      onChange={(e) => setFormData({ ...formData, ones: e.target.value })}
                      data-testid="input-ones"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="fives" className="text-sm">$5 Bills</Label>
                    <Input
                      id="fives"
                      type="number"
                      min="0"
                      value={formData.fives}
                      onChange={(e) => setFormData({ ...formData, fives: e.target.value })}
                      data-testid="input-fives"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tens" className="text-sm">$10 Bills</Label>
                    <Input
                      id="tens"
                      type="number"
                      min="0"
                      value={formData.tens}
                      onChange={(e) => setFormData({ ...formData, tens: e.target.value })}
                      data-testid="input-tens"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="twenties" className="text-sm">$20 Bills</Label>
                    <Input
                      id="twenties"
                      type="number"
                      min="0"
                      value={formData.twenties}
                      onChange={(e) => setFormData({ ...formData, twenties: e.target.value })}
                      data-testid="input-twenties"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="fifties" className="text-sm">$50 Bills</Label>
                    <Input
                      id="fifties"
                      type="number"
                      min="0"
                      value={formData.fifties}
                      onChange={(e) => setFormData({ ...formData, fifties: e.target.value })}
                      data-testid="input-fifties"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="hundreds" className="text-sm">$100 Bills</Label>
                    <Input
                      id="hundreds"
                      type="number"
                      min="0"
                      value={formData.hundreds}
                      onChange={(e) => setFormData({ ...formData, hundreds: e.target.value })}
                      data-testid="input-hundreds"
                    />
                  </div>
                </div>
              </div>

              <div className="border rounded-md p-4">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <Coins className="h-4 w-4" />
                  Coins & Checks (Enter dollar amount)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="coins">Total Coins ($)</Label>
                    <Input
                      id="coins"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.coins}
                      onChange={(e) => setFormData({ ...formData, coins: e.target.value })}
                      data-testid="input-coins"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="checks">Total Checks ($)</Label>
                    <Input
                      id="checks"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.checks}
                      onChange={(e) => setFormData({ ...formData, checks: e.target.value })}
                      data-testid="input-checks"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-primary/10 rounded-md p-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Calculated Total:</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatCurrency(calculateTotal(formData))}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  data-testid="input-notes"
                />
              </div>

              <Button
                className="w-full"
                onClick={() => createMutation.mutate(formData)}
                disabled={!formData.date || !formData.location || createMutation.isPending}
                data-testid="button-submit-cash-count"
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <DollarSign className="h-4 w-4 mr-2" />
                )}
                Submit Cash Count
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Banknote className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <Banknote className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedCount}</div>
            <p className="text-xs text-muted-foreground">Approved counts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalAmount)}</div>
            <p className="text-xs text-muted-foreground">All submissions</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Cash Count History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {cashCounts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No cash counts submitted yet. Click "New Cash Count" to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cashCounts.map((cashCount) => (
                  <TableRow key={cashCount.id} data-testid={`row-cash-count-${cashCount.id}`}>
                    <TableCell>
                      {format(new Date(cashCount.date), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>{cashCount.location}</TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(cashCount.total)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">v{cashCount.version}</Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(cashCount.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleView(cashCount)}
                          data-testid={`button-view-${cashCount.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(cashCount)}
                          data-testid={`button-edit-${cashCount.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {cashCount.version > 1 && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleViewVersions(cashCount)}
                            data-testid={`button-versions-${cashCount.id}`}
                          >
                            <History className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5" />
              Cash Count Details
            </DialogTitle>
            <DialogDescription>
              {selectedCashCount && `Version ${selectedCashCount.version}`}
            </DialogDescription>
          </DialogHeader>
          {selectedCashCount && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">{format(new Date(selectedCashCount.date), "MMM d, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{selectedCashCount.location}</p>
                </div>
              </div>
              <div className="border rounded-md p-4">
                <h4 className="font-medium mb-3">Denomination Breakdown</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>$1 Bills:</span>
                    <span>{selectedCashCount.ones} = {formatCurrency((selectedCashCount.ones || 0) * 1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$5 Bills:</span>
                    <span>{selectedCashCount.fives} = {formatCurrency((selectedCashCount.fives || 0) * 5)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$10 Bills:</span>
                    <span>{selectedCashCount.tens} = {formatCurrency((selectedCashCount.tens || 0) * 10)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$20 Bills:</span>
                    <span>{selectedCashCount.twenties} = {formatCurrency((selectedCashCount.twenties || 0) * 20)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$50 Bills:</span>
                    <span>{selectedCashCount.fifties} = {formatCurrency((selectedCashCount.fifties || 0) * 50)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$100 Bills:</span>
                    <span>{selectedCashCount.hundreds} = {formatCurrency((selectedCashCount.hundreds || 0) * 100)}</span>
                  </div>
                </div>
                <div className="border-t mt-3 pt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>Coins:</span>
                    <span>{formatCurrency(selectedCashCount.coins || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Checks:</span>
                    <span>{formatCurrency(selectedCashCount.checks || 0)}</span>
                  </div>
                </div>
              </div>
              <div className="bg-primary/10 rounded-md p-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total:</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatCurrency(selectedCashCount.total)}
                  </span>
                </div>
              </div>
              {selectedCashCount.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p>{selectedCashCount.notes}</p>
                </div>
              )}
              {selectedCashCount.editReason && (
                <div className="bg-muted/50 rounded-md p-3">
                  <p className="text-sm text-muted-foreground">Last Edit Reason</p>
                  <p>{selectedCashCount.editReason}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Cash Count
            </DialogTitle>
            <DialogDescription>
              {selectedCashCount && `Editing version ${selectedCashCount.version} - This will create version ${selectedCashCount.version + 1}`}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                Editing a cash count will create a new version. The original version will be saved in the version history.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editReason">Reason for Edit *</Label>
              <Textarea
                id="editReason"
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Please explain why you need to edit this cash count..."
                data-testid="input-edit-reason"
              />
            </div>

            <div className="border rounded-md p-4">
              <h4 className="font-medium mb-4 flex items-center gap-2">
                <Banknote className="h-4 w-4" />
                Bills (Enter quantity)
              </h4>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="edit-ones" className="text-sm">$1 Bills</Label>
                  <Input
                    id="edit-ones"
                    type="number"
                    min="0"
                    value={formData.ones}
                    onChange={(e) => setFormData({ ...formData, ones: e.target.value })}
                    data-testid="input-edit-ones"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-fives" className="text-sm">$5 Bills</Label>
                  <Input
                    id="edit-fives"
                    type="number"
                    min="0"
                    value={formData.fives}
                    onChange={(e) => setFormData({ ...formData, fives: e.target.value })}
                    data-testid="input-edit-fives"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-tens" className="text-sm">$10 Bills</Label>
                  <Input
                    id="edit-tens"
                    type="number"
                    min="0"
                    value={formData.tens}
                    onChange={(e) => setFormData({ ...formData, tens: e.target.value })}
                    data-testid="input-edit-tens"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-twenties" className="text-sm">$20 Bills</Label>
                  <Input
                    id="edit-twenties"
                    type="number"
                    min="0"
                    value={formData.twenties}
                    onChange={(e) => setFormData({ ...formData, twenties: e.target.value })}
                    data-testid="input-edit-twenties"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-fifties" className="text-sm">$50 Bills</Label>
                  <Input
                    id="edit-fifties"
                    type="number"
                    min="0"
                    value={formData.fifties}
                    onChange={(e) => setFormData({ ...formData, fifties: e.target.value })}
                    data-testid="input-edit-fifties"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-hundreds" className="text-sm">$100 Bills</Label>
                  <Input
                    id="edit-hundreds"
                    type="number"
                    min="0"
                    value={formData.hundreds}
                    onChange={(e) => setFormData({ ...formData, hundreds: e.target.value })}
                    data-testid="input-edit-hundreds"
                  />
                </div>
              </div>
            </div>

            <div className="border rounded-md p-4">
              <h4 className="font-medium mb-4 flex items-center gap-2">
                <Coins className="h-4 w-4" />
                Coins & Checks (Enter dollar amount)
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="edit-coins">Total Coins ($)</Label>
                  <Input
                    id="edit-coins"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.coins}
                    onChange={(e) => setFormData({ ...formData, coins: e.target.value })}
                    data-testid="input-edit-coins"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-checks">Total Checks ($)</Label>
                  <Input
                    id="edit-checks"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.checks}
                    onChange={(e) => setFormData({ ...formData, checks: e.target.value })}
                    data-testid="input-edit-checks"
                  />
                </div>
              </div>
            </div>

            <div className="bg-primary/10 rounded-md p-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">New Total:</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(calculateTotal(formData))}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any additional notes..."
                data-testid="input-edit-notes"
              />
            </div>

            <Button
              className="w-full"
              onClick={() => {
                if (selectedCashCount) {
                  updateMutation.mutate({
                    id: selectedCashCount.id,
                    data: formData,
                    reason: editReason,
                  });
                }
              }}
              disabled={!editReason || updateMutation.isPending}
              data-testid="button-update-cash-count"
            >
              {updateMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Edit className="h-4 w-4 mr-2" />
              )}
              Update Cash Count (Create Version {selectedCashCount ? selectedCashCount.version + 1 : 2})
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isVersionHistoryOpen} onOpenChange={setIsVersionHistoryOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Version History
            </DialogTitle>
            <DialogDescription>
              {selectedCashCount && `Viewing history for cash count from ${format(new Date(selectedCashCount.date), "MMM d, yyyy")}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedCashCount && (
              <div className="border rounded-md p-4 bg-primary/5">
                <div className="flex items-center justify-between mb-2">
                  <Badge>Current - v{selectedCashCount.version}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {selectedCashCount.updatedAt && format(new Date(selectedCashCount.updatedAt), "MMM d, yyyy h:mm a")}
                  </span>
                </div>
                <p className="text-lg font-bold">{formatCurrency(selectedCashCount.total)}</p>
                {selectedCashCount.editReason && (
                  <p className="text-sm mt-2 text-muted-foreground">
                    Reason: {selectedCashCount.editReason}
                  </p>
                )}
              </div>
            )}
            {versions.map((version) => (
              <div key={version.id} className="border rounded-md p-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">v{version.version}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {version.editedAt && format(new Date(version.editedAt), "MMM d, yyyy h:mm a")}
                  </span>
                </div>
                <p className="text-lg font-bold">{formatCurrency(version.total)}</p>
                {version.editReason && (
                  <p className="text-sm mt-2 text-muted-foreground">
                    Reason: {version.editReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
