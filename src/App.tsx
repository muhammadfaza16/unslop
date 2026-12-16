import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SEED_ITEMS, SEED_LISTS } from './data/seed'
import {
  DEFAULT_PERSISTED_STATE,
  applyTheme,
  getInitialTheme,
  loadPersistedState,
  savePersistedState,
} from './lib/storage'
import type {
  CuratedItem,
  CurationList,
  PersistedState,
  RouteView,
  TimeBudget,
} from './types'
import { NavShell } from './components/NavShell'
import { FeedView, matchesTimeBudget } from './components/FeedView'
import { ArchiveView } from './components/ArchiveView'
import { ListsView } from './components/ListsView'
import { SavedView } from './components/SavedView'
import { AddLinkModal } from './components/AddLinkModal'
import { DataModal } from './components/DataModal'

function parseHash(): { view: RouteView; listSlug: string | null } {
  if (typeof window === 'undefined') return { view: 'feed', listSlug: null }
  const raw = window.location.hash.replace(/^#\/?/, '')
  if (!raw || raw === 'feed') return { view: 'feed', listSlug: null }
  if (raw === 'archive' || raw === 'index') return { view: 'archive', listSlug: null }
  if (raw === 'saved' || raw === 'queue') return { view: 'saved', listSlug: null }
  if (raw === 'lists' || raw === 'shelves') return { view: 'lists', listSlug: null }
  if (raw.startsWith('lists/') || raw.startsWith('shelves/')) {
    const slug = raw.split('/')[1]?.trim() ?? ''
    return { view: 'lists', listSlug: slug || null }
  }
  return { view: 'feed', listSlug: null }
}

export function App() {
  const [persisted, setPersisted] = useState<PersistedState>(() =>
    loadPersistedState(),
  )
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme())
  const [route, setRoute] = useState<{ view: RouteView; listSlug: string | null }>(
    () => parseHash(),
  )
  const [timeBudget, setTimeBudget] = useState<TimeBudget>('all')
  const [spotlightId, setSpotlightId] = useState<string | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [addDefaultList, setAddDefaultList] = useState<string | undefined>(
    undefined,
  )
  const [isDataOpen, setIsDataOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    savePersistedState(persisted)
  }, [persisted])

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback(
    (view: RouteView, listSlug: string | null = null) => {
      const nextHash =
        view === 'lists' && listSlug ? `#lists/${listSlug}` : `#${view}`
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash
      } else {
        setRoute({ view, listSlug })
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    },
    [],
  )

  const focusArchiveSearch = useCallback(() => {
    if (route.view !== 'archive') {
      navigate('archive')
      setTimeout(() => searchInputRef.current?.focus(), 40)
    } else {
      searchInputRef.current?.focus()
    }
  }, [route.view, navigate])

  const allLists = useMemo(() => {
    const map = new Map<string, CurationList>()
    for (const l of SEED_LISTS) map.set(l.slug, l)
    for (const l of persisted.customLists) map.set(l.slug, l)
    return Array.from(map.values())
  }, [persisted.customLists])

  const listsMap = useMemo(() => {
    const map = new Map<string, CurationList>()
    for (const l of allLists) map.set(l.slug, l)
    return map
  }, [allLists])

  const allItems = useMemo(() => {
    const deletedSet = new Set(persisted.deletedSeedIds)
    const activeSeed = SEED_ITEMS.filter((item) => !deletedSet.has(item.id))
    return [...persisted.userItems, ...activeSeed].sort(
      (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
    )
  }, [persisted.userItems, persisted.deletedSeedIds])

  const savedSet = useMemo(
    () => new Set(persisted.savedIds),
    [persisted.savedIds],
  )
  const readSet = useMemo(() => new Set(persisted.readIds), [persisted.readIds])

  const unreadSavedCount = useMemo(() => {
    const existingIds = new Set(allItems.map((i) => i.id))
    return persisted.savedIds.filter(
      (id) => existingIds.has(id) && !readSet.has(id),
    ).length
  }, [allItems, persisted.savedIds, readSet])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      applyTheme(next)
      return next
    })
  }, [])

  const handleToggleSave = useCallback((id: string) => {
    setPersisted((prev) => {
      const exists = prev.savedIds.includes(id)
      const nextSaved = exists
        ? prev.savedIds.filter((s) => s !== id)
        : [id, ...prev.savedIds]
      return { ...prev, savedIds: nextSaved }
    })
  }, [])

  const handleToggleRead = useCallback((id: string) => {
    setPersisted((prev) => {
      const exists = prev.readIds.includes(id)
      const nextRead = exists
        ? prev.readIds.filter((r) => r !== id)
        : [id, ...prev.readIds]
      const nextSaved = prev.savedIds.includes(id)
        ? prev.savedIds
        : [id, ...prev.savedIds]
      return { ...prev, readIds: nextRead, savedIds: nextSaved }
    })
  }, [])

  const handleAddLink = useCallback(
    (newItem: CuratedItem, createdList?: CurationList) => {
      setPersisted((prev) => ({
        ...prev,
        userItems: [newItem, ...prev.userItems],
        customLists: createdList
          ? [...prev.customLists, createdList]
          : prev.customLists,
      }))
    },
    [],
  )

  const handleDeleteItem = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      userItems: prev.userItems.filter((item) => item.id !== id),
      savedIds: prev.savedIds.filter((s) => s !== id),
      readIds: prev.readIds.filter((r) => r !== id),
    }))
    setSpotlightId((prev) => (prev === id ? null : prev))
  }, [])

  const handlePickRandom = useCallback(() => {
    const candidates = allItems.filter(
      (item) => matchesTimeBudget(item, timeBudget) && item.id !== spotlightId,
    )
    const pool = candidates.length > 0 ? candidates : allItems
    if (pool.length === 0) return
    const chosen = pool[Math.floor(Math.random() * pool.length)]
    setSpotlightId(chosen.id)
    if (route.view !== 'feed') {
      navigate('feed')
    }
  }, [allItems, timeBudget, spotlightId, route.view, navigate])

  const openAddModal = useCallback((listSlug?: string) => {
    setAddDefaultList(listSlug)
    setIsAddOpen(true)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (isAddOpen || isDataOpen) return

      if (e.key === '/') {
        e.preventDefault()
        focusArchiveSearch()
      } else if (e.key === 'c' || e.key === 'n') {
        e.preventDefault()
        openAddModal(route.listSlug ?? undefined)
      } else if (e.key === 'r') {
        e.preventDefault()
        handlePickRandom()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    isAddOpen,
    isDataOpen,
    route.listSlug,
    focusArchiveSearch,
    openAddModal,
    handlePickRandom,
  ])

  return (
    <div className="min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)]">
      <NavShell
        activeView={route.view}
        onNavigate={(view) => navigate(view, null)}
        onTriggerSearch={focusArchiveSearch}
        totalCount={allItems.length}
        unreadSavedCount={unreadSavedCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenAdd={() => openAddModal(route.listSlug ?? undefined)}
        onOpenData={() => setIsDataOpen(true)}
      />

      <main className="min-w-0">
        {route.view === 'feed' && (
          <FeedView
            items={allItems}
            lists={allLists}
            listsMap={listsMap}
            savedSet={savedSet}
            readSet={readSet}
            timeBudget={timeBudget}
            spotlightId={spotlightId}
            onTimeBudgetChange={setTimeBudget}
            onPickRandom={handlePickRandom}
            onClearSpotlight={() => setSpotlightId(null)}
            onToggleSave={handleToggleSave}
            onToggleRead={handleToggleRead}
            onSelectList={(slug) => navigate('lists', slug)}
            onViewAllLists={() => navigate('lists', null)}
            onDelete={handleDeleteItem}
          />
        )}

        {route.view === 'archive' && (
          <ArchiveView
            items={allItems}
            lists={allLists}
            listsMap={listsMap}
            savedSet={savedSet}
            readSet={readSet}
            searchInputRef={searchInputRef}
            onToggleSave={handleToggleSave}
            onToggleRead={handleToggleRead}
            onSelectList={(slug) => navigate('lists', slug)}
            onDelete={handleDeleteItem}
          />
        )}

        {route.view === 'lists' && (
          <ListsView
            lists={allLists}
            listsMap={listsMap}
            items={allItems}
            activeListSlug={route.listSlug}
            savedSet={savedSet}
            readSet={readSet}
            onSelectList={(slug) => navigate('lists', slug)}
            onOpenAddForList={(slug) => openAddModal(slug)}
            onToggleSave={handleToggleSave}
            onToggleRead={handleToggleRead}
            onDelete={handleDeleteItem}
          />
        )}

        {route.view === 'saved' && (
          <SavedView
            items={allItems}
            listsMap={listsMap}
            savedSet={savedSet}
            readSet={readSet}
            onToggleSave={handleToggleSave}
            onToggleRead={handleToggleRead}
            onSelectList={(slug) => navigate('lists', slug)}
            onNavigateArchive={() => navigate('archive')}
            onDelete={handleDeleteItem}
          />
        )}
      </main>

      <AddLinkModal
        isOpen={isAddOpen}
        lists={allLists}
        defaultListSlug={addDefaultList}
        curatorHandle={persisted.curatorHandle}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddLink}
      />

      <DataModal
        isOpen={isDataOpen}
        state={persisted}
        onClose={() => setIsDataOpen(false)}
        onUpdateHandle={(handle) =>
          setPersisted((prev) => ({ ...prev, curatorHandle: handle }))
        }
        onImport={(nextState) => setPersisted(nextState)}
        onReset={() => setPersisted(DEFAULT_PERSISTED_STATE)}
      />
    </div>
  )
}
export default App
