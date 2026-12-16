import {
  Bookmark,
  Compass,
  Database,
  FolderKanban,
  Layers,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react'
import type { RouteView } from '../types'

interface NavShellProps {
  activeView: RouteView
  onNavigate: (view: RouteView) => void
  onTriggerSearch: () => void
  totalCount: number
  unreadSavedCount: number
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onOpenAdd: () => void
  onOpenData: () => void
}

export function NavShell({
  activeView,
  onNavigate,
  onTriggerSearch,
  totalCount,
  unreadSavedCount,
  theme,
  onToggleTheme,
  onOpenAdd,
  onOpenData,
}: NavShellProps) {
  const navItems: Array<{
    id: RouteView
    label: string
    icon: typeof Compass
    count?: number
    highlightCount?: boolean
  }> = [
    { id: 'feed', label: 'Feed', icon: Compass },
    { id: 'archive', label: 'Index', icon: Layers, count: totalCount },
    { id: 'lists', label: 'Shelves', icon: FolderKanban },
    {
      id: 'saved',
      label: 'Queue',
      icon: Bookmark,
      count: unreadSavedCount > 0 ? unreadSavedCount : undefined,
      highlightCount: true,
    },
  ]

  return (
    <>
      {/* Top Bar: Distinct masthead ground + visible structural bottom border */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-default)] bg-[var(--bg-masthead)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16 lg:px-8">
          {/* Flat Mark + High-Contrast Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('feed')}
              className="ui-press flex items-center gap-2 rounded-[6px] py-1 text-left outline-none cursor-pointer"
              aria-label="unslop home"
            >
              <span
                aria-hidden="true"
                className="inline-block h-4 w-1.5 rounded-[2px] bg-[var(--accent)]"
              />
              <span className="text-[17px] leading-none font-semibold text-[var(--text-primary)]">
                unslop
              </span>
            </button>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[var(--border-control)] lg:inline-block"
            />
            <span className="hidden text-[13px] leading-5 text-[var(--text-secondary)] lg:inline-block">
              Human reading index
            </span>
          </div>

          {/* Center Navigation: Unmistakable active vs inactive contrast */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-raised)]/65 p-1 md:flex"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`ui-press flex h-8 items-center gap-2 rounded-[6px] border px-3 text-[14px] leading-5 cursor-pointer outline-none ${
                    isActive
                      ? 'active-surface border-[var(--border-control)] bg-[var(--bg-card)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono-figure text-[12px] leading-4 ${
                        item.highlightCount
                          ? 'font-semibold text-[var(--accent-ink)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right Controls: Crisp borders and clear icon legibility */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTriggerSearch}
              aria-label="Search"
              title="Search (shortcut: /)"
              className="ui-press inline-flex h-9 items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer lg:px-3"
            >
              <Search className="size-4 shrink-0" strokeWidth={1.75} />
              <span className="hidden text-[13px] leading-5 lg:inline">
                Search
              </span>
              <kbd className="font-mono-figure hidden rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-raised)] px-1.5 py-0.5 text-[11px] leading-none font-medium text-[var(--text-secondary)] lg:inline-block">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenData}
              aria-label="Local data"
              title="Local data and JSON backup"
              className="ui-press inline-flex size-9 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Database className="size-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="ui-press inline-flex size-9 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="size-4" strokeWidth={1.75} />
              ) : (
                <Moon className="size-4" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAdd}
              className="ui-press active-surface inline-flex h-9 items-center gap-2 rounded-[8px] bg-[var(--btn-fill)] px-4 text-[14px] leading-5 font-medium text-[var(--btn-text)] hover:bg-[var(--btn-fill-hover)] cursor-pointer"
            >
              <Plus className="size-4 shrink-0" strokeWidth={1.75} />
              <span>Curate</span>
              <kbd className="font-mono-figure hidden rounded-[4px] bg-white/20 px-1.5 py-0.5 text-[11px] leading-none font-normal xl:inline-block dark:bg-black/15">
                C
              </kbd>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Dock (< 768px) */}
      <nav
        aria-label="Mobile Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-default)] bg-[var(--bg-masthead)]/98 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="grid h-14 grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`ui-press relative flex flex-col items-center justify-center gap-1 px-1 text-[12px] leading-4 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--bg-card)]/70 font-semibold text-[var(--text-primary)]'
                    : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 bg-[var(--accent)]"
                  />
                )}
                <Icon className="size-4" strokeWidth={1.75} />
                <span className="flex items-center gap-1">
                  <span>{item.label}</span>
                  {item.highlightCount && item.count !== undefined && (
                    <span className="font-mono-figure text-[11px] font-semibold text-[var(--accent-ink)]">
                      {item.count}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
