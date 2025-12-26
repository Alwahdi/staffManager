import { useState } from "react";
import { PTOCard } from "@/components/PTOCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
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

interface PTORequestsProps {
  isManager?: boolean;
}

export default function PTORequests({ isManager = false }: PTORequestsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const mockRequests = [
    {
      id: "1",
      startDate: new Date(2025, 11, 15),
      endDate: new Date(2025, 11, 20),
      leaveType: "Vacation",
      status: "pending" as const,
      duration: 5,
    },
    {
      id: "2",
      startDate: new Date(2025, 10, 5),
      endDate: new Date(2025, 10, 6),
      leaveType: "Sick",
      status: "approved" as const,
      duration: 2,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "PTO Request Submitted",
      description: "Your time off request has been submitted for approval.",
    });
    setIsDialogOpen(false);
  };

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
                <Select>
                  <SelectTrigger data-testid="select-leave-type">
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vacation">Vacation</SelectItem>
                    <SelectItem value="sick">Sick Leave</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="bereavement">Bereavement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input type="date" id="startDate" required data-testid="input-start-date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input type="date" id="endDate" required data-testid="input-end-date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason (Optional)</Label>
                <Textarea id="reason" placeholder="Provide additional details..." data-testid="input-reason" />
              </div>
              <Button type="submit" className="w-full" data-testid="button-submit">Submit Request</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockRequests.map((request) => (
          <PTOCard
            key={request.id}
            {...request}
            onView={() => console.log('View PTO', request.id)}
          />
        ))}
      </div>
    </div>
  );
}
