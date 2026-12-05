import { useMemo, useState, type ReactNode } from "react"
import {
  TbBubbleText,
  TbCalendarPlus,
  TbCalendarStar,
  TbProgressAlert,
  TbSquare,
  TbSquareCheckFilled,
  TbSquareFilled,
} from "react-icons/tb"

import { ListDashboard } from "@/components/list-dashboard"
import { MediaLinks } from "@/components/media-links"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Panel } from "@/components/ui/panel"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { hasPopularity, mediaLabel } from "@/data"
import type { Collection, MediaItem } from "@/data/types"
import { formatReleaseDate, formatRuntime } from "@/lib/format"
import {
  isSortMode,
  sortItems,
  sortModes,
  type SortMode,
} from "@/lib/sort"
import { cn } from "@/lib/utils"
import {
  isItemFinished,
  isItemInProgress,
  minutesOrZero,
  totalItemMinutes,
  watchedItemMinutes,
} from "@/lib/watch-status"

const hideExtrasValue = "hide-extras"
const hideSpoilersValue = "hide-spoilers"
const filterControlValues = new Set([hideExtrasValue, hideSpoilersValue])

const sortIcons: Partial<Record<SortMode, ReactNode>> = {
  chronological: <TbCalendarStar aria-hidden />,
  release: <TbCalendarPlus aria-hidden />,
}

type WatchListProps = {
  collection: Collection
  watchedItemIds: ReadonlySet<string>
  watchedPartIds: ReadonlySet<string>
  sort: SortMode
  onSort: (mode: SortMode) => void
  onFinishItem: (itemId: string) => void
  onFinishPart: (partId: string) => void
  readOnly?: boolean
  shareBanner?: "shared" | "invalid" | null
}

function metaLine(item: MediaItem, sort: SortMode)
{
  const parts = [
    mediaLabel(item.type),
    formatRuntime(item.runtimeMinutes),
    formatReleaseDate(item.releaseDate),
  ]

  if (item.parts.length > 0)
  {
    parts.splice(1, 0, `${item.parts.length} parts`)
  }

  if (sort === "popularity" && item.popularity !== undefined)
  {
    parts.push(String(item.popularity))
  }

  return parts.filter((part) => part.length > 0).join(" · ")
}

function ItemStatusIcon({
  finished,
  inProgress,
}: {
  finished: boolean
  inProgress: boolean
})
{
  if (finished)
  {
    return <TbSquareCheckFilled className="size-6" aria-hidden />
  }

  if (inProgress)
  {
    return <TbSquareFilled className="size-6" aria-hidden />
  }

  return <TbSquare className="size-6" aria-hidden />
}

function itemMatchesSearch(item: MediaItem, query: string)
{
  if (query.length === 0)
  {
    return true
  }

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

function uniqueTypes(items: readonly MediaItem[])
{
  const preferred = ["film", "series", "mini-series", "book", "game"]
  const present = new Set(items.map((item) => item.type))
  return [
    ...preferred.filter((type) => present.has(type)),
    ...[...present].filter((type) => !preferred.includes(type)).sort(),
  ]
}

export function WatchList({
  collection,
  watchedItemIds,
  watchedPartIds,
  sort,
  onSort,
  onFinishItem,
  onFinishPart,
  readOnly = false,
  shareBanner = null,
}: WatchListProps)
{
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string[]>(["all"])
  const [hideExtras, setHideExtras] = useState(false)
  const [hideSpoilers, setHideSpoilers] = useState(false)

  const modes = sortModes.filter(
    (mode) => mode.id !== "popularity" || hasPopularity(collection.items)
  )
  const activeSort = modes.some((mode) => mode.id === sort)
    ? sort
    : "chronological"
  const types = useMemo(
    () => uniqueTypes(collection.items),
    [collection.items]
  )
  const query = search.trim().toLowerCase()
  const showAllTypes = typeFilter.includes("all")

  const searchedItems = useMemo(() =>
  {
    return collection.items.filter((item) => itemMatchesSearch(item, query))
  }, [collection.items, query])

  const filteredItems = useMemo(() =>
  {
    return searchedItems.filter((item) =>
    {
      if (hideExtras && !item.core)
      {
        return false
      }

      if (!showAllTypes && !typeFilter.includes(item.type))
      {
        return false
      }

      return true
    })
  }, [searchedItems, hideExtras, showAllTypes, typeFilter])

  const items = sortItems(filteredItems, activeSort)
  const statsItems = collection.items
  const typeGroupValue = [
    ...typeFilter,
    ...(hideExtras ? [hideExtrasValue] : []),
    ...(hideSpoilers ? [hideSpoilersValue] : []),
  ]

  const handleTypeGroupChange = (groupValue: string[]) =>
  {
    setHideExtras(groupValue.includes(hideExtrasValue))
    setHideSpoilers(groupValue.includes(hideSpoilersValue))

    const selectedTypes = groupValue.filter(
      (value) => value !== "all" && !filterControlValues.has(value)
    )
    const clickedAll =
      groupValue.includes("all") && !typeFilter.includes("all")

    if (clickedAll || selectedTypes.length === 0)
    {
      setTypeFilter(["all"])
      return
    }

    if (selectedTypes.length === types.length)
    {
      setTypeFilter(["all"])
      return
    }

    setTypeFilter(selectedTypes)
  }

  const seen = statsItems.filter((item) =>
    isItemFinished(item, watchedItemIds, watchedPartIds)
  ).length
  const total = statsItems.length
  const percent = total === 0 ? 0 : (seen / total) * 100
  const totalMinutes = statsItems.reduce(
    (sum, item) => sum + totalItemMinutes(item),
    0
  )
  const watchedMinutes = statsItems.reduce((sum, item) =>
  {
    if (item.parts.length > 0)
    {
      return sum + watchedItemMinutes(item, watchedPartIds)
    }

    return (
      sum +
      (watchedItemIds.has(item.id) ? minutesOrZero(item.runtimeMinutes) : 0)
    )
  }, 0)
  const remainingMinutes = Math.max(totalMinutes - watchedMinutes, 0)

  const toggleExpanded = (itemId: string) =>
  {
    setExpandedIds((current) =>
    {
      const next = new Set(current)
      if (next.has(itemId))
      {
        next.delete(itemId)
      }
      else
      {
        next.add(itemId)
      }
      return next
    })
  }

  const collapseItem = (itemId: string) =>
  {
    setExpandedIds((current) =>
    {
      if (!current.has(itemId))
      {
        return current
      }

      const next = new Set(current)
      next.delete(itemId)
      return next
    })
  }

  const handleFinishItem = (itemId: string) =>
  {
    onFinishItem(itemId)
    collapseItem(itemId)
  }

  const handleFinishPart = (item: MediaItem, partId: string) =>
  {
    onFinishPart(partId)

    const nextPartIds = new Set(watchedPartIds)
    nextPartIds.add(partId)

    if (item.parts.every((part) => nextPartIds.has(part.id)))
    {
      collapseItem(item.id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {shareBanner === "shared" ? (
        <Panel className="bg-main px-3 py-2 text-sm">
          Viewing a shared watch status. Save it from the footer to keep it in
          this browser.
        </Panel>
      ) : null}
      {shareBanner === "invalid" ? (
        <Panel className="px-3 py-2 text-sm">
          This share link is invalid or does not match this list. Showing your
          local status instead.
        </Panel>
      ) : null}

      <Panel
        aria-label="List controls"
        className="flex flex-col gap-2 p-3"
      >
        <Progress
          value={percent}
          aria-label="Watch progress"
          className="gap-1"
        >
          <ProgressLabel className="text-xs">Watched</ProgressLabel>
          <ProgressValue className="text-xs">
            {() => `${seen} / ${total}`}
          </ProgressValue>
        </Progress>

        <ListDashboard
          watchedTime={formatRuntime(watchedMinutes)}
          remainingTime={formatRuntime(remainingMinutes)}
        />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search titles, episodes, tags…"
          aria-label="Search"
          className="h-9 w-full rounded-base border-2 border-border bg-background px-3 text-sm outline-none ring-offset-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
        />

        <div className="flex flex-wrap gap-2">
          <ToggleGroup
            multiple
            value={typeGroupValue}
            spacing={0}
            size="sm"
            onValueChange={handleTypeGroupChange}
            className="flex-wrap shadow-shadow"
            aria-label="Filter by type"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            {types.map((type) => (
              <ToggleGroupItem key={type} value={type}>
                {mediaLabel(type)}
              </ToggleGroupItem>
            ))}
            <ToggleGroupItem value={hideExtrasValue} aria-label="Hide extras">
              <TbProgressAlert aria-hidden />
              <span className="hidden sm:inline">Hide extras</span>
            </ToggleGroupItem>
            <ToggleGroupItem
              value={hideSpoilersValue}
              aria-label="Hide spoilers"
            >
              <TbBubbleText aria-hidden />
              <span className="hidden sm:inline">Hide spoilers</span>
            </ToggleGroupItem>
          </ToggleGroup>

          <ToggleGroup
            value={[activeSort]}
            spacing={0}
            size="sm"
            onValueChange={(groupValue) =>
            {
              const next = groupValue[0]
              if (isSortMode(next))
              {
                onSort(next)
              }
            }}
            className="flex-wrap shadow-shadow"
            aria-label="Sort order"
          >
            {modes.map((mode) => (
              <ToggleGroupItem key={mode.id} value={mode.id}>
                {sortIcons[mode.id]}
                {mode.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </Panel>

      {collection.items.length === 0 ? (
        <Panel className="p-4">This list has no titles yet.</Panel>
      ) : items.length === 0 ? (
        <Panel className="p-4">
          No titles match the current search and filters.
        </Panel>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((item) =>
          {
            const watched = isItemFinished(item, watchedItemIds, watchedPartIds)
            const inProgress = isItemInProgress(item, watchedPartIds)
            const expanded = expandedIds.has(item.id)

            return (
              <li key={item.id}>
                <Item
                  className={cn(
                    watched
                      ? "bg-status-done"
                      : inProgress
                        ? "bg-status-progress"
                        : "bg-secondary-background",
                    "shadow-shadow"
                  )}
                >
                  <ItemHeader className="items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <ItemMedia
                        variant="icon"
                        className="!translate-y-0 !self-center"
                      >
                        <ItemStatusIcon
                          finished={watched}
                          inProgress={inProgress}
                        />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>
                          <span className="inline-flex items-center gap-2">
                            <span className="font-heading tabular-nums">
                              {String(item.chronological).padStart(2, "0")}
                            </span>
                            {item.title}
                          </span>
                        </ItemTitle>
                        <ItemDescription className="opacity-[0.65]">
                          {formatReleaseDate(item.releaseDate)}
                        </ItemDescription>
                      </ItemContent>
                    </div>
                    <ItemActions className="shrink-0 self-center">
                      {item.core ? null : (
                        <TbProgressAlert
                          className="size-5"
                          aria-label="Extra"
                          title="Extra"
                        />
                      )}
                      <Button
                        variant="neutral"
                        size="sm"
                        onClick={() => toggleExpanded(item.id)}
                      >
                        {expanded ? "Close" : "Open"}
                      </Button>
                    </ItemActions>
                  </ItemHeader>
                  {expanded ? (
                    <div className="basis-full border-t-2 border-border pt-3">
                      <p className="text-sm">{metaLine(item, activeSort)}</p>
                      {item.description && !hideSpoilers ? (
                        <p className="mt-2 text-sm leading-relaxed opacity-[0.85]">
                          {item.description}
                        </p>
                      ) : null}
                      <MediaLinks links={item.links} />
                      {item.parts.length === 0 && !readOnly ? (
                        <div className="mt-3 flex justify-end">
                          <Button
                            variant="default"
                            size="sm"
                            disabled={watched}
                            onClick={() => handleFinishItem(item.id)}
                          >
                            Finished
                          </Button>
                        </div>
                      ) : null}
                      {item.parts.length > 0 ? (
                        <ItemGroup className="mt-3">
                          {item.parts.map((part) =>
                          {
                            const partFinished = watchedPartIds.has(part.id)
                            return (
                              <Item
                                key={part.id}
                                size="sm"
                                className="bg-black/20"
                              >
                                <ItemMedia variant="icon">
                                  {partFinished ? (
                                    <TbSquareCheckFilled
                                      className="size-5"
                                      aria-hidden
                                    />
                                  ) : (
                                    <TbSquare
                                      className="size-5"
                                      aria-hidden
                                    />
                                  )}
                                </ItemMedia>
                                <ItemContent>
                                  <ItemTitle>{part.title}</ItemTitle>
                                  <ItemDescription>
                                    {[
                                      formatRuntime(part.runtimeMinutes),
                                      formatReleaseDate(part.releaseDate),
                                    ]
                                      .filter((chunk) => chunk.length > 0)
                                      .join(" · ")}
                                  </ItemDescription>
                                  {part.description && !hideSpoilers ? (
                                    <p className="mt-1 text-sm leading-relaxed opacity-[0.85]">
                                      {part.description}
                                    </p>
                                  ) : null}
                                </ItemContent>
                                {readOnly ? null : (
                                  <ItemActions>
                                    <Button
                                      variant="neutral"
                                      size="sm"
                                      disabled={partFinished}
                                      onClick={() =>
                                        handleFinishPart(item, part.id)
                                      }
                                    >
                                      Finished
                                    </Button>
                                  </ItemActions>
                                )}
                              </Item>
                            )
                          })}
                        </ItemGroup>
                      ) : null}
                    </div>
                  ) : null}
                </Item>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
