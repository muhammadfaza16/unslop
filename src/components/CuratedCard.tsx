import { useState } from 'react'
import { ArrowUpRight, Bookmark, Check, Play, Trash2 } from 'lucide-react'
import type { CuratedItem, CurationList } from '../types'
import { extractDomain, formatAddedDate, formatDuration } from '../lib/utils'

interface CuratedCardProps {
  item: CuratedItem
  list: CurationList | undefined
  isSaved: boolean
  isRead: boolean
  variant?: 'feed' | 'archive'
  showReadToggle?: boolean
  highlighted?: boolean
  onToggleSave: (id: string) => void
  onToggleRead: (id: string) => void
  onSelectList: (slug: string) => void
  onDelete?: (id: string) => void
}

export function CuratedCard({
  item,
  list,
  isSaved,
  isRead,
  variant = 'feed',
  showReadToggle = false,
  highlighted = false,
  onToggleSave,
  onToggleRead,
  onSelectList,
  onDelete,
}: CuratedCardProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const [isSquareOrPortrait, setIsSquareOrPortrait] = useState(false)
  const domain = extractDomain(item.url)
  const showThumbnail = Boolean(item.imageUrl && !imgFailed)
  const isVideoLike =
    item.medium === 'Video' ||
    (item.medium === 'Talk' && domain.includes('youtube.com'))
  const aspectClass = isVideoLike ? 'aspect-video' : 'aspect-[1.91/1]'
  const imgFitClass =
    !isVideoLike && isSquareOrPortrait
      ? 'h-full w-full object-contain p-3 transition-opacity duration-150 group-hover:opacity-92'
      : 'h-full w-full object-cover transition-opacity duration-150 group-hover:opacity-92'
  const listTitle = list?.title ?? item.listSlug
  const accentThread = highlighted || isSaved

  const handleImgLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget
    if (naturalHeight > 0 && naturalWidth / naturalHeight < 1.3) {
      setIsSquareOrPortrait(true)
    }
  }

  if (variant === 'archive') {
    return (
      <article className="surface-card flex flex-col justify-between rounded-[16px] p-5">
        <div>
          {/* Top Meta Row */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectList(item.listSlug)}
              className="ui-press inline-flex h-6 items-center rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-raised)]/80 px-2 text-[12px] leading-4 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised-hover)] cursor-pointer"
            >
              {listTitle}
            </button>

            <span className="font-mono-figure shrink-0 text-[12px] leading-4 text-[var(--text-muted)]">
              {item.medium} · {formatDuration(item.minutes)}
            </span>
          </div>

          {/* Cover / Video Image (when available) */}
          {showThumbnail && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative mt-3 block w-full overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-raised)] ${aspectClass}`}
            >
              <img
                src={item.imageUrl}
                alt={item.title ?? item.creator}
                loading="lazy"
                referrerPolicy="no-referrer"
                onLoad={handleImgLoad}
                onError={() => setImgFailed(true)}
                className={imgFitClass}
              />
              {isVideoLike && (
                <span className="font-mono-figure absolute right-2 bottom-2 inline-flex items-center gap-2 rounded-[6px] bg-black/80 px-2 py-1 text-[12px] leading-4 font-medium text-white">
                  <Play className="size-4" strokeWidth={1.75} />
                  <span>{formatDuration(item.minutes)}</span>
                </span>
              )}
            </a>
          )}

          {/* Authored Work */}
          {item.medium === 'Note' && item.body ? (
            <blockquote className="mt-3 text-[15px] leading-6 font-normal text-[var(--text-primary)]">
              “{item.body}”
            </blockquote>
          ) : (
            <h2 className="mt-3 text-[16px] leading-6 font-semibold text-[var(--text-primary)]">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-press inline hover:text-[var(--accent-ink)]"
              >
                <span>{item.title}</span>
                <ArrowUpRight
                  className="ml-1 inline size-4 align-text-bottom text-[var(--text-secondary)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </h2>
          )}

          <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">
              {item.creator}
            </span>{' '}
            · {item.publishedLabel} ·{' '}
            <span className="font-mono-figure text-[12px] text-[var(--text-muted)]">
              {domain}
            </span>
          </p>

          {item.note && (
            <p
              className={`mt-3 border-l-2 pl-3 text-[13px] leading-5 text-[var(--text-secondary)] ${
                accentThread
                  ? 'border-[var(--accent)]'
                  : 'border-[var(--border-control)]'
              }`}
            >
              {item.note}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3">
          <span className="font-mono-figure text-[12px] leading-4 text-[var(--text-muted)]">
            {formatAddedDate(item.addedAt)}
          </span>

          <div className="flex items-center gap-2">
            {item.isUserAdded && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label="Delete entry"
                title="Delete entry"
                className="ui-press inline-flex size-8 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] hover:border-[var(--negative-border)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)] cursor-pointer"
              >
                <Trash2 className="size-4" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              aria-label={isSaved ? 'Remove from queue' : 'Add to queue'}
              aria-pressed={isSaved}
              className={`ui-press inline-flex h-8 items-center gap-2 rounded-[8px] border px-3 text-[13px] leading-5 cursor-pointer ${
                isSaved
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]'
                  : 'border-[var(--border-control)] bg-[var(--bg-control)] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)]'
              }`}
            >
              <Bookmark
                className={`size-4 ${
                  isSaved
                    ? 'fill-current text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)]'
                }`}
                strokeWidth={1.75}
              />
              <span>{isSaved ? 'Queued' : 'Queue'}</span>
            </button>
          </div>
        </div>
      </article>
    )
  }

  // Stream Variant (Feed, Shelf Detail, Reading Queue)
  return (
    <article
      className={`surface-card rounded-[16px] p-4 sm:p-5 ${
        highlighted
          ? 'border-[var(--accent)] ring-1 ring-[var(--accent-border)]'
          : ''
      }`}
    >
      {/* Row 1: Crisp Bordered Shelf Tag, Format & Domain, Right-Aligned Mono Duration */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectList(item.listSlug)}
            className="ui-press inline-flex h-6 items-center rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-raised)]/80 px-2.5 text-[12px] leading-4 font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised-hover)] cursor-pointer"
          >
            {listTitle}
          </button>

          <span className="font-mono-figure truncate text-[12px] leading-4 text-[var(--text-muted)]">
            {item.medium} · {domain}
          </span>
        </div>

        <span className="font-mono-figure shrink-0 text-[12px] leading-4 font-medium text-[var(--text-muted)]">
          {formatDuration(item.minutes)} · {formatAddedDate(item.addedAt)}
        </span>
      </div>

      {/* Row 2: Native-Aspect Cover Illustration / Video Frame */}
      {showThumbnail && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`group relative mt-4 block w-full overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-raised)] ${aspectClass}`}
        >
          <img
            src={item.imageUrl}
            alt={item.title ?? item.creator}
            loading="lazy"
            referrerPolicy="no-referrer"
            onLoad={handleImgLoad}
            onError={() => setImgFailed(true)}
            className={imgFitClass}
          />
          {isVideoLike && (
            <span className="font-mono-figure absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-[6px] bg-black/80 px-2.5 py-1 text-[12px] leading-4 font-medium text-white">
              <Play className="size-4" strokeWidth={1.75} />
              <span>{formatDuration(item.minutes)}</span>
            </span>
          )}
        </a>
      )}

      {/* Row 3: High-Contrast Title / Note */}
      {item.medium === 'Note' && item.body ? (
        <div className="mt-3">
          <blockquote className="text-[16px] leading-6 font-normal text-[var(--text-primary)]">
            “{item.body}”
          </blockquote>
          <p className="mt-2 text-[13px] leading-5 text-[var(--text-secondary)]">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-press font-semibold text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
            >
              <span>
                {item.creator}
                {item.creatorHandle ? ` (${item.creatorHandle})` : ''}
              </span>
              <ArrowUpRight
                className="ml-1 inline size-4 align-text-bottom text-[var(--text-secondary)]"
                strokeWidth={1.75}
              />
            </a>{' '}
            · {item.publishedLabel}
          </p>
        </div>
      ) : (
        <div className="mt-3">
          <h2 className="text-[17px] leading-6 font-semibold text-[var(--text-primary)] sm:text-[18px] sm:leading-7">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-press inline hover:text-[var(--accent-ink)]"
            >
              <span>{item.title}</span>
              <ArrowUpRight
                className="ml-1 inline size-4 align-text-bottom text-[var(--text-secondary)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </h2>

          <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">
              {item.creator}
            </span>{' '}
            · {item.publishedLabel}
          </p>
        </div>
      )}

      {/* Row 4: Bookbinder's Margin Thread + Tactile High-Contrast Controls */}
      <div className="mt-4 flex flex-col gap-3 border-t border-[var(--hairline)] pt-3 sm:flex-row sm:items-center sm:justify-between">
        {item.note ? (
          <div
            className={`min-w-0 border-l-2 pl-3 ${
              accentThread
                ? 'border-[var(--accent)]'
                : 'border-[var(--border-control)]'
            }`}
          >
            <p className="text-[14px] leading-5 text-[var(--text-secondary)]">
              {item.note}
              {item.curator && item.curator !== 'unslop' && (
                <span className="font-mono-figure ml-2 text-[12px] font-medium text-[var(--text-muted)]">
                  @{item.curator}
                </span>
              )}
            </p>
          </div>
        ) : (
          <div />
        )}

        <CardActions
          itemId={item.id}
          isSaved={isSaved}
          isRead={isRead}
          isUserAdded={Boolean(item.isUserAdded)}
          showReadToggle={showReadToggle || isSaved}
          onToggleSave={onToggleSave}
          onToggleRead={onToggleRead}
          onDelete={onDelete}
        />
      </div>
    </article>
  )
}

interface CardActionsProps {
  itemId: string
  isSaved: boolean
  isRead: boolean
  isUserAdded: boolean
  showReadToggle: boolean
  onToggleSave: (id: string) => void
  onToggleRead: (id: string) => void
  onDelete?: (id: string) => void
}

function CardActions({
  itemId,
  isSaved,
  isRead,
  isUserAdded,
  showReadToggle,
  onToggleSave,
  onToggleRead,
  onDelete,
}: CardActionsProps) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-2">
      {isUserAdded && onDelete && (
        <button
          type="button"
          onClick={() => onDelete(itemId)}
          aria-label="Delete entry"
          title="Delete entry"
          className="ui-press inline-flex size-8 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] hover:border-[var(--negative-border)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)] cursor-pointer"
        >
          <Trash2 className="size-4" strokeWidth={1.75} />
        </button>
      )}

      {showReadToggle && (
        <button
          type="button"
          onClick={() => onToggleRead(itemId)}
          aria-label={isRead ? 'Mark as unread' : 'Mark as finished'}
          aria-pressed={isRead}
          className={`ui-press inline-flex h-8 items-center gap-2 rounded-[8px] border px-3 text-[13px] leading-5 cursor-pointer ${
            isRead
              ? 'border-[var(--positive-border)] bg-[var(--positive-soft)] font-semibold text-[var(--positive)]'
              : 'border-[var(--border-control)] bg-[var(--bg-control)] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Check className="size-4" strokeWidth={1.75} />
          <span>{isRead ? 'Finished' : 'Mark read'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => onToggleSave(itemId)}
        aria-label={isSaved ? 'Remove from queue' : 'Add to queue'}
        aria-pressed={isSaved}
        className={`ui-press inline-flex h-8 items-center gap-2 rounded-[8px] border px-3 text-[13px] leading-5 cursor-pointer ${
          isSaved
            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]'
            : 'border-[var(--border-control)] bg-[var(--bg-control)] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)]'
        }`}
      >
        <Bookmark
          className={`size-4 ${
            isSaved
              ? 'fill-current text-[var(--accent-ink)]'
              : 'text-[var(--text-secondary)]'
          }`}
          strokeWidth={1.75}
        />
        <span>{isSaved ? 'Queued' : 'Queue'}</span>
      </button>
    </div>
  )
}
