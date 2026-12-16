import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { ALL_MEDIUMS } from '../types'
import type { CuratedItem, CurationList, Medium } from '../types'
import { extractYouTubeId, isTwitterOrXUrl, slugify } from '../lib/utils'

interface AddLinkModalProps {
  isOpen: boolean
  lists: CurationList[]
  defaultListSlug?: string
  curatorHandle: string
  onClose: () => void
  onAdd: (item: CuratedItem, newList?: CurationList) => void
}

export function AddLinkModal({
  isOpen,
  lists,
  defaultListSlug,
  curatorHandle,
  onClose,
  onAdd,
}: AddLinkModalProps) {
  const [url, setUrl] = useState('')
  const [medium, setMedium] = useState<Medium>('Essay')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [creator, setCreator] = useState('')
  const [publishedLabel, setPublishedLabel] = useState(
    new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  )
  const [minutes, setMinutes] = useState('6')
  const [imageUrl, setImageUrl] = useState('')
  const [imageEditedManually, setImageEditedManually] = useState(false)
  const [isDetectingMeta, setIsDetectingMeta] = useState(false)
  const [previewFailed, setPreviewFailed] = useState(false)
  const [listSlug, setListSlug] = useState(
    defaultListSlug ?? lists[0]?.slug ?? 'thinking',
  )
  const [isCreatingList, setIsCreatingList] = useState(false)
  const [newListTitle, setNewListTitle] = useState('')
  const [newListDesc, setNewListDesc] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (defaultListSlug) {
      setListSlug(defaultListSlug)
    }
  }, [defaultListSlug])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  // Auto-detect OpenGraph cover image & metadata when a valid URL is pasted
  useEffect(() => {
    if (!isOpen) return
    const clean = url.trim()
    if (!clean) return

    const normalized = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`
    let parsed: URL
    try {
      parsed = new URL(normalized)
      if (!parsed.hostname.includes('.')) return
    } catch {
      return
    }

    const ytId = extractYouTubeId(normalized)
    if (ytId) {
      if (!imageEditedManually) {
        setImageUrl(`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`)
        setPreviewFailed(false)
      }
      return
    }

    if (isTwitterOrXUrl(normalized)) return

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setIsDetectingMeta(true)
      try {
        const res = await fetch(
          `https://api.microlink.io/?url=${encodeURIComponent(normalized)}`,
          { signal: controller.signal },
        )
        if (!res.ok) return
        const json = (await res.json()) as {
          status?: string
          data?: {
            title?: string
            author?: string
            publisher?: string
            image?: { url?: string }
          }
        }
        const meta = json.data
        if (!meta) return
        if (meta.image?.url && !imageEditedManually) {
          setImageUrl(meta.image.url)
          setPreviewFailed(false)
        }
        setTitle((prev) => (prev.trim() ? prev : meta.title?.trim() ?? ''))
        setCreator((prev) =>
          prev.trim()
            ? prev
            : meta.author?.trim() || meta.publisher?.trim() || '',
        )
      } catch {
        // Ignore network/abort failures cleanly
      } finally {
        setIsDetectingMeta(false)
      }
    }, 450)

    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [url, isOpen, imageEditedManually])

  if (!isOpen) return null

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl)
    setError('')
    const ytId = extractYouTubeId(nextUrl)
    if (ytId) {
      setMedium('Video')
      if (!imageEditedManually) {
        setImageUrl(`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`)
        setPreviewFailed(false)
      }
    } else if (isTwitterOrXUrl(nextUrl)) {
      setMedium('Note')
      try {
        const pathParts = new URL(nextUrl).pathname.split('/').filter(Boolean)
        if (pathParts[0] && !creator) {
          setCreator(pathParts[0])
        }
      } catch {
        // ignore
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanUrl = url.trim()
    if (!cleanUrl) {
      setError('Enter a valid URL')
      return
    }

    let normalizedUrl = cleanUrl
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    if (medium === 'Note' && !body.trim() && !title.trim()) {
      setError('Paste the note passage or enter a title')
      return
    }

    if (medium !== 'Note' && !title.trim()) {
      setError('Enter the piece title')
      return
    }

    if (!note.trim()) {
      setError('Add one sentence explaining why this piece is worth reading')
      return
    }

    let targetSlug = listSlug
    let createdList: CurationList | undefined

    if (isCreatingList) {
      const cleanListTitle = newListTitle.trim()
      if (!cleanListTitle) {
        setError('Enter a name for the new shelf')
        return
      }
      const slug = slugify(cleanListTitle) || `shelf-${Date.now()}`
      targetSlug = slug
      if (!lists.some((l) => l.slug === slug)) {
        createdList = {
          slug,
          title: cleanListTitle,
          description:
            newListDesc.trim() ||
            `Hand-picked pieces on ${cleanListTitle.toLowerCase()}.`,
        }
      }
    }

    const ytId = extractYouTubeId(normalizedUrl)
    const parsedMins = Number.parseInt(minutes, 10)
    const yearMatch = publishedLabel.match(/\b(19|20)\d{2}\b/)
    const publishedYear = yearMatch
      ? Number.parseInt(yearMatch[0], 10)
      : new Date().getFullYear()

    const resolvedImage =
      imageUrl.trim() ||
      (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined)

    const newItem: CuratedItem = {
      id: `user-${Date.now()}`,
      url: normalizedUrl,
      title: medium === 'Note' && !title.trim() ? null : title.trim(),
      body: medium === 'Note' ? body.trim() || title.trim() : undefined,
      creator: creator.trim() || 'Unknown',
      creatorHandle:
        medium === 'Note' && creator.trim() && !creator.trim().startsWith('@')
          ? `@${creator.trim().replace(/\s+/g, '')}`
          : undefined,
      medium,
      publishedLabel: publishedLabel.trim() || String(publishedYear),
      publishedYear,
      minutes: Number.isFinite(parsedMins) && parsedMins > 0 ? parsedMins : null,
      imageUrl: resolvedImage,
      listSlug: targetSlug,
      note: note.trim(),
      curator: curatorHandle || 'you',
      addedAt: new Date().toISOString(),
      isUserAdded: true,
    }

    onAdd(newItem, createdList)

    setUrl('')
    setTitle('')
    setBody('')
    setCreator('')
    setImageUrl('')
    setImageEditedManually(false)
    setPreviewFailed(false)
    setNote('')
    setMinutes('6')
    setIsCreatingList(false)
    setNewListTitle('')
    setNewListDesc('')
    setError('')
    onClose()
  }

  const inputClass =
    'ui-press h-9 w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-input)] px-3 text-[14px] leading-5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none hover:border-[var(--border-strong)] focus:border-[var(--text-primary)]'
  const textareaClass =
    'ui-press w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-input)] p-3 text-[14px] leading-5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none hover:border-[var(--border-strong)] focus:border-[var(--text-primary)]'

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
        aria-labelledby="add-link-title"
        style={{ boxShadow: 'var(--shadow-floating)' }}
        className="animate-sheet-enter max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[16px] border border-[var(--border-default)] bg-[var(--bg-card)] p-5 sm:rounded-[16px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="add-link-title"
              className="text-[18px] leading-6 font-semibold text-[var(--text-primary)]"
            >
              Curate a piece
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
              Add something worth revisiting
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ui-press inline-flex size-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                URL
              </label>
              {isDetectingMeta && (
                <span className="font-mono-figure text-[11px] leading-4 text-[var(--text-muted)]">
                  Fetching cover and title
                </span>
              )}
            </div>
            <input
              type="text"
              autoFocus
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://ciechanow.ski/mechanical-watch/"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Format
              </label>
              <select
                value={medium}
                onChange={(e) => setMedium(e.target.value as Medium)}
                className={inputClass}
              >
                {ALL_MEDIUMS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Minutes
              </label>
              <input
                type="number"
                min={1}
                max={600}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="7"
                className={inputClass}
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Published
              </label>
              <input
                type="text"
                value={publishedLabel}
                onChange={(e) => setPublishedLabel(e.target.value)}
                placeholder="Oct 2022"
                className={inputClass}
              />
            </div>
          </div>

          {medium === 'Note' ? (
            <div>
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Passage
              </label>
              <textarea
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Exact quote or note"
                className={textareaClass}
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mechanical Watch"
                className={inputClass}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Author
              </label>
              <input
                type="text"
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder="Bartosz Ciechanowski"
                className={inputClass}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                  Shelf
                </label>
                <button
                  type="button"
                  onClick={() => setIsCreatingList((v) => !v)}
                  className="ui-press text-[12px] leading-4 font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                >
                  {isCreatingList ? 'Pick existing' : 'New shelf'}
                </button>
              </div>
              {isCreatingList ? (
                <input
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  placeholder="Design"
                  className={inputClass}
                />
              ) : (
                <select
                  value={listSlug}
                  onChange={(e) => setListSlug(e.target.value)}
                  className={inputClass}
                >
                  {lists.map((l) => (
                    <option key={l.slug} value={l.slug}>
                      {l.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {isCreatingList && (
            <div>
              <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                Shelf description
              </label>
              <input
                type="text"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder="What belongs on this shelf"
                className={inputClass}
              />
            </div>
          )}

          {medium !== 'Note' && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                  Cover image URL (optional, auto-filled when found)
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl('')
                      setImageEditedManually(true)
                    }}
                    className="ui-press text-[12px] leading-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value)
                  setImageEditedManually(true)
                  setPreviewFailed(false)
                }}
                placeholder="https://..."
                className={inputClass}
              />
              {imageUrl && !previewFailed && (
                <div className="mt-2 aspect-[1.91/1] w-44 overflow-hidden rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-raised)]">
                  <img
                    src={imageUrl}
                    alt="Cover preview"
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewFailed(true)}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
              Curator note
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => {
                setNote(e.target.value)
                setError('')
              }}
              placeholder="Why this earned a place in your index"
              className={textareaClass}
            />
          </div>

          {error && (
            <p className="rounded-[8px] border border-[var(--negative-border)] bg-[var(--negative-soft)] px-3 py-2 text-[13px] leading-5 font-medium text-[var(--negative)]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="ui-press h-9 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-control)] px-4 text-[14px] leading-5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ui-press active-surface h-9 rounded-[8px] bg-[var(--btn-fill)] px-4 text-[14px] leading-5 font-medium text-[var(--btn-text)] hover:bg-[var(--btn-fill-hover)] cursor-pointer"
            >
              Save to index
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
