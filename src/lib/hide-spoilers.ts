export const HIDE_SPOILERS_KEY = "dswl.hide-spoilers"

export function readHideSpoilers()
{
  try
  {
    return localStorage.getItem(HIDE_SPOILERS_KEY) === "1"
  }
  catch
  {
    return false
  }
}

export function writeHideSpoilers(hide: boolean)
{
  localStorage.setItem(HIDE_SPOILERS_KEY, hide ? "1" : "0")
}
