import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { CuratedItem, CurationList } from '../types'
import { formatDuration } from '../lib/utils'
import { CuratedCard } from './CuratedCard'
import { ReadingDeskStrip } from './ReadingDeskCard'

interface SavedViewProps {
  items: CuratedItem[]
  listsMap: Map<string, CurationList>
  savedSet: Set<string>
  readSet: Set<string>
  onToggleSave: (id: string) => void
  onToggleRead: (id: string) => void
  onSelectList: (slug: string) => void
  onNavigateArchive: () => void
  onDelete: (id: string) => void
}

export function SavedView({
  items,
  listsMap,
  savedSet,
  readSet,
  onToggleSave,
  onToggleRead,
  onSelectList,
  onNavigateArchive,
  onDelete,
}: SavedViewProps) {
  const [tab, setTab] = useState<'unread' | 'read'>('unread')
  const [showBreakdown, setShowBreakdown] = useState(false)

  const savedItems = useMemo(
    () => items.filter((item) => savedSet.has(item.id)),
    [items, savedSet],
  )

  const unreadItems = useMemo(
    () => savedItems.filter((item) => !readSet.has(item.id)),
    [savedItems, readSet],
  )

  const completedItems = useMemo(
    () => savedItems.filter((item) => readSet.has(item.id)),
    [savedItems, readSet],
  )

  const unreadTotalMinutes = useMemo(
    () => unreadItems.reduce((sum, item) => sum + (item.minutes ?? 1), 0),
    [unreadItems],
  )

  const visibleItems = tab === 'unread' ? unreadItems : completedItems

  return (
    <div className="animate-view-enter mx-auto max-w-[780px] px-4 pt-8 pb-24 sm:px-6 md:pb-16">
      <header className="mb-6">
        <h1 className="font-display text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] sm:text-[34px]">
          Reading queue
        </h1>
        <p className="mt-2 text-[15px] leading-6 text-[var(--text-secondary)]">
          Keep a small stack, finish what you save, and clear your queue
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)] pb-4">
        <div
          role="tablist"
          aria-label="Queue status"
          className="inline-flex h-9 items-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-raised)]/80 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'unread'}
            onClick={() => setTab('unread')}
            className={`ui-press inline-flex h-8 items-center gap-2 rounded-[6px] border px-3 text-[13px] leading-5 cursor-pointer ${
              tab === 'unread'
                ? 'active-surface border-[var(--border-control)] bg-[var(--bg-card)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>To read</span>
            <span className="font-mono-figure text-[12px] text-[var(--text-muted)]">
              {unreadItems.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'read'}
            onClick={() => setTab('read')}
            className={`ui-press inline-flex h-8 items-center gap-2 rounded-[6px] border px-3 text-[13px] leading-5 cursor-pointer ${
              tab === 'read'
                ? 'active-surface border-[var(--border-control)] bg-[var(--bg-card)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>Finished</span>
            <span className="font-mono-figure text-[12px] text-[var(--text-muted)]">
              {completedItems.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {tab === 'unread' && unreadItems.length > 0 && (
            <span className="font-mono-figure text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
              {formatDuration(unreadTotalMinutes)} left
            </span>
          )}

          {/* Subtle opt-in toggle for queue time breakdown */}
          {savedItems.length > 0 && (
            <button
              type="button"
              onClick={() => setShowBreakdown((v) => !v)}
              aria-expanded={showBreakdown}
              className="ui-press inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 text-[12px] leading-4 font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span>Breakdown</span>
              <ChevronDown
                className={`size-3.5 transition-transform duration-150 ${
                  showBreakdown ? 'rotate-180' : ''
                }`}
                strokeWidth={1.75}
              />
            </button>
          )}
        </div>
      </div>

      {/* Subtle opt-in breakdown strip — hidden by default */}
      {showBreakdown && (
        <ReadingDeskStrip
          items={items}
          savedSet={savedSet}
          readSet={readSet}
        />
      )}

      {visibleItems.length > 0 ? (
        <div className="flex flex-col gap-4">
          {visibleItems.map((item) => (
            <CuratedCard
              key={item.id}
              item={item}
              list={listsMap.get(item.listSlug)}
              isSaved={savedSet.has(item.id)}
              isRead={readSet.has(item.id)}
              showReadToggle
              onToggleSave={onToggleSave}
              onToggleRead={onToggleRead}
              onSelectList={onSelectList}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="surface-card rounded-[16px] px-6 py-16 text-center">
          <p className="text-[15px] leading-6 font-semibold text-[var(--text-primary)]">
            {tab === 'unread'
              ? 'Your reading queue is clear'
              : 'No finished pieces yet'}
          </p>
          <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
            {tab === 'unread'
              ? 'Queue essays or talks from the feed or index when you have quiet time ahead'
              : 'Mark any queued piece as read once you finish spending time with it'}
          </p>
          {tab === 'unread' && (
            <button
              type="button"
              onClick={onNavigateArchive}
              className="ui-press active-surface mt-4 inline-flex h-9 items-center rounded-[8px] bg-[var(--btn-fill)] px-4 text-[13px] leading-5 font-medium text-[var(--btn-text)] cursor-pointer"
            >
              Browse complete index
            </button>
          )}
        </div>
      )}
    </div>
  )
}
