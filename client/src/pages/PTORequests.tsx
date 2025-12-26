import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PTOCard } from "@/components/PTOCard";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { differenceInDays } from "date-fns";
import type { PTORequest } from "@shared/schema";

interface PTORequestsProps {
  isManager?: boolean;
}

export default function PTORequests({ isManager = false }: PTORequestsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const { toast } = useToast();

  const { data: ptoRequests = [], isLoading } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/pto-requests", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      toast({
        title: "PTO Request Submitted",
        description: "Your time off request has been submitted for approval.",
      });
      setIsDialogOpen(false);
      setFormData({ leaveType: "", startDate: "", endDate: "", reason: "" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit PTO request.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const employeeId = employees[0]?.id || "unknown";
    const duration = differenceInDays(new Date(formData.endDate), new Date(formData.startDate)) + 1;
    
    createMutation.mutate({
      employeeId,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      duration: Math.max(1, duration),
      reason: formData.reason,
      status: "pending",
    });
  };

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find((e: any) => e.id === employeeId);
    return emp?.name;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">PTO Requests</h1>
          <p className="text-muted-foreground">Request and manage your time off</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-pto">
              <Plus className="h-4 w-4 mr-2" />
              New Request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Request Time Off</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="leaveType">Leave Type</Label>
                <Select value={formData.leaveType} onValueChange={(v) => setFormData({...formData, leaveType: v})}>
                  <SelectTrigger data-testid="select-leave-type">
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Vacation">Vacation</SelectItem>
                    <SelectItem value="Sick">Sick Leave</SelectItem>
                    <SelectItem value="Personal">Personal</SelectItem>
                    <SelectItem value="Bereavement">Bereavement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input 
                    type="date" 
                    id="startDate" 
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    required 
                    data-testid="input-start-date" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input 
                    type="date" 
                    id="endDate" 
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    required 
                    data-testid="input-end-date" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason (Optional)</Label>
                <Textarea 
                  id="reason" 
                  placeholder="Provide additional details..." 
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  data-testid="input-reason" 
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit">
                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Submit Request
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {ptoRequests.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No PTO requests yet. Click "New Request" to submit a time off request.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ptoRequests.map((request) => (
            <PTOCard
              key={request.id}
              id={request.id}
              startDate={new Date(request.startDate)}
              endDate={new Date(request.endDate)}
              leaveType={request.leaveType}
              status={request.status as "pending" | "approved" | "rejected"}
              duration={request.duration}
              employeeName={getEmployeeName(request.employeeId)}
              onView={() => console.log('View PTO', request.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
