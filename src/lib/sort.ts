import type { MediaItem } from "@/data/types"

export const sortModes = [
  { id: "chronological", label: "Chronological" },
  { id: "release", label: "Release date" },
  { id: "popularity", label: "Popularity" },
] as const

export type SortMode = (typeof sortModes)[number]["id"]

export function isSortMode(value: string | undefined): value is SortMode
{
  return sortModes.some((mode) => mode.id === value)
}

function releaseSortKey(date: string)
{
  if (/^\d{4}$/.test(date))
  {
    return `${date}-01-01`
  }

  if (/^\d{4}-\d{2}$/.test(date))
  {
    return `${date}-01`
  }

  return date
}

export function sortItems(items: readonly MediaItem[], mode: SortMode)
{
  const sorted = [...items]

  if (mode === "release")
  {
    sorted.sort(
      (a, b) =>
        releaseSortKey(a.releaseDate).localeCompare(
          releaseSortKey(b.releaseDate)
        ) ||
        a.chronological - b.chronological ||
        a.title.localeCompare(b.title)
    )
  }
  else if (mode === "chronological")
  {
    sorted.sort(
      (a, b) =>
        a.chronological - b.chronological || a.title.localeCompare(b.title)
    )
  }
  else
  {
    sorted.sort(
      (a, b) =>
        (b.popularity ?? Number.NEGATIVE_INFINITY) -
          (a.popularity ?? Number.NEGATIVE_INFINITY) ||
        a.title.localeCompare(b.title)
    )
  }

  return sorted
}
