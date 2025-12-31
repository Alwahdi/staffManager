import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, Search, Check, X, Eye, FileText, Archive, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { PTORequest, FormSubmission } from "@shared/schema";

interface FormTrackerProps {
  isManager?: boolean;
}

export default function FormTracker({ isManager = false }: FormTrackerProps) {
  const [activeTab, setActiveTab] = useState("pto");
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    formType: "all",
  });
  const [viewPTO, setViewPTO] = useState<PTORequest | null>(null);
  const [viewForm, setViewForm] = useState<FormSubmission | null>(null);
  const [isPTODialogOpen, setIsPTODialogOpen] = useState(false);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: ptoRequests = [], isLoading: loadingPTO } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const { data: formSubmissions = [], isLoading: loadingForms } = useQuery<FormSubmission[]>({
    queryKey: ["/api/form-submissions"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const approvePTOMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/pto-requests/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      toast({ title: "Approved", description: "PTO request has been approved." });
      setIsPTODialogOpen(false);
    },
  });

  const rejectPTOMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/pto-requests/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      toast({ title: "Rejected", description: "PTO request has been rejected.", variant: "destructive" });
      setIsPTODialogOpen(false);
    },
  });

  const archivePTOMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/pto-requests/${id}`, { status: "archived" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      toast({ title: "Archived", description: "PTO request has been archived." });
      setIsPTODialogOpen(false);
    },
  });

  const approveFormMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/form-submissions/${id}`, { status: "approved" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/form-submissions"] });
      toast({ title: "Approved", description: "Form has been approved." });
      setIsFormDialogOpen(false);
    },
  });

  const rejectFormMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/form-submissions/${id}`, { status: "rejected" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/form-submissions"] });
      toast({ title: "Rejected", description: "Form has been rejected.", variant: "destructive" });
      setIsFormDialogOpen(false);
    },
  });

  const archiveFormMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/form-submissions/${id}`, { status: "archived" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/form-submissions"] });
      toast({ title: "Archived", description: "Form has been archived." });
      setIsFormDialogOpen(false);
    },
  });

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find((e: any) => e.id === employeeId);
    return emp?.name || "Unknown";
  };

  const statusColors: Record<string, string> = {
    pending: "bg-chart-4 text-white",
    approved: "bg-chart-2 text-white",
    rejected: "bg-destructive text-destructive-foreground",
    archived: "bg-muted text-muted-foreground",
  };

  const uniqueFormTypes = Array.from(new Set(formSubmissions.map(f => f.formType)));

  const filteredPTO = ptoRequests.filter((pto) => {
    const matchesSearch = 
      getEmployeeName(pto.employeeId).toLowerCase().includes(filters.search.toLowerCase()) ||
      pto.leaveType.toLowerCase().includes(filters.search.toLowerCase()) ||
      (pto.reason || "").toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === "all" || pto.status === filters.status;
    return matchesSearch && matchesStatus;
  });

  const filteredForms = formSubmissions.filter((form) => {
    const matchesSearch = 
      form.employeeName.toLowerCase().includes(filters.search.toLowerCase()) ||
      form.formType.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === "all" || form.status === filters.status;
    const matchesType = filters.formType === "all" || form.formType === filters.formType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const pendingPTOCount = ptoRequests.filter(p => p.status === "pending").length;
  const pendingFormsCount = formSubmissions.filter(f => f.status === "pending").length;

  const isLoading = loadingPTO || loadingForms;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Form Tracker</h1>
          <p className="text-muted-foreground">Manage PTO requests and employee forms</p>
        </div>
        {isManager && (pendingPTOCount + pendingFormsCount) > 0 && (
          <Badge className="bg-chart-4 text-white">
            {pendingPTOCount + pendingFormsCount} Pending Approval{(pendingPTOCount + pendingFormsCount) > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pto" data-testid="tab-pto">
            PTO Requests
            {pendingPTOCount > 0 && (
              <Badge className="ml-2 bg-chart-4 text-white text-xs">{pendingPTOCount}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="forms" data-testid="tab-forms">
            Employee Forms
            {pendingFormsCount > 0 && (
              <Badge className="ml-2 bg-chart-4 text-white text-xs">{pendingFormsCount}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <div className="flex flex-wrap gap-3 mt-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
          <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
            <SelectTrigger className="w-[140px]" data-testid="filter-status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          {activeTab === "forms" && (
            <Select value={filters.formType} onValueChange={(v) => setFilters({ ...filters, formType: v })}>
              <SelectTrigger className="w-[180px]" data-testid="filter-form-type">
                <SelectValue placeholder="Form Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {uniqueFormTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <TabsContent value="pto" className="mt-4">
          {filteredPTO.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {ptoRequests.length === 0 
                ? "No PTO requests yet."
                : "No requests match your filters."}
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPTO.map((pto) => (
                    <TableRow key={pto.id} data-testid={`row-pto-${pto.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {getEmployeeName(pto.employeeId)}
                        </div>
                      </TableCell>
                      <TableCell>{pto.leaveType}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {format(new Date(pto.startDate), "MMM dd, yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>{format(new Date(pto.endDate), "MMM dd, yyyy")}</TableCell>
                      <TableCell>{pto.duration} day{pto.duration > 1 ? "s" : ""}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[pto.status]}>
                          {pto.status.charAt(0).toUpperCase() + pto.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => { setViewPTO(pto); setIsPTODialogOpen(true); }}
                            data-testid={`button-view-pto-${pto.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {isManager && pto.status === "pending" && (
                            <>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                                onClick={() => approvePTOMutation.mutate(pto.id)}
                                disabled={approvePTOMutation.isPending}
                                data-testid={`button-approve-pto-${pto.id}`}
                              >
                                {approvePTOMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                onClick={() => rejectPTOMutation.mutate(pto.id)}
                                disabled={rejectPTOMutation.isPending}
                                data-testid={`button-reject-pto-${pto.id}`}
                              >
                                {rejectPTOMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                              </Button>
                            </>
                          )}
                          {isManager && pto.status === "approved" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-muted-foreground"
                              onClick={() => archivePTOMutation.mutate(pto.id)}
                              disabled={archivePTOMutation.isPending}
                              data-testid={`button-archive-pto-${pto.id}`}
                            >
                              {archivePTOMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <div className="text-sm text-muted-foreground mt-4">
            Showing {filteredPTO.length} of {ptoRequests.length} PTO requests
          </div>
        </TabsContent>

        <TabsContent value="forms" className="mt-4">
          {filteredForms.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {formSubmissions.length === 0 
                ? "No form submissions yet."
                : "No forms match your filters."}
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Form Type</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredForms.map((form) => (
                    <TableRow key={form.id} data-testid={`row-form-${form.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {form.employeeName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          {form.formType}
                        </div>
                      </TableCell>
                      <TableCell>
                        {form.submittedAt && format(new Date(form.submittedAt), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[form.status]}>
                          {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => { setViewForm(form); setIsFormDialogOpen(true); }}
                            data-testid={`button-view-form-${form.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {isManager && form.status === "pending" && (
                            <>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                                onClick={() => approveFormMutation.mutate(form.id)}
                                disabled={approveFormMutation.isPending}
                                data-testid={`button-approve-form-${form.id}`}
                              >
                                {approveFormMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                onClick={() => rejectFormMutation.mutate(form.id)}
                                disabled={rejectFormMutation.isPending}
                                data-testid={`button-reject-form-${form.id}`}
                              >
                                {rejectFormMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                              </Button>
                            </>
                          )}
                          {isManager && form.status === "approved" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-muted-foreground"
                              onClick={() => archiveFormMutation.mutate(form.id)}
                              disabled={archiveFormMutation.isPending}
                              data-testid={`button-archive-form-${form.id}`}
                            >
                              {archiveFormMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <div className="text-sm text-muted-foreground mt-4">
            Showing {filteredForms.length} of {formSubmissions.length} forms
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isPTODialogOpen} onOpenChange={setIsPTODialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-pto-details">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <DialogTitle>PTO Request Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewPTO && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={statusColors[viewPTO.status]}>
                  {viewPTO.status.charAt(0).toUpperCase() + viewPTO.status.slice(1)}
                </Badge>
                <Badge variant="outline">{viewPTO.leaveType}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Employee</p>
                  <p className="font-medium">{getEmployeeName(viewPTO.employeeId)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Duration</p>
                  <p className="font-medium">{viewPTO.duration} day{viewPTO.duration > 1 ? "s" : ""}</p>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Start Date:</span>
                  <span className="font-semibold">{format(new Date(viewPTO.startDate), "MMM dd, yyyy")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">End Date:</span>
                  <span className="font-semibold">{format(new Date(viewPTO.endDate), "MMM dd, yyyy")}</span>
                </div>
                {viewPTO.reason && (
                  <div className="mt-2 pt-2 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Reason</p>
                    <p>{viewPTO.reason}</p>
                  </div>
                )}
              </div>

              {isManager && viewPTO.status === "pending" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => approvePTOMutation.mutate(viewPTO.id)}
                    className="bg-chart-2 hover:bg-chart-2/90"
                    disabled={approvePTOMutation.isPending}
                    data-testid="button-dialog-approve-pto"
                  >
                    {approvePTOMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                    Approve
                  </Button>
                  <Button
                    onClick={() => rejectPTOMutation.mutate(viewPTO.id)}
                    variant="destructive"
                    disabled={rejectPTOMutation.isPending}
                    data-testid="button-dialog-reject-pto"
                  >
                    {rejectPTOMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                    Reject
                  </Button>
                </div>
              )}

              {isManager && viewPTO.status === "approved" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => archivePTOMutation.mutate(viewPTO.id)}
                    variant="outline"
                    disabled={archivePTOMutation.isPending}
                    data-testid="button-dialog-archive-pto"
                  >
                    {archivePTOMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Archive className="h-4 w-4 mr-1" />}
                    Archive
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-form-details">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <DialogTitle>Form Details</DialogTitle>
            </div>
          </DialogHeader>
          {viewForm && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={statusColors[viewForm.status]}>
                  {viewForm.status.charAt(0).toUpperCase() + viewForm.status.slice(1)}
                </Badge>
                <Badge variant="outline">{viewForm.formType}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Employee</p>
                  <p className="font-medium">{viewForm.employeeName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Submitted</p>
                  <p className="font-medium">
                    {viewForm.submittedAt && format(new Date(viewForm.submittedAt), "MMM dd, yyyy")}
                  </p>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md text-sm">
                <p className="text-muted-foreground text-xs mb-2">Form Data</p>
                <pre className="text-xs overflow-auto max-h-40">
                  {JSON.stringify(viewForm.formData, null, 2)}
                </pre>
              </div>

              {viewForm.decisionNote && (
                <div className="bg-muted p-3 rounded-md text-sm">
                  <p className="text-muted-foreground text-xs mb-1">Decision Note</p>
                  <p>{viewForm.decisionNote}</p>
                </div>
              )}

              {isManager && viewForm.status === "pending" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => approveFormMutation.mutate(viewForm.id)}
                    className="bg-chart-2 hover:bg-chart-2/90"
                    disabled={approveFormMutation.isPending}
                    data-testid="button-dialog-approve-form"
                  >
                    {approveFormMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                    Approve
                  </Button>
                  <Button
                    onClick={() => rejectFormMutation.mutate(viewForm.id)}
                    variant="destructive"
                    disabled={rejectFormMutation.isPending}
                    data-testid="button-dialog-reject-form"
                  >
                    {rejectFormMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                    Reject
                  </Button>
                </div>
              )}

              {isManager && viewForm.status === "approved" && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    onClick={() => archiveFormMutation.mutate(viewForm.id)}
                    variant="outline"
                    disabled={archiveFormMutation.isPending}
                    data-testid="button-dialog-archive-form"
                  >
                    {archiveFormMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Archive className="h-4 w-4 mr-1" />}
                    Archive
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
