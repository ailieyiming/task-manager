import { useEffect, useState } from 'react'
import { Check, ChevronDown, Dumbbell, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { formatDisplay, localToday, parseLocalDate } from '../lib/date'
import { canCheckIn, GYM_END, GYM_START, gymAttendancePercent, gymMonthlyStats, gymYearStats, isAttendedGymStatus, type GymExercise, type GymStatus } from '../lib/gym'
import { useGymStore } from '../store/gym'
import { refreshGymSync } from '../lib/gymSync'
import { GymExerciseForm } from '../components/gym/GymExerciseForm'
import { GymWeeklyMetricsForm } from '../components/gym/GymWeeklyMetricsForm'
import { GYM_CYCLE_ONE, GYM_WEEKLY_GOAL, GYM_WEEKLY_ITEMS, gymWeekDates, gymWeekStart } from '../lib/gymPlan'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const choices: { status: GymStatus; label: string; active: string }[] = [
  { status: 'cardio', label: 'Cardio', active: 'bg-[#b48a42] border-[#b48a42] text-white' },
  { status: 'muscle', label: 'Muscle', active: 'bg-[#1a4731] border-[#1a4731] text-white' },
  { status: 'pilates', label: 'Pilates & yoga', active: 'bg-[#1e3a5f] border-[#1e3a5f] text-white' },
  { status: 'swimming', label: 'Swimming', active: 'bg-cyan-700 border-cyan-700 text-white' },
  { status: 'shower', label: 'Shower', active: 'bg-slate-600 border-slate-600 text-white' },
  { status: 'missed', label: "Didn't go", active: 'bg-stone-500 border-stone-500 text-white' },
]

const statusLabel = (status: GymStatus | undefined) => choices.find(choice => choice.status === status)?.label ?? (status ? status[0].toUpperCase() + status.slice(1) : 'Not recorded')
const statusColor = (status: GymStatus | undefined) => status === 'cardio' || status === 'relax' ? 'bg-[#b48a42]' : status === 'muscle' || status === 'full' ? 'bg-[#1a4731]' : status === 'pilates' || status === 'other' ? 'bg-[#1e3a5f]' : status === 'swimming' ? 'bg-cyan-700' : status === 'shower' ? 'bg-slate-600' : 'bg-stone-400'

export function GymPage() {
  const { checkIns, workouts, weeklyMetrics, weeklyChecklist, hasHydrated, setCheckIn, clearCheckIn, saveExercise, deleteExercise, saveWeeklyMetrics, toggleWeeklyItem } = useGymStore()
  const [today, setToday] = useState(localToday)
  const initialDate = today < GYM_START ? GYM_START : today > GYM_END ? GYM_END : today
  const [selectedDate, setSelectedDate] = useState(initialDate)
  const [exerciseFormOpen, setExerciseFormOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState<GymExercise | null>(null)

  useEffect(() => {
    const refreshDate = () => {
      if (document.visibilityState !== 'visible') return
      const next = localToday()
      if (next !== today) {
        setToday(next)
        setSelectedDate(next < GYM_START ? GYM_START : next > GYM_END ? GYM_END : next)
      }
    }
    document.addEventListener('visibilitychange', refreshDate)
    return () => document.removeEventListener('visibilitychange', refreshDate)
  }, [today])

  const stats = gymYearStats(checkIns, today)
  const months = gymMonthlyStats(checkIns, today)
  const plottedMonths = months.filter(month => month.state !== 'future')
  const completeMonths = months.filter(month => month.state === 'complete')
  const previousMonth = completeMonths.at(-2)
  const latestMonth = completeMonths.at(-1)
  const monthChange = previousMonth && latestMonth ? latestMonth.attended - previousMonth.attended : null
  const chartMax = Math.max(1, ...plottedMonths.map(month => month.attended))
  const chartPoint = (index: number, count: number) => `${30 + index * 49},${108 - (count / chartMax) * 78}`
  const completePoints = completeMonths.map((month, index) => chartPoint(index, month.attended)).join(' ')
  const attendancePercent = gymAttendancePercent(stats.attended, stats.elapsed)
  const selectedStatus = checkIns[selectedDate]
  const selectedExercises = workouts[selectedDate] ?? []
  const weekStart = gymWeekStart(selectedDate)
  const weekItems = weeklyChecklist[weekStart] ?? []
  const completedWeekItems = GYM_WEEKLY_ITEMS.filter(item => weekItems.includes(item.id)).length
  const weeklyMark = (item: typeof GYM_WEEKLY_ITEMS[number], label: string) => {
    const checked = weekItems.includes(item.id)
    return (
      <button key={item.id} type="button" aria-label={item.title} aria-pressed={checked} onClick={() => toggleWeeklyItem(weekStart, item.id)}
        className={`min-h-11 min-w-11 inline-flex items-center justify-center gap-1 rounded-lg border px-2 text-[12px] font-medium ${checked ? 'border-[#1a4731] bg-[#e5f1e9] text-[#1a4731]' : 'border-stone-200 bg-white text-stone-600'}`}>
        {checked && <Check size={14} aria-hidden="true" />}{label}
      </button>
    )
  }
  const selectedWeekDates = gymWeekDates(selectedDate)
  const selectedIsOpen = canCheckIn(selectedDate, today)

  if (!hasHydrated) {
    return <div className="flex-1 flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="flex-1 overflow-y-auto bg-stone-50">
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-stone-100 px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-[13px] text-stone-400">5 Oct 2026 – 4 Oct 2027</p>
          <h1 className="text-[18px] font-semibold text-stone-900">Gym</h1>
        </div>
        <button onClick={() => { const next = localToday(); const selected = next < GYM_START ? GYM_START : next > GYM_END ? GYM_END : next; setToday(next); setSelectedDate(selected); void refreshGymSync() }} aria-label="Refresh date and gym records" className="w-10 h-10 flex items-center justify-center rounded-full text-[#1e3a5f] hover:bg-stone-100">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="px-4 py-4 space-y-4">
        <section className="rounded-2xl bg-[#1e3a5f] px-5 py-4 text-white shadow-sm" aria-label="Gym days">
          <p className="text-[22px] font-semibold">Gym days: {stats.attended}/{stats.elapsed} · {attendancePercent}%</p>
        </section>
        <section id="weekly-check-in" className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Weekly Check-in">
          <h2 className="text-[17px] font-semibold text-stone-900">Weekly Check-in</h2>
          <p className="text-[12px] text-stone-500 mt-1">{formatDisplay(selectedDate)}</p>
          <div className="grid grid-cols-7 gap-1 mt-3" aria-label="Select a day this week">
            {selectedWeekDates.map((date, index) => {
              const status = checkIns[date]
              const enabled = canCheckIn(date, today)
              return (
                <button key={date} type="button" disabled={!enabled} onClick={() => setSelectedDate(date)} aria-label={`${formatDisplay(date)}: ${statusLabel(status)}`} aria-pressed={selectedDate === date}
                  className={`min-h-12 rounded-lg border text-center ${selectedDate === date ? 'border-[#1e3a5f] bg-[#edf2f5]' : 'border-stone-100 bg-stone-50'} ${enabled ? '' : 'opacity-30'}`}>
                  <span className="block text-[10px] text-stone-500">{weekdays[index]}</span>
                  <span className="block text-[13px] font-semibold text-stone-900">{parseLocalDate(date).getDate()}</span>
                  {status && <span className={`block mx-auto h-1.5 w-1.5 rounded-full ${statusColor(status)}`} />}
                </button>
              )
            })}
          </div>
          {selectedIsOpen ? (
            <>
              <p className="text-[13px] text-stone-500 mt-2">{selectedStatus ? 'Your choice is saved. You can change it.' : 'What did you do on this day?'}</p>
              {selectedStatus && !choices.some(choice => choice.status === selectedStatus) && <p className="mt-1 text-[12px] text-stone-500">Earlier entry: {statusLabel(selectedStatus)}. Choose a new label only if you want to change it.</p>}
              <div className="grid grid-cols-3 gap-2 mt-3">
                {choices.map(({ status, label, active }) => (
                  <button key={status} type="button" onClick={() => {
                    if (status === 'missed' && selectedExercises.length > 0 && !confirm('Mark as Didn’t go and remove all exercise records for this day?')) return
                    setCheckIn(selectedDate, status)
                  }} aria-pressed={selectedStatus === status}
                    className={`min-h-12 rounded-xl border px-1 text-[12px] font-medium leading-4 ${selectedStatus === status ? active : 'border-stone-200 bg-white text-stone-600'}`}>{label}</button>
                ))}
              </div>
              {selectedStatus && <button type="button" onClick={() => {
                if (selectedExercises.length > 0 && !confirm('Clear this check-in and all exercise records for this day?')) return
                clearCheckIn(selectedDate)
              }} className="mt-3 text-[12px] text-stone-400">Clear entry</button>}
            </>
          ) : (
            <p className="text-[13px] text-stone-500 mt-2">{selectedDate > today ? 'This day is not here yet.' : 'Check-ins start on 5 October 2026.'}</p>
          )}
          <div className="mt-4 border-t border-stone-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-semibold text-stone-900">This week’s activities</h3>
                <p className="text-[11px] text-stone-500">Week of {formatDisplay(weekStart)}</p>
              </div>
              <span className={`text-[12px] ${completedWeekItems >= GYM_WEEKLY_GOAL ? 'font-semibold text-[#1a4731]' : 'text-stone-500'}`}>{completedWeekItems}/{GYM_WEEKLY_ITEMS.length} · Goal: {GYM_WEEKLY_GOAL}</span>
            </div>
            <div className="mt-2 divide-y divide-stone-100">
              <div className="flex min-h-14 items-center justify-between gap-2 py-1.5">
                <span className="text-[12px] font-medium text-stone-700">Glutes + legs</span>
                <div className="flex gap-1.5">{GYM_WEEKLY_ITEMS.slice(0, 3).map((item, index) => weeklyMark(item, ['A', 'B', 'C'][index]))}</div>
              </div>
              <div className="flex min-h-14 items-center justify-between gap-2 py-1.5">
                <span className="text-[12px] font-medium text-stone-700">Back + shoulders</span>
                <div className="flex gap-1.5">{GYM_WEEKLY_ITEMS.slice(3, 5).map((item, index) => weeklyMark(item, ['A', 'B'][index]))}</div>
              </div>
              <div className="flex min-h-14 items-center gap-2 py-1.5">
                {GYM_WEEKLY_ITEMS.slice(5).map(item => weeklyMark(item, item.title))}
              </div>
            </div>
          </div>
        </section>
        <details className="group bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Exercise log">
            <summary className="flex items-center justify-between gap-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-[16px] font-semibold text-stone-900">What you did</span>
                <span className="block text-[12px] text-stone-500">{selectedExercises.length} exercise{selectedExercises.length === 1 ? '' : 's'} · {formatDisplay(selectedDate)}</span>
              </span>
              <ChevronDown size={18} className="text-[#1e3a5f] transition-transform group-open:rotate-180" />
            </summary>
            {selectedIsOpen && isAttendedGymStatus(selectedStatus) ? <>
              <button type="button" onClick={() => { setEditingExercise(null); setExerciseFormOpen(true) }} className="mt-3 min-h-10 flex items-center gap-1 rounded-xl bg-[#1e3a5f] px-3 text-[13px] font-medium text-white"><Plus size={16} /> Add exercise</button>
              {selectedExercises.length === 0 ? <p className="mt-3 text-[13px] text-stone-500">Add what you did. You can edit it later.</p> : (
              <div className="mt-3 divide-y divide-stone-100">
                {selectedExercises.map(exercise => (
                  <div key={exercise.id} className="flex items-start gap-2 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-stone-900 break-words">{exercise.name}</p>
                      {(exercise.sets !== undefined || exercise.reps !== undefined || exercise.weightKg !== undefined) && (
                        <p className="text-[12px] text-stone-600 mt-0.5">
                          {[exercise.sets !== undefined ? `${exercise.sets} sets` : null, exercise.reps !== undefined ? `${exercise.reps} reps` : null, exercise.weightKg !== undefined ? `${exercise.weightKg.toFixed(2)} kg` : null].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      {exercise.note && <p className="text-[12px] text-stone-500 mt-1 whitespace-pre-wrap break-words">{exercise.note}</p>}
                    </div>
                    <button type="button" onClick={() => { setEditingExercise(exercise); setExerciseFormOpen(true) }} aria-label={`Edit ${exercise.name}`} className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-stone-500"><Pencil size={16} /></button>
                    <button type="button" onClick={() => { if (confirm(`Remove ${exercise.name}?`)) deleteExercise(selectedDate, exercise.id) }} aria-label={`Remove ${exercise.name}`} className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-stone-400"><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
              )}
            </> : <p className="mt-3 text-[13px] text-stone-500">Choose a visit type to add exercises.</p>}
        </details>
        <section className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Calendar">
          <h2 className="text-[16px] font-semibold text-stone-900">12-month calendar</h2>
          <p className="mt-1 text-[12px] text-stone-500">Each recording month runs from the 5th to the 4th. Tap a past day to check in.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {months.map(month => {
              const offset = (parseLocalDate(month.start).getDay() + 6) % 7
              return (
                <div key={month.start} className="min-w-0 rounded-xl border border-stone-200 p-2">
                  <div className="mb-2 flex items-start justify-between gap-1">
                    <div>
                      <h3 className="text-[12px] font-semibold text-stone-900">{month.label}</h3>
                      <p className="text-[10px] text-stone-500">5 {parseLocalDate(month.start).toLocaleDateString('en-GB', { month: 'short' })} – 4 {parseLocalDate(month.end).toLocaleDateString('en-GB', { month: 'short' })}</p>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold text-[#1e3a5f]" aria-label={`${month.attended} gym days`}>{month.attended}d</span>
                  </div>
                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {weekdays.map(day => <span key={day} className="text-[9px] text-stone-400">{day[0]}</span>)}
                    {Array.from({ length: offset }, (_, index) => <span key={`empty-${index}`} />)}
                    {month.dates.map(date => {
                      const status = checkIns[date]
                      const enabled = canCheckIn(date, today)
                      return <button key={date} type="button" disabled={!enabled} onClick={() => { setSelectedDate(date); document.getElementById('weekly-check-in')?.scrollIntoView({ behavior: 'smooth' }) }}
                        aria-label={`${formatDisplay(date)}: ${statusLabel(status)}`} aria-pressed={selectedDate === date}
                        className={`min-w-0 h-6 rounded text-[9px] ${selectedDate === date ? 'ring-2 ring-[#1e3a5f]' : ''} ${status ? `${statusColor(status)} ${status === 'missed' ? 'text-stone-800' : 'text-white'}` : 'bg-stone-50 text-stone-600'} ${enabled ? '' : 'opacity-30'}`}>
                        {parseLocalDate(date).getDate()}
                      </button>
                    })}
                  </div>
                  {month.state === 'current' && <p className="mt-1 text-[10px] text-stone-400">In progress</p>}
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-[11px] text-stone-500">Colored days have a saved check-in. The count includes gym visits, not Didn’t go.</p>
        </section>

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

        <section className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Workout Plan">
          <h2 className="text-[16px] font-semibold text-stone-900">Workout Plan</h2>
          <div className="mt-3 space-y-2">
            <details className="rounded-xl border border-stone-200 px-3 py-2">
              <summary className="cursor-pointer text-[13px] font-medium text-stone-900">Glutes + legs · warm-up, lifts, core</summary>
              <div className="mt-2 space-y-2 text-[12px] text-stone-600">
                <div><p className="font-semibold text-stone-700">Warm-up</p>{GYM_CYCLE_ONE.warmup.map(item => <p key={item}>{item}</p>)}</div>
                <div><p className="font-semibold text-stone-700">Lifts · 6 exercises</p>{GYM_CYCLE_ONE.lowerLifts.map(item => <p key={item}>{item}</p>)}</div>
                <p>A: target sets above. B: first three lifts 2 sets each. C: all lifts 1–2 lighter sets.</p>
                <div><p className="font-semibold text-stone-700">Core · 10–12 min</p>{GYM_CYCLE_ONE.core.map(item => <p key={item}>{item}</p>)}</div>
              </div>
            </details>
            <details className="rounded-xl border border-stone-200 px-3 py-2">
              <summary className="cursor-pointer text-[13px] font-medium text-stone-900">Back + shoulders · warm-up, lifts, core</summary>
              <div className="mt-2 space-y-2 text-[12px] text-stone-600">
                <div><p className="font-semibold text-stone-700">Warm-up</p>{GYM_CYCLE_ONE.warmup.map(item => <p key={item}>{item}</p>)}</div>
                <div><p className="font-semibold text-stone-700">Lifts · 6 exercises</p>{GYM_CYCLE_ONE.upperLifts.map(item => <p key={item}>{item}</p>)}</div>
                <div><p className="font-semibold text-stone-700">Core · 1 set each</p>{GYM_CYCLE_ONE.upperCore.map(item => <p key={item}>{item}</p>)}</div>
              </div>
            </details>
          </div>
        </section>

        <GymWeeklyMetricsForm key={`${weekStart}-${weeklyMetrics[weekStart]?.bodyFatPct ?? ''}-${weeklyMetrics[weekStart]?.musclePct ?? ''}`} week={weekStart} metrics={weeklyMetrics[weekStart]} onSave={metrics => saveWeeklyMetrics(weekStart, metrics)} />
        {Object.keys(weeklyMetrics).length > 0 && (
          <section className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm">
            <h2 className="text-[15px] font-semibold text-stone-900">Body check history</h2>
            <div className="mt-2 divide-y divide-stone-100">
              {Object.entries(weeklyMetrics).sort(([a], [b]) => b.localeCompare(a)).slice(0, 8).map(([week, metrics]) => (
                <p key={week} className="py-2 text-[12px] text-stone-600">{week} · Body fat {metrics.bodyFatPct}% · Muscle {metrics.musclePct}%</p>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Gym year summary">
          <div className="flex items-center gap-2"><Dumbbell size={16} className="text-[#1e3a5f]" /><h2 className="text-[16px] font-semibold text-stone-900">Year summary</h2></div>
          <p className="mt-2 text-[13px] text-stone-600">{stats.attended} gym days out of {stats.elapsed} elapsed days</p>
          <div className="h-2 bg-stone-100 rounded-full mt-3 overflow-hidden" role="progressbar" aria-label="Gym days out of elapsed days" aria-valuemin={0} aria-valuemax={stats.elapsed || 1} aria-valuenow={stats.attended}>
            <div className="h-full bg-[#1e3a5f] rounded-full" style={{ width: `${attendancePercent}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            <div><p className="text-[20px] font-semibold text-[#b48a42]">{stats.cardio}</p><p className="text-[12px] text-stone-500">Cardio</p></div>
            <div><p className="text-[20px] font-semibold text-[#1a4731]">{stats.muscle}</p><p className="text-[12px] text-stone-500">Muscle</p></div>
            <div><p className="text-[20px] font-semibold text-[#1e3a5f]">{stats.pilates}</p><p className="text-[12px] text-stone-500">Pilates & yoga</p></div>
            <div><p className="text-[20px] font-semibold text-cyan-700">{stats.swimming}</p><p className="text-[12px] text-stone-500">Swimming</p></div>
            <div><p className="text-[20px] font-semibold text-slate-600">{stats.shower}</p><p className="text-[12px] text-stone-500">Shower</p></div>
            <div><p className="text-[20px] font-semibold text-stone-500">{stats.missed}</p><p className="text-[12px] text-stone-500">Didn’t go</p></div>
          </div>
          {(stats.full + stats.relax + stats.other > 0) && <p className="mt-3 border-t border-stone-100 pt-3 text-[12px] text-stone-500">Earlier records: {stats.full} Full · {stats.relax} Relax · {stats.other} Other. These count as gym days.</p>}
          <p className="mt-2 text-[12px] text-stone-400">Unrecorded days stay separate from Didn’t go entries.</p>
        </section>
      </div>
      {exerciseFormOpen && (
        <GymExerciseForm
          exercise={editingExercise}
          onSave={exercise => saveExercise(selectedDate, exercise)}
          onClose={() => { setExerciseFormOpen(false); setEditingExercise(null) }}
        />
      )}
    </div>
  )
}
