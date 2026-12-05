/** Raw JSON shapes for files in the `lists/` folder. */

export type WatchListJsonDate = `${number}` | `${number}-${number}` | `${number}-${number}-${number}`

export type WatchListJsonLink = string | null

export type WatchListJsonPart = {
  chronological_id: number | string
  release_date: WatchListJsonDate | string
  title: string
  description?: string | null
  run_time_minutes?: number | null
  media_link?: WatchListJsonLink
  preview_link?: WatchListJsonLink
  imdb_link?: WatchListJsonLink
  ratings_link?: WatchListJsonLink
  wikipedia_link?: WatchListJsonLink
  tags?: string[]
}

export type WatchListJsonItem = {
  chronological_id: number
  release_date: WatchListJsonDate | string
  title: string
  description?: string | null
  run_time_minutes?: number | null
  wikipedia_link?: WatchListJsonLink
  media_link?: WatchListJsonLink
  preview_link?: WatchListJsonLink
  imdb_link?: WatchListJsonLink
  ratings_link?: WatchListJsonLink
  type: string
  core?: boolean
  popularity?: number
  tags?: string[]
  parts?: WatchListJsonPart[]
}

export type WatchListJson = {
  epic: string
  list: WatchListJsonItem[]
}

/** Parsed in-app models. */

export type MediaLink = {
  label: string
  href: string
}

export type MediaPart = {
  id: string
  title: string
  description?: string
  releaseDate: string
  runtimeMinutes: number | null
}

export type MediaItem = {
  id: string
  title: string
  description?: string
  type: string
  releaseDate: string
  chronological: number
  runtimeMinutes: number | null
  core: boolean
  popularity?: number
  tags: string[]
  links: MediaLink[]
  parts: MediaPart[]
}

export type Collection = {
  id: string
  file: string
  title: string
  items: MediaItem[]
}

export type ListFileError = {
  file: string
  message: string
}
