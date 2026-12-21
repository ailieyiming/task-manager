import { describe, expect, it } from 'bun:test'
import { isBodyFatTarget, safeBodyFatProgress } from '../src/lib/bodyFat'
import type { Target } from '../src/store/types'

describe('body fat target progress', () => {
  it('stores only a bounded progress percentage', () => {
    expect(safeBodyFatProgress(undefined)).toBe(0)
    expect(safeBodyFatProgress(50)).toBe(50)
    expect(safeBodyFatProgress(120)).toBe(100)
    expect(safeBodyFatProgress(-5)).toBe(0)
  })

  it('recognizes an existing body fat target', () => {
    const target: Target = { id: 't', title: '体脂目标', createdAt: '2026-12-01', deadline: '2027-06-01' }
    expect(isBodyFatTarget(target)).toBe(true)
    expect(isBodyFatTarget({ ...target, kind: 'countdown' })).toBe(true)
    expect(isBodyFatTarget({ ...target, kind: 'assets' })).toBe(false)
    expect(isBodyFatTarget({ ...target, title: 'Body fat' })).toBe(true)
  })

  it('serializes only progress, not source measurements', () => {
    const target: Target = { id: 't', title: 'Body fat', createdAt: '2026-12-01', deadline: '2027-06-01', kind: 'body-fat', bodyFatProgressPercent: 50 }
    expect(Object.keys(JSON.parse(JSON.stringify(target)))).toEqual(['id', 'title', 'createdAt', 'deadline', 'kind', 'bodyFatProgressPercent'])
  })
})
