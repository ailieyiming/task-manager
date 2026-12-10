import { parseLocalDate } from '../../lib/date'
import { type gymMonthlyStats } from '../../lib/gym'

interface Props {
  months: ReturnType<typeof gymMonthlyStats>
  attended: number
  elapsed: number
}

const rate = (attended: number, elapsed: number) => elapsed === 0 ? 0 : (attended / elapsed) * 100
const chartY = (percent: number) => 110 - percent * 0.8

export function GymMonthlyTrend({ months, attended, elapsed }: Props) {
  const plottedMonths = months.filter(month => month.state !== 'future')
  const completeMonths = months.filter(month => month.state === 'complete')
  const previousMonth = completeMonths.at(-2)
  const latestMonth = completeMonths.at(-1)
  const monthChange = previousMonth && latestMonth
    ? Math.round(rate(latestMonth.attended, latestMonth.elapsed) - rate(previousMonth.attended, previousMonth.elapsed))
    : null
  const overallRate = rate(attended, elapsed)
  const belowGoalMonths = plottedMonths.filter(month => rate(month.attended, month.elapsed) < 50)
  const completePoints = completeMonths.map((month, index) => `${30 + index * 49},${chartY(rate(month.attended, month.elapsed))}`).join(' ')

  return (
    <section className="overflow-hidden rounded-3xl bg-[#1e3a5f] p-5 text-white shadow-[0_12px_28px_rgba(30,58,95,0.16)]" aria-label="Monthly gym trend">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a8c5d5]">Your momentum</p>
          <h2 className="mt-1 text-[21px] font-semibold tracking-tight">Monthly gym trend</h2>
        </div>
        <span className="shrink-0 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[12px] font-semibold">Goal 50%</span>
      </div>
      <div className="mt-4 flex items-end gap-3">
        <p className="text-[42px] font-bold leading-none tabular-nums">{Math.trunc(overallRate)}%</p>
        <p className="pb-1 text-[12px] text-[#c8d9e5]">{attended} gym days / {elapsed} days so far</p>
      </div>
      <p className={`mt-2 text-[13px] font-medium ${elapsed > 0 && overallRate < 50 ? 'text-[#ffe0a6]' : 'text-[#bce8d6]'}`}>
        {elapsed === 0 ? 'Your 50% goal starts on 5 Oct 2026.' : overallRate < 50 ? 'Below the 50% goal. Work harder—you can do it.' : 'At or above your 50% goal. Keep going.'}
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl bg-white/10 px-1 py-2">
        <svg viewBox="0 0 600 150" className="h-36 min-w-[600px] w-full" role="img" aria-label="Monthly gym attendance rates, with a 50 percent target line and gym-day counts">
          <line x1="30" y1="110" x2="569" y2="110" stroke="#8199ad" />
          <line x1="30" y1={chartY(50)} x2="569" y2={chartY(50)} stroke="#f2c879" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="563" y={chartY(50) - 5} textAnchor="end" fontSize="10" fill="#ffe0a6">50% goal</text>
          {completeMonths.length > 1 && <polyline points={completePoints} fill="none" stroke="#a8e0d0" strokeWidth="3" strokeLinejoin="round" />}
          {plottedMonths.map((month, index) => {
            const y = chartY(rate(month.attended, month.elapsed))
            const previous = plottedMonths[index - 1]
            return <g key={month.start}>
              {month.state === 'current' && previous && <line x1={30 + (index - 1) * 49} y1={chartY(rate(previous.attended, previous.elapsed))} x2={30 + index * 49} y2={y} stroke="#a8e0d0" strokeWidth="2" strokeDasharray="4 4" />}
              <circle cx={30 + index * 49} cy={y} r="4.5" fill={rate(month.attended, month.elapsed) < 50 ? '#f2c879' : '#a8e0d0'} />
              <text x={30 + index * 49} y={Math.max(13, y - 10)} textAnchor="middle" fontSize="10" fontWeight="600" fill="#ffffff">{month.attended}d</text>
            </g>
          })}
          {months.map((month, index) => <text key={month.start} x={30 + index * 49} y="137" textAnchor="middle" fontSize="10" fill="#c8d9e5">{parseLocalDate(month.start).toLocaleDateString('en-GB', { month: 'short' })}</text>)}
        </svg>
      </div>
      {belowGoalMonths.length > 0 && <p className="mt-2 text-[11px] text-[#ffe0a6]">Below 50%: {belowGoalMonths.map(month => parseLocalDate(month.start).toLocaleDateString('en-GB', { month: 'short' })).join(', ')}.</p>}
      <p className="mt-2 text-[11px] text-[#c8d9e5]">
        {monthChange === null ? 'The trend starts after two complete months.' : monthChange > 0 ? `Last complete month: up ${monthChange} percentage points.` : monthChange < 0 ? `Last complete month: down ${-monthChange} percentage points.` : 'Last two complete months: no change.'}
        {' '}The dotted point is this month so far.
      </p>
    </section>
  )
}
