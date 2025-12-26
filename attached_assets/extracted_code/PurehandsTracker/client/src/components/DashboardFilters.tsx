import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, X } from "lucide-react";

interface DashboardFiltersProps {
  onFilter?: (filters: FilterValues) => void;
  isManager?: boolean;
}

export interface FilterValues {
  search: string;
  location: string;
  dateRange: string;
  project: string;
  status: string;
}

export function DashboardFilters({ onFilter, isManager = false }: DashboardFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState<FilterValues>({
    search: "",
    location: "",
    dateRange: "",
    project: "",
    status: "",
  });

  const handleApply = () => {
    onFilter?.(filters);
    console.log('Filters applied:', filters);
  };

  const handleClear = () => {
    const cleared = {
      search: "",
      location: "",
      dateRange: "",
      project: "",
      status: "",
    };
    setFilters(cleared);
    onFilter?.(cleared);
    console.log('Filters cleared');
  };

  return (
    <Card data-testid="card-filters">
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {isManager && (
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by employee name..."
                  className="pl-9"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  data-testid="input-search"
                />
              </div>
            )}
            <Button
              variant="outline"
              onClick={() => setIsExpanded(!isExpanded)}
              data-testid="button-toggle-filters"
              className={!isManager ? "w-full justify-start" : ""}
            >
              <Filter className="h-4 w-4 mr-2" />
              {isExpanded ? "Hide Filters" : "Filters"}
            </Button>
          </div>

          {isExpanded && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select value={filters.location} onValueChange={(value) => setFilters({ ...filters, location: value })}>
                <SelectTrigger data-testid="select-location">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="downtown">Downtown Office</SelectItem>
                  <SelectItem value="north">North Branch</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.dateRange} onValueChange={(value) => setFilters({ ...filters, dateRange: value })}>
                <SelectTrigger data-testid="select-date-range">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.project} onValueChange={(value) => setFilters({ ...filters, project: value })}>
                <SelectTrigger data-testid="select-project">
                  <SelectValue placeholder="Project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="outreach">Community Outreach</SelectItem>
                  <SelectItem value="fundraising">Fundraising</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-2 md:col-span-2 lg:col-span-4">
                <Button onClick={handleApply} data-testid="button-apply-filters">
                  Apply Filters
                </Button>
                <Button variant="outline" onClick={handleClear} data-testid="button-clear-filters">
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
