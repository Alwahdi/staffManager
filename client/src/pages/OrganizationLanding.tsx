import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2, Building2, ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/Screenshot_2025-12-31_at_10.14.56_AM_1767197700359.png";
import type { Organization } from "@shared/schema";

interface OrganizationLandingProps {
  onLogin: (role: "employee" | "manager", region?: string) => void;
}

export default function OrganizationLanding({ onLogin }: OrganizationLandingProps) {
  const params = useParams<{ orgSlug: string }>();
  const orgSlug = params.orgSlug || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const { data: organization, isLoading: orgLoading, error: orgError } = useQuery<Organization>({
    queryKey: [`/api/organizations/${orgSlug}`],
    enabled: !!orgSlug,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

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
        nonprofit: orgSlug,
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

  if (orgLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (orgError || !organization) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={logoImage} alt="StaffCheckin Logo" className="h-10 object-contain" />
              <span className="font-semibold text-lg hidden sm:inline">StaffCheckin.org</span>
            </div>
            <Link href="/" data-testid="link-back-home">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Organization Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The organization "{orgSlug}" was not found. Please check the URL or contact your administrator.
          </p>
          <Link href="/" data-testid="link-home-from-error">
            <Button>Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logoImage} alt="StaffCheckin Logo" className="h-10 object-contain" />
            <span className="font-semibold text-lg hidden sm:inline">StaffCheckin.org</span>
          </div>
          <Link href="/" data-testid="link-back-home">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              All Organizations
            </Button>
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container mx-auto px-4 py-12 md:py-16 relative">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="h-16 w-16 rounded-md bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2" data-testid="text-org-name">
                {organization.name}
              </h1>
              {organization.description && (
                <p className="text-muted-foreground">{organization.description}</p>
              )}
            </div>

            <Card className="shadow-lg">
              <CardContent className="p-6 md:p-8">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-foreground">Employee Login</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Sign in with your pre-approved credentials
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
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
                      data-testid="input-org-email"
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
                      data-testid="input-org-password"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isLoading}
                    data-testid="button-org-login"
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
          </div>
        </div>
      </section>

      <footer className="border-t py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Powered by StaffCheckin.org
          </p>
        </div>
      </footer>
    </div>
  );
}
