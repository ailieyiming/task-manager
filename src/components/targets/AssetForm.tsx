import { useState, type FormEvent } from 'react'
import type { Target } from '../../store/types'
import { progressFromSgdTotal } from '../../lib/assets'
import { useTargetsStore } from '../../store/targets'
import { BottomSheet } from '../layout/BottomSheet'

interface Props { target: Target; onClose: () => void }

export function AssetForm({ target, onClose }: Props) {
  const { updateTarget } = useTargetsStore()
  const [total, setTotal] = useState('')
  const [error, setError] = useState('')
  const amount = Number(total)
  const valid = total.trim() !== '' && Number.isFinite(amount) && amount >= 0 && amount <= 1_000_000_000
  const percent = valid ? progressFromSgdTotal(amount) : null

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!valid || percent === null) {
      setError('Enter a valid total in SGD.')
      return
    }
    updateTarget(target.id, { kind: 'assets', assetProgressPercent: percent })
    setTotal('')
    onClose()
  }

  return <BottomSheet title="Update asset progress" onClose={onClose}>
    <form onSubmit={save} autoComplete="off" className="space-y-4">
      <p className="text-[13px] text-stone-600">Enter the new total in SGD. The app saves only the percentage. It does not save the amount or account details.</p>
      <label className="block text-[13px] font-medium text-stone-700">Total assets (SGD)
        <input type="number" inputMode="decimal" min="0" step="0.01" autoComplete="off" value={total} onChange={event => { setTotal(event.target.value); setError('') }} className="mt-1 w-full min-h-11 rounded-xl border border-stone-200 px-3 text-[16px]" required autoFocus />
      </label>
      {percent !== null && <p className="rounded-xl bg-[#edf2f5] p-3 text-[20px] font-bold text-[#1e3a5f]">{percent.toFixed(2)}%</p>}
      {error && <p role="alert" className="text-[12px] text-red-600">{error}</p>}
      <button type="submit" className="w-full min-h-12 rounded-xl bg-[#1e3a5f] text-white text-[14px] font-semibold">Save percentage</button>
    </form>
  </BottomSheet>
}
