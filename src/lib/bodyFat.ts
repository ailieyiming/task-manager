import type { Target } from '../store/types'

export function isBodyFatTarget(target: Target): boolean {
  if (target.kind === 'assets') return false
  if (target.kind === 'body-fat') return true
  return target.bodyFatProgressPercent !== undefined || /体脂|body\s*fat/i.test(target.title)
}

export function safeBodyFatProgress(progressPercent: number | undefined): number {
  if (progressPercent === undefined || !Number.isFinite(progressPercent)) return 0
  return Math.max(0, Math.min(100, progressPercent))
}
