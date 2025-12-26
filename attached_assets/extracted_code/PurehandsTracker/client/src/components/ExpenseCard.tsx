import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActionMenu } from "./ActionMenu";
import { Calendar, DollarSign, CreditCard, Paperclip } from "lucide-react";
import { format } from "date-fns";

interface ExpenseCardProps {
  id: string;
  date: Date;
  amount: number;
  description: string;
  paymentMethod: string;
  status: "pending" | "approved" | "rejected";
  employeeName?: string;
  hasAttachments?: boolean;
  onView?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  showActions?: boolean;
}

export function ExpenseCard({
  date,
  amount,
  description,
  paymentMethod,
  status,
  employeeName,
  hasAttachments,
  onView,
  onApprove,
  onReject,
  showActions = false,
}: ExpenseCardProps) {
  const statusColors = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    rejected: "bg-destructive text-destructive-foreground",
  };

  return (
    <Card className="hover-elevate" data-testid="card-expense">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 space-y-2">
          <Badge className={statusColors[status]} data-testid={`badge-status-${status}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
          {employeeName && (
            <p className="text-sm font-semibold" data-testid="text-employee-name">
              {employeeName}
            </p>
          )}
        </div>
        {showActions && <ActionMenu onView={onView} onApprove={onApprove} onReject={onReject} showApproval />}
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span className="text-lg font-bold" data-testid="text-amount">${amount.toFixed(2)}</span>
          </div>
          {hasAttachments && (
            <Paperclip className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        <p className="text-sm" data-testid="text-description">{description}</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span data-testid="text-date">{format(date, "MMM dd, yyyy")}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CreditCard className="h-4 w-4" />
          <span data-testid="text-payment-method">{paymentMethod}</span>
        </div>
      </CardContent>
    </Card>
  );
}
