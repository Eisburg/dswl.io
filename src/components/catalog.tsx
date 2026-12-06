import { useEffect, useMemo, useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Panel } from "@/components/ui/panel"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import {
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/ui/progress"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { mediaLabel, tally } from "@/data"
import type { Collection, ListFileError, MediaItem } from "@/data/types"
import { isItemFinished } from "@/lib/watch-status"
import type { WatchedStore } from "@/lib/storage"
import { cn } from "@/lib/utils"

type CatalogProps = {
  collections: readonly Collection[]
  errors: readonly ListFileError[]
  watched: WatchedStore
}

function watchedInCollection(collection: Collection, watched: WatchedStore)
{
  const collectionWatched = watched[collection.id] ?? { items: [], parts: [] }
  const watchedItemIds = new Set(collectionWatched.items)
  const watchedPartIds = new Set(collectionWatched.parts)

  return collection.items.filter((item) =>
    isItemFinished(item, watchedItemIds, watchedPartIds)
  ).length
}

function hasCollectionActivity(
  collection: Collection,
  watched: WatchedStore
)
{
  const collectionWatched = watched[collection.id]
  if (!collectionWatched)
  {
    return false
  }

  return (
    collectionWatched.items.length > 0 || collectionWatched.parts.length > 0
  )
}

function uniqueTypes(items: readonly MediaItem[])
{
  const preferred = ["film", "series", "mini-series", "book", "comic", "game"]
  const present = new Set(items.map((item) => item.type))
  return [
    ...preferred.filter((type) => present.has(type)),
    ...[...present].filter((type) => !preferred.includes(type)).sort(),
  ]
}

function itemMatchesSearch(item: MediaItem, query: string)
{
  if (item.title.toLowerCase().includes(query))
  {
    return true
  }

  if (item.description?.toLowerCase().includes(query))
  {
    return true
  }

  if (
    item.parts.some(
      (part) =>
        part.title.toLowerCase().includes(query) ||
        part.description?.toLowerCase().includes(query)
    )
  )
  {
    return true
  }

  return item.tags.some((tag) => tag.toLowerCase().includes(query))
}

function collectionMatchesSearch(collection: Collection, query: string)
{
  if (query.length === 0)
  {
    return true
  }

  if (collection.title.toLowerCase().includes(query))
  {
    return true
  }

  return collection.items.some((item) => itemMatchesSearch(item, query))
}

function collectionHasTypes(
  collection: Collection,
  enabledTypes: readonly string[]
)
{
  return collection.items.some((item) => enabledTypes.includes(item.type))
}

function CollectionCard({
  collection,
  watched,
}: {
  collection: Collection
  watched: WatchedStore
})
{
  const seen = watchedInCollection(collection, watched)
  const total = collection.items.length
  const percent = total === 0 ? 0 : (seen / total) * 100

  const listHref = `#/${encodeURIComponent(collection.id)}`
  const openLabel = `Open ${collection.title}`

  const complete = total > 0 && seen === total

  return (
    <Card
      className={cn(
        "relative h-full",
        complete
          ? "bg-status-done"
          : seen > 0
            ? "bg-status-progress"
            : "bg-secondary-background"
      )}
    >
      <a
        href={listHref}
        className="absolute inset-0 z-10 sm:hidden"
        aria-label={openLabel}
      />
      <CardHeader>
        <CardTitle className="col-start-1 row-start-1 text-2xl">
          {collection.title}
        </CardTitle>
        <CardDescription className="col-start-1 row-start-2 font-heading">
          {tally(collection.items)}
        </CardDescription>
        <div
          data-slot="card-action"
          className="col-start-2 row-span-2 row-start-1 hidden self-start justify-self-end sm:block"
        >
          <a
            href={listHref}
            className={buttonVariants({ variant: "default", size: "sm" })}
            aria-label={openLabel}
          >
            Open list
          </a>
        </div>
      </CardHeader>
      {seen > 0 && !complete ? (
        <CardContent className="flex flex-1 flex-col gap-4">
          <ProgressPrimitive.Root
            data-slot="progress"
            value={percent}
            aria-label={`${collection.title} progress`}
            className="flex w-full flex-col gap-2"
          >
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
            <div className="flex w-full items-center gap-2">
              <ProgressLabel>Watched</ProgressLabel>
              <ProgressValue>{() => `${seen} / ${total}`}</ProgressValue>
            </div>
          </ProgressPrimitive.Root>
        </CardContent>
      ) : null}
    </Card>
  )
}

function CollectionGrid({
  collections,
  watched,
}: {
  collections: readonly Collection[]
  watched: WatchedStore
})
{
  return (
    <ul className="flex flex-col gap-5">
      {collections.map((collection) => (
        <li key={collection.id}>
          <CollectionCard collection={collection} watched={watched} />
        </li>
      ))}
    </ul>
  )
}

export function Catalog({ collections, errors, watched }: CatalogProps)
{
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string[]>([])

  const types = useMemo(
    () => uniqueTypes(collections.flatMap((collection) => collection.items)),
    [collections]
  )
  const query = search.trim().toLowerCase()

  useEffect(() =>
  {
    setTypeFilter((current) =>
    {
      if (types.length === 0)
      {
        return []
      }

      if (current.length === 0)
      {
        return types
      }

      const currentSet = new Set(current)
      const kept = current.filter((type) => types.includes(type))
      const newcomers = types.filter((type) => !currentSet.has(type))
      return [...kept, ...newcomers]
    })
  }, [types])

  const filteredCollections = useMemo(() =>
  {
    return collections.filter(
      (collection) =>
        collectionMatchesSearch(collection, query) &&
        collectionHasTypes(collection, typeFilter)
    )
  }, [collections, query, typeFilter])

  const continueWatching = filteredCollections.filter((collection) =>
    hasCollectionActivity(collection, watched)
  )
  const remaining = filteredCollections.filter(
    (collection) => !hasCollectionActivity(collection, watched)
  )

  return (
    <div className="flex flex-col gap-8">
      {errors.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {errors.map((error) => (
            <li key={`${error.file}:${error.message}`}>
              <Panel className="p-4">
                <p className="font-heading">{error.file}</p>
                <p className="mt-1 text-sm">{error.message}</p>
              </Panel>
            </li>
          ))}
        </ul>
      ) : null}

      {collections.length === 0 ? (
        <Panel className="p-4">
          No watch lists yet. Add a .json file to the lists folder and refresh.
        </Panel>
      ) : (
        <>
          <Panel
            aria-label="Catalog controls"
            className="flex flex-col gap-2 p-3"
          >
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search lists, titles, tags…"
              aria-label="Search"
              className="h-9 w-full rounded-base border-2 border-border bg-background px-3 text-sm outline-none ring-offset-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
            />

            <ToggleGroup
              multiple
              value={typeFilter}
              spacing={0}
              size="sm"
              onValueChange={setTypeFilter}
              className="w-full min-w-0 flex-wrap shadow-shadow"
              aria-label="Filter by type"
            >
              {types.map((type) => (
                <ToggleGroupItem
                  key={type}
                  value={type}
                  className="min-w-0 flex-1"
                >
                  {mediaLabel(type)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Panel>

          {filteredCollections.length === 0 ? (
            <Panel className="p-4">
              No lists match the current search and filters.
            </Panel>
          ) : (
            <>
              {continueWatching.length > 0 ? (
                <section className="flex flex-col gap-4">
                  <CollectionGrid
                    collections={continueWatching}
                    watched={watched}
                  />
                </section>
              ) : null}

              {remaining.length > 0 ? (
                <section className="flex flex-col gap-4">
                  <CollectionGrid collections={remaining} watched={watched} />
                </section>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  )
}
