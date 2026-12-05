import { useEffect, useRef, useState } from "react"
import { FaHeart } from "react-icons/fa"
import {
  TbBombFilled,
  TbEyeShare,
  TbListCheckFilled,
} from "react-icons/tb"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type SiteFooterProps = {
  onClearChecks?: () => void
  canClearChecks?: boolean
  onShare?: () => void | Promise<void>
  onSaveStatus?: () => void
}

export function SiteFooter({
  onClearChecks,
  canClearChecks = false,
  onShare,
  onSaveStatus,
}: SiteFooterProps)
{
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [shareLabel, setShareLabel] = useState("Share")
  const clearButtonRef = useRef<HTMLButtonElement | null>(null)

  const showConfirmClear = confirmingClear && canClearChecks

  useEffect(() =>
  {
    if (!showConfirmClear)
    {
      return
    }

    const cancelConfirm = () =>
    {
      setConfirmingClear(false)
    }

    const onPointerDown = (event: PointerEvent) =>
    {
      const target = event.target
      if (
        target instanceof Node &&
        clearButtonRef.current?.contains(target)
      )
      {
        return
      }

      cancelConfirm()
    }

    window.addEventListener("keydown", cancelConfirm, true)
    window.addEventListener("pointerdown", onPointerDown, true)

    return () =>
    {
      window.removeEventListener("keydown", cancelConfirm, true)
      window.removeEventListener("pointerdown", onPointerDown, true)
    }
  }, [showConfirmClear])

  return (
    <footer className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-border bg-secondary-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <p className="flex min-w-0 items-center gap-1.5 text-sm font-heading">
          <span>Made with</span>
          <FaHeart
            className="size-3.5 shrink-0 text-status-danger"
            aria-hidden
          />
          <span>by Eisburg</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#/"
            aria-label="Lists"
            className={cn(
              buttonVariants({ variant: "neutral", size: "sm" }),
              "bg-secondary-background"
            )}
          >
            <TbListCheckFilled aria-hidden />
            <span className="hidden sm:inline">Lists</span>
          </a>
          {onSaveStatus ? (
            <Button
              variant="neutral"
              size="sm"
              className="border-border bg-status-success text-white shadow-shadow hover:bg-status-success"
              onClick={onSaveStatus}
            >
              Save status
            </Button>
          ) : null}
          {onShare ? (
            <Button
              variant="neutral"
              size="sm"
              aria-label={shareLabel}
              onClick={async () =>
              {
                await onShare()
                setShareLabel("Copied!")
                window.setTimeout(() => setShareLabel("Share"), 1600)
              }}
            >
              <TbEyeShare aria-hidden />
              <span
                className={
                  shareLabel === "Share" ? "hidden sm:inline" : undefined
                }
              >
                {shareLabel}
              </span>
            </Button>
          ) : null}
          {onClearChecks ? (
            <Button
              ref={clearButtonRef}
              variant="neutral"
              size="sm"
              aria-label={showConfirmClear ? "Confirm" : "Reset"}
              disabled={!canClearChecks}
              className={cn(
                "shrink-0",
                showConfirmClear
                  ? "border-border bg-status-danger text-white shadow-shadow hover:bg-status-danger"
                  : "border-status-danger text-status-danger shadow-[4px_4px_0_0_var(--status-danger)]"
              )}
              onClick={() =>
              {
                if (!showConfirmClear)
                {
                  setConfirmingClear(true)
                  return
                }

                onClearChecks()
                setConfirmingClear(false)
              }}
            >
              <TbBombFilled aria-hidden />
              {showConfirmClear ? (
                "Confirm"
              ) : (
                <span className="hidden sm:inline">Reset</span>
              )}
            </Button>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
