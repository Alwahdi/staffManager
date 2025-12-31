import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import { Link } from "wouter";
import type { FormSubmission } from "@shared/schema";
import { format } from "date-fns";

const formTypeLabels: Record<string, string> = {
  vacation_leave: "Vacation / Leave",
  travel_expenses: "Travel Expenses",
  travel_authorization: "Travel Authorization",
  public_assistance: "Public Assistance",
  volunteer_application: "Volunteer Application",
  cash_count: "Cash Count",
};

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof Clock }> = {
  pending: { label: "Pending", variant: "secondary", icon: Clock },
  approved: { label: "Approved", variant: "default", icon: CheckCircle },
  rejected: { label: "Rejected", variant: "destructive", icon: XCircle },
};

export default function FormHistory() {
  const { data: submissions, isLoading, error } = useQuery<FormSubmission[]>({
    queryKey: ["/api/form-submissions"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex items-center gap-4">
          <Link href="/form-tracking">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Form History</h1>
            <p className="text-muted-foreground">View all your past form submissions</p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 md:p-6">
        <Card className="border-destructive">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive">Failed to load form history</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center gap-4">
        <Link href="/form-tracking">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-page-title">Form History</h1>
          <p className="text-muted-foreground">View all your past form submissions</p>
        </div>
      </div>

      {(!submissions || submissions.length === 0) ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No Submissions Yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              You haven't submitted any forms yet.
            </p>
            <Link href="/documents">
              <Button data-testid="button-submit-form">Submit a New Form</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Form Type</TableHead>
                    <TableHead>Submitted By</TableHead>
                    <TableHead>Date Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Decision Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((submission) => {
                    const config = statusConfig[submission.status] || statusConfig.pending;
                    const StatusIcon = config.icon;
                    
                    return (
                      <TableRow key={submission.id} data-testid={`row-submission-${submission.id}`}>
                        <TableCell className="font-medium" data-testid={`text-form-type-${submission.id}`}>
                          {formTypeLabels[submission.formType] || submission.formType}
                        </TableCell>
                        <TableCell data-testid={`text-employee-${submission.id}`}>
                          {submission.employeeName}
                        </TableCell>
                        <TableCell data-testid={`text-date-${submission.id}`}>
                          {submission.submittedAt 
                            ? format(new Date(submission.submittedAt), "MMM d, yyyy")
                            : "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
                            <StatusIcon className="h-3 w-3" />
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground" data-testid={`text-note-${submission.id}`}>
                          {submission.decisionNote || "-"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
