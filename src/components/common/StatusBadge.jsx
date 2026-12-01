import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react'

const statusConfig = {
  normal: {
    label: 'Normal',
    icon: CheckCircle2,
    className: 'bg-green-100 text-green-800',
  },
  waspada: {
    label: 'Waspada',
    icon: AlertCircle,
    className: 'bg-amber-100 text-amber-800',
  },
  bahaya: {
    label: 'Bahaya',
    icon: AlertTriangle,
    className: 'bg-red-100 text-red-800',
  },
}

export default function StatusBadge({ status }) {
  const config = statusConfig[
    String(status ?? '').toLowerCase()
  ]

  if (!config) {
    return (
      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
        Belum dinilai
      </span>
    )
  }

  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon className="size-3.5" />
      {config.label}
    </span>
  )
}
