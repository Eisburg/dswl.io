import { useEffect, useState } from "react"

import { loadCollections } from "@/data"
import type { Collection, ListFileError } from "@/data/types"

type CollectionsState = {
  status: "loading" | "ready" | "error"
  collections: Collection[]
  errors: ListFileError[]
  message?: string
}

export function useCollections()
{
  const [state, setState] = useState<CollectionsState>({
    status: "loading",
    collections: [],
    errors: [],
  })

  useEffect(() =>
  {
    let cancelled = false

    loadCollections()
      .then((result) =>
      {
        if (!cancelled)
        {
          setState({ status: "ready", ...result })
        }
      })
      .catch((error: unknown) =>
      {
        if (!cancelled)
        {
          setState({
            status: "error",
            collections: [],
            errors: [],
            message:
              error instanceof Error
                ? error.message
                : "Could not read the lists folder",
          })
        }
      })

    return () =>
    {
      cancelled = true
    }
  }, [])

  return state
}
