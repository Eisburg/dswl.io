import { isSortMode, type SortMode } from "@/lib/sort"

export const WATCHED_KEY = "watch-order.watched"
export const SORT_KEY = "watch-order.sort"

export type CollectionWatched = {
  items: string[]
  parts: string[]
}

export type WatchedStore = Record<string, CollectionWatched>

function isStringArray(value: unknown): value is string[]
{
  return Array.isArray(value) && value.every((item) => typeof item === "string")
}

export function readWatched(): WatchedStore
{
  try
  {
    const raw = localStorage.getItem(WATCHED_KEY)
    if (!raw)
    {
      return {}
    }

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    {
      return {}
    }

    const store: WatchedStore = {}
    for (const [collectionId, rawValue] of Object.entries(parsed))
    {
      if (isStringArray(rawValue))
      {
        // Backward-compatible migration from old format.
        store[collectionId] = { items: rawValue, parts: [] }
        continue
      }

      if (
        rawValue &&
        typeof rawValue === "object" &&
        !Array.isArray(rawValue)
      )
      {
        const value = rawValue as Record<string, unknown>
        const items = isStringArray(value.items) ? value.items : []
        const parts = isStringArray(value.parts) ? value.parts : []
        store[collectionId] = { items, parts }
      }
    }

    return store
  }
  catch
  {
    return {}
  }
}

export function writeWatched(store: WatchedStore)
{
  localStorage.setItem(WATCHED_KEY, JSON.stringify(store))
}

export function readSort(): SortMode
{
  try
  {
    const stored = localStorage.getItem(SORT_KEY)
    if (stored && isSortMode(stored))
    {
      return stored
    }
  }
  catch
  {
    return "chronological"
  }

  return "chronological"
}

export function writeSort(mode: SortMode)
{
  localStorage.setItem(SORT_KEY, mode)
}
