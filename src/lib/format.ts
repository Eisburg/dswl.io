export function formatRuntime(minutes: number | null | undefined)
{
  if (minutes === null || minutes === undefined)
  {
    return ""
  }

  if (!Number.isFinite(minutes) || minutes < 0)
  {
    return ""
  }

  const days = Math.floor(minutes / (60 * 24))
  const hours = Math.floor((minutes % (60 * 24)) / 60)
  const remainder = minutes % 60

  if (days > 0)
  {
    const parts = [`${days}d`]
    if (hours > 0)
    {
      parts.push(`${hours}h`)
    }
    if (remainder > 0)
    {
      parts.push(`${remainder}m`)
    }
    return parts.join(" ")
  }

  if (hours === 0)
  {
    return `${remainder}m`
  }

  if (remainder === 0)
  {
    return `${hours}h`
  }

  return `${hours}h ${remainder}m`
}

const fullDateFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const monthYearFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

export function formatReleaseDate(isoDate: string)
{
  if (/^\d{4}$/.test(isoDate))
  {
    return isoDate
  }

  if (/^\d{4}-\d{2}$/.test(isoDate))
  {
    return monthYearFormat.format(new Date(`${isoDate}-01T00:00:00Z`))
  }

  return fullDateFormat.format(new Date(`${isoDate}T00:00:00Z`))
}
