import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActionMenu } from "./ActionMenu";
import { Calendar, MapPin, Phone, Mail, User, CheckCircle } from "lucide-react";
import { format } from "date-fns";

interface MajorDonorCardProps {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  note: string;
  date: Date;
  reviewedBy: string;
  acknowledged: boolean;
  category: string;
  onView?: () => void;
  onEdit?: () => void;
  showActions?: boolean;
}

export function MajorDonorCard({
  name,
  address,
  phone,
  email,
  note,
  date,
  reviewedBy,
  acknowledged,
  category,
  onView,
  onEdit,
  showActions = false,
}: MajorDonorCardProps) {
  return (
    <Card className="hover-elevate" data-testid="card-major-donor">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-primary text-primary-foreground" data-testid="badge-category">
              {category}
            </Badge>
            {acknowledged && (
              <Badge className="bg-chart-2 text-white" data-testid="badge-acknowledged">
                <CheckCircle className="h-3 w-3 mr-1" />
                Acknowledged
              </Badge>
            )}
          </div>
          <p className="text-lg font-semibold" data-testid="text-donor-name">
            {name}
          </p>
        </div>
        {showActions && <ActionMenu onView={onView} onEdit={onEdit} />}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 flex-shrink-0" />
          <span data-testid="text-address">{address}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="h-4 w-4 flex-shrink-0" />
          <span data-testid="text-phone">{phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4 flex-shrink-0" />
          <span data-testid="text-email">{email}</span>
        </div>
        {note && (
          <div className="p-3 bg-muted rounded-md">
            <p className="text-sm" data-testid="text-note">{note}</p>
          </div>
        )}
        <div className="flex items-center justify-between pt-2 border-t text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span data-testid="text-date">{format(date, "MMM dd, yyyy")}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span data-testid="text-reviewed-by">Reviewed by: {reviewedBy}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
