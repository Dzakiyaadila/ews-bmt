
import {
  Card,
  CardContent,
} from '@/components/ui/card'

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  children,
}) {
  return (
    <Card className="min-w-0 gap-0 rounded-xl border-border bg-white py-0 shadow-none">

      <CardContent className="p-5">

        {/* Card label */}
        <div className="flex items-center gap-2.5">

          {Icon && (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-50">
              <Icon className="size-[18px] text-primary" />
            </div>
          )}

          <span className="text-sm font-medium text-slate-600">
            {title}
          </span>

        </div>

        {/* Main value */}
        <div className="mt-5 flex min-h-9 items-center">

          {children || (
            <p className="break-words text-xl font-semibold tracking-tight text-slate-900 tabular-nums xl:text-[23px]">
              {value}
            </p>
          )}

        </div>

        {/* Supporting information */}
        {description && (
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}

      </CardContent>

    </Card>
  )
}
