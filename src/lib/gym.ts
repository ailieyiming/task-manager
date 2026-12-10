import { differenceInCalendarDays } from 'date-fns'
import { formatDate, localToday, parseLocalDate } from './date'

export const GYM_START = '2026-10-05'
export const GYM_END = '2027-10-04'
export const GYM_SESSION_ENTRY_ID = 'gym-session-entry'
export const GYM_TOTAL_DAYS = differenceInCalendarDays(parseLocalDate(GYM_END), parseLocalDate(GYM_START)) + 1

export type GymStatus = 'cardio' | 'muscle' | 'pilates' | 'swimming' | 'shower' | 'other' | 'full' | 'relax' | 'missed'
export type GymCheckIns = Record<string, GymStatus>
export interface GymExercise {
  id: string
  name: string
  sets?: number
  reps?: number
  weightKg?: number
  note?: string
}
export type GymWorkouts = Record<string, GymExercise[]>
export interface GymDayRecord {
  status: GymStatus
  exercises: GymExercise[]
}

export function isGymExercise(value: unknown): value is GymExercise {
  if (!value || typeof value !== 'object') return false
  const exercise = value as Partial<GymExercise>
  return typeof exercise.id === 'string' && exercise.id.length > 0 && exercise.id.length <= 50 &&
    typeof exercise.name === 'string' && exercise.name.trim().length > 0 && exercise.name.length <= 100 &&
    (exercise.sets === undefined || (Number.isInteger(exercise.sets) && exercise.sets >= 1 && exercise.sets <= 1000)) &&
    (exercise.reps === undefined || (Number.isInteger(exercise.reps) && exercise.reps >= 1 && exercise.reps <= 1000)) &&
    (exercise.weightKg === undefined || (typeof exercise.weightKg === 'number' && Number.isFinite(exercise.weightKg) && exercise.weightKg >= 0 && exercise.weightKg <= 10000 && Math.abs(exercise.weightKg * 100 - Math.round(exercise.weightKg * 100)) < 1e-8)) &&
    (exercise.note === undefined || (typeof exercise.note === 'string' && exercise.note.length <= 500))
}

export function parseGymExercises(value: unknown): GymExercise[] {
  return Array.isArray(value) ? value.filter(isGymExercise) : []
}

export function isGymStatus(value: unknown): value is GymStatus {
  return value === 'cardio' || value === 'muscle' || value === 'pilates' || value === 'swimming' || value === 'shower' || value === 'other' || value === 'full' || value === 'relax' || value === 'missed'
}

export function isAttendedGymStatus(status: GymStatus | undefined): boolean {
  return status !== undefined && status !== 'missed'
}

export function isGymDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    formatDate(parseLocalDate(date)) === date && date >= GYM_START && date <= GYM_END
}

export function canCheckIn(date: string, today = localToday()): boolean {
  return isGymDate(date) && date <= today
}

export function gymAttendancePercent(attended: number, elapsed: number): number {
  return elapsed === 0 ? 0 : Math.trunc((attended / elapsed) * 100)
}

// The 12 recording months cover the full gym year, from the 5th to the 4th.
export function gymMonthlyStats(checkIns: GymCheckIns, today = localToday()) {
  return Array.from({ length: 12 }, (_, index) => {
    const start = new Date(2026, 9 + index, 5)
    const end = new Date(2026, 10 + index, 4)
    const startDate = formatDate(start)
    const endDate = formatDate(end)
    const dates = Array.from({ length: differenceInCalendarDays(end, start) + 1 }, (_, day) =>
      formatDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + day)))
    return {
      start: startDate,
      end: endDate,
      label: start.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      dates,
      attended: dates.filter(date => date <= today && isAttendedGymStatus(checkIns[date])).length,
      elapsed: dates.filter(date => date <= today).length,
      state: today < startDate ? 'future' : today < endDate ? 'current' : 'complete',
    }
  })
}

export function gymWorkoutBrowseDates(workouts: GymWorkouts, selectedDate: string): string[] {
  const loggedDates = Object.entries(workouts)
    .filter(([date, exercises]) => date <= selectedDate && exercises.length > 0)
    .map(([date]) => date)
  return [...new Set([...loggedDates, selectedDate])].sort()
}

export function gymYearStats(checkIns: GymCheckIns, today = localToday()) {
  const elapsed = Math.max(0, Math.min(GYM_TOTAL_DAYS,
    differenceInCalendarDays(parseLocalDate(today), parseLocalDate(GYM_START)) + 1))
  const counts = { cardio: 0, muscle: 0, pilates: 0, swimming: 0, shower: 0, other: 0, full: 0, relax: 0, missed: 0 }
  for (const [date, status] of Object.entries(checkIns)) {
    if (canCheckIn(date, today) && isGymStatus(status)) counts[status] += 1
  }
  const attended = counts.cardio + counts.muscle + counts.pilates + counts.swimming + counts.shower + counts.other + counts.full + counts.relax
  const recorded = attended + counts.missed
  return {
    ...counts,
    attended,
    elapsed,
    recorded,
    unrecorded: Math.max(0, elapsed - recorded),
    total: GYM_TOTAL_DAYS,
    finished: today > GYM_END,
  }
}
