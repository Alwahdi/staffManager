import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Send, CheckCircle, FileText, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

interface SessionUser {
  role: string;
  employeeId?: string;
  region?: string;
  name?: string;
}

export default function VacationLeaveForm() {
  const [employmentStatus, setEmploymentStatus] = useState("full-time");
  const [leaveType, setLeaveType] = useState("");
  const [otherReason, setOtherReason] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [supervisor, setSupervisor] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const { toast } = useToast();
  const { buildPath } = useOrgSlug();

  const { data: sessionData } = useQuery<{ authenticated: boolean; user?: SessionUser }>({
    queryKey: ["/api/auth/session"],
  });

  const employeeName = sessionData?.user?.name || "Unknown Employee";

  const submitMutation = useMutation({
    mutationFn: async (formData: Record<string, unknown>) => {
      return apiRequest('POST', '/api/form-submissions', {
        formType: 'vacation_leave',
        employeeName,
        formData,
        status: 'pending',
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveType) {
      toast({
        title: "Selection Required",
        description: "Please select a reason for your time off request.",
        variant: "destructive",
      });
      return;
    }
    const formData = {
      supervisor,
      employmentStatus,
      dateFrom,
      dateTo,
      leaveType,
      otherReason: leaveType === "other" ? otherReason : "",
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
                Your vacation/leave request has been submitted and is pending approval from your supervisor.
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
                Submit Another Request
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
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Vacation / Leave Request Form</h1>
          <p className="text-muted-foreground">Pure Hands Organization</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="bg-muted p-4 rounded-md mb-6">
            <p className="text-sm">
              Your request for time off must be submitted with a minimum of <strong>10 days' notice</strong> to your 
              immediate Supervisor/Manager and approved by management in advance.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Employee Name</Label>
                <Input 
                  value={employeeName} 
                  disabled 
                  className="bg-muted" 
                  data-testid="input-employee-name" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supervisorManager">Supervisor/Manager</Label>
                <Input 
                  id="supervisorManager" 
                  placeholder="Enter supervisor name" 
                  required 
                  data-testid="input-supervisor" 
                  value={supervisor} 
                  onChange={(e) => setSupervisor(e.target.value)} 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status (select one)</Label>
              <RadioGroup value={employmentStatus} onValueChange={setEmploymentStatus} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="full-time" id="full-time" data-testid="radio-full-time" />
                  <Label htmlFor="full-time" className="font-normal">Full-time</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="part-time" id="part-time" data-testid="radio-part-time" />
                  <Label htmlFor="part-time" className="font-normal">Part-time</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label>Dates and/or Time off requested</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateFrom" className="text-sm text-muted-foreground">From</Label>
                  <Input 
                    id="dateFrom" 
                    type="date" 
                    required 
                    data-testid="input-date-from" 
                    value={dateFrom} 
                    onChange={(e) => setDateFrom(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateTo" className="text-sm text-muted-foreground">To</Label>
                  <Input 
                    id="dateTo" 
                    type="date" 
                    required 
                    data-testid="input-date-to" 
                    value={dateTo} 
                    onChange={(e) => setDateTo(e.target.value)} 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Reason for Requested Time off</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Refer to your employee handbook for state, federal, and company leave policies. For 
                  questions regarding your company's leave policies, consult with your supervisor/manager.
                </p>
              </div>

              <RadioGroup value={leaveType} onValueChange={setLeaveType} className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="vacation" id="vacation" data-testid="radio-vacation" />
                  <Label htmlFor="vacation" className="font-normal">Vacation</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sick" id="sick" data-testid="radio-sick" />
                  <Label htmlFor="sick" className="font-normal">Sick</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="other" id="other" data-testid="radio-other" />
                  <Label htmlFor="other" className="font-normal">Other:</Label>
                  <Input 
                    value={otherReason}
                    onChange={(e) => setOtherReason(e.target.value)}
                    placeholder="Specify reason"
                    className="flex-1"
                    disabled={leaveType !== "other"}
                    required={leaveType === "other"}
                    data-testid="input-other-reason"
                  />
                </div>
              </RadioGroup>
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="font-semibold text-lg mb-4">Employer Section</h3>
              <p className="text-sm text-muted-foreground mb-4">
                If request for leave for an FMLA-qualifying reason, employee should also complete 
                the request for Family/Medical Leave Under the FMLA.
              </p>

              <div className="bg-muted/50 p-4 rounded-md space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vacationDatesApproved">Vacation date(s) requested</Label>
                    <Input id="vacationDatesApproved" disabled className="bg-background" data-testid="input-vacation-dates-approved" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="requestDate">Request Date</Label>
                    <Input id="requestDate" disabled className="bg-background" data-testid="input-request-date" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason</Label>
                  <Input id="reason" disabled className="bg-background" data-testid="input-reason" />
                </div>

                <div className="flex gap-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="approved" disabled data-testid="checkbox-approved" />
                    <Label htmlFor="approved" className="font-normal">Approved</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="denied" disabled data-testid="checkbox-denied" />
                    <Label htmlFor="denied" className="font-normal">Denied</Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea id="remarks" disabled className="bg-background" data-testid="input-remarks" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supervisorSignature">Supervisor/Manager Signature</Label>
                    <Input id="supervisorSignature" disabled className="bg-background" data-testid="input-supervisor-signature" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supervisorDate">Date</Label>
                    <Input id="supervisorDate" disabled className="bg-background" data-testid="input-supervisor-date" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href={buildPath("/documents")}>
                <Button variant="outline" type="button" data-testid="button-cancel">Cancel</Button>
              </Link>
              <Button type="submit" data-testid="button-submit" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                {submitMutation.isPending ? "Submitting..." : "Submit Request"}
              </Button>
            </div>
          </form>

          <div className="text-center text-sm text-muted-foreground mt-8 pt-4 border-t">
            <p>2320 Los Rios Blvd, Suite 102</p>
            <p>Plano, TX 75074</p>
            <p className="text-primary">800-425-1647</p>
            <p>hr@purehands.org</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
