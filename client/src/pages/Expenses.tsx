import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Pencil, Trash2, Paperclip } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Expense {
  id: string;
  date: Date;
  amount: number;
  description: string;
  paymentMethod: string;
  status: "pending" | "approved" | "rejected";
  hasAttachments: boolean;
  notes?: string;
}

interface ExpensesProps {
  isManager?: boolean;
}

export default function Expenses({ isManager = false }: ExpensesProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewExpense, setViewExpense] = useState<Expense | null>(null);
  const [deleteExpense, setDeleteExpense] = useState<Expense | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: "1",
      date: new Date(2025, 10, 24),
      amount: 245.50,
      description: "Marketing materials for community event",
      paymentMethod: "Cash",
      status: "pending",
      hasAttachments: true,
      notes: "Purchased flyers and banners",
    },
    {
      id: "2",
      date: new Date(2025, 10, 20),
      amount: 89.99,
      description: "Office supplies and stationery",
      paymentMethod: "Credit Card",
      status: "approved",
      hasAttachments: false,
    },
    {
      id: "3",
      date: new Date(2025, 10, 18),
      amount: 350.00,
      description: "Catering for volunteer meeting",
      paymentMethod: "Credit Card",
      status: "approved",
      hasAttachments: true,
      notes: "Monthly volunteer appreciation lunch",
    },
    {
      id: "4",
      date: new Date(2025, 10, 15),
      amount: 75.25,
      description: "Transportation for site visit",
      paymentMethod: "Cash",
      status: "rejected",
      hasAttachments: false,
      notes: "Missing receipt documentation",
    },
  ]);

  const statusConfig = {
    pending: { label: "Pending Review", className: "bg-chart-4 text-white" },
    approved: { label: "Approved to be Paid", className: "bg-chart-2 text-white" },
    rejected: { label: "Rejected", className: "bg-destructive text-destructive-foreground" },
  };

  const handleView = (expense: Expense) => {
    setViewExpense(expense);
    setIsViewDialogOpen(true);
  };

  const handleDeleteConfirm = (expense: Expense) => {
    setDeleteExpense(expense);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteExpense) {
      setExpenses(expenses.filter(e => e.id !== deleteExpense.id));
      toast({
        title: "Expense Deleted",
        description: "The expense has been removed.",
      });
      setIsDeleteDialogOpen(false);
      setDeleteExpense(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Expense Submitted",
      description: "Your expense has been submitted for approval.",
    });
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Expense Reports</h1>
          <p className="text-muted-foreground">Submit and track your expense reimbursements</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-expense">
              <Plus className="h-4 w-4 mr-2" />
              New Expense
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Submit Expense Report</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input type="date" id="date" required data-testid="input-date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount ($)</Label>
                  <Input type="number" id="amount" step="0.01" min="0.01" required data-testid="input-amount" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Describe the expense..." required data-testid="input-description" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="travel">Travel</SelectItem>
                    <SelectItem value="supplies">Office Supplies</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="catering">Catering</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select>
                  <SelectTrigger data-testid="select-payment-method">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="credit">Credit Card</SelectItem>
                    <SelectItem value="debit">Debit Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" data-testid="button-submit">Submit Expense</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.id} data-testid={`row-expense-${expense.id}`}>
                <TableCell className="font-medium" data-testid="text-date">
                  {format(expense.date, "MMM dd, yyyy")}
                </TableCell>
                <TableCell data-testid="text-description">
                  <div className="flex items-center gap-2">
                    <span>{expense.description}</span>
                    {expense.hasAttachments && (
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </TableCell>
                <TableCell data-testid="text-amount">
                  ${expense.amount.toFixed(2)}
                </TableCell>
                <TableCell data-testid="text-payment-method">
                  {expense.paymentMethod}
                </TableCell>
                <TableCell>
                  <Badge className={statusConfig[expense.status].className} data-testid={`badge-status-${expense.status}`}>
                    {statusConfig[expense.status].label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleView(expense)}
                      data-testid="button-view"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDeleteConfirm(expense)}
                      data-testid="button-delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent data-testid="dialog-view-expense">
          <DialogHeader>
            <DialogTitle>Expense Details</DialogTitle>
          </DialogHeader>
          {viewExpense && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={statusConfig[viewExpense.status].className}>
                  {statusConfig[viewExpense.status].label}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">{format(viewExpense.date, "MMMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-medium text-lg">${viewExpense.amount.toFixed(2)}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="font-medium">{viewExpense.description}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Method</p>
                <p className="font-medium">{viewExpense.paymentMethod}</p>
              </div>
              {viewExpense.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="font-medium">{viewExpense.notes}</p>
                </div>
              )}
              {viewExpense.hasAttachments && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Paperclip className="h-4 w-4" />
                  <span>Receipts attached</span>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent data-testid="dialog-delete-expense">
          <DialogHeader>
            <DialogTitle>Delete Expense</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to delete this expense?</p>
          {deleteExpense && (
            <div className="p-3 bg-muted rounded-md">
              <p className="font-medium">{deleteExpense.description}</p>
              <p className="text-sm text-muted-foreground">${deleteExpense.amount.toFixed(2)} - {format(deleteExpense.date, "MMM dd, yyyy")}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} data-testid="button-confirm-delete">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
