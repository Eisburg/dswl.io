import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import {
  HIDE_SPOILERS_KEY,
  readHideSpoilers,
  writeHideSpoilers,
} from "@/lib/hide-spoilers"

type HideSpoilersContextValue = {
  hideSpoilers: boolean
  setHideSpoilers: (hide: boolean) => void
}

const HideSpoilersContext = createContext<HideSpoilersContextValue | null>(
  null
)

export function HideSpoilersProvider({ children }: { children: ReactNode })
{
  const [hideSpoilers, setHideSpoilersState] = useState(readHideSpoilers)

  useEffect(() =>
  {
    const onStorage = (event: StorageEvent) =>
    {
      if (event.key === HIDE_SPOILERS_KEY)
      {
        setHideSpoilersState(event.newValue === "1")
      }
    }

    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const setHideSpoilers = useCallback((hide: boolean) =>
  {
    writeHideSpoilers(hide)
    setHideSpoilersState(hide)
  }, [])

  const value = useMemo(
    () => ({ hideSpoilers, setHideSpoilers }),
    [hideSpoilers, setHideSpoilers]
  )

  return (
    <HideSpoilersContext.Provider value={value}>
      {children}
    </HideSpoilersContext.Provider>
  )
}

export function useHideSpoilers()
{
  const context = useContext(HideSpoilersContext)
  if (!context)
  {
    throw new Error("useHideSpoilers must be used within HideSpoilersProvider.")
  }

  return context
}
