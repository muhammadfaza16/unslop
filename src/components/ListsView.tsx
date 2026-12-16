import { useMemo } from 'react'
import { ArrowLeft, ArrowUpRight, Plus } from 'lucide-react'
import type { CuratedItem, CurationList } from '../types'
import { formatDuration } from '../lib/utils'
import { CuratedCard } from './CuratedCard'

interface ListsViewProps {
  lists: CurationList[]
  listsMap: Map<string, CurationList>
  items: CuratedItem[]
  activeListSlug: string | null
  savedSet: Set<string>
  readSet: Set<string>
  onSelectList: (slug: string | null) => void
  onOpenAddForList: (slug?: string) => void
  onToggleSave: (id: string) => void
  onToggleRead: (id: string) => void
  onDelete: (id: string) => void
}

export function ListsView({
  lists,
  listsMap,
  items,
  activeListSlug,
  savedSet,
  readSet,
  onSelectList,
  onOpenAddForList,
  onToggleSave,
  onToggleRead,
  onDelete,
}: ListsViewProps) {
  const listSummaries = useMemo(() => {
    const raw = lists.map((list) => {
      const matching = items.filter((item) => item.listSlug === list.slug)
      const totalMins = matching.reduce(
        (acc, item) => acc + (item.minutes ?? 1),
        0,
      )
      return {
        list,
        count: matching.length,
        totalMins,
        matching,
      }
    })
    return [...raw].sort((a, b) => b.count - a.count)
  }, [lists, items])

  if (activeListSlug) {
    const currentList = listsMap.get(activeListSlug) ?? {
      slug: activeListSlug,
      title: activeListSlug,
      description: '',
    }
    const listItems = items.filter((i) => i.listSlug === activeListSlug)
    const totalMins = listItems.reduce(
      (acc, item) => acc + (item.minutes ?? 1),
      0,
    )

    return (
      <div className="animate-view-enter mx-auto max-w-[1440px] px-4 pt-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
        <div className="mx-auto max-w-[780px]">
          <button
            type="button"
            onClick={() => onSelectList(null)}
            className="ui-press inline-flex items-center gap-2 text-[13px] leading-5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} />
            <span>All shelves</span>
          </button>

          <div className="mt-4 mb-6 flex flex-col justify-between gap-4 border-b border-[var(--border-default)] pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] sm:text-[34px]">
                {currentList.title}
              </h1>
              {currentList.description && (
                <p className="mt-2 text-[15px] leading-6 text-[var(--text-secondary)]">
                  {currentList.description}
                </p>
              )}
              <p className="font-mono-figure mt-2 text-[12px] leading-4 font-medium text-[var(--text-muted)]">
                {listItems.length} {listItems.length === 1 ? 'piece' : 'pieces'} ·{' '}
                {formatDuration(totalMins)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenAddForList(currentList.slug)}
              className="ui-press inline-flex h-9 w-fit shrink-0 items-center gap-2 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-card)] px-4 text-[13px] leading-5 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Plus className="size-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
              <span>Add to shelf</span>
            </button>
          </div>

          {listItems.length > 0 ? (
            <div className="flex flex-col gap-4">
              {listItems.map((item) => (
                <CuratedCard
                  key={item.id}
                  item={item}
                  list={currentList}
                  isSaved={savedSet.has(item.id)}
                  isRead={readSet.has(item.id)}
                  onToggleSave={onToggleSave}
                  onToggleRead={onToggleRead}
                  onSelectList={(slug) => onSelectList(slug)}
                  onDelete={onDelete}
                />
              ))}
            </div>
          ) : (
            <div className="surface-card rounded-[16px] px-6 py-12 text-center">
              <p className="text-[14px] leading-5 text-[var(--text-secondary)]">
                No pieces filed under {currentList.title} yet
              </p>
              <button
                type="button"
                onClick={() => onOpenAddForList(currentList.slug)}
                className="ui-press active-surface mt-4 inline-flex h-9 items-center rounded-[8px] bg-[var(--btn-fill)] px-4 text-[13px] leading-5 font-medium text-[var(--btn-text)] cursor-pointer"
              >
                Add first piece
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="animate-view-enter mx-auto max-w-[1440px] px-4 pt-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] sm:text-[34px]">
            Thematic shelves
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-[var(--text-secondary)]">
            Grouped by enduring questions rather than publication date
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenAddForList()}
          className="ui-press inline-flex h-9 items-center gap-2 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-card)] px-4 text-[13px] leading-5 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
        >
          <Plus className="size-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
          <span>File to shelf</span>
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listSummaries.map(({ list, count, totalMins, matching }, idx) => {
          const isLead = idx === 0
          const previewItems = matching.slice(0, isLead ? 4 : 3)

          return (
            <button
              key={list.slug}
              type="button"
              onClick={() => onSelectList(list.slug)}
              className={`surface-card group flex flex-col justify-between rounded-[16px] p-5 text-left cursor-pointer ${
                isLead ? 'sm:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-figure text-[12px] leading-4 font-medium text-[var(--text-muted)]">
                    Shelf {idx + 1}
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-[var(--text-secondary)]"
                    strokeWidth={1.75}
                  />
                </div>

                <h2 className="mt-2 text-[18px] leading-6 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                  {list.title}
                </h2>

                <p className="mt-1 text-[14px] leading-5 text-[var(--text-secondary)]">
                  {list.description}
                </p>

                {previewItems.length > 0 && (
                  <ul
                    className={`mt-4 border-t border-[var(--hairline)] pt-3 ${
                      isLead
                        ? 'grid grid-cols-1 gap-2 sm:grid-cols-2'
                        : 'flex flex-col gap-2'
                    }`}
                  >
                    {previewItems.map((preview) => (
                      <li
                        key={preview.id}
                        className="truncate text-[13px] leading-5 text-[var(--text-secondary)]"
                      >
                        <span className="font-medium text-[var(--text-primary)]">
                          {preview.title ?? `Note by ${preview.creator}`}
                        </span>{' '}
                        <span className="text-[var(--text-muted)]">
                          · {preview.creator}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="font-mono-figure mt-4 flex items-center justify-between border-t border-[var(--hairline)] pt-3 text-[12px] leading-4 font-medium text-[var(--text-secondary)]">
                <span>
                  {count} {count === 1 ? 'piece' : 'pieces'}
                </span>
                <span>{formatDuration(totalMins)}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
