import { useEffect, useState } from "react"

export type HashRoute = {
  collectionId: string | null
  shareToken: string | null
}

function parseHash(hash: string): HashRoute
{
  const raw = hash.replace(/^#\/?/, "").trim()
  if (raw.length === 0)
  {
    return { collectionId: null, shareToken: null }
  }

  const queryIndex = raw.indexOf("?")
  const path = queryIndex >= 0 ? raw.slice(0, queryIndex) : raw
  const query = queryIndex >= 0 ? raw.slice(queryIndex + 1) : ""
  const collectionId =
    path.length > 0 ? decodeURIComponent(path.trim()) : null
  const shareToken = new URLSearchParams(query).get("s")

  return {
    collectionId,
    shareToken: shareToken && shareToken.length > 0 ? shareToken : null,
  }
}

export function useHashRoute()
{
  const [route, setRoute] = useState<HashRoute>(() =>
    parseHash(window.location.hash)
  )

  useEffect(() =>
  {
    const onChange = () =>
    {
      setRoute(parseHash(window.location.hash))
    }

    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])

  return route
}
