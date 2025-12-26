import { useState } from "react";
import { PTORequestForm } from "@/components/PTORequestForm";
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

interface PTORequestsProps {
  isManager?: boolean;
}

export default function PTORequests({ isManager = false }: PTORequestsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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
            <PTORequestForm isManager={isManager} />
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
