"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEditor } from "@/lib/editor-context"
import { History, Undo, Redo, RotateCcw } from "lucide-react"

export function HistoryPanel() {
  const { history, historyIndex, undo, redo, canUndo, canRedo } = useEditor()

  const getActionDescription = (state: any, index: number) => {
    if (index === 0) return "Initial state"

    const prevState = history[index - 1]
    const currentState = state

    if (!prevState || !currentState) return "Unknown action"

    const currentLayers = currentState.layers || []
    const prevLayers = prevState.layers || []

    // Compare layer counts
    if (currentLayers.length > prevLayers.length) {
      return "Added text layer"
    }
    if (currentLayers.length < prevLayers.length) {
      return "Deleted layer"
    }

    // Check for text changes
    for (let i = 0; i < currentLayers.length; i++) {
      const current = currentLayers[i]
      const prev = prevLayers[i]

      if (!prev || !current) continue

      if (current.text !== prev.text) return "Text edited"
      if (current.fontSize !== prev.fontSize) return "Font size changed"
      if (current.fontFamily !== prev.fontFamily) return "Font changed"
      if (current.fill !== prev.fill) return "Color changed"
      if (current.left !== prev.left || current.top !== prev.top) return "Moved layer"
      if (current.scaleX !== prev.scaleX || current.scaleY !== prev.scaleY) return "Resized layer"
      if (current.angle !== prev.angle) return "Rotated layer"
    }

    return "Layer modified"
  }

  const formatTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp

    if (diff < 60000) return "Just now"
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return `${Math.floor(diff / 86400000)}d ago`
  }

  return (
    <Card className="h-64 rounded-none border-0">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" />
            History
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              <Undo className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
            >
              <Redo className="w-3 h-3" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 space-y-1 max-h-48 overflow-y-auto">
        {history.length === 0 ? (
          <div className="text-center text-muted-foreground py-4">
            <RotateCcw className="w-6 h-6 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No history yet</p>
          </div>
        ) : (
          history.map((state, index) => (
            <div
              key={index}
              className={`
                flex items-center gap-2 p-2 rounded text-xs transition-colors
                ${
                  index === historyIndex
                    ? "bg-primary/10 border border-primary"
                    : index < historyIndex
                      ? "bg-muted/30 text-muted-foreground"
                      : "bg-background text-muted-foreground/70"
                }
              `}
            >
              <div
                className={`
                w-2 h-2 rounded-full flex-shrink-0
                ${
                  index === historyIndex
                    ? "bg-primary"
                    : index < historyIndex
                      ? "bg-muted-foreground"
                      : "bg-muted-foreground/30"
                }
              `}
              />

              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{getActionDescription(state, index)}</div>
                <div className="text-xs opacity-70">{formatTime(state.timestamp)}</div>
              </div>

              {index === historyIndex && <div className="text-xs font-medium text-primary">Current</div>}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
