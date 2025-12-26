import { MoreVertical, Eye, Check, X, Download, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ActionMenuProps {
  onView?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onEdit?: () => void;
  onDownload?: () => void;
  showApproval?: boolean;
}

export function ActionMenu({
  onView,
  onApprove,
  onReject,
  onEdit,
  onDownload,
  showApproval = false,
}: ActionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-action-menu">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {onView && (
          <DropdownMenuItem onClick={onView} data-testid="menu-item-view">
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>
        )}
        {onEdit && (
          <DropdownMenuItem onClick={onEdit} data-testid="menu-item-edit">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
        )}
        {showApproval && (
          <>
            <DropdownMenuSeparator />
            {onApprove && (
              <DropdownMenuItem onClick={onApprove} data-testid="menu-item-approve">
                <Check className="mr-2 h-4 w-4" />
                Approve
              </DropdownMenuItem>
            )}
            {onReject && (
              <DropdownMenuItem onClick={onReject} data-testid="menu-item-reject">
                <X className="mr-2 h-4 w-4" />
                Reject
              </DropdownMenuItem>
            )}
          </>
        )}
        {onDownload && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDownload} data-testid="menu-item-download">
              <Download className="mr-2 h-4 w-4" />
              Download Report
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
