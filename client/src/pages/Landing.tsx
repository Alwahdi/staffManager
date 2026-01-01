import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Clock, 
  DollarSign, 
  Calendar, 
  Users, 
  BarChart3, 
  Shield,
  CheckCircle,
  ArrowRight,
  Building2
} from "lucide-react";
import logoImage from "@assets/Screenshot_2025-12-31_at_10.14.56_AM_1767197700359.png";
import type { Organization } from "@shared/schema";

const features = [
  {
    icon: Clock,
    title: "Time Tracking",
    description: "Log hours, track projects, and manage timesheets with ease. Employees submit time entries that managers can review and approve."
  },
  {
    icon: DollarSign,
    title: "Expense Management",
    description: "Submit and track expense reports with receipt uploads. Streamlined approval workflow for quick reimbursements."
  },
  {
    icon: Calendar,
    title: "PTO Requests",
    description: "Request time off, view PTO balances, and manage vacation schedules. Managers get instant notifications for approvals."
  },
  {
    icon: Users,
    title: "Fundraising Events",
    description: "Plan and track fundraising events across regions. Monitor goals, attendance, and revenue in real-time."
  },
  {
    icon: BarChart3,
    title: "Annual Planning",
    description: "Organize quarterly objectives and regional plans. Track progress on organizational goals throughout the year."
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    description: "Secure employee and manager portals with appropriate permissions. Employees see their data, managers see organization-wide insights."
  }
];

const benefits = [
  "Designed specifically for nonprofit organizations",
  "Mobile-friendly for field staff and remote workers",
  "Simple approval workflows for managers",
  "Real-time dashboards and reporting",
  "Secure, cloud-based platform"
];

export default function Landing() {
  const { data: organizations = [] } = useQuery<Organization[]>({
    queryKey: ["/api/organizations"],
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logoImage} alt="StaffCheckin Logo" className="h-10 object-contain" />
            <span className="font-semibold text-lg hidden sm:inline">StaffCheckin.org</span>
          </div>
          <Link href="/login" data-testid="link-header-signin">
            <Button data-testid="button-header-signin">Sign In</Button>
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container mx-auto px-4 py-16 md:py-24 lg:py-32 relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6" data-testid="text-hero-title">
              Employee Management for Nonprofit Organizations
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Streamline time tracking, expense reporting, PTO requests, and event management. 
              Built for nonprofits who need simple, effective workforce tools.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login" data-testid="link-hero-signin">
                <Button size="lg" className="w-full sm:w-auto" data-testid="button-hero-signin">
                  Sign In to Your Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="w-full sm:w-auto" data-testid="button-hero-demo">
                Request a Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Everything Your Organization Needs
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A complete suite of tools designed for nonprofit workforce management
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="hover-elevate">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {organizations.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                Our Organizations
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Select your organization to access your portal
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {organizations.filter(org => org.isActive).map((org) => (
                <Link key={org.id} href={`/${org.slug}`} data-testid={`link-org-${org.slug}`}>
                  <Card className="hover-elevate cursor-pointer h-full">
                    <CardContent className="p-6 text-center">
                      <div className="h-16 w-16 rounded-md bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Building2 className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2" data-testid={`text-org-name-${org.slug}`}>{org.name}</h3>
                      {org.description && (
                        <p className="text-muted-foreground text-sm">{org.description}</p>
                      )}
                      <Button variant="outline" className="mt-4">
                        Access Portal
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
                  Built for Nonprofits
                </h2>
                <p className="text-muted-foreground mb-6">
                  StaffCheckin understands the unique needs of nonprofit organizations. 
                  From regional field offices to headquarters, manage your entire workforce 
                  with tools designed for mission-driven teams.
                </p>
                <ul className="space-y-3">
                  {benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-lg p-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-background rounded-md border">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Employee Portal</p>
                      <p className="text-sm text-muted-foreground">Submit time, expenses, and PTO</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-background rounded-md border">
                    <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Manager Dashboard</p>
                      <p className="text-sm text-muted-foreground">Approve, analyze, and manage</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-background rounded-md border">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Secure Access</p>
                      <p className="text-sm text-muted-foreground">Role-based permissions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Sign in to access your organization's portal or contact us to set up your nonprofit.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login" data-testid="link-cta-signin">
              <Button size="lg" data-testid="button-cta-signin">
                Sign In Now
              </Button>
            </Link>
            <Button variant="outline" size="lg" data-testid="button-cta-contact">
              Contact Us
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={logoImage} alt="StaffCheckin Logo" className="h-8 object-contain" />
              <span className="text-sm text-muted-foreground">StaffCheckin.org</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/login" className="hover:text-foreground transition-colors" data-testid="link-footer-login">
                Employee Login
              </Link>
              <span className="text-border">|</span>
              <span>Powered by Pure Hands</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
