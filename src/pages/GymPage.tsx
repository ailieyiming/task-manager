import { useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { formatDate, formatDisplay, localToday, parseLocalDate } from '../lib/date'
import { canCheckIn, GYM_END, GYM_SESSION_ENTRY_ID, GYM_START, gymMonthlyStats, gymWorkoutBrowseDates, gymYearStats, isAttendedGymStatus, type GymExercise, type GymStatus } from '../lib/gym'
import { useGymStore } from '../store/gym'
import { refreshGymSync } from '../lib/gymSync'
import { GymExerciseForm } from '../components/gym/GymExerciseForm'
import { GymSessionEntry } from '../components/gym/GymSessionEntry'
import { GymMonthlyTrend } from '../components/gym/GymMonthlyTrend'
import { GymWeeklyMetricsForm } from '../components/gym/GymWeeklyMetricsForm'
import { GYM_CYCLE_ONE, gymWeekDates, gymWeekStart } from '../lib/gymPlan'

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
  const { checkIns, workouts, weeklyMetrics, hasHydrated, setCheckIn, clearCheckIn, saveExercise, deleteExercise, saveWeeklyMetrics } = useGymStore()
  const [today, setToday] = useState(localToday)
  const initialDate = today < GYM_START ? GYM_START : today > GYM_END ? GYM_END : today
  const [selectedDate, setSelectedDate] = useState(initialDate)
  const [viewWorkoutDate, setViewWorkoutDate] = useState<string | null>(null)
  const [exerciseFormOpen, setExerciseFormOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState<GymExercise | null>(null)

  useEffect(() => {
    const refreshDate = () => {
      if (document.visibilityState !== 'visible') return
      const next = localToday()
      if (next !== today) {
        setToday(next)
        setSelectedDate(next < GYM_START ? GYM_START : next > GYM_END ? GYM_END : next)
        setViewWorkoutDate(null)
      }
    }
    document.addEventListener('visibilitychange', refreshDate)
    return () => document.removeEventListener('visibilitychange', refreshDate)
  }, [today])

  const stats = gymYearStats(checkIns, today)
  const months = gymMonthlyStats(checkIns, today)
  const selectedStatus = checkIns[selectedDate]
  const selectedExercises = workouts[selectedDate] ?? []
  const sessionEntry = selectedExercises.find(exercise => exercise.id === GYM_SESSION_ENTRY_ID)
  const displayedWorkoutDate = viewWorkoutDate ?? selectedDate
  const displayedSessionEntry = (workouts[displayedWorkoutDate] ?? []).find(exercise => exercise.id === GYM_SESSION_ENTRY_ID)
  const listedExercises = (workouts[displayedWorkoutDate] ?? []).filter(exercise => exercise.id !== GYM_SESSION_ENTRY_ID)
  const workoutDates = gymWorkoutBrowseDates(workouts, selectedDate)
  const olderWorkoutDate = workoutDates.filter(date => date < displayedWorkoutDate).at(-1)
  const newerWorkoutDate = workoutDates.find(date => date > displayedWorkoutDate)
  const viewingSelectedDay = displayedWorkoutDate === selectedDate
  const weekStart = gymWeekStart(selectedDate)
  const selectedWeekDates = gymWeekDates(selectedDate)
  const selectedIsOpen = canCheckIn(selectedDate, today)
  const lastAvailableDate = today < GYM_END ? today : GYM_END
  const shiftWeek = (offset: number) => {
    const date = parseLocalDate(selectedDate)
    const next = formatDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset * 7))
    setSelectedDate(next < GYM_START ? GYM_START : next > lastAvailableDate ? lastAvailableDate : next)
    setViewWorkoutDate(null)
  }

  if (!hasHydrated) {
    return <div className="flex-1 flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="flex-1 overflow-y-auto bg-stone-50">
      <div className="sticky top-0 z-10 border-b border-[#dce6e9] bg-[#f7faf9]/95 px-5 py-3 backdrop-blur flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#5b7a84]">Your training journal</p>
          <div className="mt-0.5 flex items-baseline gap-2"><h1 className="text-[25px] font-bold tracking-tight text-[#1e3a5f]">Gym</h1><span className="text-[11px] text-stone-500">5 Oct 2026 – 4 Oct 2027</span></div>
        </div>
        <button onClick={() => { const next = localToday(); const selected = next < GYM_START ? GYM_START : next > GYM_END ? GYM_END : next; setToday(next); setSelectedDate(selected); setViewWorkoutDate(null); void refreshGymSync() }} aria-label="Refresh date and gym records" className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-[#1e3a5f] shadow-sm hover:bg-[#e9f0f1]">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="px-4 py-4 space-y-4">
        <GymMonthlyTrend months={months} attended={stats.attended} elapsed={stats.elapsed} />
        <section id="weekly-check-in" className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Weekly Check-in">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[18px] font-semibold tracking-tight text-[#1e3a5f]">Weekly Check-in</h2>
            <div className="flex gap-1">
              <button type="button" onClick={() => shiftWeek(-1)} disabled={selectedWeekDates[0] <= GYM_START} aria-label="Previous week" className="flex h-9 w-9 items-center justify-center rounded-full text-[#1e3a5f] disabled:opacity-25"><ChevronLeft size={18} /></button>
              <button type="button" onClick={() => shiftWeek(1)} disabled={selectedWeekDates[6] >= lastAvailableDate} aria-label="Next week" className="flex h-9 w-9 items-center justify-center rounded-full text-[#1e3a5f] disabled:opacity-25"><ChevronRight size={18} /></button>
            </div>
          </div>
          <p className="text-[12px] text-stone-500 mt-1">{formatDisplay(selectedDate)}</p>
          <div className="grid grid-cols-7 gap-1 mt-3" aria-label="Select a day this week">
            {selectedWeekDates.map((date, index) => {
              const status = checkIns[date]
              const enabled = canCheckIn(date, today)
              return (
                <button key={date} type="button" disabled={!enabled} onClick={() => { setSelectedDate(date); setViewWorkoutDate(null) }} aria-label={`${formatDisplay(date)}: ${statusLabel(status)}`} aria-pressed={selectedDate === date}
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
          {selectedIsOpen && isAttendedGymStatus(selectedStatus) && <GymSessionEntry key={`${selectedDate}-${sessionEntry?.name ?? ''}-${sessionEntry?.note ?? ''}`} record={sessionEntry} onSave={entry => saveExercise(selectedDate, entry)} onDelete={() => deleteExercise(selectedDate, GYM_SESSION_ENTRY_ID)} />}
        </section>
        <details className="group bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Exercise log">
            <summary className="flex items-center justify-between gap-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-[16px] font-semibold text-stone-900">What you did</span>
                <span className="block text-[12px] text-stone-500">{listedExercises.length} exercise{listedExercises.length === 1 ? '' : 's'} · {formatDisplay(displayedWorkoutDate)}</span>
              </span>
              <ChevronDown size={18} className="text-[#1e3a5f] transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-stone-50 px-2 py-1.5">
              <button type="button" disabled={!olderWorkoutDate} onClick={() => setViewWorkoutDate(olderWorkoutDate ?? null)} aria-label="Previous workout" className="flex min-h-9 items-center gap-1 text-[12px] font-medium text-[#1e3a5f] disabled:opacity-30"><ChevronLeft size={16} /> Previous</button>
              <span className="text-center text-[11px] font-medium text-stone-600">{formatDisplay(displayedWorkoutDate)}</span>
              <button type="button" disabled={!newerWorkoutDate} onClick={() => setViewWorkoutDate(newerWorkoutDate === selectedDate ? null : newerWorkoutDate ?? null)} aria-label="Next workout" className="flex min-h-9 items-center gap-1 text-[12px] font-medium text-[#1e3a5f] disabled:opacity-30">Next <ChevronRight size={16} /></button>
            </div>
            {displayedSessionEntry && <p className="mt-3 rounded-xl bg-[#edf2f5] px-3 py-2 text-[12px] text-[#1e3a5f]">{displayedSessionEntry.name === 'Session note' ? '' : displayedSessionEntry.name}{displayedSessionEntry.note ? `${displayedSessionEntry.name === 'Session note' ? '' : ' · '}${displayedSessionEntry.note}` : ''}</p>}
            {viewingSelectedDay && selectedIsOpen && isAttendedGymStatus(selectedStatus) && <button type="button" onClick={() => { setEditingExercise(null); setExerciseFormOpen(true) }} className="mt-3 min-h-10 flex items-center gap-1 rounded-xl bg-[#1e3a5f] px-3 text-[13px] font-medium text-white"><Plus size={16} /> Add exercise</button>}
              {listedExercises.length === 0 && !displayedSessionEntry ? <p className="mt-3 text-[13px] text-stone-500">No exercises saved for this day. Use Previous to see your last session.</p> : listedExercises.length > 0 && (
              <div className="mt-3 divide-y divide-stone-100">
                {listedExercises.map(exercise => (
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
                    {viewingSelectedDay && <button type="button" onClick={() => { setEditingExercise(exercise); setExerciseFormOpen(true) }} aria-label={`Edit ${exercise.name}`} className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-stone-500"><Pencil size={16} /></button>}
                    {viewingSelectedDay && <button type="button" onClick={() => { if (confirm(`Remove ${exercise.name}?`)) deleteExercise(selectedDate, exercise.id) }} aria-label={`Remove ${exercise.name}`} className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-stone-400"><Trash2 size={16} /></button>}
                  </div>
                ))}
              </div>
              )}
        </details>
        <section className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Workout Plan">
          <h2 className="text-[16px] font-semibold text-stone-900">Workout Plan</h2>
          <div className="mt-3 space-y-2">
            <details className="rounded-xl border border-stone-200 px-3 py-2">
              <summary className="cursor-pointer text-[13px] font-medium text-stone-900">Monthly plan · Dec–Jun</summary>
              <div className="mt-2 space-y-3 text-[12px] text-stone-600">
                <div><p className="font-semibold text-[#1e3a5f]">Dec 2026 – Feb 2027 · Fat loss + posture</p><p>Focus on Pilates & yoga and cardio. Keep strength work in the routine for glutes, legs, back, and shoulders.</p></div>
                <div><p className="font-semibold text-[#1e3a5f]">Mar – Jun 2027 · Muscle gain</p><p>Focus on progressive strength work for glutes, legs, back, and shoulders. Keep Pilates and cardio as support.</p></div>
              </div>
            </details>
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

        {Object.keys(weeklyMetrics).length > 0 && (
          <details className="group bg-white rounded-2xl border border-stone-100 p-4 shadow-sm" aria-label="Body check history">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span className="text-[15px] font-semibold text-stone-900">Body check history</span>
              <ChevronDown size={18} className="text-[#1e3a5f] transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-2 divide-y divide-stone-100">
              {Object.entries(weeklyMetrics).sort(([a], [b]) => b.localeCompare(a)).slice(0, 8).map(([week, metrics]) => (
                <p key={week} className="py-2 text-[12px] text-stone-600">{week} · Body fat {metrics.bodyFatPct}% · Muscle {metrics.musclePct}%</p>
              ))}
            </div>
          </details>
        )}

        <GymWeeklyMetricsForm key={`${weekStart}-${weeklyMetrics[weekStart]?.bodyFatPct ?? ''}-${weeklyMetrics[weekStart]?.musclePct ?? ''}`} week={weekStart} metrics={weeklyMetrics[weekStart]} onSave={metrics => saveWeeklyMetrics(weekStart, metrics)} />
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
