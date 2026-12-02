
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Activity,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  ChartNoAxesCombined,
  RotateCcw,
  Info,
  ClipboardList,
  ArrowRight,
} from 'lucide-react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'

import {
  getMonitoringRecords,
} from '@/data/mockMonitoring'

import {
  getPresetDateRange,
  getTrendRecords,
  getTrendStatistics,
  getStatusDistribution,
  buildTrendChartData,
} from '@/utils/trendAnalytics'

import {
  formatCurrency,
  formatPercentage,
  formatDate,
} from '@/utils/formatters'

const PERIOD_OPTIONS = [
  { value: 'all', label: 'Semua Data' },
  { value: '30', label: '30 Hari' },
  { value: '90', label: '90 Hari' },
  { value: '180', label: '180 Hari' },
  { value: 'custom', label: 'Custom' },
]

const EMPTY_RANGE = {
  startDate: '',
  endDate: '',
}

const AXIS_TICK = {
  fontSize: 11,
  fill: '#64748B',
}

const shortDateFormatter =
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    timeZone: 'Asia/Jakarta',
  })

const compactFormatter =
  new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
  })

function formatShortDate(date) {
  return shortDateFormatter.format(
    new Date(date)
  )
}

function formatChange(value) {
  if (value === null) {
    return 'Perubahan belum tersedia'
  }

  const sign = value > 0 ? '+' : ''

  return (
    sign +
    value.toLocaleString('id-ID', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }) +
    ' poin persentase'
  )
}

function ChartSection({
  title,
  description,
  children,
}) {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5 md:p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      {children}
    </section>
  )
}

function EmptyChart({ message }) {
  return (
    <div className="flex h-[280px] flex-col items-center justify-center gap-3 rounded-lg bg-slate-50 p-6 text-center">

      <ChartNoAxesCombined className="size-8 text-slate-400" />

      <p className="text-sm text-muted-foreground">
        {message}
      </p>

    </div>
  )
}

function TrendTooltip({
  active,
  payload,
  mode,
}) {
  if (!active || !payload?.length) {
    return null
  }

  const record = payload[0].payload

  const isRatio = mode === 'ratio'

  const formatValue = isRatio
    ? formatPercentage
    : formatCurrency

  return (
    <div className="min-w-[200px] rounded-xl border border-border bg-white p-3.5 text-xs shadow-sm">

      <p className="mb-3 font-semibold text-slate-900">
        {formatDate(record.date)}
      </p>

      <div className="space-y-2">

        <div className="flex justify-between gap-4">
          <span className="text-slate-500">
            {isRatio
              ? 'Rasio Likuiditas'
              : 'Saldo Prediksi'}
          </span>

          <span className="font-semibold text-slate-900">
            {formatValue(
              isRatio
                ? record.ratio
                : record.balance
            )}
          </span>
        </div>

        {payload
          .filter((item) =>
            [
              'normalMin',
              'warningMin',
              'nominalNormalMin',
              'nominalWarningMin',
            ].includes(item.dataKey)
          )
          .map((item) => (
            <div
              key={item.dataKey}
              className="flex justify-between gap-4"
            >
              <span className="text-slate-500">
                {item.name}
              </span>

              <span className="font-medium">
                {formatValue(item.value)}
              </span>
            </div>
          ))}

      </div>

      <div className="mt-3 border-t border-border pt-3">

        <StatusBadge status={record.status} />

        <p className="mt-2 text-[11px] text-muted-foreground">
          {record.method === 'nominal'
            ? 'Metode nominal'
            : record.method === 'ratio'
              ? 'Metode rasio'
              : 'Metode tidak tersedia'}
        </p>

      </div>

    </div>
  )
}

function PeriodFilter({
  period,
  range,
  latestDate,
  invalidRange,
  onPeriodChange,
  onRangeChange,
  onReset,
}) {
  return (
    <section className="rounded-xl border border-border bg-white p-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">
          <CalendarDays className="size-4 text-primary" />

          <h2 className="text-sm font-semibold">
            Periode Pemantauan
          </h2>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={
            period === 'all' &&
            !range.startDate &&
            !range.endDate
          }
          onClick={onReset}
        >
          <RotateCcw className="size-3.5" />
          Reset
        </Button>

      </div>

      <div className="mt-4 flex flex-wrap gap-2">

        {PERIOD_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={period === option.value}
            onClick={() =>
              onPeriodChange(option.value)
            }
            className={`
              rounded-lg border px-4 py-2
              text-xs font-medium transition-colors
              ${
                period === option.value
                  ? 'border-green-200 bg-green-50 text-green-800'
                  : 'border-border text-slate-600 hover:bg-slate-50'
              }
            `}
          >
            {option.label}
          </button>
        ))}

      </div>

      {period === 'custom' && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          <div className="space-y-2">

            <Label htmlFor="trend-start-date">
              Tanggal Mulai
            </Label>

            <Input
              id="trend-start-date"
              type="date"
              value={range.startDate}
              aria-invalid={invalidRange}
              onChange={(event) =>
                onRangeChange(
                  'startDate',
                  event.target.value
                )
              }
            />

          </div>

          <div className="space-y-2">

            <Label htmlFor="trend-end-date">
              Tanggal Akhir
            </Label>

            <Input
              id="trend-end-date"
              type="date"
              value={range.endDate}
              aria-invalid={invalidRange}
              onChange={(event) =>
                onRangeChange(
                  'endDate',
                  event.target.value
                )
              }
            />

          </div>

        </div>
      )}

      {invalidRange ? (
        <p
          role="alert"
          className="mt-3 text-xs text-red-600"
        >
          Tanggal mulai tidak boleh melebihi
          tanggal akhir.
        </p>
      ) : (
        <div className="mt-4 space-y-1 text-xs leading-relaxed text-muted-foreground">

          <p>
            {range.startDate
              ? formatDate(range.startDate)
              : 'Awal riwayat'}
            {' — '}
            {range.endDate
              ? formatDate(range.endDate)
              : 'Akhir riwayat'}
          </p>

          {latestDate && (
            <p>
              Periode cepat dihitung dari tanggal
              pemantauan terbaru:
              {' '}
              {formatDate(latestDate)}.
            </p>
          )}

        </div>
      )}

    </section>
  )
}

function RatioTrendChart({ data }) {
  const hasRatio = data.some(
    (item) => item.ratio !== null
  )

  const hasThresholds = data.some(
    (item) =>
      item.normalMin !== null ||
      item.warningMin !== null
  )

  return (
    <ChartSection
      title="Grafik Tren Rasio Likuiditas"
      description="Perubahan rasio dan batas klasifikasi berdasarkan catatan historis."
    >

      {!hasRatio ? (
        <EmptyChart message="Tidak ada rasio likuiditas yang dapat ditampilkan." />
      ) : (
        <div className="h-[330px] w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 16,
                left: 0,
                bottom: 10,
              }}
            >

              <CartesianGrid
                vertical={false}
                stroke="#E2E8F0"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="index"
                tickFormatter={(index) =>
                  formatShortDate(data[index].date)
                }
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                minTickGap={24}
              />

              <YAxis
                domain={[0, 'auto']}
                tickFormatter={(value) =>
                  `${value}%`
                }
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                width={65}
              />

              <Tooltip
                content={<TrendTooltip mode="ratio" />}
              />

              <Legend
                wrapperStyle={{
                  fontSize: 12,
                  paddingTop: 12,
                }}
              />

              <Line
                type="linear"
                dataKey="ratio"
                name="Rasio Likuiditas"
                stroke="#16803D"
                strokeWidth={2.5}
                connectNulls={false}
                dot={{
                  r: 4,
                  fill: '#FFFFFF',
                  strokeWidth: 2,
                }}
                activeDot={{ r: 6 }}
              />

              {hasThresholds && (
                <>
                  <Line
                    type="stepAfter"
                    dataKey="normalMin"
                    name="Batas Normal Historis"
                    stroke="#86A98B"
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                    connectNulls={false}
                    dot={{ r: 2 }}
                  />

                  <Line
                    type="stepAfter"
                    dataKey="warningMin"
                    name="Batas Waspada Historis"
                    stroke="#D97706"
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                    connectNulls={false}
                    dot={{ r: 2 }}
                  />
                </>
              )}

            </LineChart>
          </ResponsiveContainer>

        </div>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3">

        <Info className="mt-0.5 size-4 shrink-0 text-slate-400" />

        <p className="text-xs leading-relaxed text-slate-600">
          Setiap titik mewakili satu pemantauan.
          Jarak horizontal antarcatatan dibuat sama.
          Garis batas mengikuti parameter historis
          yang menggunakan metode rasio, bukan
          parameter aktif saat ini.
        </p>

      </div>

    </ChartSection>
  )
}

function BalanceTrendChart({ data }) {
  const hasBalance = data.some(
    (item) => item.balance !== null
  )

  return (
    <ChartSection
      title="Grafik Saldo Prediksi"
      description="Estimasi saldo akhir setelah penerimaan dan kewajiban pada setiap pemantauan."
    >

      {!hasBalance ? (
        <EmptyChart message="Tidak ada saldo prediksi yang tersedia." />
      ) : (
        <div className="h-[300px] w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={data}
              margin={{
                top: 10,
                right: 16,
                left: 0,
                bottom: 10,
              }}
            >

              <CartesianGrid
                vertical={false}
                stroke="#E2E8F0"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="index"
                tickFormatter={(index) =>
                  formatShortDate(data[index].date)
                }
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                minTickGap={24}
              />

              <YAxis
                tick={AXIS_TICK}
                tickFormatter={(value) =>
                  compactFormatter.format(value)
                }
                tickLine={false}
                axisLine={false}
                width={65}
              />

              <Tooltip
                cursor={{
                  fill: '#F1F5F9',
                }}
                content={<TrendTooltip mode="nominal" />}
              />

              <ReferenceLine
                y={0}
                stroke="#94A3B8"
              />

              <Bar
                dataKey="balance"
                name="Saldo Prediksi"
                maxBarSize={45}
                radius={[5, 5, 0, 0]}
              >
                {data.map((item) => (
                  <Cell
                    key={item.id}
                    fill={
                      item.balance < 0
                        ? '#DC2626'
                        : '#16803D'
                    }
                  />
                ))}
              </Bar>

            </BarChart>
          </ResponsiveContainer>

        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Satuan grafik adalah rupiah. Batang merah
        menunjukkan saldo negatif, bukan otomatis
        status Bahaya. Saldo prediksi bukan saldo
        aktual yang telah direalisasikan.
      </p>

    </ChartSection>
  )
}

function StatusDistribution({ data, total }) {
  const chartData = data.filter(
    (item) => item.count > 0
  )

  return (
    <ChartSection
      title="Distribusi Status Historis"
      description="Jumlah pemantauan pada setiap kategori berdasarkan status yang tersimpan."
    >

      <div className="grid items-center gap-5 lg:grid-cols-2">

        <div className="relative h-[240px] w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <PieChart>

              <Pie
                data={chartData}
                dataKey="count"
                nameKey="label"
                innerRadius="55%"
                outerRadius="78%"
                paddingAngle={
                  chartData.length > 1 ? 3 : 0
                }
                stroke="none"
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.status}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  `${value} pemantauan`,
                  name,
                ]}
                contentStyle={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />

            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

            <p className="text-3xl font-semibold tabular-nums">
              {total}
            </p>

            <p className="text-xs text-muted-foreground">
              Pemantauan
            </p>

          </div>

        </div>

        <div className="space-y-5">

          {data.map((item) => (
            <div
              key={item.status}
              className="space-y-2"
            >

              <div className="flex items-center justify-between gap-3 text-xs">

                <div className="flex items-center gap-2">

                  <span
                    className="size-2.5 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="font-medium">
                    {item.label}
                  </span>

                </div>

                <span className="tabular-nums text-slate-600">
                  {item.count}
                  {' ('}
                  {item.percentage.toLocaleString(
                    'id-ID',
                    {
                      maximumFractionDigits: 1,
                    }
                  )}
                  {'%)'}
                </span>

              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: item.color,
                  }}
                />

              </div>

            </div>
          ))}

        </div>

      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        Distribusi dapat mencakup metode dan
        parameter penilaian yang berbeda.
        Status tidak dihitung ulang.
      </p>

    </ChartSection>
  )
}

function EmptyTrends({
  hasRecords,
  onReset,
}) {
  return (
    <section className="flex min-h-[350px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white p-8 text-center">

      <div className="flex size-14 items-center justify-center rounded-xl bg-green-50">
        <ClipboardList className="size-7 text-primary" />
      </div>

      <h2 className="mt-5 text-base font-semibold">
        {hasRecords
          ? 'Tidak ada data pada periode ini'
          : 'Belum ada data pemantauan'}
      </h2>

      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {hasRecords
          ? 'Ubah rentang tanggal atau reset filter untuk melihat tren.'
          : 'Tambahkan data pemantauan untuk mulai melihat perkembangan likuiditas.'}
      </p>

      <div className="mt-5">

        {hasRecords ? (
          <Button
            variant="outline"
            onClick={onReset}
          >
            Reset Filter
          </Button>
        ) : (
          <Link
            to="/monitoring/new"
            className="inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white"
          >
            Input Pemantauan
          </Link>
        )}

      </div>

    </section>
  )
}

export default function TrendsPage() {
  const [records] = useState(
    getMonitoringRecords
  )

  const [period, setPeriod] = useState('all')

  const [range, setRange] = useState({
    ...EMPTY_RANGE,
  })

  const latestDate =
    getTrendStatistics(records).latestRecord?.date

  const invalidRange =
    Boolean(range.startDate) &&
    Boolean(range.endDate) &&
    range.startDate > range.endDate

  const filteredRecords = getTrendRecords(
    records,
    range
  )

  const stats = getTrendStatistics(
    filteredRecords
  )

  const chartData = buildTrendChartData(
    filteredRecords
  )

  const distribution = getStatusDistribution(
    filteredRecords
  )

  function handlePeriodChange(value) {
    setPeriod(value)

    if (value === 'all') {
      setRange({ ...EMPTY_RANGE })
    } else if (value !== 'custom') {
      setRange(
        getPresetDateRange(
          records,
          Number(value)
        )
      )
    }
  }

  function handleRangeChange(name, value) {
    setRange((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleReset() {
    setPeriod('all')
    setRange({ ...EMPTY_RANGE })
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
            Tren Likuiditas
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Pantau perkembangan kondisi likuiditas
            BMT dari waktu ke waktu.
          </p>
        </div>

        <Link
          to="/monitoring/history"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Lihat Riwayat
          <ArrowRight className="size-4" />
        </Link>

      </div>

      {/* Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-green-100 bg-green-50/70 px-4 py-3">

        <Info className="mt-0.5 size-4 shrink-0 text-primary" />

        <p className="text-xs leading-relaxed text-green-800">
          Grafik menggunakan data historis yang
          tersimpan. Analisis ini merupakan
          simulasi prototype, bukan prediksi
          kondisi likuiditas masa depan.
        </p>

      </div>

      <PeriodFilter
        period={period}
        range={range}
        latestDate={latestDate}
        invalidRange={invalidRange}
        onPeriodChange={handlePeriodChange}
        onRangeChange={handleRangeChange}
        onReset={handleReset}
      />

      {invalidRange ? (
        <section className="rounded-xl border border-red-100 bg-red-50 p-6 text-center text-sm text-red-700">
          Perbaiki rentang tanggal untuk
          menampilkan analisis tren.
        </section>
      ) : filteredRecords.length === 0 ? (
        <EmptyTrends
          hasRecords={records.length > 0}
          onReset={handleReset}
        />
      ) : (
        <>

          {/* Data summary */}
          <div className="flex flex-wrap items-center justify-between gap-2">

            <h2 className="text-sm font-semibold text-slate-800">
              Ringkasan Periode
            </h2>

            <p className="text-xs text-muted-foreground">
              {stats.totalRecords} pemantauan
              {' · '}
              {stats.validRatioCount} rasio valid
            </p>

          </div>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Rasio Terbaru"
              icon={ChartNoAxesCombined}
              description={
                formatDate(stats.latestRecord?.date)
              }
            >
              <div>

                <p className="text-xl font-semibold tabular-nums xl:text-[23px]">
                  {formatPercentage(stats.latestRatio)}
                </p>

                <p
                  className={`
                    mt-1 text-[11px] font-medium
                    ${
                      stats.change === null ||
                      stats.change === 0
                        ? 'text-slate-500'
                        : stats.change > 0
                          ? 'text-green-700'
                          : 'text-red-700'
                    }
                  `}
                >
                  {formatChange(stats.change)}
                </p>

              </div>
            </StatCard>

            <StatCard
              title="Rasio Tertinggi"
              value={formatPercentage(
                stats.highest?.liquidityRatio
              )}
              icon={TrendingUp}
              description={
                stats.highest
                  ? formatDate(stats.highest.date)
                  : 'Data tidak tersedia'
              }
            />

            <StatCard
              title="Rasio Terendah"
              value={formatPercentage(
                stats.lowest?.liquidityRatio
              )}
              icon={TrendingDown}
              description={
                stats.lowest
                  ? formatDate(stats.lowest.date)
                  : 'Data tidak tersedia'
              }
            />

            <StatCard
              title="Rata-rata Rasio"
              value={formatPercentage(
                stats.average
              )}
              icon={Activity}
              description={
                `${stats.validRatioCount} pemantauan valid`
              }
            />

          </section>

          <RatioTrendChart data={chartData} />

          <BalanceTrendChart data={chartData} />

          <StatusDistribution
            data={distribution}
            total={stats.totalRecords}
          />

          {/* Latest record shortcut */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white p-5">

            <div className="space-y-2">

              <h2 className="text-sm font-semibold">
                Pemantauan Terakhir dalam Periode
              </h2>

              <div className="flex flex-wrap items-center gap-3">

                <p className="text-sm text-muted-foreground">
                  {formatDate(
                    stats.latestRecord.date
                  )}
                </p>

                <StatusBadge
                  status={stats.latestRecord.status}
                />

              </div>

            </div>

            <Link
              to={
                `/monitoring/${stats.latestRecord.id}`
              }
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-green-900"
            >
              Lihat Detail
              <ArrowRight className="size-4" />
            </Link>

          </section>

        </>
      )}

    </div>
  )
}
