import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Bookmark,
  LayoutGrid,
  List as ListIcon,
  Search,
  X,
} from 'lucide-react'
import { ALL_MEDIUMS } from '../types'
import type {
  ArchiveLayout,
  ArchiveSort,
  CuratedItem,
  CurationList,
  Medium,
} from '../types'
import { extractDomain, formatDuration } from '../lib/utils'
import { CuratedCard } from './CuratedCard'

interface ArchiveViewProps {
  items: CuratedItem[]
  lists: CurationList[]
  listsMap: Map<string, CurationList>
  savedSet: Set<string>
  readSet: Set<string>
  searchInputRef: React.RefObject<HTMLInputElement | null>
  onToggleSave: (id: string) => void
  onToggleRead: (id: string) => void
  onSelectList: (slug: string) => void
  onDelete: (id: string) => void
}

function useColumnCount(): number {
  const [cols, setCols] = useState(() => {
    if (typeof window === 'undefined') return 3
    if (window.innerWidth >= 1024) return 3
    if (window.innerWidth >= 640) return 2
    return 1
  })

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) setCols(3)
      else if (window.innerWidth >= 640) setCols(2)
      else setCols(1)
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return cols
}

function LedgerThumb({
  imageUrl,
  alt,
}: {
  imageUrl?: string
  alt: string
}) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <span
        aria-hidden="true"
        className="hidden h-7 w-12 shrink-0 rounded-[4px] border border-[var(--hairline)] bg-[var(--bg-raised)]/60 sm:inline-block"
      />
    )
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="hidden h-7 w-12 shrink-0 rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-raised)] object-cover sm:inline-block"
    />
  )
}

export function ArchiveView({
  items,
  lists,
  listsMap,
  savedSet,
  readSet,
  searchInputRef,
  onToggleSave,
  onToggleRead,
  onSelectList,
  onDelete,
}: ArchiveViewProps) {
  const [query, setQuery] = useState('')
  const [mediumFilter, setMediumFilter] = useState<Medium | 'all'>('all')
  const [listFilter, setListFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<ArchiveSort>('newest')
  const [layout, setLayout] = useState<ArchiveLayout>('grid')
  const colCount = useColumnCount()

  const isFiltered =
    query.trim() !== '' || mediumFilter !== 'all' || listFilter !== 'all'

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = items.filter((item) => {
      if (mediumFilter !== 'all' && item.medium !== mediumFilter) return false
      if (listFilter !== 'all' && item.listSlug !== listFilter) return false
      if (!q) return true

      const listTitle = listsMap.get(item.listSlug)?.title ?? item.listSlug
      const haystack = [
        item.title ?? '',
        item.body ?? '',
        item.creator,
        item.note,
        listTitle,
        extractDomain(item.url),
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(q)
    })

    const sorted = [...base]
    if (sortBy === 'newest') {
      sorted.sort(
        (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
      )
    } else if (sortBy === 'shortest') {
      sorted.sort((a, b) => (a.minutes ?? 1) - (b.minutes ?? 1))
    } else if (sortBy === 'classic') {
      sorted.sort((a, b) => a.publishedYear - b.publishedYear)
    }
    return sorted
  }, [items, query, mediumFilter, listFilter, sortBy, listsMap])

  const totalMinutes = useMemo(
    () => filteredItems.reduce((sum, i) => sum + (i.minutes ?? 1), 0),
    [filteredItems],
  )

  const columns = useMemo(() => {
    const buckets: CuratedItem[][] = Array.from({ length: colCount }, () => [])
    filteredItems.forEach((item, index) => {
      buckets[index % colCount].push(item)
    })
    return buckets
  }, [filteredItems, colCount])

  const resetFilters = () => {
    setQuery('')
    setMediumFilter('all')
    setListFilter('all')
  }

  const selectClass =
    'ui-press h-9 w-full min-w-0 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-input)] px-3 py-1.5 text-[13px] leading-5 font-medium text-[var(--text-primary)] outline-none hover:border-[var(--border-strong)] focus:border-[var(--text-primary)] sm:w-auto'

  return (
    <div className="animate-view-enter mx-auto max-w-[1440px] px-4 pt-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      {/* Header Row */}
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] sm:text-[34px]">
            Complete index
          </h1>
          <p className="font-mono-figure mt-2 text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
            {isFiltered
              ? `${filteredItems.length} of ${items.length} pieces · ${totalMinutes} min`
              : `${items.length} pieces · ${totalMinutes} min`}
          </p>
        </div>

        {/* High-Contrast Layout Switcher */}
        <div
          role="group"
          aria-label="Index view style"
          className="inline-flex h-9 items-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-raised)]/80 p-0.5"
        >
          <button
            type="button"
            onClick={() => setLayout('grid')}
            aria-pressed={layout === 'grid'}
            className={`ui-press inline-flex h-8 items-center gap-2 rounded-[6px] border px-3 text-[13px] leading-5 cursor-pointer ${
              layout === 'grid'
                ? 'active-surface border-[var(--border-control)] bg-[var(--bg-card)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <LayoutGrid className="size-4" strokeWidth={1.75} />
            <span>Cards</span>
          </button>
          <button
            type="button"
            onClick={() => setLayout('index')}
            aria-pressed={layout === 'index'}
            className={`ui-press inline-flex h-8 items-center gap-2 rounded-[6px] border px-3 text-[13px] leading-5 cursor-pointer ${
              layout === 'index'
                ? 'active-surface border-[var(--border-control)] bg-[var(--bg-card)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ListIcon className="size-4" strokeWidth={1.75} />
            <span>Ledger</span>
          </button>
        </div>
      </header>

      {/* High-Contrast Filter Bar */}
      <div className="mb-6 grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--text-secondary)]"
            strokeWidth={1.75}
          />
          <input
            ref={searchInputRef}
            id="archive-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search"
            className="ui-press h-9 w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-input)] pr-8 pl-9 text-[14px] leading-5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none hover:border-[var(--border-strong)] focus:border-[var(--text-primary)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="ui-press absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-[4px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          ) : (
            <kbd className="font-mono-figure pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-raised)] px-1.5 py-0.5 text-[11px] leading-none font-medium text-[var(--text-secondary)] sm:inline-block">
              /
            </kbd>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            aria-label="Filter by format"
            value={mediumFilter}
            onChange={(e) => setMediumFilter(e.target.value as Medium | 'all')}
            className={selectClass}
          >
            <option value="all">All formats</option>
            {ALL_MEDIUMS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by shelf"
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            className={selectClass}
          >
            <option value="all">All shelves</option>
            {lists.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort entries"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ArchiveSort)}
            className={selectClass}
          >
            <option value="newest">Newest</option>
            <option value="shortest">Shortest</option>
            <option value="classic">Oldest</option>
          </select>

          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="ui-press col-span-3 justify-self-start text-[13px] leading-5 font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer sm:col-auto sm:px-2"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Directory Content */}
      {filteredItems.length === 0 ? (
        <div className="surface-card rounded-[16px] px-6 py-16 text-center">
          <p className="text-[15px] leading-6 font-semibold text-[var(--text-primary)]">
            No matching pieces found
          </p>
          <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
            Try another search term or clear active filters
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="ui-press mt-3 text-[13px] leading-5 font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : layout === 'grid' ? (
        <div className="flex items-start gap-4">
          {columns.map((colItems, colIdx) => (
            <div key={colIdx} className="flex min-w-0 flex-1 flex-col gap-4">
              {colItems.map((item) => (
                <CuratedCard
                  key={item.id}
                  item={item}
                  list={listsMap.get(item.listSlug)}
                  isSaved={savedSet.has(item.id)}
                  isRead={readSet.has(item.id)}
                  variant="archive"
                  onToggleSave={onToggleSave}
                  onToggleRead={onToggleRead}
                  onSelectList={onSelectList}
                  onDelete={onDelete}
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        /* High-Contrast Ledger Table with aligned cover micro-thumbnails */
        <div className="surface-card overflow-hidden rounded-[16px]">
          <div className="hidden h-10 items-center gap-4 border-b border-[var(--border-default)] bg-[var(--bg-raised)]/80 px-5 text-[12px] leading-4 font-semibold text-[var(--text-secondary)] md:grid md:grid-cols-[36px_minmax(0,1fr)_168px_112px_120px_36px]">
            <span className="text-right">#</span>
            <span>Piece</span>
            <span>Author</span>
            <span>Shelf</span>
            <span className="text-right">Duration</span>
            <span className="sr-only">Queue</span>
          </div>

          <div className="divide-y divide-[var(--hairline)]">
            {filteredItems.map((item, idx) => {
              const isSaved = savedSet.has(item.id)
              const listTitle = listsMap.get(item.listSlug)?.title ?? item.listSlug
              const displayTitle =
                item.title ??
                (item.body
                  ? `“${item.body.slice(0, 88)}${item.body.length > 88 ? '…' : ''}”`
                  : item.url)

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-2 px-4 py-3 transition-colors sm:px-5 md:grid md:grid-cols-[36px_minmax(0,1fr)_168px_112px_120px_36px] md:items-center md:gap-4 ${
                    isSaved
                      ? 'bg-[var(--accent-soft)]/50 hover:bg-[var(--accent-soft)]/75'
                      : 'hover:bg-[var(--bg-raised)]/45'
                  }`}
                >
                  <span className="font-mono-figure hidden text-right text-[12px] leading-4 text-[var(--text-muted)] md:inline-block">
                    {idx + 1}
                  </span>

                  <div className="flex min-w-0 items-center gap-3">
                    <LedgerThumb
                      imageUrl={item.imageUrl}
                      alt={item.title ?? item.creator}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ui-press truncate text-[15px] leading-5 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                        >
                          <span>{displayTitle}</span>
                          <ArrowUpRight
                            className="ml-1 inline size-4 align-text-bottom text-[var(--text-secondary)]"
                            strokeWidth={1.75}
                          />
                        </a>
                        <span className="font-mono-figure text-[12px] leading-4 text-[var(--text-muted)]">
                          {extractDomain(item.url)}
                        </span>
                      </div>

                      {item.note && (
                        <p className="mt-1 line-clamp-1 text-[13px] leading-5 text-[var(--text-secondary)]">
                          {item.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 md:contents">
                    <span className="truncate text-[13px] leading-5 font-medium text-[var(--text-primary)]">
                      {item.creator}
                    </span>

                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectList(item.listSlug)}
                        className="ui-press inline-flex h-6 items-center rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-raised)]/80 px-2 text-[12px] leading-4 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        {listTitle}
                      </button>
                    </div>

                    <span className="font-mono-figure text-right text-[12px] leading-4 text-[var(--text-secondary)]">
                      {item.medium} · {formatDuration(item.minutes)}
                    </span>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id)}
                        aria-label={isSaved ? 'Remove from queue' : 'Add to queue'}
                        aria-pressed={isSaved}
                        className={`ui-press inline-flex size-8 items-center justify-center rounded-[8px] border cursor-pointer ${
                          isSaved
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-control)] bg-[var(--bg-control)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Bookmark
                          className={`size-4 ${isSaved ? 'fill-current' : ''}`}
                          strokeWidth={1.75}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
