import { useMemo } from 'react'
import { ArrowRight, Shuffle, X } from 'lucide-react'
import type { CuratedItem, CurationList, TimeBudget } from '../types'
import { CuratedCard } from './CuratedCard'

interface FeedViewProps {
  items: CuratedItem[]
  lists: CurationList[]
  listsMap: Map<string, CurationList>
  savedSet: Set<string>
  readSet: Set<string>
  timeBudget: TimeBudget
  spotlightId: string | null
  onTimeBudgetChange: (budget: TimeBudget) => void
  onPickRandom: () => void
  onClearSpotlight: () => void
  onToggleSave: (id: string) => void
  onToggleRead: (id: string) => void
  onSelectList: (slug: string) => void
  onViewAllLists: () => void
  onDelete: (id: string) => void
}

const TIME_BUDGET_OPTIONS: Array<{
  id: TimeBudget
  label: string
  shortLabel: string
}> = [
  { id: 'all', label: 'All pieces', shortLabel: 'All' },
  { id: 'quick', label: '5 min or less', shortLabel: '≤ 5 min' },
  { id: 'medium', label: '6 to 15 min', shortLabel: '6–15 min' },
  { id: 'deep', label: 'Over 15 min', shortLabel: '15+ min' },
]

export function matchesTimeBudget(
  item: CuratedItem,
  budget: TimeBudget,
): boolean {
  if (budget === 'all') return true
  const mins = item.minutes ?? 1
  if (budget === 'quick') return mins <= 5
  if (budget === 'medium') return mins >= 6 && mins <= 15
  return mins > 15
}

export function FeedView({
  items,
  lists,
  listsMap,
  savedSet,
  readSet,
  timeBudget,
  spotlightId,
  onTimeBudgetChange,
  onPickRandom,
  onClearSpotlight,
  onToggleSave,
  onToggleRead,
  onSelectList,
  onViewAllLists,
  onDelete,
}: FeedViewProps) {
  const budgetCounts = useMemo(() => {
    return {
      all: items.length,
      quick: items.filter((i) => matchesTimeBudget(i, 'quick')).length,
      medium: items.filter((i) => matchesTimeBudget(i, 'medium')).length,
      deep: items.filter((i) => matchesTimeBudget(i, 'deep')).length,
    }
  }, [items])

  const shelfCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      counts.set(item.listSlug, (counts.get(item.listSlug) ?? 0) + 1)
    }
    return counts
  }, [items])

  const filteredItems = useMemo(
    () => items.filter((item) => matchesTimeBudget(item, timeBudget)),
    [items, timeBudget],
  )

  const spotlightItem = useMemo(
    () =>
      spotlightId ? items.find((i) => i.id === spotlightId) ?? null : null,
    [items, spotlightId],
  )

  const streamItems = useMemo(
    () =>
      spotlightItem
        ? filteredItems.filter((item) => item.id !== spotlightItem.id)
        : filteredItems,
    [filteredItems, spotlightItem],
  )

  return (
    <div className="animate-view-enter mx-auto max-w-[1160px] px-4 pt-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-10">
        {/* Left Navigation & Filter Column */}
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <div>
            <p className="mb-2 px-3 text-[12px] leading-4 font-semibold text-[var(--text-secondary)]">
              Reading window
            </p>
            <div
              role="group"
              aria-label="Filter by reading time"
              className="flex flex-col gap-1"
            >
              {TIME_BUDGET_OPTIONS.map((opt) => {
                const active = timeBudget === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onTimeBudgetChange(opt.id)}
                    className={`ui-press relative flex h-9 items-center justify-between rounded-[8px] border px-3 text-left text-[14px] leading-5 cursor-pointer ${
                      active
                        ? 'active-surface border-[var(--border-control)] bg-[var(--bg-card)] font-semibold text-[var(--text-primary)]'
                        : 'border-transparent font-normal text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r bg-[var(--accent)]"
                      />
                    )}
                    <span>{opt.label}</span>
                    <span
                      className={`font-mono-figure text-[12px] leading-4 ${
                        active
                          ? 'font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {budgetCounts[opt.id]}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={onPickRandom}
              title="Draw one piece (shortcut: R)"
              className="ui-press mt-3 flex h-9 w-full items-center justify-between rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 text-[13px] leading-5 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Shuffle
                  className="size-4 text-[var(--text-secondary)]"
                  strokeWidth={1.75}
                />
                <span>Draw one piece</span>
              </span>
              <kbd className="font-mono-figure rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-raised)] px-1.5 py-0.5 text-[11px] leading-none font-medium text-[var(--text-secondary)]">
                R
              </kbd>
            </button>
          </div>

          {/* Shelves Section */}
          <div className="mt-6 border-t border-[var(--border-default)] pt-6">
            <div className="mb-2 flex items-center justify-between px-3">
              <p className="text-[12px] leading-4 font-semibold text-[var(--text-secondary)]">
                Shelves
              </p>
              <button
                type="button"
                onClick={onViewAllLists}
                className="ui-press inline-flex items-center gap-1 text-[12px] leading-4 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <span>All</span>
                <ArrowRight
                  className="size-4 text-[var(--text-secondary)]"
                  strokeWidth={1.75}
                />
              </button>
            </div>

            <ul className="flex flex-col gap-0.5">
              {lists.map((shelf) => (
                <li key={shelf.slug}>
                  <button
                    type="button"
                    onClick={() => onSelectList(shelf.slug)}
                    className="ui-press flex h-8 w-full items-center justify-between rounded-[8px] px-3 text-[14px] leading-5 text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <span className="truncate">{shelf.title}</span>
                    <span className="font-mono-figure text-[12px] leading-4 text-[var(--text-muted)]">
                      {shelfCounts.get(shelf.slug) ?? 0}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main Curated Stream — Proportioned for comfortable text & cover art */}
        <div className="min-w-0 max-w-[680px]">
          <header className="mb-6">
            <h1 className="font-display text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] sm:text-[34px]">
              Essays, talks, and notes worth reading twice
            </h1>
            <p className="mt-2 max-w-[38rem] text-[15px] leading-6 text-[var(--text-secondary)]">
              Chosen by hand for slow reading, with one honest note on why each piece earned its place
            </p>
          </header>

          {/* Mobile & Tablet (< 1024px) High-Contrast Reading Window Controls */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 lg:hidden">
            <div
              role="group"
              aria-label="Filter by reading time"
              className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto"
            >
              {TIME_BUDGET_OPTIONS.map((opt) => {
                const active = timeBudget === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onTimeBudgetChange(opt.id)}
                    className={`ui-press inline-flex h-9 shrink-0 items-center gap-2 rounded-[8px] border px-3 text-[13px] leading-5 cursor-pointer ${
                      active
                        ? 'border-transparent bg-[var(--btn-fill)] font-medium text-[var(--btn-text)]'
                        : 'border-[var(--border-control)] bg-[var(--bg-card)] font-normal text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{opt.shortLabel}</span>
                    <span
                      className={`font-mono-figure text-[12px] ${
                        active ? 'opacity-80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {budgetCounts[opt.id]}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={onPickRandom}
              className="ui-press inline-flex h-9 shrink-0 items-center gap-2 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 text-[13px] leading-5 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Shuffle
                className="size-4 text-[var(--text-secondary)]"
                strokeWidth={1.75}
              />
              <span>Draw one</span>
            </button>
          </div>

          {/* Random Selection */}
          {spotlightItem && (
            <section aria-label="Selected entry" className="mb-6">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[13px] leading-5 font-semibold text-[var(--accent-ink)]">
                  Drawn for right now
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onPickRandom}
                    className="ui-press text-[13px] leading-5 font-medium text-[var(--text-secondary)] underline decoration-[var(--border-control)] underline-offset-4 hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Draw another
                  </button>
                  <button
                    type="button"
                    onClick={onClearSpotlight}
                    aria-label="Clear drawn piece"
                    className="ui-press inline-flex size-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="size-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
              <CuratedCard
                item={spotlightItem}
                list={listsMap.get(spotlightItem.listSlug)}
                isSaved={savedSet.has(spotlightItem.id)}
                isRead={readSet.has(spotlightItem.id)}
                highlighted
                onToggleSave={onToggleSave}
                onToggleRead={onToggleRead}
                onSelectList={onSelectList}
                onDelete={onDelete}
              />
            </section>
          )}

          {/* Main Curated Entries */}
          {streamItems.length > 0 ? (
            <div className="flex flex-col gap-4">
              {streamItems.map((item) => (
                <CuratedCard
                  key={item.id}
                  item={item}
                  list={listsMap.get(item.listSlug)}
                  isSaved={savedSet.has(item.id)}
                  isRead={readSet.has(item.id)}
                  onToggleSave={onToggleSave}
                  onToggleRead={onToggleRead}
                  onSelectList={onSelectList}
                  onDelete={onDelete}
                />
              ))}
            </div>
          ) : (
            <div className="surface-card rounded-[16px] px-6 py-12 text-center">
              <p className="text-[14px] leading-5 font-medium text-[var(--text-primary)]">
                No pieces fit this reading window
              </p>
              <button
                type="button"
                onClick={() => onTimeBudgetChange('all')}
                className="ui-press mt-2 text-[13px] leading-5 font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
              >
                Show all pieces
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
