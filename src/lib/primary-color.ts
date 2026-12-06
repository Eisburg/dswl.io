export const PRIMARY_COLOR_KEY = "dswl.primary-color"

export const primaryColors = [
{
    id: "rose",
    label: "Rose",
    main: "hsl(338, 90%, 66%)",
    background: "hsl(340, 85%, 94%)",
  },
  {
    id: "navy",
    label: "Navy",
    main: "hsl(222, 55%, 42%)",
    background: "hsl(220, 45%, 93%)",
  },
  {
    id: "orange",
    label: "Orange",
    main: "hsl(22, 100%, 58%)",
    background: "hsl(26, 95%, 93%)",
  },
  {
    id: "forest",
    label: "Forest",
    // Distinct from status-done (#1fa971 ≈ hsl(152 68% 40%))
    main: "hsl(148, 42%, 28%)",
    background: "hsl(148, 35%, 92%)",
  },
  {
    id: "violet",
    label: "Violet",
    main: "hsl(280, 85%, 66%)",
    background: "hsl(275, 80%, 94%)",
  },
  {
    id: "slate",
    label: "Slate",
    main: "hsl(215, 18%, 52%)",
    background: "hsl(210, 22%, 93%)",
  },
  {
    id: "coral",
    label: "Coral",
    main: "hsl(8, 95%, 60%)",
    background: "hsl(10, 90%, 94%)",
  },
  {
    id: "sky",
    label: "Sky",
    main: "hsl(199, 95%, 55%)",
    background: "hsl(198, 90%, 93%)",
  },
  {
    id: "gold",
    label: "Gold",
    // Distinct from status-progress (#f5c518 ≈ hsl(46 91% 53%))
    main: "hsl(38, 78%, 42%)",
    background: "hsl(40, 70%, 93%)",
  },
  {
    id: "indigo",
    label: "Indigo",
    main: "hsl(243, 90%, 66%)",
    background: "hsl(240, 85%, 94%)",
  },
  {
    id: "lavender",
    label: "Lavender",
    main: "hsl(255, 70%, 70%)",
    background: "hsl(255, 65%, 95%)",
  },
  {
    id: "blue",
    label: "Blue",
    main: "hsl(217, 100%, 66%)",
    background: "hsl(214, 95%, 93%)",
  },
  {
    id: "wine",
    label: "Wine",
    main: "hsl(345, 55%, 42%)",
    background: "hsl(345, 40%, 94%)",
  },
  {
    id: "fuchsia",
    label: "Fuchsia",
    main: "hsl(300, 85%, 60%)",
    background: "hsl(300, 80%, 94%)",
  },
  {
    id: "crimson",
    label: "Crimson",
    main: "hsl(350, 85%, 55%)",
    background: "hsl(350, 80%, 94%)",
  },
] as const

export type PrimaryColorId = (typeof primaryColors)[number]["id"]

export const defaultPrimaryColor: PrimaryColorId = "blue"

export function isPrimaryColorId(value: string): value is PrimaryColorId
{
  return primaryColors.some((color) => color.id === value)
}

export function getPrimaryColor(id: PrimaryColorId)
{
  return (
    primaryColors.find((color) => color.id === id) ??
    primaryColors.find((color) => color.id === defaultPrimaryColor)!
  )
}

export function applyPrimaryColor(id: PrimaryColorId)
{
  const color = getPrimaryColor(id)
  const root = document.documentElement
  root.style.setProperty("--main", color.main)
  root.style.setProperty("--background", color.background)
  root.dataset.primaryColor = color.id
}

export function readPrimaryColor(): PrimaryColorId
{
  try
  {
    const stored = localStorage.getItem(PRIMARY_COLOR_KEY)
    if (stored && isPrimaryColorId(stored))
    {
      return stored
    }
  }
  catch
  {
    return defaultPrimaryColor
  }

  return defaultPrimaryColor
}

export function writePrimaryColor(id: PrimaryColorId)
{
  localStorage.setItem(PRIMARY_COLOR_KEY, id)
  applyPrimaryColor(id)
}
