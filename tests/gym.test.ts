import { describe, expect, it } from 'bun:test'
import { canCheckIn, GYM_TOTAL_DAYS, gymAttendancePercent, gymMonthlyStats, gymWorkoutBrowseDates, gymYearStats, isGymStatus } from '../src/lib/gym'

describe('gym year', () => {
  it('covers exactly one year from 5 Oct 2026 through 4 Oct 2027', () => {
    expect(GYM_TOTAL_DAYS).toBe(365)
    expect(canCheckIn('2026-10-04', '2026-10-10')).toBe(false)
    expect(canCheckIn('2026-10-05', '2026-10-05')).toBe(true)
    expect(canCheckIn('2027-10-04', '2027-10-04')).toBe(true)
    expect(canCheckIn('2027-10-05', '2027-10-05')).toBe(false)
    expect(canCheckIn('2026-10-06', '2026-10-05')).toBe(false)
    expect(canCheckIn('2026-11-31', '2026-12-01')).toBe(false)
  })

  it('keeps unrecorded days separate from did not go', () => {
    const stats = gymYearStats({ '2026-10-05': 'full', '2026-10-06': 'relax', '2026-10-07': 'missed' }, '2026-10-09')
    expect(stats.full).toBe(1)
    expect(stats.relax).toBe(1)
    expect(stats.attended).toBe(2)
    expect(stats.missed).toBe(1)
    expect(stats.unrecorded).toBe(2)
    expect(stats.elapsed).toBe(5)
    expect(stats.finished).toBe(false)
  })

  it('counts attended days against elapsed days, including today', () => {
    const stats = gymYearStats({
      '2026-10-05': 'full',
      '2026-10-06': 'relax',
      '2026-10-07': 'missed',
      '2026-10-10': 'full',
    }, '2026-10-09')
    expect(stats.attended).toBe(2)
    expect(stats.elapsed).toBe(5)
  })

  it('shows zero elapsed days before the year starts', () => {
    const stats = gymYearStats({}, '2026-10-04')
    expect(stats.attended).toBe(0)
    expect(stats.elapsed).toBe(0)
  })

  it('shows a final tally after the year ends', () => {
    const stats = gymYearStats({ '2026-10-05': 'full', '2027-10-04': 'missed' }, '2027-10-05')
    expect(stats.total).toBe(365)
    expect(stats.elapsed).toBe(365)
    expect(stats.full).toBe(1)
    expect(stats.attended).toBe(1)
    expect(stats.missed).toBe(1)
    expect(stats.unrecorded).toBe(363)
    expect(stats.finished).toBe(true)
  })

  it('truncates the Gym days percentage to a whole number', () => {
    expect(gymAttendancePercent(29, 67)).toBe(43)
    expect(gymAttendancePercent(0, 0)).toBe(0)
  })

  it('shows all 365 days in 12 recording months and counts visits only', () => {
    const months = gymMonthlyStats({
      '2026-10-05': 'full',
      '2026-11-04': 'missed',
      '2026-11-05': 'swimming',
      '2026-12-10': 'shower',
      '2027-10-04': 'muscle',
    }, '2026-12-10')
    expect(months).toHaveLength(12)
    expect(months.flatMap(month => month.dates)).toHaveLength(365)
    expect(months[0].start).toBe('2026-10-05')
    expect(months[0].end).toBe('2026-11-04')
    expect(months[11].end).toBe('2027-10-04')
    expect(months.map(month => month.attended).slice(0, 3)).toEqual([1, 1, 1])
    expect(months[0].elapsed).toBe(months[0].dates.length)
    expect(months[2].elapsed).toBe(6)
    expect(months[3].elapsed).toBe(0)
    expect(months[11].attended).toBe(0)
    expect(months.map(month => month.state).slice(0, 4)).toEqual(['complete', 'complete', 'current', 'future'])
  })

  it('browses earlier workout notes and exercises without future records', () => {
    const dates = gymWorkoutBrowseDates({
      '2026-10-07': [{ id: 'gym-session-entry', name: 'Glutes + legs' }],
      '2026-10-09': [],
      '2026-10-12': [{ id: 'row', name: 'Row', weightKg: 12.5 }],
      '2026-10-20': [{ id: 'press', name: 'Press' }],
    }, '2026-10-15')
    expect(dates).toEqual(['2026-10-07', '2026-10-12', '2026-10-15'])
  })
})

describe('gym days to date', () => {
  it('counts full and relax across gaps, but not missed or future dates', () => {
    const stats = gymYearStats({
      '2026-10-05': 'full',
      '2026-10-06': 'missed',
      '2026-10-20': 'relax',
      '2026-11-02': 'full',
    }, '2026-11-01')
    expect(stats.attended).toBe(2)
  })

  it('counts Pilates and preserves older Other records', () => {
    expect(isGymStatus('pilates')).toBe(true)
    expect(isGymStatus('other')).toBe(true)
    const stats = gymYearStats({ '2026-10-05': 'pilates', '2026-10-06': 'other' }, '2026-10-06')
    expect(stats.pilates).toBe(1)
    expect(stats.other).toBe(1)
    expect(stats.attended).toBe(2)
  })

  it('counts Swimming and Shower as visits, but not Did not go', () => {
    expect(isGymStatus('swimming')).toBe(true)
    expect(isGymStatus('shower')).toBe(true)
    const stats = gymYearStats({ '2026-10-05': 'swimming', '2026-10-06': 'shower', '2026-10-07': 'missed' }, '2026-10-07')
    expect(stats.swimming).toBe(1)
    expect(stats.shower).toBe(1)
    expect(stats.missed).toBe(1)
    expect(stats.attended).toBe(2)
  })
})
