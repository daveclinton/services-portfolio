// Web Storage can throw: it may be blocked (privacy settings, some embedded
// views) or full. Reads fall back to null and writes report failure, so a
// storage problem never takes a page down.
type Area = "local" | "session"

function storage(area: Area): Storage | null {
  try {
    return area === "local" ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

export function readStorage(area: Area, key: string): string | null {
  try {
    return storage(area)?.getItem(key) ?? null
  } catch {
    return null
  }
}

/** Returns false when the value could not be saved. */
export function writeStorage(area: Area, key: string, value: string): boolean {
  try {
    const target = storage(area)
    if (!target) return false
    target.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeStorage(area: Area, key: string): void {
  try {
    storage(area)?.removeItem(key)
  } catch {}
}
