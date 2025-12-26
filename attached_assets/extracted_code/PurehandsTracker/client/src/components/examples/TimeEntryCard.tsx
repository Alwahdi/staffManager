import { TimeEntryCard } from '../TimeEntryCard'

export default function TimeEntryCardExample() {
  return (
    <div className="max-w-md">
      <TimeEntryCard
        id="1"
        date={new Date()}
        hours={8}
        location="Downtown Office"
        project="Community Outreach Program"
        priority="high"
        status="pending"
        employeeName="Ahmed Hassan"
        showActions
        onView={() => console.log('View time entry')}
        onApprove={() => console.log('Approve time entry')}
        onReject={() => console.log('Reject time entry')}
      />
    </div>
  )
}
