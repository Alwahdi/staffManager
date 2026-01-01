import {
  Home,
  DollarSign,
  Users,
  CheckSquare,
  Heart,
  Building2,
  Package,
  Handshake,
  Target,
  FileText,
  History,
  ClipboardList,
  Wallet,
  Clock,
  Calendar,
  Landmark,
  Banknote,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

interface MenuItem {
  title: string;
  url: string;
  icon: typeof Home;
  managerOnly?: boolean;
  employeeOnly?: boolean;
  comingSoon?: boolean;
}

const managerMenuItems: { group: string; items: MenuItem[] }[] = [
  {
    group: "Dashboard",
    items: [
      { title: "Home", url: "/", icon: Home },
    ],
  },
  {
    group: "Tracking & Submissions",
    items: [
      { title: "Fundraising Tracker", url: "/fundraising-tracker", icon: Heart },
      { title: "Form Tracker", url: "/form-tracker", icon: ClipboardList },
      { title: "Budget Tracker", url: "/budget-tracker", icon: Wallet },
      { title: "Expenses", url: "/expenses", icon: DollarSign },
    ],
  },
  {
    group: "Planning",
    items: [
      { title: "Annual Plan", url: "/annual-plan", icon: Target },
    ],
  },
  {
    group: "Management",
    items: [
      { title: "Approvals", url: "/approvals", icon: CheckSquare },
      { title: "Employees", url: "/employees", icon: Users },
    ],
  },
  {
    group: "Fundraising & Outreach",
    items: [
      { title: "Fundraising", url: "/fundraising", icon: Heart },
      { title: "Masjid Outreach", url: "/masjid-outreach", icon: Building2 },
      { title: "Organization Contacts", url: "/organization-contacts", icon: Landmark },
      { title: "Donation Boxes", url: "/donation-boxes", icon: Package, comingSoon: true },
      { title: "Partner Orgs", url: "/partner-orgs", icon: Handshake, comingSoon: true },
    ],
  },
  {
    group: "Documents",
    items: [
      { title: "Forms", url: "/documents", icon: FileText },
      { title: "Form Status", url: "/form-status", icon: History },
    ],
  },
];

const employeeMenuItems: { group: string; items: MenuItem[] }[] = [
  {
    group: "Dashboard",
    items: [
      { title: "Home", url: "/", icon: Home },
    ],
  },
  {
    group: "My Submissions",
    items: [
      { title: "My Activities", url: "/time-entries", icon: Clock },
      { title: "My Expenses", url: "/expenses", icon: DollarSign },
      { title: "My PTO Requests", url: "/pto-requests", icon: Calendar },
      { title: "My Fundraising Events", url: "/my-fundraising", icon: Heart },
      { title: "Cash Count", url: "/cash-count", icon: Banknote },
    ],
  },
  {
    group: "Planning",
    items: [
      { title: "My Annual Plan", url: "/my-annual-plan", icon: Target },
    ],
  },
  {
    group: "Outreach",
    items: [
      { title: "Organization Contacts", url: "/organization-contacts", icon: Landmark },
    ],
  },
  {
    group: "Documents",
    items: [
      { title: "Forms", url: "/documents", icon: FileText },
      { title: "Form Status", url: "/form-status", icon: History },
    ],
  },
];

interface AppSidebarProps {
  userRole: "employee" | "manager";
}

export function AppSidebar({ userRole }: AppSidebarProps) {
  const [location] = useLocation();
  const { buildPath } = useOrgSlug();

  const menuItems = userRole === "manager" ? managerMenuItems : employeeMenuItems;

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center justify-center py-2">
          <span className="text-xl font-bold text-sidebar-foreground">StaffCheckin</span>
        </div>
        <Badge 
          className={userRole === "manager" ? "bg-white text-sidebar mt-2" : "bg-white/90 text-sidebar font-medium mt-2"}
          data-testid="badge-user-role"
        >
          {userRole === "manager" ? "Admin Portal" : "Employee Portal"}
        </Badge>
      </SidebarHeader>
      <SidebarContent>
        {menuItems.map((section) => (
          <SidebarGroup key={section.group}>
            <SidebarGroupLabel>{section.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const fullPath = buildPath(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild={!item.comingSoon}
                        isActive={location === fullPath}
                        disabled={item.comingSoon}
                        data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                        className={item.comingSoon ? "opacity-60 cursor-not-allowed" : ""}
                      >
                        {item.comingSoon ? (
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <item.icon className="h-4 w-4" />
                              <span>{item.title}</span>
                            </div>
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              Coming Soon
                            </Badge>
                          </div>
                        ) : (
                          <Link href={fullPath}>
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
