
import {
  ShieldCheck,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import StatusBadge from '@/components/common/StatusBadge'

import {
  formatCurrency,
  formatPercentage,
  formatDate,
} from '@/utils/formatters'

export default function App() {
  const stats = [
    {
      label: 'Kas Tersedia',
      value: 25000000,
      icon: Wallet,
    },
    {
      label: 'Total Penerimaan',
      value: 10000000,
      icon: ArrowDownLeft,
    },
    {
      label: 'Total Kewajiban',
      value: 20000000,
      icon: ArrowUpRight,
    },
  ]

  return (
    <main className="min-h-screen bg-background p-6 md:p-12">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="size-7" />
          </div>

          <div>
            <h1 className="text-xl font-semibold">
              EWS Likuiditas BMT
            </h1>

            <p className="text-sm text-muted-foreground">
              Early Warning System
            </p>
          </div>
        </div>

        {/* Heading */}
        <section className="space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight">
            Design System
          </h2>

          <p className="text-muted-foreground">
            EWS BMT — Frontend Foundation
          </p>
        </section>

        {/* Summary Cards */}
        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <Card
                key={stat.label}
                className="border-border bg-card shadow-none"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {stat.label}
                    </span>

                    <div className="rounded-lg bg-green-50 p-2.5">
                      <Icon className="size-5 text-primary" />
                    </div>
                  </div>

                  <p className="text-2xl font-semibold tabular-nums tracking-tight">
                    {formatCurrency(stat.value)}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </section>

        {/* Status Badges */}
        <Card className="shadow-none">
          <CardContent className="space-y-4 p-6">
            <h3 className="text-lg font-semibold">
              Status Indicators
            </h3>

            <div className="flex flex-wrap gap-3">
              <StatusBadge status="normal" />
              <StatusBadge status="waspada" />
              <StatusBadge status="bahaya" />
              <StatusBadge />
            </div>
          </CardContent>
        </Card>

        {/* Formatting */}
        <Card className="shadow-none">
          <CardContent className="space-y-4 p-6">
            <h3 className="text-lg font-semibold">
              Data Formatting
            </h3>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  Currency
                </p>
                <p className="mt-1 font-semibold">
                  {formatCurrency(15000000)}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Percentage
                </p>
                <p className="mt-1 font-semibold">
                  {formatPercentage(125.5)}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Date
                </p>
                <p className="mt-1 font-semibold">
                  {formatDate('2026-12-01')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Buttons */}
        <Card className="shadow-none">
          <CardContent className="space-y-4 p-6">
            <h3 className="text-lg font-semibold">
              Buttons
            </h3>

            <div className="flex flex-wrap gap-3">
              <Button onClick={() => alert('Primary button')}>
                Simpan Pemantauan
              </Button>

              <Button
                variant="outline"
                onClick={() => alert('Secondary button')}
              >
                Batal
              </Button>

              <Button disabled>
                Disabled
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          EWS BMT · Design System v1.0
        </p>

      </div>
    </main>
  )
}
