import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Upload, X } from 'lucide-react'
import type { PersistedState } from '../types'

interface DataModalProps {
  isOpen: boolean
  state: PersistedState
  onClose: () => void
  onUpdateHandle: (handle: string) => void
  onImport: (nextState: PersistedState) => void
  onReset: () => void
}

export function DataModal({
  isOpen,
  state,
  onClose,
  onUpdateHandle,
  onImport,
  onReset,
}: DataModalProps) {
  const [handleInput, setHandleInput] = useState(state.curatorHandle)
  const [statusMessage, setStatusMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setHandleInput(state.curatorHandle)
  }, [state.curatorHandle])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleExport = () => {
    const payload = JSON.stringify(state, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `unslop-backup-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setStatusMessage('Exported JSON backup')
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const raw = await file.text()
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      onImport({
        userItems: Array.isArray(parsed.userItems) ? parsed.userItems : [],
        deletedSeedIds: Array.isArray(parsed.deletedSeedIds)
          ? parsed.deletedSeedIds
          : [],
        customLists: Array.isArray(parsed.customLists)
          ? parsed.customLists
          : [],
        savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
        readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
        curatorHandle:
          typeof parsed.curatorHandle === 'string' &&
          parsed.curatorHandle.trim()
            ? parsed.curatorHandle.trim()
            : state.curatorHandle,
      })
      setStatusMessage('Imported JSON backup')
    } catch {
      setStatusMessage('Invalid JSON backup file')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-modal-title"
        style={{ boxShadow: 'var(--shadow-floating)' }}
        className="animate-sheet-enter max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[16px] border border-[var(--border-default)] bg-[var(--bg-card)] p-5 sm:rounded-[16px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="data-modal-title"
              className="text-[18px] leading-6 font-semibold text-[var(--text-primary)]"
            >
              Local data and handle
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
              Stored locally in your browser. Export a plain JSON file anytime so your index stays yours.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ui-press inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
            Curator handle
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder="you"
              className="ui-press h-9 flex-1 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-input)] px-3 text-[14px] leading-5 text-[var(--text-primary)] outline-none hover:border-[var(--border-strong)] focus:border-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => {
                const clean = handleInput.trim() || 'you'
                onUpdateHandle(clean)
                setStatusMessage(`Saved handle @${clean}`)
              }}
              className="ui-press active-surface h-9 rounded-[8px] bg-[var(--btn-fill)] px-4 text-[13px] leading-5 font-medium text-[var(--btn-text)] hover:bg-[var(--btn-fill-hover)] cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="ui-press flex h-9 items-center justify-center gap-2 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-control)] px-3 text-[13px] leading-5 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            <Download className="size-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="ui-press flex h-9 items-center justify-center gap-2 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-control)] px-3 text-[13px] leading-5 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            <Upload className="size-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="mt-4 border-t border-[var(--hairline)] pt-4">
          <button
            type="button"
            onClick={() => {
              onReset()
              setStatusMessage('Reset to default index')
            }}
            className="ui-press inline-flex items-center gap-2 text-[13px] leading-5 font-medium text-[var(--text-secondary)] hover:text-[var(--negative)] cursor-pointer"
          >
            <RotateCcw className="size-4" strokeWidth={1.75} />
            <span>Reset local state</span>
          </button>
        </div>

        {statusMessage && (
          <p className="mt-3 rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-control)] px-3 py-2 text-[13px] leading-5 font-medium text-[var(--text-primary)]">
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  )
}
