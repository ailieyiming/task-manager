import { useState } from 'react'
import type { Target } from '../../store/types'
import { useTargetsStore } from '../../store/targets'
import { localToday } from '../../lib/date'
import { INITIAL_ASSET_PERCENT, isAssetTarget } from '../../lib/assets'
import { isBodyFatTarget } from '../../lib/bodyFat'
import { BottomSheet } from '../layout/BottomSheet'

interface Props {
  target?: Target | null
  onClose: () => void
}

export function TargetForm({ target, onClose }: Props) {
  const { addTarget, updateTarget } = useTargetsStore()
  const [title, setTitle] = useState(target?.title ?? '')
  const [deadline, setDeadline] = useState(target?.deadline ?? '')
  const [description, setDescription] = useState(target?.description ?? '')
  const [kind, setKind] = useState<Target['kind']>(target && isAssetTarget(target) ? 'assets' : target && isBodyFatTarget(target) ? 'body-fat' : 'countdown')
  const [bodyFatProgress, setBodyFatProgress] = useState(String(target?.bodyFatProgressPercent ?? 0))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const progress = Number(bodyFatProgress)
    if (!title.trim() || !deadline || (kind === 'body-fat' && (bodyFatProgress.trim() === '' || !Number.isFinite(progress) || progress < 0 || progress > 100))) return

    if (target) {
      updateTarget(target.id, { title: title.trim(), deadline, description: description || undefined, kind, ...(kind === 'assets' && target.assetProgressPercent === undefined ? { assetProgressPercent: INITIAL_ASSET_PERCENT } : {}), ...(kind === 'body-fat' ? { bodyFatProgressPercent: progress } : {}) })
    } else {
      addTarget({ title: title.trim(), deadline, description: description || undefined, kind, ...(kind === 'assets' ? { assetProgressPercent: INITIAL_ASSET_PERCENT } : {}), ...(kind === 'body-fat' ? { bodyFatProgressPercent: progress } : {}) })
    }
    onClose()
  }

  const minDate = localToday()

  return (
    <BottomSheet title={target ? 'Edit Target' : 'New Target'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-stone-600 mb-1">Title</label>
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Launch MVP"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-[15px] outline-none focus:border-[#1e3a5f]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-stone-600 mb-1">Deadline</label>
          <input
            type="date"
            value={deadline}
            min={minDate}
            onChange={e => setDeadline(e.target.value)}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-[15px] outline-none focus:border-[#1e3a5f]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-stone-600 mb-1">Description (optional)</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="What are you working toward?"
            rows={3}
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-[15px] outline-none focus:border-[#1e3a5f] resize-none"
          />
        </div>

        <label className="block text-[13px] font-medium text-stone-600">Progress type
          <select value={kind} onChange={event => setKind(event.target.value as Target['kind'])} className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-[15px] text-stone-800">
            <option value="countdown">Time to deadline</option>
            <option value="assets">Asset goal (S$2.3m)</option>
            <option value="body-fat">Body fat progress</option>
          </select>
        </label>

        {kind === 'body-fat' && <label className="block text-[13px] font-medium text-stone-600">Progress (%)
          <input type="number" inputMode="decimal" min="0" max="100" step="0.01" value={bodyFatProgress} onChange={event => setBodyFatProgress(event.target.value)} className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-[15px]" required />
        </label>}

        <button
          type="submit"
          disabled={!title.trim() || !deadline}
          className="w-full bg-[#1e3a5f] text-white rounded-xl py-3 text-[15px] font-semibold disabled:opacity-40"
        >
          {target ? 'Save Changes' : 'Create Target'}
        </button>
      </form>
    </BottomSheet>
  )
}
