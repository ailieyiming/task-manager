import { describe, expect, it } from 'bun:test'
import { INITIAL_ASSET_PERCENT, isAssetTarget, progressFromSgdTotal } from '../src/lib/assets'
import type { Target } from '../src/store/types'

describe('private asset progress', () => {
  it('starts from the supplied figures and stores only a percentage', () => {
    expect(INITIAL_ASSET_PERCENT).toBe(16.04)
    expect(progressFromSgdTotal(230_000)).toBe(10)
    expect(progressFromSgdTotal(1_150_000)).toBe(50)
  })

  it('identifies the money target while allowing an explicit countdown override', () => {
    const target: Target = { id: 't', title: '资产目标', deadline: '2027-12-31', createdAt: '2026-12-01' }
    expect(isAssetTarget(target)).toBe(true)
    expect(isAssetTarget({ ...target, kind: 'countdown' })).toBe(false)
    expect(isAssetTarget({ ...target, title: 'Run a marathon' })).toBe(false)
  })

  it('serializes progress without source balances or a total', () => {
    const target: Target = { id: 't', title: 'Asset goal', deadline: '2027-12-31', createdAt: '2026-12-01', kind: 'assets', assetProgressPercent: INITIAL_ASSET_PERCENT }
    expect(Object.keys(JSON.parse(JSON.stringify(target)))).toEqual(['id', 'title', 'deadline', 'createdAt', 'kind', 'assetProgressPercent'])
  })
})
