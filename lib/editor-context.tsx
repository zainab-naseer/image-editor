"use client"

import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react"
import type { TextLayer, EditorState, HistoryEntry } from "./types"
import { saveToLocalStorage, loadFromLocalStorage } from "./autosave"
import { init } from "next/dist/compiled/webpack/webpack"

interface EditorContextType extends EditorState {
  addTextLayer: () => void
  updateLayer: (id: string, updates: Partial<TextLayer>) => void
  deleteLayer: (id: string) => void
  selectLayer: (id: string | null) => void
  reorderLayers: (fromIndex: number, toIndex: number) => void
  setImage: (url: string, width: number, height: number) => void
  undo: () => void
  redo: () => void
  reset: () => void
  canUndo: boolean
  canRedo: boolean
  exportImage: () => void
  lastSaved: string | null
  layers: TextLayer[]
  selectedLayer: TextLayer | null
}

const EditorContext = createContext<EditorContextType | null>(null)

type EditorAction =
  | { type: "ADD_TEXT_LAYER" }
  | { type: "UPDATE_TEXT_LAYER"; id: string; updates: Partial<TextLayer> }
  | { type: "DELETE_TEXT_LAYER"; id: string }
  | { type: "SELECT_LAYER"; id: string | null }
  | { type: "REORDER_LAYERS"; fromIndex: number; toIndex: number }
  | { type: "SET_IMAGE"; url: string; width: number; height: number }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "LOAD_STATE"; state: EditorState }
  | { type: "RESET" }

function createHistoryEntry(action: string, state: EditorState): HistoryEntry {
  // Exclude history and historyIndex to prevent recursive growth
  const { history, historyIndex, ...stateSnapshot } = state
  return {
    id: Date.now().toString(),
    action,
    timestamp: Date.now(),
    state: JSON.parse(JSON.stringify(stateSnapshot)),
  }
}

function validateAndSanitizeText(text: string): string {
  // Example of problematic code:
  // return text.replace(/\s+/g, " ").trim(); // <-- This collapses spaces!
  return text; // <-- Allow all spaces
}

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "ADD_TEXT_LAYER": {
      try {
        console.log("Creating new text layer")

        const existingLayers = state.textLayers || []
        const layerCount = existingLayers.length
        const centerX = Math.floor(state.canvasWidth / 2)
        const centerY = Math.floor(state.canvasHeight / 2)

        const validatedText = validateAndSanitizeText("New Text")

        const newLayer: TextLayer = {
          id: Date.now().toString(),
          text: validatedText,
          x: centerX - 50,
          y: centerY - 20 + layerCount * 40, // Offset each new layer
          fontSize: 24,
          fontFamily: "Arial",
          fontWeight: 400,
          color: "#000000",
          opacity: 1,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          visible: true,
          fontStyle: "normal",
          textAlign: "left",
          underline: false,
          name: `Text Layer ${layerCount + 1}`,
        }

        console.log("New layer created:", newLayer)

        const newState = {
          ...state,
          textLayers: [...existingLayers, newLayer],
          selectedLayerId: newLayer.id,
        }

        return {
          ...newState,
          history: [...state.history.slice(0, state.historyIndex + 1), createHistoryEntry("Add Text Layer", newState)],
          historyIndex: state.historyIndex + 1,
        }
      } catch (error) {
        console.error("Error in ADD_TEXT_LAYER:", error)
        return state
      }
    }

    case "UPDATE_TEXT_LAYER": {
      const sanitizedUpdates = { ...action.updates }
      if (sanitizedUpdates.text !== undefined) {
        sanitizedUpdates.text = validateAndSanitizeText(sanitizedUpdates.text)
      }

      const newState = {
        ...state,
        textLayers: state.textLayers.map((layer) =>
          layer.id === action.id ? { ...layer, ...sanitizedUpdates } : layer,
        ),
      }

      return {
        ...newState,
        history: [...state.history.slice(0, state.historyIndex + 1), createHistoryEntry("Update Text Layer", newState)],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "DELETE_TEXT_LAYER": {
      const newState = {
        ...state,
        textLayers: state.textLayers.filter((layer) => layer.id !== action.id),
        selectedLayerId: state.selectedLayerId === action.id ? null : state.selectedLayerId,
      }

      return {
        ...newState,
        history: [...state.history.slice(0, state.historyIndex + 1), createHistoryEntry("Delete Text Layer", newState)],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "SELECT_LAYER":
      return { ...state, selectedLayerId: action.id }

    case "REORDER_LAYERS": {
      const newLayers = [...state.textLayers]
      const [movedLayer] = newLayers.splice(action.fromIndex, 1)
      newLayers.splice(action.toIndex, 0, movedLayer)

      const newState = { ...state, textLayers: newLayers }

      return {
        ...newState,
        history: [...state.history.slice(0, state.historyIndex + 1), createHistoryEntry("Reorder Layers", newState)],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "SET_IMAGE": {
      const newState = {
        ...state,
        imageUrl: action.url,
        canvasWidth: action.width,
        canvasHeight: action.height,
        textLayers: [],
        selectedLayerId: null,
      }

      return {
        ...newState,
        history: [createHistoryEntry("Load Image", newState)],
        historyIndex: 0,
      }
    }

    case "UNDO":
      if (state.historyIndex > 0) {
        const previousState = state.history[state.historyIndex - 1].state
        return {
          ...previousState,
          history: state.history,
          historyIndex: state.historyIndex - 1,
        }
      }
      return state

    case "REDO":
      console.log('REDO CALLED')
      if (state.historyIndex < state.history.length - 1) {
        const nextState = state.history[state.historyIndex + 1].state
        return {
          ...nextState,
          history: state.history,
          historyIndex: state.historyIndex + 1,
        }
      }
      return state

    case "LOAD_STATE":
      return action.state

    case "RESET": 
    const newState = {
        ...state,
          textLayers: [],
        selectedLayerId: null,
        // imageUrl: null,
        canvasWidth: 800,
        canvasHeight: 600,
        history: [],
        historyIndex: -1,
      }

      return {
        ...newState
      }

    default:
      return state
  }
}

const initialState: EditorState = {
  textLayers: [],
  selectedLayerId: null,
  imageUrl: null,
  canvasWidth: 800,
  canvasHeight: 600,
  history: [],
  historyIndex: -1,
}

export function EditorProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(editorReducer, initialState)
  const [lastSaved, setLastSaved] = React.useState<string | null>(null)

  // Load saved state on mount
  useEffect(() => {
    const savedState = loadFromLocalStorage()
    if (savedState) {
      dispatch({ type: "LOAD_STATE", state: savedState })
    }
  }, [])

  // Auto-save whenever state changes
  useEffect(() => {
    if (state.history.length > 0) {
      saveToLocalStorage(state)
      setLastSaved(new Date().toLocaleTimeString())
    }
  }, [state])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z" && !e.shiftKey) {
          e.preventDefault()
          dispatch({ type: "UNDO" })
        } else if (e.key === "y" || (e.key === "z" && e.shiftKey)) {
          e.preventDefault()
          dispatch({ type: "REDO" })
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const addTextLayer = useCallback(() => {
    dispatch({ type: "ADD_TEXT_LAYER" })
  }, [])

  const updateLayer = useCallback((id: string, updates: Partial<TextLayer>) => {
    dispatch({ type: "UPDATE_TEXT_LAYER", id, updates })
  }, [])

  const deleteLayer = useCallback((id: string) => {
    dispatch({ type: "DELETE_TEXT_LAYER", id })
  }, [])

  const selectLayer = useCallback((id: string | null) => {
    dispatch({ type: "SELECT_LAYER", id })
  }, [])

  const reorderLayers = useCallback((fromIndex: number, toIndex: number) => {
    dispatch({ type: "REORDER_LAYERS", fromIndex, toIndex })
  }, [])

  const setImage = useCallback((url: string, width: number, height: number) => {
    dispatch({ type: "SET_IMAGE", url, width, height })
  }, [])

  const undo = useCallback(() => {
    dispatch({ type: "UNDO" })
  }, [])

  const redo = useCallback(() => {
    dispatch({ type: "REDO" })
  }, [])

  const exportImage = useCallback(() => {
    const canvas = document.querySelector("canvas")
    if (canvas) {
      const link = document.createElement("a")
      link.download = `image-edit-${Date.now()}.png`
      link.href = canvas.toDataURL("image/png")
      link.click()
    }
  }, [])

  const reset = useCallback(() => {
    console.log('Reset function called!');
    dispatch({ type: "RESET" })
  }, [])

  const canUndo = state.historyIndex > 0
  const canRedo = state.historyIndex < state.history.length - 1

  const value: EditorContextType = {
    ...state,
    layers: state.textLayers,
    selectedLayer: state.textLayers.find((layer) => layer.id === state.selectedLayerId) || null,
    addTextLayer,
    updateLayer,
    deleteLayer,
    selectLayer,
    reorderLayers,
    setImage,
    undo,
    redo,
    canUndo,
    canRedo,
    exportImage,
    lastSaved,
    reset
  }

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
}

export function useEditor() {
  const context = useContext(EditorContext)
  if (!context) {
    throw new Error("useEditor must be used within an EditorProvider")
  }
  return context
}
