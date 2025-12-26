import { DashboardFilters } from '../DashboardFilters'

export default function DashboardFiltersExample() {
  return (
    <DashboardFilters onFilter={(filters) => console.log('Filters:', filters)} />
  )
}
