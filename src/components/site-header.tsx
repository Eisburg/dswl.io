type SiteHeaderProps = {
  listTitle?: string
}

export function SiteHeader({ listTitle }: SiteHeaderProps)
{
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-2 border-border bg-main">
      <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 sm:py-4">
        <a href="#/" className="block min-w-0">
          <p className="font-heading text-3xl tracking-tight sm:text-4xl">
            Dead Simple {listTitle ? "Watchlist" : "Watchlists"}
          </p>
          {listTitle ? (
            <h1 className="mt-1 text-sm font-heading text-white/80 sm:text-base">
              for {listTitle}
            </h1>
          ) : (
            <p className="mt-1 text-sm font-heading text-white/80 sm:text-base">
              dswl.io
            </p>
          )}
        </a>
      </div>
    </header>
  )
}
