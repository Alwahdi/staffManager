import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, MapPin, Mail, Phone, Eye, Users, Activity, FileText, DollarSign, Calendar } from "lucide-react";
import type { Employee, TimeEntry, Expense, PTORequest } from "@shared/schema";

const regions = ["Northeast", "Southwest", "West", "Southeast", "Midwest"] as const;

const regionColors: Record<string, string> = {
  Northeast: "bg-blue-500",
  Southwest: "bg-orange-500",
  West: "bg-purple-500",
  Southeast: "bg-green-500",
  Midwest: "bg-red-500",
};

export default function Employees() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: timeEntries = [] } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: ptoRequests = [] } = useQuery<PTORequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const getEmployeeStats = (employeeId: string) => {
    const empTimeEntries = timeEntries.filter(t => t.employeeId === employeeId);
    const empExpenses = expenses.filter(e => e.employeeId === employeeId);
    const empPTO = ptoRequests.filter(p => p.employeeId === employeeId);
    return {
      activities: empTimeEntries.length,
      expenses: empExpenses.length,
      pto: empPTO.length,
      total: empTimeEntries.length + empExpenses.length + empPTO.length,
    };
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (emp.department?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  const getEmployeesByRegion = (region: string) =>
    filteredEmployees.filter((emp) => emp.region === region);

  const handleViewProfile = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsProfileOpen(true);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getRoleBadge = (status: string) => {
    switch (status) {
      case "inactive":
        return <Badge variant="outline" className="text-muted-foreground">Inactive</Badge>;
      default:
        return <Badge className="bg-chart-2 text-white">Active</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-80" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Employees</h1>
          <p className="text-muted-foreground">
            Manage employees across all regions ({employees.length} total)
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-employees"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {regions.map((region) => (
          <Card key={region} className="text-center">
            <CardContent className="pt-4 pb-3">
              <div className={`h-2 w-full ${regionColors[region]} rounded-full mb-2`}></div>
              <p className="text-2xl font-bold">{getEmployeesByRegion(region).length}</p>
              <p className="text-xs text-muted-foreground">{region}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="all" data-testid="tab-all">
            <Users className="h-4 w-4 mr-1" />
            All ({filteredEmployees.length})
          </TabsTrigger>
          {regions.map((region) => (
            <TabsTrigger key={region} value={region} data-testid={`tab-${region.toLowerCase()}`}>
              {region} ({getEmployeesByRegion(region).length})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {filteredEmployees.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No employees found. Data will be loaded shortly.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEmployees.map((employee) => (
                <Card key={employee.id} className="hover-elevate" data-testid={`card-employee-${employee.id}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {getInitials(employee.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold truncate">{employee.name}</h3>
                          {getRoleBadge(employee.status)}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{employee.position}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{employee.department}</span>
                          <Badge variant="outline" className="text-xs ml-1">{employee.region}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3 text-xs">
                          <div className="flex items-center gap-1">
                            <Activity className="h-3 w-3 text-muted-foreground" />
                            <span>{getEmployeeStats(employee.id).activities}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                            <span>{getEmployeeStats(employee.id).expenses}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <span>{getEmployeeStats(employee.id).pto}</span>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => handleViewProfile(employee)} data-testid="button-view-profile">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {regions.map((region) => (
          <TabsContent key={region} value={region} className="mt-6">
            <Card className="mb-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <div className={`h-4 w-4 rounded-full ${regionColors[region]}`}></div>
                  {region} Region
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {getEmployeesByRegion(region).length} employees in this region
                </p>
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getEmployeesByRegion(region).map((employee) => (
                <Card key={employee.id} className="hover-elevate" data-testid={`card-employee-${employee.id}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {getInitials(employee.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold truncate">{employee.name}</h3>
                          {getRoleBadge(employee.status)}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{employee.position}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{employee.department}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3 text-xs">
                          <div className="flex items-center gap-1">
                            <Activity className="h-3 w-3 text-muted-foreground" />
                            <span>{getEmployeeStats(employee.id).activities}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                            <span>{getEmployeeStats(employee.id).expenses}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <span>{getEmployeeStats(employee.id).pto}</span>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => handleViewProfile(employee)} data-testid="button-view-profile">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-employee-profile">
          <DialogHeader>
            <DialogTitle>Employee Profile</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                    {getInitials(selectedEmployee.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-bold">{selectedEmployee.name}</h2>
                  <p className="text-muted-foreground">{selectedEmployee.position}</p>
                  {getRoleBadge(selectedEmployee.status)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 p-3 bg-muted/50 rounded-md">
                <div className="text-center">
                  <p className="text-2xl font-bold">{getEmployeeStats(selectedEmployee.id).activities}</p>
                  <p className="text-xs text-muted-foreground">Activities</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{getEmployeeStats(selectedEmployee.id).expenses}</p>
                  <p className="text-xs text-muted-foreground">Expenses</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{getEmployeeStats(selectedEmployee.id).pto}</p>
                  <p className="text-xs text-muted-foreground">PTO Requests</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedEmployee.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedEmployee.phone || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <p className="font-medium">{selectedEmployee.department || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Region</p>
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${regionColors[selectedEmployee.region]}`}></div>
                    <span className="font-medium">{selectedEmployee.region}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">PTO Days Used</p>
                  <p className="font-medium">{selectedEmployee.ptoDaysUsed} / {selectedEmployee.ptoDaysTotal}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
