import { Pencil, Trash2, GripVertical } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Target } from '../../store/types'
import { parseLocalDate, targetTimeline } from '../../lib/date'
import { INITIAL_ASSET_PERCENT, isAssetTarget } from '../../lib/assets'
import { isBodyFatTarget, safeBodyFatProgress } from '../../lib/bodyFat'

interface Props {
  target: Target
  onEdit: (target: Target) => void
  onDelete: (target: Target) => void
  onUpdateAssets: (target: Target) => void
}

export function TargetCard({ target, onEdit, onDelete, onUpdateAssets }: Props) {
  const { passed, remaining, percent, overdue } = targetTimeline(target.createdAt, target.deadline)
  const assetMode = isAssetTarget(target)
  const assetPercent = target.assetProgressPercent ?? INITIAL_ASSET_PERCENT
  const bodyFatMode = isBodyFatTarget(target)
  const bodyFatPercent = safeBodyFatProgress(target.bodyFatProgressPercent)
  const specialMode = assetMode || bodyFatMode

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: target.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-2xl p-4 shadow-sm border ${overdue ? 'border-red-200' : 'border-stone-100'}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-[16px] font-semibold text-stone-900 truncate">{target.title}</h3>
          {!specialMode && target.description && (
            <p className="text-[13px] text-stone-500 mt-0.5 line-clamp-1">{target.description}</p>
          )}
        </div>
        <div className="flex items-center gap-1 ml-2">
          <button onClick={() => onEdit(target)} className="p-1.5 text-stone-400 hover:text-stone-600">
            <Pencil size={15} />
          </button>
          <button onClick={() => onDelete(target)} className="p-1.5 text-stone-400 hover:text-red-500">
            <Trash2 size={15} />
          </button>
          <div {...attributes} {...listeners} className="p-1.5 text-stone-300 cursor-grab active:cursor-grabbing touch-none">
            <GripVertical size={18} />
          </div>
        </div>
      </div>

      {!specialMode && <div className={`text-center py-3 rounded-xl mb-3 ${overdue ? 'bg-red-50' : 'bg-[#1e3a5f]/5'}`}>
        <div className={`text-[40px] font-bold leading-none ${overdue ? 'text-red-600' : 'text-[#1e3a5f]'}`}>
          {overdue ? 'Overdue' : remaining === 0 ? 'Today' : `${remaining}`}
        </div>
        {!overdue && remaining > 0 && (
          <div className="text-[13px] text-stone-500 mt-1">days left</div>
        )}
        <div className="text-[12px] text-stone-400 mt-1">
          {parseLocalDate(target.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>}

      {assetMode ? <div>
        <div className="mb-1.5 flex items-center justify-between gap-2"><span className="text-[12px] text-stone-500">Asset goal progress</span><span className="text-[20px] font-bold text-[#1e3a5f]">{assetPercent.toFixed(2)}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-label="Asset progress" aria-valuenow={Math.min(assetPercent, 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-[#1a4731]" style={{ width: `${Math.min(assetPercent, 100)}%` }} />
        </div>
        <button type="button" onClick={() => onUpdateAssets(target)} className="mt-3 rounded-lg bg-[#edf2f5] px-3 py-2 text-[12px] font-semibold text-[#1e3a5f]">Update monthly progress</button>
      </div> : bodyFatMode ? <div>
        <div className="mb-1.5 flex justify-end"><span className="text-[20px] font-bold text-[#1e3a5f]">{bodyFatPercent}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-label="Body fat progress" aria-valuenow={bodyFatPercent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-[#1a4731]" style={{ width: `${bodyFatPercent}%` }} />
        </div>
      </div> : <div>
        <div className="flex justify-between text-[12px] text-stone-500 mb-1.5">
          <span>{passed} days passed · {remaining} days left</span>
          <span>{percent}%</span>
        </div>
        <div
          className="h-1.5 bg-stone-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-label="Time elapsed toward target deadline"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all ${overdue ? 'bg-red-500' : 'bg-[#1e3a5f]'}`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>}
    </div>
  )
}
