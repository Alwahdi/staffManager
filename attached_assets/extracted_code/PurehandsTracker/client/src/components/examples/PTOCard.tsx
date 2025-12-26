import { PTOCard } from '../PTOCard'

export default function PTOCardExample() {
  const startDate = new Date(2025, 11, 15)
  const endDate = new Date(2025, 11, 20)
  
  return (
    <div className="max-w-md">
      <PTOCard
        id="1"
        startDate={startDate}
        endDate={endDate}
        leaveType="Vacation"
        status="pending"
        employeeName="Omar Ibrahim"
        duration={5}
        showActions
        onView={() => console.log('View PTO request')}
        onApprove={() => console.log('Approve PTO request')}
        onReject={() => console.log('Reject PTO request')}
      />
    </div>
  )
}
