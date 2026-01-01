import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import { Link } from "wouter";
import type { FormSubmission } from "@shared/schema";
import { format } from "date-fns";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

const formTypeLabels: Record<string, string> = {
  vacation_leave: "Vacation / Leave Request",
  travel_expenses: "Travel Expenses Reimbursement",
  travel_authorization: "Travel Authorization",
  public_assistance: "Public Assistance Application",
  volunteer_application: "Volunteer Application",
  cash_count: "Cash Count",
};

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof Clock }> = {
  pending: { label: "Pending", variant: "secondary", icon: Clock },
  approved: { label: "Approved", variant: "default", icon: CheckCircle },
  rejected: { label: "Rejected", variant: "destructive", icon: XCircle },
};

export default function FormTracking() {
  const { buildPath } = useOrgSlug();
  const { data: submissions, isLoading, error } = useQuery<FormSubmission[]>({
    queryKey: ["/api/form-submissions"],
  });

  const pendingSubmissions = submissions?.filter(s => s.status === "pending") || [];

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Form Tracking</h1>
          <p className="text-muted-foreground">Track your pending form submissions</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 md:p-6">
        <Card className="border-destructive">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive">Failed to load form submissions</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-page-title">Form Tracking</h1>
          <p className="text-muted-foreground">Track your pending form submissions</p>
        </div>
        <Link href={buildPath("/form-history")}>
          <Button variant="outline" data-testid="button-view-history">
            <FileText className="h-4 w-4 mr-2" />
            View All History
          </Button>
        </Link>
      </div>

      {pendingSubmissions.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No Pending Submissions</h3>
            <p className="text-muted-foreground text-sm mb-4">
              You don't have any forms waiting for approval.
            </p>
            <Link href={buildPath("/documents")}>
              <Button data-testid="button-submit-form">Submit a New Form</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pendingSubmissions.map((submission) => {
            const config = statusConfig[submission.status] || statusConfig.pending;
            const StatusIcon = config.icon;
            
            return (
              <Card key={submission.id} data-testid={`card-submission-${submission.id}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">
                      {formTypeLabels[submission.formType] || submission.formType}
                    </CardTitle>
                    <Badge variant={config.variant} className="flex items-center gap-1 shrink-0">
                      <StatusIcon className="h-3 w-3" />
                      {config.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-1">
                    <p className="text-muted-foreground">Submitted by</p>
                    <p className="font-medium" data-testid={`text-employee-name-${submission.id}`}>{submission.employeeName}</p>
                  </div>
                  <div className="text-sm space-y-1">
                    <p className="text-muted-foreground">Submitted on</p>
                    <p className="font-medium" data-testid={`text-date-${submission.id}`}>
                      {submission.submittedAt ? format(new Date(submission.submittedAt), "MMM d, yyyy 'at' h:mm a") : "N/A"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
