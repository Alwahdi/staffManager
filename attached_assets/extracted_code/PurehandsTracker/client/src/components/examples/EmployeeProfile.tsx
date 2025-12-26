import { EmployeeProfile } from '../EmployeeProfile'

export default function EmployeeProfileExample() {
  const employee = {
    id: '1',
    name: 'Sarah Abdullah',
    email: 'sarah.abdullah@purehands.org',
    phone: '+1 (555) 123-4567',
    jobTitle: 'Community Outreach Coordinator',
    department: 'Operations',
    location: 'Downtown Office',
    role: 'employee' as const,
    managerNotes: 'Excellent performance on the recent fundraising campaign. Shows strong leadership potential.',
  }

  return (
    <div className="max-w-5xl mx-auto">
      <EmployeeProfile employee={employee} canEdit />
    </div>
  )
}
