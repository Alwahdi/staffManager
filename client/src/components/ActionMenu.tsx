import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Eye, Check, X } from "lucide-react";

interface ActionMenuProps {
  onView?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  showApproval?: boolean;
}

export function ActionMenu({ onView, onApprove, onReject, showApproval = false }: ActionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-actions-menu">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {onView && (
          <DropdownMenuItem onClick={onView} data-testid="menu-item-view">
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </DropdownMenuItem>
        )}
        {showApproval && onApprove && (
          <DropdownMenuItem onClick={onApprove} data-testid="menu-item-approve">
            <Check className="h-4 w-4 mr-2" />
            Approve
          </DropdownMenuItem>
        )}
        {showApproval && onReject && (
          <DropdownMenuItem onClick={onReject} className="text-destructive" data-testid="menu-item-reject">
            <X className="h-4 w-4 mr-2" />
            Reject
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
