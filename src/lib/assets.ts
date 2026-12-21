import type { Target } from '../store/types'

export const ASSET_GOAL_SGD = 2_300_000
// Initial progress was calculated from the owner's figures on 21 Dec 2026.
// Source amounts are never stored in the app or sent to the cloud.
export const INITIAL_ASSET_PERCENT = 16.04

export function isAssetTarget(target: Target): boolean {
  if (target.kind) return target.kind === 'assets'
  return target.assetProgressPercent !== undefined || /钱|资产|财务|财富|存款|financial|finance|wealth|money|230\s*万|2[.,]?3\s*m(?:illion)?|2,?300,?000/i.test(target.title)
}

export function progressFromSgdTotal(totalSgd: number): number {
  return Math.round((totalSgd / ASSET_GOAL_SGD) * 10_000) / 100
}
