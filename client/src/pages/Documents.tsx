import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Calendar, Plane, HelpCircle, Users, DollarSign } from "lucide-react";
import { Link } from "wouter";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

interface FormItem {
  id: string;
  title: string;
  description: string;
  icon: typeof FileText;
  url: string;
  formNumber?: string;
}

const forms: FormItem[] = [
  {
    id: "vacation-leave",
    title: "Vacation / Leave Request Form",
    description: "Request time off for vacation, sick leave, or other personal reasons. Must be submitted 10 days in advance.",
    icon: Calendar,
    url: "/documents/vacation-leave",
  },
  {
    id: "travel-expenses",
    title: "Travel Expenses Reimbursement Form",
    description: "Submit travel expenses for reimbursement including tickets, lodging, meals, and transportation.",
    icon: Plane,
    url: "/documents/travel-expenses",
    formNumber: "TRV-001",
  },
  {
    id: "travel-authorization",
    title: "Travel Authorization Form",
    description: "Request authorization for business travel with expense estimates and purpose documentation.",
    icon: Plane,
    url: "/documents/travel-authorization",
  },
  {
    id: "public-assistance",
    title: "Application for Public Assistance",
    description: "Apply for one-time assistance based on supporting documents proving urgency of the situation.",
    icon: HelpCircle,
    url: "/documents/public-assistance",
    formNumber: "PH-004",
  },
  {
    id: "volunteer-application",
    title: "Volunteer Application",
    description: "Apply to volunteer with Pure Hands. Information will be kept confidential.",
    icon: Users,
    url: "/documents/volunteer-application",
    formNumber: "VOL-002",
  },
  {
    id: "cash-count",
    title: "Cash Count Form",
    description: "Document cash collection from fundraising events including bills, checks, and credit card pledges.",
    icon: DollarSign,
    url: "/documents/cash-count",
    formNumber: "PH-005",
  },
];

export default function Documents() {
  const { buildPath } = useOrgSlug();

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Documents & Forms</h1>
        <p className="text-muted-foreground">Access and fill out organizational forms</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {forms.map((form) => (
          <Card key={form.id} className="hover-elevate" data-testid={`card-form-${form.id}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="p-2 bg-primary/10 rounded-md">
                  <form.icon className="h-5 w-5 text-primary" />
                </div>
                {form.formNumber && (
                  <span className="text-xs text-muted-foreground">{form.formNumber}</span>
                )}
              </div>
              <CardTitle className="text-lg mt-3">{form.title}</CardTitle>
              <CardDescription className="line-clamp-2">{form.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={buildPath(form.url)}>
                <Button className="w-full" data-testid={`button-open-${form.id}`}>
                  <FileText className="h-4 w-4 mr-2" />
                  Open Form
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
