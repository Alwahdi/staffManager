import {
  Home,
  Clock,
  DollarSign,
  Calendar,
  Users,
  CheckSquare,
  Heart,
  Building2,
  Package,
  Handshake,
  Target,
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

interface MenuItem {
  title: string;
  url: string;
  icon: typeof Home;
  managerOnly?: boolean;
  comingSoon?: boolean;
}

const menuItems: { group: string; items: MenuItem[] }[] = [
  {
    group: "Dashboard",
    items: [
      { title: "Home", url: "/", icon: Home },
    ],
  },
  {
    group: "Tracking & Submissions",
    items: [
      { title: "Time Entries", url: "/time-entries", icon: Clock },
      { title: "Expenses", url: "/expenses", icon: DollarSign },
      { title: "PTO Requests", url: "/pto-requests", icon: Calendar },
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
      { title: "Approvals", url: "/approvals", icon: CheckSquare, managerOnly: true },
      { title: "Employees", url: "/employees", icon: Users, managerOnly: true },
    ],
  },
  {
    group: "Fundraising & Outreach",
    items: [
      { title: "Fundraising", url: "/fundraising", icon: Heart },
      { title: "Masjid Outreach", url: "/masjid-outreach", icon: Building2, comingSoon: true },
      { title: "Donation Boxes", url: "/donation-boxes", icon: Package, comingSoon: true },
      { title: "Partner Orgs", url: "/partner-orgs", icon: Handshake, comingSoon: true },
    ],
  },
];

interface AppSidebarProps {
  userRole: "employee" | "manager";
}

export function AppSidebar({ userRole }: AppSidebarProps) {
  const [location] = useLocation();

  const filteredMenuItems = menuItems.map(section => ({
    ...section,
    items: section.items.filter(item => !item.managerOnly || userRole === "manager")
  })).filter(section => section.items.length > 0);

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-md flex items-center justify-center">
            <span className="text-primary-foreground font-bold">P</span>
          </div>
          <div>
            <h2 className="font-semibold">Purehands</h2>
            <p className="text-xs text-muted-foreground">Employee Tracking</p>
          </div>
        </div>
        <Badge 
          className={userRole === "manager" ? "bg-primary mt-2" : "bg-chart-2 mt-2"}
          data-testid="badge-user-role"
        >
          {userRole === "manager" ? "Admin Portal" : "Employee Portal"}
        </Badge>
      </SidebarHeader>
      <SidebarContent>
        {filteredMenuItems.map((section) => (
          <SidebarGroup key={section.group}>
            <SidebarGroupLabel>{section.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild={!item.comingSoon}
                      isActive={location === item.url}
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
                        <Link href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
