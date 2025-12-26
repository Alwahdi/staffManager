import { ActionMenu } from '../ActionMenu'

export default function ActionMenuExample() {
  return (
    <ActionMenu
      showApproval
      onView={() => console.log('View clicked')}
      onApprove={() => console.log('Approve clicked')}
      onReject={() => console.log('Reject clicked')}
      onDownload={() => console.log('Download clicked')}
    />
  )
}
