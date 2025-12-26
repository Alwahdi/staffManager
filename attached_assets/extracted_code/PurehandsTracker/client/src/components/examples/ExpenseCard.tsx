import { ExpenseCard } from '../ExpenseCard'

export default function ExpenseCardExample() {
  return (
    <div className="max-w-md">
      <ExpenseCard
        id="1"
        date={new Date()}
        amount={245.50}
        description="Marketing materials for community event"
        paymentMethod="Cash"
        status="pending"
        employeeName="Fatima Ahmed"
        hasAttachments
        showActions
        onView={() => console.log('View expense')}
        onApprove={() => console.log('Approve expense')}
        onReject={() => console.log('Reject expense')}
      />
    </div>
  )
}
