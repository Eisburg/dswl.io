import { useEffect, useRef, useState } from "react"
import { FaHeart } from "react-icons/fa"
import {
  TbBombFilled,
  TbBubbleText,
  TbCheck,
  TbEyeShare,
  TbListCheckFilled,
  TbSettings,
} from "react-icons/tb"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Toggle } from "@/components/ui/toggle"
import { useHideSpoilers } from "@/hooks/use-hide-spoilers"
import { usePrimaryColor } from "@/hooks/use-primary-color"
import { primaryColors } from "@/lib/primary-color"
import { cn } from "@/lib/utils"

type SiteFooterProps = {
  showListsLink?: boolean
  onClearChecks?: () => void
  canClearChecks?: boolean
  onShare?: () => void | Promise<void>
  onSaveStatus?: () => void
}

export function SiteFooter({
  showListsLink = false,
  onClearChecks,
  canClearChecks = false,
  onShare,
  onSaveStatus,
}: SiteFooterProps)
{
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [shareLabel, setShareLabel] = useState("Share")
  const clearButtonRef = useRef<HTMLButtonElement | null>(null)
  const { primaryColor, setPrimaryColor } = usePrimaryColor()
  const { hideSpoilers, setHideSpoilers } = useHideSpoilers()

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
          {showListsLink ? (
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
          ) : null}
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
          <Button
            variant="neutral"
            size="sm"
            aria-label="Settings"
            aria-expanded={settingsOpen}
            onClick={() =>
            {
              setSettingsOpen(true)
            }}
          >
            <TbSettings aria-hidden />
            <span className="hidden sm:inline">Settings</span>
          </Button>
          <Drawer
            swipeDirection="right"
            open={settingsOpen}
            onOpenChange={(open) =>
            {
              setSettingsOpen(open)
              if (!open)
              {
                setConfirmingClear(false)
              }
            }}
          >
            <DrawerContent className="shadow-shadow">
              <DrawerHeader>
                <DrawerTitle>Settings</DrawerTitle>
                <DrawerDescription>
                  Preferences for this browser.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 pt-0">
                <section className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-heading text-sm">Primary color</h2>
                    <p className="text-sm text-foreground/70">
                      Colors the header, page background, and selected controls.
                    </p>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Primary color"
                    className="grid grid-cols-5 gap-2"
                  >
                    {primaryColors.map((color) =>
                    {
                      const selected = primaryColor === color.id
                      return (
                        <button
                          key={color.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          aria-label={color.label}
                          title={color.label}
                          className="flex aspect-square w-full items-center justify-center rounded-base border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
                          style={{ backgroundColor: color.main }}
                          onClick={() =>
                          {
                            setPrimaryColor(color.id)
                          }}
                        >
                          {selected ? (
                            <TbCheck
                              className="size-5 text-main-foreground"
                              aria-hidden
                            />
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </section>
                <section className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-heading text-sm">Display</h2>
                    <p className="text-sm text-foreground/70">
                      Hide descriptions that may spoil titles and episodes.
                    </p>
                  </div>
                  <Toggle
                    pressed={hideSpoilers}
                    onPressedChange={setHideSpoilers}
                    size="sm"
                    className="w-fit shadow-shadow"
                    aria-label="Hide spoilers"
                  >
                    <TbBubbleText aria-hidden />
                    Hide spoilers
                  </Toggle>
                </section>
                {onClearChecks ? (
                  <section className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <h2 className="font-heading text-sm">Progress</h2>
                      <p className="text-sm text-foreground/70">
                        Clear finished and in-progress checks for this list.
                      </p>
                    </div>
                    <Button
                      ref={clearButtonRef}
                      variant="neutral"
                      size="sm"
                      aria-label={showConfirmClear ? "Confirm" : "Reset"}
                      disabled={!canClearChecks}
                      className={cn(
                        "w-fit",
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
                      {showConfirmClear ? "Confirm" : "Reset"}
                    </Button>
                  </section>
                ) : null}
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </footer>
  )
}
