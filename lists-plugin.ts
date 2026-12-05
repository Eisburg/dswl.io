import { readdir, readFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { Plugin } from "vite"

const indexPath = "/watch-lists.json"

export type ListedFile = {
  file: string
  data?: unknown
  error?: string
}

function isListFilename(name: string)
{
  return name.toLowerCase().endsWith(".json") && !name.includes("..")
}

export async function readListDirectory(
  listsDir: string
): Promise<ListedFile[]>
{
  let names: string[]
  try
  {
    names = await readdir(listsDir)
  }
  catch (error)
  {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    )
    {
      return []
    }

    throw error
  }

  const files = names.filter(isListFilename).sort((a, b) => a.localeCompare(b))
  const listed: ListedFile[] = []

  for (const file of files)
  {
    try
    {
      const text = await readFile(resolve(listsDir, file), "utf8")
      listed.push({ file, data: JSON.parse(text) as unknown })
    }
    catch (error)
    {
      listed.push({
        file,
        error: error instanceof Error ? error.message : "Could not read file",
      })
    }
  }

  return listed
}

export function watchListsPlugin(listsDir: string): Plugin
{
  return {
    name: "watch-lists",
    configureServer(server)
    {
      server.middlewares.use((request, response, next) =>
      {
        const path = request.url?.split("?")[0]
        if (path !== indexPath)
        {
          next()
          return
        }

        void readListDirectory(listsDir)
          .then((files) =>
          {
            response.statusCode = 200
            response.setHeader("Content-Type", "application/json")
            response.setHeader("Cache-Control", "no-store")
            response.end(JSON.stringify(files))
          })
          .catch((error: unknown) =>
          {
            response.statusCode = 500
            response.setHeader("Content-Type", "application/json")
            response.end(
              JSON.stringify({
                error:
                  error instanceof Error
                    ? error.message
                    : "Could not read the lists folder",
              })
            )
          })
      })
    },
    async generateBundle()
    {
      const files = await readListDirectory(listsDir)
      this.emitFile({
        type: "asset",
        fileName: "watch-lists.json",
        source: JSON.stringify(files),
      })
    },
  }
}
