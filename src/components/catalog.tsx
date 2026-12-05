import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Panel } from "@/components/ui/panel"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { tally } from "@/data"
import type { Collection, ListFileError } from "@/data/types"
import { isItemFinished } from "@/lib/watch-status"
import type { WatchedStore } from "@/lib/storage"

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

export function Catalog({ collections, errors, watched }: CatalogProps)
{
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
        <ul className="grid gap-5 sm:grid-cols-2">
          {collections.map((collection) =>
          {
            const seen = watchedInCollection(collection, watched)
            const total = collection.items.length
            const percent = total === 0 ? 0 : (seen / total) * 100

            return (
              <li key={collection.id}>
                <Card className="h-full bg-secondary-background">
                  <CardHeader>
                    <CardDescription className="font-heading">
                      {tally(collection.items)}
                    </CardDescription>
                    <CardTitle className="text-2xl">
                      {collection.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <Progress
                      value={percent}
                      aria-label={`${collection.title} progress`}
                    >
                      <ProgressLabel>Watched</ProgressLabel>
                      <ProgressValue>
                        {() => `${seen} / ${total}`}
                      </ProgressValue>
                    </Progress>
                  </CardContent>
                  <CardFooter>
                    <a
                      href={`#/${encodeURIComponent(collection.id)}`}
                      className={buttonVariants({ variant: "default" })}
                      aria-label={`Open ${collection.title}`}
                    >
                      Open list
                    </a>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
