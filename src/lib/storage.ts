import type { PersistedState } from '../types'

const STORAGE_KEY = 'unslop:state:v1'
const THEME_KEY = 'unslop:theme'

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  userItems: [],
  deletedSeedIds: [],
  customLists: [],
  savedIds: ['seed-calmness', 'seed-file-over-app', 'seed-makers-schedule'],
  readIds: [],
  curatorHandle: 'you',
}

export function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PERSISTED_STATE
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    return {
      userItems: Array.isArray(parsed.userItems) ? parsed.userItems : [],
      deletedSeedIds: Array.isArray(parsed.deletedSeedIds) ? parsed.deletedSeedIds : [],
      customLists: Array.isArray(parsed.customLists) ? parsed.customLists : [],
      savedIds: Array.isArray(parsed.savedIds)
        ? parsed.savedIds
        : DEFAULT_PERSISTED_STATE.savedIds,
      readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
      curatorHandle:
        typeof parsed.curatorHandle === 'string' && parsed.curatorHandle.trim()
          ? parsed.curatorHandle.trim()
          : 'you',
    }
  } catch {
    return DEFAULT_PERSISTED_STATE
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota failures cleanly
  }
}

export function getInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }
  return 'light'
}

export function applyTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // ignore
  }
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
}
