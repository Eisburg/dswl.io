import type { ReactNode } from "react"
import { BiSolidMoviePlay } from "react-icons/bi"
import { RiMovie2Line } from "react-icons/ri"
import { SiImdb, SiRottentomatoes, SiWikipedia } from "react-icons/si"

import type { MediaLink } from "@/data/types"

function linkIcon(link: MediaLink): ReactNode
{
  if (link.label === "Watch")
  {
    return <RiMovie2Line aria-hidden className="size-3.5" />
  }

  if (link.label === "Trailer")
  {
    return <BiSolidMoviePlay aria-hidden className="size-3.5" />
  }

  if (link.label === "IMDb")
  {
    return <SiImdb aria-hidden className="size-3.5" />
  }

  if (link.label === "Wikipedia")
  {
    return <SiWikipedia aria-hidden className="size-3.5" />
  }

  if (link.label === "Ratings" && /rottentomatoes\.com/i.test(link.href))
  {
    return <SiRottentomatoes aria-hidden className="size-3.5" />
  }

  return null
}

type MediaLinksProps = {
  links: readonly MediaLink[]
}

export function MediaLinks({ links }: MediaLinksProps)
{
  if (links.length === 0)
  {
    return null
  }

  return (
    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-heading underline"
        >
          {linkIcon(link)}
          {link.label}
        </a>
      ))}
    </p>
  )
}
