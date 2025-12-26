import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Target, Save, RefreshCw, Eye, DollarSign, Calendar, TrendingUp, MapPin } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AnnualPlanItem } from "@shared/schema";

const REGIONS = ["Northeast", "Southwest", "West", "Southeast", "Midwest"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface AnnualPlanProps {
  isManager?: boolean;
  userRegion?: string;
}

export default function AnnualPlan({ isManager = false, userRegion }: AnnualPlanProps) {
  const availableRegions = isManager ? REGIONS : (userRegion ? [userRegion] : REGIONS);
  const [selectedRegion, setSelectedRegion] = useState(userRegion || "Northeast");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [editedItems, setEditedItems] = useState<Record<string, Partial<AnnualPlanItem>>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userRegion && !isManager) {
      setSelectedRegion(userRegion);
    }
  }, [userRegion, isManager]);

  const { data: items = [], isLoading } = useQuery<AnnualPlanItem[]>({
    queryKey: ['/api/annual-plan', selectedRegion, selectedYear],
    queryFn: async () => {
      const response = await fetch(`/api/annual-plan/${encodeURIComponent(selectedRegion)}/${selectedYear}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch annual plan');
      return response.json();
    },
  });

  const initializeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/annual-plan/initialize", {
        region: selectedRegion,
        year: selectedYear
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to initialize');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/annual-plan', selectedRegion, selectedYear] });
      toast({
        title: "Annual plan initialized",
        description: `Created annual plan for ${selectedRegion} ${selectedYear}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message === "Forbidden" ? "Only managers can initialize annual plans" : "Failed to initialize annual plan",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (updates: { id: string; data: Partial<AnnualPlanItem> }[]) => {
      const results = await Promise.all(
        updates.map(async ({ id, data }) => {
          const response = await apiRequest("PATCH", `/api/annual-plan/${id}`, data);
          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Update failed');
          }
          return response.json();
        })
      );
      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/annual-plan', selectedRegion, selectedYear] });
      setEditedItems({});
      setHasChanges(false);
      toast({
        title: "Changes saved",
        description: "Annual plan has been updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message === "Forbidden" ? "Only managers can edit annual plans" : "Failed to save changes",
        variant: "destructive",
      });
    },
  });

  const handleCellChange = (itemId: string, field: string, value: string) => {
    if (!isManager) return;
    const numValue = parseFloat(value) || 0;
    setEditedItems(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: numValue
      }
    }));
    setHasChanges(true);
  };

  const getCellValue = (item: AnnualPlanItem, field: string): number => {
    if (editedItems[item.id]?.[field as keyof AnnualPlanItem] !== undefined) {
      return editedItems[item.id][field as keyof AnnualPlanItem] as number;
    }
    return (item[field as keyof AnnualPlanItem] as number) || 0;
  };

  const handleSave = () => {
    const updates = Object.entries(editedItems).map(([id, data]) => ({ id, data }));
    if (updates.length > 0) {
      updateMutation.mutate(updates);
    }
  };

  const calculateTotal = (field: string): number => {
    return items.reduce((sum, item) => {
      const value = getCellValue(item, field);
      return sum + (value || 0);
    }, 0);
  };

  const calculateRowTotal = (item: AnnualPlanItem): number => {
    return MONTHS.reduce((sum, month) => {
      return sum + getCellValue(item, month);
    }, 0);
  };

  useEffect(() => {
    setEditedItems({});
    setHasChanges(false);
  }, [selectedRegion, selectedYear]);

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  const grandTotal = MONTHS.reduce((sum, month) => sum + calculateTotal(month), 0);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-col gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h1 className="text-xl md:text-2xl font-bold">Annual Plan</h1>
            {!isManager && (
              <Badge variant="secondary" className="text-xs">
                <Eye className="h-3 w-3 mr-1" />
                View Only
              </Badge>
            )}
            {!isManager && userRegion && (
              <Badge variant="outline" className="text-xs">
                <MapPin className="h-3 w-3 mr-1" />
                {userRegion}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Region-specific fundraising and activity planning</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[100px]" data-testid="select-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2024, 2025, 2026, 2027].map(year => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isManager && hasChanges && (
            <Button size="sm" onClick={handleSave} disabled={updateMutation.isPending} data-testid="button-save-changes">
              <Save className="h-4 w-4 mr-1" />
              {updateMutation.isPending ? "Saving..." : "Save"}
            </Button>
          )}
        </div>
      </div>

      {isManager || availableRegions.length > 1 ? (
        <Tabs value={selectedRegion} onValueChange={setSelectedRegion}>
          <TabsList className="flex flex-wrap h-auto gap-1 p-1">
            {availableRegions.map(region => (
              <TabsTrigger 
                key={region} 
                value={region}
                className="text-xs md:text-sm px-2 md:px-3 py-1.5"
                data-testid={`tab-region-${region.toLowerCase()}`}
              >
                {region}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Annual Plan Found</h3>
            <p className="text-muted-foreground mb-4 text-sm">
              {isManager 
                ? `Create an annual plan for ${selectedRegion} ${selectedYear}`
                : `No annual plan has been created for ${selectedRegion} ${selectedYear} yet`
              }
            </p>
            {isManager && (
              <Button 
                onClick={() => initializeMutation.mutate()} 
                disabled={initializeMutation.isPending}
                data-testid="button-initialize-plan"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${initializeMutation.isPending ? 'animate-spin' : ''}`} />
                {initializeMutation.isPending ? "Creating..." : "Initialize Annual Plan"}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mb-4">
            <CardContent className="py-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">${grandTotal.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Total Forecast</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">${calculateTotal('goal').toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Annual Goal</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{calculateTotal('eventsOrPeople')}</div>
                  <div className="text-xs text-muted-foreground">Events/People</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{items.length}</div>
                  <div className="text-xs text-muted-foreground">Event Types</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="hidden md:block">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  {selectedRegion} Annual Plan - {selectedYear}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm" data-testid="table-annual-plan">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-2 font-medium sticky left-0 bg-muted/50 min-w-[200px]">Event Type</th>
                        <th className="text-right p-2 font-medium min-w-[70px]">#</th>
                        <th className="text-right p-2 font-medium min-w-[80px]">$/Unit</th>
                        <th className="text-right p-2 font-medium min-w-[90px] bg-primary/10">Goal</th>
                        {MONTH_LABELS.map((month, idx) => (
                          <th key={month} className={`text-right p-2 font-medium min-w-[65px] ${
                            idx < 3 ? 'bg-green-50 dark:bg-green-950/30' : 
                            idx < 6 ? 'bg-yellow-50 dark:bg-yellow-950/30' : 
                            idx < 9 ? 'bg-orange-50 dark:bg-orange-950/30' : 
                            'bg-blue-50 dark:bg-blue-950/30'
                          }`}>{month}</th>
                        ))}
                        <th className="text-right p-2 font-medium min-w-[90px] bg-muted">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, rowIdx) => (
                        <tr key={item.id} className={`border-b ${rowIdx % 2 === 0 ? '' : 'bg-muted/20'}`}>
                          <td className="p-2 font-medium sticky left-0 bg-background text-sm" data-testid={`cell-event-type-${rowIdx}`}>
                            {item.eventType}
                          </td>
                          <td className="p-1">
                            {isManager ? (
                              <Input
                                type="number"
                                className="h-7 w-16 text-right text-xs"
                                value={getCellValue(item, 'eventsOrPeople')}
                                onChange={(e) => handleCellChange(item.id, 'eventsOrPeople', e.target.value)}
                                data-testid={`input-events-${rowIdx}`}
                              />
                            ) : (
                              <span className="block text-right pr-2 text-sm">{getCellValue(item, 'eventsOrPeople')}</span>
                            )}
                          </td>
                          <td className="p-1">
                            {isManager ? (
                              <Input
                                type="number"
                                className="h-7 w-20 text-right text-xs"
                                value={getCellValue(item, 'expectedPerEventPerson')}
                                onChange={(e) => handleCellChange(item.id, 'expectedPerEventPerson', e.target.value)}
                                data-testid={`input-expected-${rowIdx}`}
                              />
                            ) : (
                              <span className="block text-right pr-2 text-sm">${getCellValue(item, 'expectedPerEventPerson').toLocaleString()}</span>
                            )}
                          </td>
                          <td className="p-1 bg-primary/5">
                            {isManager ? (
                              <Input
                                type="number"
                                className="h-7 w-24 text-right text-xs font-semibold"
                                value={getCellValue(item, 'goal')}
                                onChange={(e) => handleCellChange(item.id, 'goal', e.target.value)}
                                data-testid={`input-goal-${rowIdx}`}
                              />
                            ) : (
                              <span className="block text-right pr-2 font-semibold text-sm">${getCellValue(item, 'goal').toLocaleString()}</span>
                            )}
                          </td>
                          {MONTHS.map((month, idx) => (
                            <td key={month} className={`p-1 ${
                              idx < 3 ? 'bg-green-50/50 dark:bg-green-950/20' : 
                              idx < 6 ? 'bg-yellow-50/50 dark:bg-yellow-950/20' : 
                              idx < 9 ? 'bg-orange-50/50 dark:bg-orange-950/20' : 
                              'bg-blue-50/50 dark:bg-blue-950/20'
                            }`}>
                              {isManager ? (
                                <Input
                                  type="number"
                                  className="h-7 w-16 text-right text-xs"
                                  value={getCellValue(item, month)}
                                  onChange={(e) => handleCellChange(item.id, month, e.target.value)}
                                  data-testid={`input-${month}-${rowIdx}`}
                                />
                              ) : (
                                <span className="block text-right pr-2 text-sm">${getCellValue(item, month).toLocaleString()}</span>
                              )}
                            </td>
                          ))}
                          <td className="p-2 text-right font-semibold bg-muted/50 text-sm" data-testid={`cell-row-total-${rowIdx}`}>
                            ${calculateRowTotal(item).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t-2 bg-muted font-bold">
                        <td className="p-2 sticky left-0 bg-muted text-sm">Total</td>
                        <td className="p-2 text-right text-sm">{calculateTotal('eventsOrPeople')}</td>
                        <td className="p-2 text-right text-sm">-</td>
                        <td className="p-2 text-right bg-primary/10 text-sm">${calculateTotal('goal').toLocaleString()}</td>
                        {MONTHS.map(month => (
                          <td key={month} className="p-2 text-right text-sm">
                            ${calculateTotal(month).toLocaleString()}
                          </td>
                        ))}
                        <td className="p-2 text-right bg-primary/20 text-sm">
                          ${grandTotal.toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:hidden space-y-3" data-testid="mobile-annual-plan">
            <Accordion type="multiple" className="space-y-2" data-testid="accordion-annual-plan">
              {items.map((item, rowIdx) => (
                <AccordionItem key={item.id} value={item.id} className="border rounded-lg px-3">
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex flex-col items-start text-left w-full pr-2">
                      <span className="font-medium text-sm leading-tight">{item.eventType}</span>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground">
                          Goal: ${getCellValue(item, 'goal').toLocaleString()}
                        </span>
                        <span className="text-xs font-semibold text-primary">
                          Total: ${calculateRowTotal(item).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground"># Events</label>
                          {isManager ? (
                            <Input
                              type="number"
                              className="h-8 text-sm"
                              value={getCellValue(item, 'eventsOrPeople')}
                              onChange={(e) => handleCellChange(item.id, 'eventsOrPeople', e.target.value)}
                              data-testid={`input-events-mobile-${rowIdx}`}
                            />
                          ) : (
                            <div className="h-8 flex items-center text-sm font-medium">
                              {getCellValue(item, 'eventsOrPeople')}
                            </div>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground">$/Unit</label>
                          {isManager ? (
                            <Input
                              type="number"
                              className="h-8 text-sm"
                              value={getCellValue(item, 'expectedPerEventPerson')}
                              onChange={(e) => handleCellChange(item.id, 'expectedPerEventPerson', e.target.value)}
                              data-testid={`input-expected-mobile-${rowIdx}`}
                            />
                          ) : (
                            <div className="h-8 flex items-center text-sm font-medium">
                              ${getCellValue(item, 'expectedPerEventPerson').toLocaleString()}
                            </div>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-muted-foreground">Goal</label>
                          {isManager ? (
                            <Input
                              type="number"
                              className="h-8 text-sm font-semibold"
                              value={getCellValue(item, 'goal')}
                              onChange={(e) => handleCellChange(item.id, 'goal', e.target.value)}
                              data-testid={`input-goal-mobile-${rowIdx}`}
                            />
                          ) : (
                            <div className="h-8 flex items-center text-sm font-semibold">
                              ${getCellValue(item, 'goal').toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Monthly Breakdown
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {MONTHS.map((month, idx) => (
                            <div key={month} className="space-y-1">
                              <label className={`text-xs font-medium ${
                                idx < 3 ? 'text-green-600 dark:text-green-400' : 
                                idx < 6 ? 'text-yellow-600 dark:text-yellow-400' : 
                                idx < 9 ? 'text-orange-600 dark:text-orange-400' : 
                                'text-blue-600 dark:text-blue-400'
                              }`}>
                                {MONTH_LABELS[idx]}
                              </label>
                              {isManager ? (
                                <Input
                                  type="number"
                                  className="h-8 text-xs"
                                  value={getCellValue(item, month)}
                                  onChange={(e) => handleCellChange(item.id, month, e.target.value)}
                                  data-testid={`input-${month}-mobile-${rowIdx}`}
                                />
                              ) : (
                                <div className="h-8 flex items-center text-xs font-medium">
                                  ${getCellValue(item, month).toLocaleString()}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Row Total</span>
                        <span className="text-lg font-bold text-primary">
                          ${calculateRowTotal(item).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <Card className="bg-primary/5">
              <CardContent className="py-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <span className="font-medium">Grand Total</span>
                  </div>
                  <span className="text-xl font-bold text-primary">
                    ${grandTotal.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
