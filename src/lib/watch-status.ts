import type { MediaItem } from "@/data/types"

export function isItemFinished(
  item: MediaItem,
  watchedItemIds: ReadonlySet<string>,
  watchedPartIds: ReadonlySet<string>
)
{
  if (item.parts.length > 0)
  {
    return item.parts.every((part) => watchedPartIds.has(part.id))
  }

  return watchedItemIds.has(item.id)
}

export function isItemInProgress(
  item: MediaItem,
  watchedPartIds: ReadonlySet<string>
)
{
  if (item.parts.length === 0)
  {
    return false
  }

  const finishedCount = item.parts.filter((part) =>
    watchedPartIds.has(part.id)
  ).length

  return finishedCount > 0 && finishedCount < item.parts.length
}

export function minutesOrZero(minutes: number | null | undefined)
{
  return minutes ?? 0
}

export function totalItemMinutes(item: MediaItem)
{
  if (item.parts.length > 0)
  {
    return item.parts.reduce(
      (sum, part) => sum + minutesOrZero(part.runtimeMinutes),
      0
    )
  }

  return minutesOrZero(item.runtimeMinutes)
}

export function watchedItemMinutes(
  item: MediaItem,
  watchedPartIds: ReadonlySet<string>
)
{
  if (item.parts.length > 0)
  {
    return item.parts.reduce(
      (sum, part) =>
        sum +
        (watchedPartIds.has(part.id) ? minutesOrZero(part.runtimeMinutes) : 0),
      0
    )
  }

  return 0
}
