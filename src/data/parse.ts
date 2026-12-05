import type {
  Collection,
  MediaItem,
  MediaLink,
  MediaPart,
  WatchListJson,
  WatchListJsonItem,
  WatchListJsonPart,
} from "@/data/types"

const datePattern = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/

const linkFields = [
  ["media_link", "Watch"],
  ["preview_link", "Trailer"],
  ["imdb_link", "IMDb"],
  ["wikipedia_link", "Wikipedia"],
  ["ratings_link", "Ratings"],
] as const

function isRecord(value: unknown): value is Record<string, unknown>
{
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function httpUrl(value: unknown)
{
  if (typeof value !== "string" || value.length === 0)
  {
    return undefined
  }

  try
  {
    const url = new URL(value)
    if (url.protocol === "http:" || url.protocol === "https:")
    {
      return url.toString()
    }
  }
  catch
  {
    return undefined
  }

  return undefined
}

function linksFrom(
  record: Pick<
    WatchListJsonItem,
    | "media_link"
    | "preview_link"
    | "imdb_link"
    | "wikipedia_link"
    | "ratings_link"
  >
): MediaLink[]
{
  const links: MediaLink[] = []

  for (const [field, label] of linkFields)
  {
    const href = httpUrl(record[field])
    if (href)
    {
      links.push({ label, href })
    }
  }

  return links
}

function requireString(value: unknown, label: string)
{
  if (typeof value !== "string" || value.trim().length === 0)
  {
    throw new Error(`${label} must be a non-empty string`)
  }

  return value
}

function requireDate(value: unknown, label: string)
{
  if (typeof value !== "string")
  {
    throw new Error(`${label} must be a YYYY, YYYY-MM, or YYYY-MM-DD date`)
  }

  const match = datePattern.exec(value)
  if (!match)
  {
    throw new Error(`${label} must be a YYYY, YYYY-MM, or YYYY-MM-DD date`)
  }

  const [, year, month, day] = match

  if (month !== undefined)
  {
    const monthNumber = Number(month)
    if (monthNumber < 1 || monthNumber > 12)
    {
      throw new Error(`${label} has an invalid month`)
    }
  }

  if (day !== undefined)
  {
    const dayNumber = Number(day)
    if (dayNumber < 1 || dayNumber > 31)
    {
      throw new Error(`${label} has an invalid day`)
    }
  }

  if (month === undefined)
  {
    return year
  }

  if (day === undefined)
  {
    return `${year}-${month}`
  }

  return `${year}-${month}-${day}`
}

function requireNumber(value: unknown, label: string)
{
  if (typeof value !== "number" || !Number.isFinite(value))
  {
    throw new Error(`${label} must be a number`)
  }

  return value
}

function optionalRuntime(value: unknown, label: string)
{
  if (value === null || value === undefined)
  {
    return null
  }

  return requireNumber(value, label)
}

function optionalDescription(value: unknown, label: string)
{
  if (value === null || value === undefined)
  {
    return undefined
  }

  if (typeof value !== "string")
  {
    throw new Error(`${label} must be a string`)
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function parsePart(value: unknown, parentId: string, index: number): MediaPart
{
  if (!isRecord(value))
  {
    throw new Error(`part ${index + 1} is not an object`)
  }

  const part = value as WatchListJsonPart
  const chronologicalId = part.chronological_id
  if (
    (typeof chronologicalId !== "number" &&
      typeof chronologicalId !== "string") ||
    String(chronologicalId).trim().length === 0
  )
  {
    throw new Error(`part ${index + 1} is missing chronological_id`)
  }

  return {
    id: `${parentId}:${String(chronologicalId)}`,
    title: requireString(part.title, `part ${index + 1} title`),
    description: optionalDescription(
      part.description,
      `part ${index + 1} description`
    ),
    releaseDate: requireDate(
      part.release_date,
      `part ${index + 1} release_date`
    ),
    runtimeMinutes: optionalRuntime(
      part.run_time_minutes,
      `part ${index + 1} run_time_minutes`
    ),
  }
}

function parseItem(value: unknown, index: number): MediaItem
{
  if (!isRecord(value))
  {
    throw new Error(`entry ${index + 1} is not an object`)
  }

  const entry = value as WatchListJsonItem
  const title = requireString(entry.title, `entry ${index + 1} title`)
  const chronological = requireNumber(
    entry.chronological_id,
    `"${title}" chronological_id`
  )
  const id = String(chronological)
  const parts = entry.parts

  let parsedParts: MediaPart[] = []
  if (parts !== undefined)
  {
    if (!Array.isArray(parts))
    {
      throw new Error(`"${title}" parts must be an array`)
    }

    parsedParts = parts.map((part, partIndex) => parsePart(part, id, partIndex))
  }

  let popularity: number | undefined
  if (entry.popularity !== undefined)
  {
    popularity = requireNumber(entry.popularity, `"${title}" popularity`)
  }

  let core = true
  if (entry.core !== undefined)
  {
    if (typeof entry.core !== "boolean")
    {
      throw new Error(`"${title}" core must be true or false`)
    }

    core = entry.core
  }

  let tags: string[] = []
  if (entry.tags !== undefined)
  {
    if (
      !Array.isArray(entry.tags) ||
      !entry.tags.every((tag) => typeof tag === "string")
    )
    {
      throw new Error(`"${title}" tags must be an array of strings`)
    }

    tags = entry.tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0)
  }

  return {
    id,
    title,
    description: optionalDescription(
      entry.description,
      `"${title}" description`
    ),
    type: requireString(entry.type, `"${title}" type`),
    releaseDate: requireDate(entry.release_date, `"${title}" release_date`),
    chronological,
    runtimeMinutes: optionalRuntime(
      entry.run_time_minutes,
      `"${title}" run_time_minutes`
    ),
    core,
    popularity,
    tags,
    links: linksFrom(entry),
    parts: parsedParts,
  }
}

export function collectionIdFromFile(file: string)
{
  return file.replace(/\.json$/i, "")
}

export function parseListFile(data: unknown, file: string): Collection
{
  if (!isRecord(data))
  {
    throw new Error(`${file} must be a JSON object`)
  }

  const document = data as WatchListJson
  const title = requireString(document.epic, `${file} epic`)
  if (!Array.isArray(document.list))
  {
    throw new Error(`${file} list must be an array`)
  }

  const items = document.list.map((entry, index) => parseItem(entry, index))
  const ids = new Set<string>()

  for (const item of items)
  {
    if (ids.has(item.id))
    {
      throw new Error(`${file} repeats chronological_id ${item.chronological}`)
    }

    ids.add(item.id)
  }

  return {
    id: collectionIdFromFile(file),
    file,
    title,
    items,
  }
}
