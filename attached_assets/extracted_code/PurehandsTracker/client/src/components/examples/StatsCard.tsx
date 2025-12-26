import { StatsCard } from '../StatsCard'
import { Clock } from 'lucide-react'

export default function StatsCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Hours This Week"
        value="32.5"
        icon={Clock}
        description="+2.5 from last week"
      />
    </div>
  )
}
