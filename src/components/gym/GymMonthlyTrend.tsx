import { parseLocalDate } from '../../lib/date'
import { type gymMonthlyStats } from '../../lib/gym'

interface Props {
  months: ReturnType<typeof gymMonthlyStats>
}

export function GymMonthlyTrend({ months }: Props) {
  const plottedMonths = months.filter(month => month.state !== 'future')
  const completeMonths = months.filter(month => month.state === 'complete')
  const previousMonth = completeMonths.at(-2)
  const latestMonth = completeMonths.at(-1)
  const monthChange = previousMonth && latestMonth ? latestMonth.attended - previousMonth.attended : null
  const chartMax = Math.max(1, ...plottedMonths.map(month => month.attended))
  const chartPoint = (index: number, count: number) => `${30 + index * 49},${108 - (count / chartMax) * 78}`
  const completePoints = completeMonths.map((month, index) => chartPoint(index, month.attended)).join(' ')

  return (
    <section className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Monthly gym trend">
      <h2 className="text-[16px] font-semibold text-stone-900">Monthly gym trend</h2>
      <p className="mt-1 text-[12px] text-stone-600">{monthChange === null ? 'Trend starts after two complete months.' : monthChange > 0 ? `Up ${monthChange} day${monthChange === 1 ? '' : 's'} from the previous complete month` : monthChange < 0 ? `Down ${-monthChange} day${monthChange === -1 ? '' : 's'} from the previous complete month` : 'No change from the previous complete month'}</p>
      <div className="mt-3 overflow-x-auto">
        <svg viewBox="0 0 600 145" className="h-36 min-w-[600px] w-full" role="img" aria-label="Line chart of gym days in each recording month">
          <line x1="30" y1="108" x2="569" y2="108" stroke="#d6d3d1" />
          {completeMonths.length > 1 && <polyline points={completePoints} fill="none" stroke="#1e3a5f" strokeWidth="2.5" strokeLinejoin="round" />}
          {plottedMonths.map((month, index) => <g key={month.start}>
            {month.state === 'current' && index > 0 && <line x1={30 + (index - 1) * 49} y1={108 - (plottedMonths[index - 1].attended / chartMax) * 78} x2={30 + index * 49} y2={108 - (month.attended / chartMax) * 78} stroke="#1e3a5f" strokeWidth="2" strokeDasharray="4 4" />}
            <circle cx={30 + index * 49} cy={108 - (month.attended / chartMax) * 78} r="4" fill={month.state === 'current' ? '#b48a42' : '#1e3a5f'} />
            <text x={30 + index * 49} y={100 - (month.attended / chartMax) * 78} textAnchor="middle" fontSize="10" fill="#1e3a5f">{month.attended}</text>
          </g>)}
          {months.map((month, index) => <text key={month.start} x={30 + index * 49} y="130" textAnchor="middle" fontSize="10" fill="#78716c">{parseLocalDate(month.start).toLocaleDateString('en-GB', { month: 'short' })}</text>)}
        </svg>
      </div>
      <p className="text-[11px] text-stone-500">Solid line: complete months. Dashed line: current month so far. Future months are not plotted.</p>
    </section>
  )
}
