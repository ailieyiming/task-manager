import { useState, type FormEvent } from 'react'
import { type GymExercise } from '../../lib/gym'

export const GYM_SESSION_ENTRY_ID = 'gym-session-entry'
type Focus = 'Glutes + legs' | 'Back + shoulders' | ''

interface Props {
  record?: GymExercise
  onSave: (entry: GymExercise) => void
  onDelete: () => void
}

export function GymSessionEntry({ record, onSave, onDelete }: Props) {
  const savedFocus = record?.name === 'Glutes + legs' || record?.name === 'Back + shoulders' ? record.name : ''
  const [focus, setFocus] = useState<Focus>(savedFocus)
  const [note, setNote] = useState(record?.note ?? '')

  const save = (nextFocus: Focus, nextNote: string) => {
    const trimmed = nextNote.trim()
    if (!nextFocus && !trimmed) {
      if (record) onDelete()
      return
    }
    onSave({ id: GYM_SESSION_ENTRY_ID, name: nextFocus || 'Session note', ...(trimmed ? { note: trimmed } : {}) })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save(focus, note)
  }

  return (
    <div className="mt-3 border-t border-stone-100 pt-3">
      <p className="text-[12px] font-medium text-stone-700">Focus or note for this day</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['Glutes + legs', 'Back + shoulders'] as const).map(option => (
          <button key={option} type="button" aria-pressed={focus === option} onClick={() => {
            const next = focus === option ? '' : option
            setFocus(next)
            save(next, note)
          }} className={`min-h-10 rounded-xl border px-3 text-[12px] font-medium ${focus === option ? 'border-[#1a4731] bg-[#e5f1e9] text-[#1a4731]' : 'border-stone-200 bg-white text-stone-600'}`}>
            {option}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-2 flex gap-2">
        <input aria-label="Session note" maxLength={500} value={note} onChange={event => setNote(event.target.value)} placeholder="Or write what you did" className="min-w-0 min-h-10 flex-1 rounded-xl border border-stone-200 px-3 text-[13px] text-stone-900" />
        <button type="submit" className="min-h-10 rounded-xl bg-[#1e3a5f] px-3 text-[12px] font-medium text-white">Save</button>
      </form>
    </div>
  )
}
