import { useEffect, useMemo, useRef, useState } from 'react'
import { PieChart as PieChartIcon } from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import {
  formatCompactRupiah,
  formatRupiah,
  formatShortLabelRupiah,
} from '../utils/format'

export const DONUT_PALETTE = [
  '#9B72F2', // Lavender / Ungu Utama
  '#38A3F1', // Soft Blue
  '#E0569C', // Berry Pink
  '#4BB587', // Soft Emerald
  '#F2994A', // Warm Peach
  '#6C63FF', // Indigo
] as const

export interface DonutChartDatum {
  name: string
  value: number
  color?: string
}

export interface FinanceDonutChartProps {
  title: string
  centerValue: number
  centerLabel: string
  data: DonutChartDatum[]
  emptyMessage?: string
  badge?: string
  badgeTone?: 'lavender' | 'danger' | 'mint'
  centerValueTone?: 'default' | 'danger'
  className?: string
}

interface NormalizedDatum {
  name: string
  value: number
  color: string
  percentage: number
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{
    payload?: NormalizedDatum
  }>
}

function CustomDonutTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0]?.payload
  if (!item) return null

  return (
    <div className="rounded-2xl bg-white border-[1.5px] border-[#1B264F]/15 shadow-[0_6px_0_rgba(27,38,79,0.08)] px-3.5 py-2.5 text-xs pointer-events-none">
      <div className="flex items-center gap-2">
        <span
          className="w-2.5 h-2.5 rounded-sm shrink-0"
          style={{ backgroundColor: item.color }}
        />
        <span className="font-bold text-[#1B264F]">{item.name}</span>
      </div>
      <div className="mt-1 flex items-baseline gap-2 pl-4.5">
        <span className="font-display font-extrabold text-[#1B264F] tabular-nums">
          {formatRupiah(item.value)}
        </span>
        <span className="font-bold text-[#525D7A] tabular-nums">
          ({item.percentage}%)
        </span>
      </div>
    </div>
  )
}

interface OuterLabelRenderProps {
  cx?: number
  cy?: number
  midAngle?: number
  outerRadius?: number
  value?: number
  percent?: number
  name?: string
}

const RADIAN = Math.PI / 180

const BADGE_CLASSES: Record<NonNullable<FinanceDonutChartProps['badgeTone']>, string> = {
  lavender: 'bg-[#E9D8FD] text-[#1B264F] border-[#1B264F]/10',
  danger: 'bg-[#FFE5E5] text-[#9B2226] border-[#9B2226]/15',
  mint: 'bg-[#D8F3DC] text-[#1B4332] border-[#1B4332]/15',
}

export function FinanceDonutChart({
  title,
  centerValue,
  centerLabel,
  data,
  emptyMessage = 'Belum ada data',
  badge,
  badgeTone = 'lavender',
  centerValueTone = 'default',
  className = '',
}: FinanceDonutChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateWidth = () => setContainerWidth(el.clientWidth)
    updateWidth()

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth)
      return () => window.removeEventListener('resize', updateWidth)
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width)
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const chartData = useMemo<NormalizedDatum[]>(() => {
    const positive = data.filter(
      (item) => Number.isFinite(item.value) && item.value > 0,
    )
    const total = positive.reduce((sum, item) => sum + item.value, 0)
    if (total <= 0) return []

    return positive.map((item, idx) => ({
      name: item.name,
      value: item.value,
      color: item.color ?? DONUT_PALETTE[idx % DONUT_PALETTE.length],
      percentage: Math.round((item.value / total) * 100),
    }))
  }, [data])

  const isEmpty = chartData.length === 0
  const showOuterLabels = !isEmpty && containerWidth >= 380

  const labeledNames = useMemo(() => {
    const eligible = [...chartData]
      .filter((item) => item.percentage >= 12)
      .sort((a, b) => b.value - a.value)
      .slice(0, 4)
    return new Set(eligible.map((item) => item.name))
  }, [chartData])

  const renderOuterLabel = (props: OuterLabelRenderProps) => {
    const {
      cx = 0,
      cy = 0,
      midAngle = 0,
      outerRadius = 0,
      value = 0,
      percent = 0,
      name = '',
    } = props

    if (!labeledNames.has(name) || percent < 0.12) return null

    const sin = Math.sin(-RADIAN * midAngle)
    const cos = Math.cos(-RADIAN * midAngle)
    const sx = cx + (outerRadius + 4) * cos
    const sy = cy + (outerRadius + 4) * sin
    const mx = cx + (outerRadius + 16) * cos
    const my = cy + (outerRadius + 16) * sin
    const ex = mx + (cos >= 0 ? 1 : -1) * 12
    const ey = my
    const textAnchor = cos >= 0 ? 'start' : 'end'
    const labelText = `${formatShortLabelRupiah(value)} (${Math.round(percent * 100)}%)`

    return (
      <g>
        <polyline
          points={`${sx},${sy} ${mx},${my} ${ex},${ey}`}
          fill="none"
          stroke="#1B264F"
          strokeOpacity={0.35}
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={sx} cy={sy} r={2} fill="#1B264F" fillOpacity={0.45} />
        <text
          x={ex + (cos >= 0 ? 5 : -5)}
          y={ey + 3.5}
          textAnchor={textAnchor}
          fill="#1B264F"
          fontSize={11}
          fontWeight={700}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {labelText}
        </text>
      </g>
    )
  }

  return (
    <article className={`bento-card p-6 flex flex-col justify-between ${className}`}>
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#1B264F]/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#F4EEFF] border-[1.5px] border-[#1B264F]/10 flex items-center justify-center shrink-0">
            <PieChartIcon className="w-4 h-4 text-[#1B264F]" strokeWidth={2.2} />
          </span>
          <h3 className="text-base font-display font-extrabold text-[#1B264F] truncate">
            {title}
          </h3>
        </div>

        {badge && (
          <span
            className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${BADGE_CLASSES[badgeTone]}`}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Donut Chart Area */}
      <div ref={containerRef} className="relative mt-4 w-full h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart
            margin={
              showOuterLabels
                ? { top: 18, right: 72, bottom: 18, left: 72 }
                : { top: 8, right: 8, bottom: 8, left: 8 }
            }
          >
            {isEmpty ? (
              <Pie
                data={[{ name: 'Kosong', value: 1 }]}
                dataKey="value"
                innerRadius="68%"
                outerRadius="82%"
                paddingAngle={0}
                stroke="none"
                isAnimationActive={false}
              >
                <Cell fill="#E9D8FD" />
              </Pie>
            ) : (
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="68%"
                outerRadius="82%"
                paddingAngle={chartData.length > 1 ? 2 : 0}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                labelLine={false}
                label={showOuterLabels ? renderOuterLabel : false}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            )}

            {!isEmpty && (
              <Tooltip
                content={<CustomDonutTooltip />}
                wrapperStyle={{ zIndex: 20, outline: 'none' }}
              />
            )}
          </RechartsPieChart>
        </ResponsiveContainer>

        {/* Center Summary Text */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-12">
          <p
            className={`font-display font-extrabold text-xl sm:text-2xl leading-tight tabular-nums ${
              isEmpty
                ? 'text-[#1B264F]/70'
                : centerValueTone === 'danger'
                  ? 'text-[#9B2226]'
                  : 'text-[#1B264F]'
            }`}
          >
            {isEmpty ? 'Rp0' : formatCompactRupiah(centerValue)}
          </p>
          <p className="text-[11px] sm:text-xs font-medium text-[#525D7A] mt-0.5 leading-tight">
            {isEmpty ? emptyMessage : centerLabel}
          </p>
        </div>
      </div>

      {/* Bottom 2-Column Legend */}
      {isEmpty ? (
        <p className="pt-4 mt-2 border-t border-[#1B264F]/10 text-xs font-medium text-[#525D7A] text-center">
          {emptyMessage} untuk ditampilkan
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-4 mt-2 border-t border-[#1B264F]/10">
          {chartData.map((item) => (
            <li
              key={item.name}
              className="flex items-center justify-between gap-2 min-w-0"
              title={`${item.name}: ${formatRupiah(item.value)} (${item.percentage}%)`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-semibold text-[#1B264F] truncate">
                  {item.name}
                </span>
              </span>
              <span className="text-[11px] font-bold text-[#525D7A] tabular-nums shrink-0">
                {item.percentage}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
