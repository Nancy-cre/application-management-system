import type { ApplicationStatus } from '../types/application'

interface Props {
  status: ApplicationStatus
}

const statusClassMap: Record<ApplicationStatus, string> = {
  申請中: 'status-badge--pending',
  承認済: 'status-badge--approved',
  差戻し: 'status-badge--rejected',
}

function StatusBadge({ status }: Props) {
  return (
    <span className={`status-badge ${statusClassMap[status]}`}>
      {status}
    </span>
  )
}

export default StatusBadge
