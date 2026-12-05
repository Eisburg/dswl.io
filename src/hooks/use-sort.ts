import { useCallback, useEffect, useState } from "react"

import { SORT_KEY, readSort, writeSort } from "@/lib/storage"
import { isSortMode, type SortMode } from "@/lib/sort"

export function useSort()
{
  const [sort, setSortState] = useState<SortMode>(readSort)

  useEffect(() =>
  {
    const onStorage = (event: StorageEvent) =>
    {
      if (
        event.key === SORT_KEY &&
        event.newValue &&
        isSortMode(event.newValue)
      )
      {
        setSortState(event.newValue)
      }
    }

    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const setSort = useCallback((mode: SortMode) =>
  {
    writeSort(mode)
    setSortState(mode)
  }, [])

  return { sort, setSort }
}
