type ListDashboardProps = {
  watchedTime: string
  remainingTime: string
  className?: string
}

type StatProps = {
  label: string
  value: string
}

function Stat({ label, value }: StatProps)
{
  return (
    <div className="min-w-0 text-center">
      <p className="text-[0.65rem] font-heading uppercase tracking-wide opacity-70">
        {label}
      </p>
      <p className="truncate text-sm font-heading leading-tight">
        {value || "—"}
      </p>
    </div>
  )
}

export function ListDashboard({
  watchedTime,
  remainingTime,
  className,
}: ListDashboardProps)
{
  return (
    <div
      aria-label="Progress dashboard"
      className={
        className ??
        "grid grid-cols-2 place-items-center gap-x-3 gap-y-1.5 sm:gap-x-4"
      }
    >
      <Stat label="Viewed" value={watchedTime} />
      <Stat label="Remaining" value={remainingTime} />
    </div>
  )
}
