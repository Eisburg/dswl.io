import { useCallback, useEffect, useState } from "react"

import {
  PRIMARY_COLOR_KEY,
  applyPrimaryColor,
  isPrimaryColorId,
  readPrimaryColor,
  writePrimaryColor,
  type PrimaryColorId,
} from "@/lib/primary-color"

export function usePrimaryColor()
{
  const [primaryColor, setPrimaryColorState] = useState<PrimaryColorId>(
    readPrimaryColor
  )

  useEffect(() =>
  {
    applyPrimaryColor(primaryColor)
  }, [primaryColor])

  useEffect(() =>
  {
    const onStorage = (event: StorageEvent) =>
    {
      if (
        event.key === PRIMARY_COLOR_KEY &&
        event.newValue &&
        isPrimaryColorId(event.newValue)
      )
      {
        setPrimaryColorState(event.newValue)
      }
    }

    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const setPrimaryColor = useCallback((id: PrimaryColorId) =>
  {
    writePrimaryColor(id)
    setPrimaryColorState(id)
  }, [])

  return { primaryColor, setPrimaryColor }
}
