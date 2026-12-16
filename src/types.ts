export type Medium =
  | 'Essay'
  | 'Blog post'
  | 'Video'
  | 'Note'
  | 'Talk'
  | 'Reference'

export const ALL_MEDIUMS: readonly Medium[] = [
  'Essay',
  'Blog post',
  'Video',
  'Note',
  'Talk',
  'Reference',
] as const

export interface CurationList {
  slug: string
  title: string
  description: string
}

export interface CuratedItem {
  id: string
  url: string
  title: string | null
  body?: string
  creator: string
  creatorHandle?: string
  medium: Medium
  publishedLabel: string
  publishedYear: number
  minutes: number | null
  imageUrl?: string
  listSlug: string
  note: string
  curator: string
  addedAt: string
  isUserAdded?: boolean
}

export type RouteView = 'feed' | 'archive' | 'lists' | 'saved'

export type TimeBudget = 'all' | 'quick' | 'medium' | 'deep'

export type ArchiveLayout = 'grid' | 'index'

export type ArchiveSort = 'newest' | 'shortest' | 'classic'

export interface PersistedState {
  userItems: CuratedItem[]
  deletedSeedIds: string[]
  customLists: CurationList[]
  savedIds: string[]
  readIds: string[]
  curatorHandle: string
}
