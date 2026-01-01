import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Mail, Lock, UserPlus, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/Screenshot_2025-12-31_at_10.14.56_AM_1767197700359.png";

interface LoginProps {
  onLogin: (role: "employee" | "manager", region?: string) => void;
}

const NONPROFITS = [
  { id: "purehands", name: "Pure Hands", description: "Humanitarian Aid Organization" },
  { id: "purehands-west", name: "Pure Hands - West Region", description: "Western US Operations" },
  { id: "purehands-northeast", name: "Pure Hands - Northeast Region", description: "Northeast US Operations" },
  { id: "purehands-southeast", name: "Pure Hands - Southeast Region", description: "Southeast US Operations" },
  { id: "purehands-midwest", name: "Pure Hands - Midwest Region", description: "Midwest US Operations" },
  { id: "purehands-southwest", name: "Pure Hands - Southwest Region", description: "Southwest US Operations" },
];

export default function Login({ onLogin }: LoginProps) {
  const [selectedNonprofit, setSelectedNonprofit] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showAdminSignup, setShowAdminSignup] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminConfirmPassword, setAdminConfirmPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const { toast } = useToast();

  const handleEmployeeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedNonprofit) {
      toast({
        title: "Select Organization",
        description: "Please select the nonprofit you work for.",
        variant: "destructive",
      });
      return;
    }

    if (!email || !password) {
      toast({
        title: "Missing Credentials",
        description: "Please enter your email and password.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/login", {
        username: email,
        password: password,
        nonprofit: selectedNonprofit,
      });
      const data = await response.json();
      if (data.success && data.user?.role) {
        if (data.user.role === "manager") {
          try {
            await apiRequest("POST", "/api/seed", {});
          } catch (seedError) {
            console.log("Seed already completed:", seedError);
          }
        }
        onLogin(data.user.role, data.user.region);
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Invalid email or password. Please contact your administrator if you need access.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!adminEmail || !adminPassword || !adminCode) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields including the admin code.",
        variant: "destructive",
      });
      return;
    }

    if (adminPassword !== adminConfirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/register", {
        username: adminEmail,
        password: adminPassword,
        role: "manager",
        adminCode: adminCode,
      });
      const data = await response.json();
      if (data.success) {
        toast({
          title: "Account Created",
          description: "Your admin account has been created. You can now log in.",
        });
        setShowAdminSignup(false);
        setAdminEmail("");
        setAdminPassword("");
        setAdminConfirmPassword("");
        setAdminCode("");
      } else {
        throw new Error(data.message || "Registration failed");
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to create account. Please try again.";
      toast({
        title: "Registration Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-4 py-8 min-h-screen flex flex-col">
        <header className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img src={logoImage} alt="StaffCheckin Logo" className="h-16 md:h-20 object-contain" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground" data-testid="text-site-title">
            StaffCheckin.org
          </h1>
          <p className="text-muted-foreground mt-2 text-sm md:text-base">
            Employee time tracking and management for nonprofit organizations
          </p>
        </header>

        <main className="flex-1 flex items-center justify-center">
          <Card className="w-full max-w-md shadow-lg">
            <CardContent className="p-6 md:p-8">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-foreground">Employee Login</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Sign in with your pre-approved credentials
                </p>
              </div>

              <form onSubmit={handleEmployeeLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="nonprofit" className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    Organization
                  </Label>
                  <Select value={selectedNonprofit} onValueChange={setSelectedNonprofit}>
                    <SelectTrigger id="nonprofit" data-testid="select-nonprofit">
                      <SelectValue placeholder="Select your nonprofit organization" />
                    </SelectTrigger>
                    <SelectContent>
                      {NONPROFITS.map((np) => (
                        <SelectItem key={np.id} value={np.id} data-testid={`option-nonprofit-${np.id}`}>
                          <div className="flex flex-col items-start">
                            <span>{np.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@organization.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="input-email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    data-testid="input-password"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isLoading}
                  data-testid="button-login"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-xs text-center text-muted-foreground">
                  Employees must be pre-approved by their organization administrator.
                  <br />
                  Contact your HR department if you need access.
                </p>
              </div>
            </CardContent>
          </Card>
        </main>

        <footer className="mt-8 text-center">
          <div className="space-y-3">
            {!showAdminSignup ? (
              <button
                onClick={() => setShowAdminSignup(true)}
                className="text-xs text-muted-foreground/70 hover:text-muted-foreground transition-colors inline-flex items-center gap-1"
                data-testid="link-admin-signup"
              >
                <UserPlus className="h-3 w-3" />
                Administrator Registration
              </button>
            ) : (
              <Card className="max-w-sm mx-auto">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium">Admin Registration</h3>
                    <button
                      onClick={() => setShowAdminSignup(false)}
                      className="text-xs text-muted-foreground hover:text-foreground"
                      data-testid="button-close-admin-signup"
                    >
                      Cancel
                    </button>
                  </div>
                  <form onSubmit={handleAdminSignup} className="space-y-3">
                    <Input
                      type="text"
                      placeholder="Admin registration code"
                      value={adminCode}
                      onChange={(e) => setAdminCode(e.target.value)}
                      data-testid="input-admin-code"
                      required
                    />
                    <Input
                      type="email"
                      placeholder="Admin email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      data-testid="input-admin-email"
                      required
                    />
                    <Input
                      type="password"
                      placeholder="Password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      data-testid="input-admin-password"
                      required
                    />
                    <Input
                      type="password"
                      placeholder="Confirm password"
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      data-testid="input-admin-confirm-password"
                      required
                    />
                    <Button
                      type="submit"
                      size="sm"
                      className="w-full"
                      disabled={isLoading}
                      data-testid="button-admin-register"
                    >
                      {isLoading ? "Creating..." : "Create Admin Account"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
            <p className="text-xs text-muted-foreground/50">
              Powered by StaffCheckin.org
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
