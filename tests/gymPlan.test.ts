import { describe, expect, it } from 'bun:test'
import { GYM_CYCLE_ONE, GYM_WEEKLY_GOAL, GYM_WEEKLY_ITEMS, gymCycleOneWeek, gymWeekStart, parseGymWeeklyItems } from '../src/lib/gymPlan'

describe('first eight-week gym cycle', () => {
  it('covers eight complete weeks', () => {
    expect(gymCycleOneWeek('2026-11-22')).toBeNull()
    expect(gymCycleOneWeek('2026-11-23')).toBe(1)
    expect(gymCycleOneWeek('2026-11-29')).toBe(1)
    expect(gymCycleOneWeek('2026-11-30')).toBe(2)
    expect(gymCycleOneWeek('2027-01-17')).toBe(8)
    expect(gymCycleOneWeek('2027-01-18')).toBeNull()
  })

  it('has three lower-body, two upper-body, Pilates, and Cardio entries with a four-item goal', () => {
    expect(GYM_WEEKLY_ITEMS.map(item => item.id)).toEqual(['lower_a', 'lower_b', 'lower_c', 'upper_a', 'upper_b', 'pilates_a', 'cardio'])
    expect(GYM_WEEKLY_GOAL).toBe(4)
    expect(GYM_CYCLE_ONE.lowerLifts).toHaveLength(6)
    expect(GYM_CYCLE_ONE.lowerLifts.filter(item => item.includes('hip abduction'))).toEqual(['Seated hip abduction machine（侧臀展开）· 3 × 12–15'])
    expect(GYM_CYCLE_ONE.upperLifts).toHaveLength(6)
    expect(GYM_CYCLE_ONE.upperLifts.some(item => item.startsWith('Tricep pushdown'))).toBe(true)
    expect(GYM_CYCLE_ONE.core).toHaveLength(3)
    expect(GYM_CYCLE_ONE.warmup).toEqual(['吊环 · 1分45秒', '拉伸肩胛骨 · 15下', '乌龙盘棍 · 15下', '侧拉腰 · 两边各10下'])
  })

  it('keeps older Pilates checklist records readable', () => {
    expect(parseGymWeeklyItems(['pilates_a', 'pilates_b', 'walking', 'lower_a'])).toEqual(['pilates_a', 'pilates_b', 'walking', 'lower_a'])
    expect(parseGymWeeklyItems(['cardio', 'lower_a'])).toEqual(['cardio', 'lower_a'])
  })

  it('starts a new checklist on Monday and keeps the previous week separate', () => {
    expect(gymWeekStart('2026-12-13')).toBe('2026-12-07')
    expect(gymWeekStart('2026-12-14')).toBe('2026-12-14')
  })
})
