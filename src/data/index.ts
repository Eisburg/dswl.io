import { parseListFile } from "@/data/parse"
import type { Collection, ListFileError, MediaItem } from "@/data/types"

type IndexEntry = {
  file?: unknown
  data?: unknown
  error?: unknown
}

export async function loadCollections(): Promise<{
  collections: Collection[]
  errors: ListFileError[]
}>
{
  const response = await fetch(`${import.meta.env.BASE_URL}watch-lists.json`)
  if (!response.ok)
  {
    throw new Error(`Could not read the lists folder (${response.status})`)
  }

  const payload: unknown = await response.json()
  if (!Array.isArray(payload))
  {
    throw new Error("The lists index is not an array")
  }

  const collections: Collection[] = []
  const errors: ListFileError[] = []

  for (const entry of payload)
  {
    if (!entry || typeof entry !== "object")
    {
      errors.push({ file: "lists", message: "Index entry is not an object" })
      continue
    }

    const record = entry as IndexEntry
    const file = typeof record.file === "string" ? record.file : "unknown file"

    if (typeof record.error === "string")
    {
      errors.push({ file, message: record.error })
      continue
    }

    try
    {
      collections.push(parseListFile(record.data, file))
    }
    catch (error)
    {
      errors.push({
        file,
        message: error instanceof Error ? error.message : "Invalid watch list",
      })
    }
  }

  collections.sort(
    (a, b) => a.title.localeCompare(b.title) || a.file.localeCompare(b.file)
  )

  return { collections, errors }
}

export function findCollection(collections: readonly Collection[], id: string)
{
  return collections.find((collection) => collection.id === id)
}

export function mediaLabel(type: string)
{
  if (type === "film")
  {
    return "Film"
  }

  if (type === "series")
  {
    return "Series"
  }

  if (type === "mini-series")
  {
    return "Limited"
  }

  if (type === "book")
  {
    return "Book"
  }

  if (type === "game")
  {
    return "Game"
  }

  if (type === "comic")
  {
    return "Comic"
  }

  return type
}

function pluralType(type: string, count: number)
{
  const labels: Record<string, [string, string]> = {
    film: ["film", "films"],
    book: ["book", "books"],
    comic: ["comic", "comics"],
    game: ["game", "games"],
  }

  const pair = labels[type]
  const label = pair
    ? count === 1
      ? pair[0]
      : pair[1]
    : mediaLabel(type).toLowerCase()

  return `${count} ${label}`
}

export function tally(items: readonly MediaItem[])
{
  const counts = new Map<string, number>()

  for (const item of items)
  {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1)
  }

  const preferred = ["film", "series", "mini-series", "book", "game"]
  const types = [
    ...preferred.filter((type) => counts.has(type)),
    ...[...counts.keys()]
      .filter((type) => !preferred.includes(type))
      .sort((a, b) => a.localeCompare(b)),
  ]

  if (types.length === 0)
  {
    return "0 titles"
  }

  return types
    .map((type) => pluralType(type, counts.get(type) ?? 0))
    .join(" · ")
}

export function hasPopularity(items: readonly MediaItem[])
{
  return items.some((item) => item.popularity !== undefined)
}
