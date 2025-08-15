import type { EditorState } from "./types"

const STORAGE_KEY = "image-editor-state"
const STORAGE_VERSION = "1.0"

interface StorageData {
  version: string
  timestamp: number
  state: EditorState
}

export function saveToLocalStorage(state: EditorState): void {
  try {
    const data: StorageData = {
      version: STORAGE_VERSION,
      timestamp: Date.now(),
      state,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.warn("Failed to save to localStorage:", error)
  }
}

export function loadFromLocalStorage(): EditorState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null

    const data: StorageData = JSON.parse(stored)

    // Check version compatibility
    if (data.version !== STORAGE_VERSION) {
      console.warn("Incompatible storage version, clearing saved data")
      clearLocalStorage()
      return null
    }

    // Check if data is recent (within 7 days)
    const daysSinceLastSave = (Date.now() - data.timestamp) / (1000 * 60 * 60 * 24)
    if (daysSinceLastSave > 7) {
      console.warn("Saved data is too old, clearing")
      clearLocalStorage()
      return null
    }

    return data.state
  } catch (error) {
    console.warn("Failed to load from localStorage:", error)
    clearLocalStorage()
    return null
  }
}

export function clearLocalStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.warn("Failed to clear localStorage:", error)
  }
}

export function getStorageInfo(): { hasData: boolean; timestamp?: number; size?: number } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return { hasData: false }

    const data: StorageData = JSON.parse(stored)
    return {
      hasData: true,
      timestamp: data.timestamp,
      size: new Blob([stored]).size,
    }
  } catch {
    return { hasData: false }
  }
}
