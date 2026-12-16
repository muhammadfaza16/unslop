import { useMemo } from 'react'
import type { CuratedItem } from '../types'

interface ReadingDeskStripProps {
  items: CuratedItem[]
  savedSet: Set<string>
  readSet: Set<string>
}

export function ReadingDeskStrip({
  items,
  savedSet,
  readSet,
}: ReadingDeskStripProps) {
  const { buckets, totalQueueMinutes, completedCount } = useMemo(() => {
    const saved = items.filter((item) => savedSet.has(item.id))
    const unread = saved.filter((item) => !readSet.has(item.id))
    const completed = saved.filter((item) => readSet.has(item.id)).length
    const queueMins = unread.reduce((sum, i) => sum + (i.minutes ?? 1), 0)

    const groups = [
      {
        id: 'essays',
        label: 'Essays',
        match: (m: CuratedItem['medium']) => m === 'Essay',
      },
      {
        id: 'talks-videos',
        label: 'Talks and videos',
        match: (m: CuratedItem['medium']) => m === 'Video' || m === 'Talk',
      },
      {
        id: 'posts',
        label: 'Blog posts',
        match: (m: CuratedItem['medium']) => m === 'Blog post',
      },
      {
        id: 'notes-refs',
        label: 'Notes and references',
        match: (m: CuratedItem['medium']) =>
          m === 'Note' || m === 'Reference',
      },
    ]

    const palette = [
      'var(--accent)',
      'var(--series-2)',
      'var(--series-3)',
      'var(--series-4)',
    ]

    const raw = groups
      .map((g) => {
        const subset = unread.filter((item) => g.match(item.medium))
        return {
          id: g.id,
          label: g.label,
          count: subset.length,
          minutes: subset.reduce((sum, i) => sum + (i.minutes ?? 1), 0),
        }
      })
      .filter((b) => b.count > 0)
      .sort((a, b) => b.minutes - a.minutes)
      .map((b, idx) => ({
        ...b,
        color: palette[idx] ?? 'var(--series-4)',
      }))

    return {
      buckets: raw,
      totalQueueMinutes: queueMins,
      completedCount: completed,
    }
  }, [items, savedSet, readSet])

  return (
    <div className="animate-sheet-enter mb-6 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-card)] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[13px] leading-5 font-medium text-[var(--text-primary)]">
          Queue breakdown
        </p>
        <p className="font-mono-figure text-[12px] leading-4 text-[var(--text-secondary)]">
          {totalQueueMinutes} min queued · {completedCount} finished
        </p>
      </div>

      {buckets.length > 0 ? (
        <>
          <div
            role="img"
            aria-label="Queued reading time by format"
            className="mt-3 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-raised)] p-0.5"
          >
            {buckets.map((bucket) => {
              const pct =
                totalQueueMinutes > 0
                  ? Math.max(5, (bucket.minutes / totalQueueMinutes) * 100)
                  : 25
              return (
                <div
                  key={bucket.id}
                  className="rounded-[2px]"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: bucket.color,
                  }}
                  title={`${bucket.label}: ${bucket.minutes} min`}
                />
              )
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {buckets.map((bucket) => (
              <span
                key={bucket.id}
                className="inline-flex items-center gap-1.5 text-[12px] leading-4 text-[var(--text-secondary)]"
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-[2px] ring-1 ring-black/15 dark:ring-white/20"
                  style={{ backgroundColor: bucket.color }}
                />
                <span>{bucket.label}</span>
                <span className="font-mono-figure text-[var(--text-muted)]">
                  {bucket.minutes} min
                </span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <p className="mt-2 text-[13px] leading-5 text-[var(--text-secondary)]">
          No unread pieces in your queue right now
        </p>
      )}
    </div>
  )
}
