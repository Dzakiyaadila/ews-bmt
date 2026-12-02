import { useOrganizationData } from '@/hooks/useOrganizationData'

import { Link } from 'react-router-dom'

import {
  Wallet,
  ReceiptText,
  ChartNoAxesCombined,
  ShieldCheck,
  CalendarDays,
  ArrowRight,
  Plus,
  ClipboardList,
  Eye,
  Info,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'



import {
  formatCurrency,
  formatPercentage,
  formatDate,
} from '@/utils/formatters'

const shortDateFormatter = new Intl.DateTimeFormat(
  'id-ID',
  {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  }
)

function formatShortDate(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return shortDateFormatter.format(date)
}

function SectionLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-green-900"
    >
      {children}
      <ArrowRight className="size-3.5" />
    </Link>
  )
}

function NewMonitoringButton() {
  return (
    <Link
      to="/monitoring/new"
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
    >
      <Plus className="size-[18px]" />
      Input Pemantauan
    </Link>
  )
}

function EmptyDashboard() {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">

      <div className="flex size-16 items-center justify-center rounded-2xl bg-green-50">
        <ClipboardList className="size-8 text-primary" />
      </div>

      <h2 className="mt-5 text-lg font-semibold">
        Belum ada pemantauan
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Tambahkan data pemantauan pertama untuk mulai
        melihat kondisi likuiditas BMT.
      </p>

      <div className="mt-6">
        <NewMonitoringButton />
      </div>

    </div>
  )
}

function LiquidityChart({ data }) {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5">

      {/* Chart header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">

        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Tren Likuiditas
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Perubahan rasio berdasarkan riwayat pemantauan.
          </p>
        </div>

        <SectionLink to="/trends">
          Lihat tren
        </SectionLink>

      </div>

      {/* Chart */}
      <div className="h-[260px] w-full">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 12,
              left: -15,
              bottom: 5,
            }}
          >
            <defs>
              <linearGradient
                id="liquidityGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#16803D"
                  stopOpacity={0.2}
                />

                <stop
                  offset="100%"
                  stopColor="#16803D"
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#E2E8F0"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="label"
              tick={{
                fontSize: 11,
                fill: '#64748B',
              }}
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              minTickGap={16}
            />

            <YAxis
              tick={{
                fontSize: 11,
                fill: '#64748B',
              }}
              tickFormatter={(value) => `${value}%`}
              tickLine={false}
              axisLine={false}
              domain={[0, 'auto']}
              width={58}
            />

            <Tooltip
              formatter={(value) => [
                formatPercentage(value),
                'Rasio Likuiditas',
              ]}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.fullDate || label
              }
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                fontSize: '12px',
                boxShadow:
                  '0 4px 12px rgba(15, 23, 42, 0.06)',
              }}
              labelStyle={{
                fontWeight: 600,
                color: '#0F172A',
              }}
            />

            <Area
              type="linear"
              dataKey="ratio"
              stroke="#16803D"
              strokeWidth={2.5}
              fill="url(#liquidityGradient)"
              connectNulls={false}
              dot={{
                r: 4,
                stroke: '#16803D',
                strokeWidth: 2,
                fill: '#FFFFFF',
              }}
              activeDot={{
                r: 6,
                stroke: '#FFFFFF',
                strokeWidth: 2,
                fill: '#16803D',
              }}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

      {/* Chart legend */}
      <div className="mt-4 flex items-center justify-center gap-2">

        <span className="h-0.5 w-5 rounded-full bg-primary" />

        <span className="text-xs text-muted-foreground">
          Rasio Likuiditas
        </span>

      </div>

    </section>
  )
}

function LatestMonitoring({ record }) {
  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-border bg-white p-5">

      <h2 className="text-base font-semibold text-slate-900">
        Pemantauan Terakhir
      </h2>

      <p className="mt-1 text-xs text-muted-foreground">
        Berdasarkan tanggal pemantauan terbaru.
      </p>

      {/* Date */}
      <div className="mt-5 flex items-center gap-2.5 rounded-lg border border-border bg-slate-50 px-3 py-3">

        <CalendarDays className="size-[18px] shrink-0 text-primary" />

        <span className="text-sm font-medium text-slate-700">
          {formatDate(record.date)}
        </span>

      </div>

      {/* Ratio */}
      <div className="mt-6">

        <p className="text-sm text-muted-foreground">
          Rasio Likuiditas
        </p>

        <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatPercentage(record.liquidityRatio)}
        </p>

      </div>

      {/* Status */}
      <div className="mt-5">

        <p className="mb-2 text-sm text-muted-foreground">
          Status Likuiditas
        </p>

        <StatusBadge status={record.status} />
        <p className="mt-2 text-xs text-muted-foreground">
        Metode penilaian:{' '}
        {record.parameters?.method === 'nominal'
            ? 'Nominal Saldo Prediksi'
            : 'Rasio Likuiditas'}
        </p>

      </div>

      {/* Detail shortcut */}
      <div className="mt-auto pt-6">

        <div className="border-t border-border pt-4">

          <SectionLink to={`/monitoring/${record.id}`}>
            Lihat detail pemantauan
          </SectionLink>

        </div>

      </div>

    </section>
  )
}

function RecentHistory({ records }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-white">

      {/* Section header */}
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">

        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Riwayat Pemantauan Terbaru
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Catatan pemantauan yang telah disimpan.
          </p>
        </div>

        <SectionLink to="/monitoring/history">
          Lihat semua
        </SectionLink>

      </div>

      {/* Table */}
      <div className="overflow-x-auto">

        <table className="w-full min-w-[760px] text-left text-sm">

          <thead className="border-y border-border bg-slate-50">

            <tr className="text-xs font-medium text-slate-500">
              <th className="px-5 py-3 font-medium">
                Tanggal
              </th>

              <th className="px-4 py-3 text-right font-medium">
                Kas Tersedia
              </th>

              <th className="px-4 py-3 text-right font-medium">
                Saldo Prediksi
              </th>

              <th className="px-4 py-3 text-right font-medium">
                Rasio
              </th>

              <th className="px-4 py-3 font-medium">
                Status
              </th>

              <th className="px-5 py-3 text-center font-medium">
                Aksi
              </th>
            </tr>

          </thead>

          <tbody className="divide-y divide-border">

            {records.map((record) => (
              <tr
                key={record.id}
                className="transition-colors hover:bg-slate-50/70"
              >

                <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                  {formatDate(record.date)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums text-slate-700">
                  {formatCurrency(record.cash)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right font-medium tabular-nums text-slate-900">
                  {formatCurrency(record.predictedBalance)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums text-slate-700">
                  {formatPercentage(record.liquidityRatio)}
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <StatusBadge status={record.status} />
                </td>

                <td className="px-5 py-4 text-center">

                  <Link
                    to={`/monitoring/${record.id}`}
                    aria-label={`Lihat detail pemantauan ${formatDate(record.date)}`}
                    title="Lihat detail"
                    className="inline-flex rounded-lg border border-border p-2 text-slate-500 transition-colors hover:border-green-200 hover:bg-green-50 hover:text-primary"
                  >
                    <Eye className="size-4" />
                  </Link>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </section>
  )
}


export default function DashboardPage() {
  const { records: cloudRecords } = useOrganizationData()
  const records = [...cloudRecords].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.createdAt || '').localeCompare(
        a.createdAt || ''
      )
  )

  const latest = records[0]

  const isNominal =
    latest?.parameters?.method === 'nominal'

  const assessmentDescription = isNominal
    ? `Saldo prediksi ${formatCurrency(
        latest.predictedBalance
      )}`
    : `Rasio likuiditas ${formatPercentage(
        latest?.liquidityRatio
      )}`

  const chartData = records
    .slice(0, 6)
    .reverse()
    .map((record) => ({
      label: formatShortDate(record.date),
      fullDate: formatDate(record.date),
      ratio:
        record.liquidityRatio === null
          ? null
          : Number(record.liquidityRatio.toFixed(2)),
    }))


  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
            Dashboard
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Gambaran kondisi likuiditas BMT berdasarkan
            pemantauan terbaru.
          </p>
        </div>

        {latest && <NewMonitoringButton />}

      </div>

      {/* Simulation notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-green-100 bg-green-50/70 px-4 py-3">

        <Info className="mt-0.5 size-4 shrink-0 text-primary" />

        <p className="text-xs leading-relaxed text-green-800">
          Mode prototype. Data keuangan dan parameter
          klasifikasi yang ditampilkan merupakan simulasi
          untuk kebutuhan demonstrasi.
        </p>

      </div>

      {!latest ? (
        <EmptyDashboard />
      ) : (
        <>
          {/* Financial overview */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Kas Tersedia"
              value={formatCurrency(latest.cash)}
              icon={Wallet}
              description="Dana kas awal periode"
            />

            <StatCard
              title="Total Kewajiban"
              value={formatCurrency(latest.totalLiabilities)}
              icon={ReceiptText}
              description="Total pembayaran yang dipantau"
            />

            <StatCard
              title="Saldo Prediksi"
              value={formatCurrency(latest.predictedBalance)}
              icon={ChartNoAxesCombined}
              description="Estimasi saldo akhir periode"
            />

            <StatCard
                title="Status Likuiditas"
                icon={ShieldCheck}
                description={assessmentDescription}
                >
                <StatusBadge status={latest.status} />
                </StatCard>

          </section>

          {/* Chart and latest monitoring */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">

            <LiquidityChart data={chartData} />

            <LatestMonitoring record={latest} />

          </div>

          {/* Recent history */}
          <RecentHistory records={records.slice(0, 3)} />

        </>
      )}

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 text-xs text-muted-foreground">

        <span>
          EWS BMT · Early Warning System
        </span>

        <span>
          Prototype v1.0
        </span>

      </footer>

    </div>
  )
}
