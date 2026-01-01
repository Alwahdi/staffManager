import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import EmployeeDashboard from "@/pages/EmployeeDashboard";
import MyFundraisingEvents from "@/pages/MyFundraisingEvents";
import TimeEntries from "@/pages/TimeEntries";
import Expenses from "@/pages/Expenses";
import PTORequests from "@/pages/PTORequests";
import Approvals from "@/pages/Approvals";
import FundraisingTracker from "@/pages/FundraisingTracker";
import FormTracker from "@/pages/FormTracker";
import BudgetTracker from "@/pages/BudgetTracker";
import Employees from "@/pages/Employees";
import Fundraising from "@/pages/Fundraising";
import AnnualPlan from "@/pages/AnnualPlan";
import Documents from "@/pages/Documents";
import VacationLeaveForm from "@/pages/forms/VacationLeaveForm";
import TravelExpensesForm from "@/pages/forms/TravelExpensesForm";
import TravelAuthorizationForm from "@/pages/forms/TravelAuthorizationForm";
import PublicAssistanceForm from "@/pages/forms/PublicAssistanceForm";
import VolunteerApplicationForm from "@/pages/forms/VolunteerApplicationForm";
import CashCountForm from "@/pages/forms/CashCountForm";
import FormTracking from "@/pages/FormTracking";
import FormStatus from "@/pages/FormStatus";
import MasjidOutreach from "@/pages/MasjidOutreach";
import MyAnnualPlan from "@/pages/MyAnnualPlan";
import OrganizationContacts from "@/pages/OrganizationContacts";
import CashCount from "@/pages/CashCount";
import Login from "@/pages/Login";
import Landing from "@/pages/Landing";
import OrganizationLanding from "@/pages/OrganizationLanding";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Redirect } from "wouter";

type UserRole = "employee" | "manager" | null;

interface UserInfo {
  role: "employee" | "manager";
  region?: string;
  orgSlug?: string;
}

function EmployeeRouter({ userRegion }: { userRegion?: string }) {
  return (
    <Switch>
      <Route path="/">
        <EmployeeDashboard />
      </Route>
      <Route path="/time-entries">
        <TimeEntries isManager={false} />
      </Route>
      <Route path="/expenses">
        <Expenses isManager={false} />
      </Route>
      <Route path="/pto-requests">
        <PTORequests isManager={false} />
      </Route>
      <Route path="/my-fundraising" component={MyFundraisingEvents} />
      <Route path="/my-annual-plan" component={MyAnnualPlan} />
      <Route path="/organization-contacts" component={OrganizationContacts} />
      <Route path="/cash-count" component={CashCount} />
      <Route path="/documents" component={Documents} />
      <Route path="/documents/vacation-leave" component={VacationLeaveForm} />
      <Route path="/documents/travel-expenses" component={TravelExpensesForm} />
      <Route path="/documents/travel-authorization" component={TravelAuthorizationForm} />
      <Route path="/documents/public-assistance" component={PublicAssistanceForm} />
      <Route path="/documents/volunteer-application" component={VolunteerApplicationForm} />
      <Route path="/documents/cash-count" component={CashCountForm} />
      <Route path="/form-tracking" component={FormTracking} />
      <Route path="/form-status" component={FormStatus} />
      <Route path="/:orgSlug">
        <EmployeeDashboard />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function ManagerRouter() {
  return (
    <Switch>
      <Route path="/">
        <Dashboard isManager={true} />
      </Route>
      <Route path="/fundraising-tracker">
        <FundraisingTracker isManager={true} />
      </Route>
      <Route path="/form-tracker">
        <FormTracker isManager={true} />
      </Route>
      <Route path="/budget-tracker" component={BudgetTracker} />
      <Route path="/time-entries">
        <TimeEntries isManager={true} />
      </Route>
      <Route path="/expenses">
        <Expenses isManager={true} />
      </Route>
      <Route path="/pto-requests">
        <PTORequests isManager={true} />
      </Route>
      <Route path="/annual-plan">
        <AnnualPlan isManager={true} />
      </Route>
      <Route path="/approvals" component={Approvals} />
      <Route path="/employees" component={Employees} />
      <Route path="/fundraising">
        <Fundraising isManager={true} />
      </Route>
      <Route path="/documents" component={Documents} />
      <Route path="/documents/vacation-leave" component={VacationLeaveForm} />
      <Route path="/documents/travel-expenses" component={TravelExpensesForm} />
      <Route path="/documents/travel-authorization" component={TravelAuthorizationForm} />
      <Route path="/documents/public-assistance" component={PublicAssistanceForm} />
      <Route path="/documents/volunteer-application" component={VolunteerApplicationForm} />
      <Route path="/documents/cash-count" component={CashCountForm} />
      <Route path="/form-tracking" component={FormTracking} />
      <Route path="/form-status" component={FormStatus} />
      <Route path="/masjid-outreach" component={MasjidOutreach} />
      <Route path="/organization-contacts" component={OrganizationContacts} />
      <Route path="/:orgSlug">
        <Dashboard isManager={true} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedApp({ userInfo, onLogout }: { userInfo: UserInfo; onLogout: () => void }) {
  const { toast } = useToast();
  const [location, setLocation] = useLocation();

  const style = {
    "--sidebar-width": "16rem",
  };

  useEffect(() => {
    if (userInfo.orgSlug && location === "/") {
      setLocation(`/${userInfo.orgSlug}`);
    }
  }, [userInfo.orgSlug, location, setLocation]);

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout");
      queryClient.clear();
      onLogout();
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Unable to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar userRole={userInfo.role} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-2 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden md:block">
                {userInfo.role === "manager" ? "Admin" : "Employee"}
              </span>
              <ThemeToggle />
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            {userInfo.role === "manager" ? <ManagerRouter /> : <EmployeeRouter userRegion={userInfo.region} />}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AppContent() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch("/api/auth/session", { credentials: "include" });
        const data = await response.json();
        if (data.authenticated && data.user?.role) {
          setUserInfo({
            role: data.user.role,
            region: data.user.region,
            orgSlug: data.user.orgSlug
          });
        }
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        setIsCheckingSession(false);
      }
    };
    checkSession();
  }, []);

  const handleLogin = (role: "employee" | "manager", region?: string, orgSlug?: string) => {
    setUserInfo({ role, region, orgSlug });
  };

  const handleLogout = () => {
    setUserInfo(null);
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!userInfo) {
    return (
      <Switch>
        <Route path="/login">
          <Login onLogin={handleLogin} />
        </Route>
        <Route path="/:orgSlug">
          <OrganizationLanding onLogin={handleLogin} />
        </Route>
        <Route>
          <Landing />
        </Route>
      </Switch>
    );
  }

  return <AuthenticatedApp userInfo={userInfo} onLogout={handleLogout} />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
