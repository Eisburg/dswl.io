import { useCallback, useEffect, useState } from "react"

import {
  WATCHED_KEY,
  readWatched,
  writeWatched,
  type CollectionWatched,
  type WatchedStore,
} from "@/lib/storage"

export function useWatched()
{
  const [store, setStore] = useState<WatchedStore>(readWatched)

  useEffect(() =>
  {
    const onStorage = (event: StorageEvent) =>
    {
      if (event.key === WATCHED_KEY)
      {
        setStore(readWatched())
      }
    }

    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const toggleItem = useCallback((collectionId: string, itemId: string) =>
  {
    setStore((current) =>
    {
      const currentCollection = current[collectionId] ?? {
        items: [],
        parts: [],
      }
      const ids = new Set(currentCollection.items)

      if (ids.has(itemId))
      {
        ids.delete(itemId)
      }
      else
      {
        ids.add(itemId)
      }

      const next = {
        ...current,
        [collectionId]: { ...currentCollection, items: [...ids] },
      }
      writeWatched(next)
      return next
    })
  }, [])

  const togglePart = useCallback((collectionId: string, partId: string) =>
  {
    setStore((current) =>
    {
      const currentCollection = current[collectionId] ?? {
        items: [],
        parts: [],
      }
      const partIds = new Set(currentCollection.parts)

      if (partIds.has(partId))
      {
        partIds.delete(partId)
      }
      else
      {
        partIds.add(partId)
      }

      const next = {
        ...current,
        [collectionId]: { ...currentCollection, parts: [...partIds] },
      }
      writeWatched(next)
      return next
    })
  }, [])

  const clear = useCallback((collectionId: string) =>
  {
    setStore((current) =>
    {
      const next = { ...current, [collectionId]: { items: [], parts: [] } }
      writeWatched(next)
      return next
    })
  }, [])

  const replaceCollection = useCallback(
    (collectionId: string, status: CollectionWatched) =>
    {
      setStore((current) =>
      {
        const next = {
          ...current,
          [collectionId]: {
            items: [...status.items],
            parts: [...status.parts],
          },
        }
        writeWatched(next)
        return next
      })
    },
    []
  )

  const watchedItemIds = useCallback(
    (collectionId: string) => new Set(store[collectionId]?.items ?? []),
    [store]
  )

  const watchedPartIds = useCallback(
    (collectionId: string) => new Set(store[collectionId]?.parts ?? []),
    [store]
  )

  return {
    store,
    toggleItem,
    togglePart,
    clear,
    replaceCollection,
    watchedItemIds,
    watchedPartIds,
  }
}
