import { deflate, inflate } from "pako"

import type { CollectionWatched } from "@/lib/storage"

type SharePayload = {
  v: 1
  c: string
  items: string[]
  parts: string[]
}

function toBase64Url(bytes: Uint8Array)
{
  let binary = ""
  for (const byte of bytes)
  {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(value: string)
{
  const padded =
    value.length % 4 === 0 ? value : value + "=".repeat(4 - (value.length % 4))
  const binary = atob(padded.replace(/-/g, "+").replace(/_/g, "/"))
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1)
  {
    bytes[index] = binary.charCodeAt(index)
  }

  return bytes
}

function isStringArray(value: unknown): value is string[]
{
  return Array.isArray(value) && value.every((item) => typeof item === "string")
}

export function encodeWatchStatus(
  collectionId: string,
  status: CollectionWatched
)
{
  const payload: SharePayload = {
    v: 1,
    c: collectionId,
    items: status.items,
    parts: status.parts,
  }

  return toBase64Url(deflate(JSON.stringify(payload)))
}

export function decodeWatchStatus(
  encoded: string,
  expectedCollectionId: string
): CollectionWatched | null
{
  try
  {
    const json = new TextDecoder().decode(inflate(fromBase64Url(encoded)))
    const parsed: unknown = JSON.parse(json)

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    {
      return null
    }

    const record = parsed as Record<string, unknown>
    if (record.v !== 1 || record.c !== expectedCollectionId)
    {
      return null
    }

    if (!isStringArray(record.items) || !isStringArray(record.parts))
    {
      return null
    }

    return {
      items: record.items,
      parts: record.parts,
    }
  }
  catch
  {
    return null
  }
}

export function buildShareUrl(
  collectionId: string,
  status: CollectionWatched
)
{
  const encoded = encodeWatchStatus(collectionId, status)
  const path = `${window.location.pathname}${window.location.search}`
  return `${window.location.origin}${path}#/${encodeURIComponent(collectionId)}?s=${encoded}`
}

export function listHash(collectionId: string)
{
  return `#/${encodeURIComponent(collectionId)}`
}
