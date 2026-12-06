import { useEffect, useMemo, type ReactNode } from "react"

import { Catalog } from "@/components/catalog"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Panel } from "@/components/ui/panel"
import { WatchList } from "@/components/watch-list"
import { findCollection } from "@/data"
import { useCollections } from "@/hooks/use-collections"
import { useHashRoute } from "@/hooks/use-hash-route"
import { useSort } from "@/hooks/use-sort"
import { useWatched } from "@/hooks/use-watched"
import {
  buildShareUrl,
  decodeWatchStatus,
  listHash,
} from "@/lib/share"
import type { CollectionWatched } from "@/lib/storage"

function StatusMessage({
  title,
  children,
}: {
  title: string
  children: ReactNode
})
{
  return (
    <Panel className="max-w-xl p-6">
      <h1 className="text-3xl font-heading">{title}</h1>
      <p className="mt-2">{children}</p>
    </Panel>
  )
}

export default function App()
{
  const { collectionId, shareToken } = useHashRoute()
  const lists = useCollections()
  const collection =
    collectionId && lists.status === "ready"
      ? findCollection(lists.collections, collectionId)
      : undefined
  const {
    store,
    toggleItem,
    togglePart,
    clear,
    replaceCollection,
    watchedItemIds,
    watchedPartIds,
  } = useWatched()
  const { sort, setSort } = useSort()

  const sharedStatus = useMemo(() =>
  {
    if (!collection || !shareToken)
    {
      return null
    }

    return decodeWatchStatus(shareToken, collection.id)
  }, [collection, shareToken])

  const viewingShared = Boolean(shareToken && sharedStatus)
  const invalidShare = Boolean(shareToken && !sharedStatus && collection)

  useEffect(() =>
  {
    document.title = collection
      ? `${collection.title} · dswl.io`
      : "dswl.io · Dead Simple Watchlists"
    window.scrollTo(0, 0)
  }, [collectionId, collection])

  const activeStatus: CollectionWatched | undefined = viewingShared
    ? sharedStatus!
    : collection
      ? store[collection.id]
      : undefined

  const activeItemIds = viewingShared
    ? new Set(sharedStatus!.items)
    : collection
      ? watchedItemIds(collection.id)
      : new Set<string>()
  const activePartIds = viewingShared
    ? new Set(sharedStatus!.parts)
    : collection
      ? watchedPartIds(collection.id)
      : new Set<string>()

  let body: ReactNode

  if (lists.status === "loading")
  {
    body = <Panel className="p-4">Reading the lists folder…</Panel>
  }
  else if (lists.status === "error")
  {
    body = (
      <StatusMessage title="Could not read lists">
        {lists.message}
      </StatusMessage>
    )
  }
  else if (collectionId && !collection)
  {
    body = (
      <StatusMessage title="List not found">
        There is no watch list named “{collectionId}”.
      </StatusMessage>
    )
  }
  else if (collection)
  {
    body = (
      <WatchList
        key={`${collection.id}:${shareToken ?? "local"}`}
        collection={collection}
        watchedItemIds={activeItemIds}
        watchedPartIds={activePartIds}
        sort={sort}
        onSort={setSort}
        onFinishItem={(itemId) => toggleItem(collection.id, itemId)}
        onFinishPart={(partId) => togglePart(collection.id, partId)}
        readOnly={viewingShared}
        shareBanner={
          viewingShared ? "shared" : invalidShare ? "invalid" : null
        }
      />
    )
  }
  else
  {
    body = (
      <Catalog
        collections={lists.collections}
        errors={lists.errors}
        watched={store}
      />
    )
  }

  const canClearChecks = Boolean(
    !viewingShared &&
      activeStatus &&
      (activeStatus.items.length > 0 || activeStatus.parts.length > 0)
  )

  const shareSource: CollectionWatched = activeStatus ?? {
    items: [],
    parts: [],
  }

  return (
    <>
      <SiteHeader listTitle={collection?.title} />
      <div className="mx-auto min-h-svh max-w-5xl px-4 pt-28 pb-24 sm:px-6 sm:pt-32 sm:pb-28">
        <main>{body}</main>
      </div>
      <SiteFooter
        key={collection?.id ?? "home"}
        showListsLink={Boolean(collectionId)}
        onClearChecks={
          collection && !viewingShared
            ? () => clear(collection.id)
            : undefined
        }
        canClearChecks={canClearChecks}
        onShare={
          collection && !viewingShared
            ? async () =>
            {
                const url = buildShareUrl(collection.id, shareSource)
                try
                {
                  await navigator.clipboard.writeText(url)
                }
                catch
                {
                  window.prompt("Copy this share link:", url)
                }
              }
            : undefined
        }
        onSaveStatus={
          collection && viewingShared && sharedStatus
            ? () =>
            {
                replaceCollection(collection.id, sharedStatus)
                window.location.hash = listHash(collection.id)
              }
            : undefined
        }
      />
    </>
  )
}
