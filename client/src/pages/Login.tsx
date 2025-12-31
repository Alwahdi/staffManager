import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Shield } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/Screenshot_2025-12-31_at_10.14.56_AM_1767197700359.png";

interface LoginProps {
  onLogin: (role: "employee" | "manager", region?: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [employeeEmail, setEmployeeEmail] = useState("employee@purehands.org");
  const [employeePassword, setEmployeePassword] = useState("employee123");
  const [adminEmail, setAdminEmail] = useState("admin@purehands.org");
  const [adminPassword, setAdminPassword] = useState("admin123");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (email: string, password: string) => {
    if (!email || !password) {
      toast({
        title: "Missing credentials",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/login", { 
        username: email,
        password: password
      });
      const data = await response.json();
      if (data.success && data.user?.role) {
        if (data.user.role === "manager") {
          try {
            await apiRequest("POST", "/api/seed", {});
          } catch (seedError) {
            console.log("Seed already completed or failed:", seedError);
          }
        }
        onLogin(data.user.role, data.user.region);
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description: "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmployeeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleLogin(employeeEmail, employeePassword);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleLogin(adminEmail, adminPassword);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <img src={logoImage} alt="Purehands Logo" className="h-20 object-contain" />
          </div>
          <div>
            <CardTitle className="text-xl">Employee Tracking System</CardTitle>
            <CardDescription>Sign in to manage your work</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="employee" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="employee" data-testid="tab-employee-login">
                <Users className="h-4 w-4 mr-2" />
                Employee
              </TabsTrigger>
              <TabsTrigger value="admin" data-testid="tab-admin-login">
                <Shield className="h-4 w-4 mr-2" />
                Admin
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="employee" className="space-y-4 mt-6">
              <form onSubmit={handleEmployeeLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="employee-email">Email</Label>
                  <Input
                    id="employee-email"
                    type="email"
                    placeholder="employee@purehands.org"
                    value={employeeEmail}
                    onChange={(e) => setEmployeeEmail(e.target.value)}
                    data-testid="input-employee-email"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employee-password">Password</Label>
                  <Input
                    id="employee-password"
                    type="password"
                    placeholder="Enter your password"
                    value={employeePassword}
                    onChange={(e) => setEmployeePassword(e.target.value)}
                    data-testid="input-employee-password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-employee-login">
                  {isLoading ? "Signing in..." : "Sign in as Employee"}
                </Button>
              </form>
              <p className="text-xs text-muted-foreground text-center">
                Demo: employee@purehands.org / employee123
              </p>
            </TabsContent>
            
            <TabsContent value="admin" className="space-y-4 mt-6">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Admin Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="admin@purehands.org"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    data-testid="input-admin-email"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    placeholder="Enter admin password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    data-testid="input-admin-password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-admin-login">
                  {isLoading ? "Signing in..." : "Sign in as Admin"}
                </Button>
              </form>
              <p className="text-xs text-muted-foreground text-center">
                Demo: admin@purehands.org / admin123
              </p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
