"use client"

import { EditorProvider } from "@/lib/editor-context"
import { ImageCanvas } from "@/components/image-canvas"
import { TextStylePanel } from "@/components/text-style-panel"
import { LayerPanel } from "@/components/layer-panel"
import { HistoryPanel } from "@/components/history-panel"
import { Button } from "@/components/ui/button"
import { Download, Undo, Redo, Save } from "lucide-react"
import { useEditor } from "@/lib/editor-context"

function EditorHeader() {
  const { undo, redo, canUndo, canRedo, exportImage, lastSaved } = useEditor()

  return (
    <header className="flex items-center justify-between p-4 border-b bg-background">
      <h1 className="text-2xl font-bold">Image Editor</h1>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={undo}
          disabled={!canUndo}
          className="flex items-center gap-2 bg-transparent"
        >
          <Undo className="w-4 h-4" />
          Undo
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={redo}
          disabled={!canRedo}
          className="flex items-center gap-2 bg-transparent"
        >
          <Redo className="w-4 h-4" />
          Redo
        </Button>

        <Button onClick={exportImage} className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export PNG
        </Button>

        {lastSaved && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Save className="w-4 h-4" />
            Saved {lastSaved}
          </div>
        )}
      </div>
    </header>
  )
}

function EditorContent() {
  return (
    <div className="flex h-[calc(100vh-80px)]">
      {/* Left Panel - Text Styling */}
      <div className="w-80 border-r bg-muted/30">
        <TextStylePanel />
      </div>

      {/* Center - Canvas */}
      <div className="flex-1 bg-gray-50">
        <ImageCanvas />
      </div>

      {/* Right Panel - Layers & History */}
      <div className="w-80 border-l bg-muted/30 flex flex-col">
        <div className="flex-1">
          <LayerPanel />
        </div>
        <div className="border-t">
          <HistoryPanel />
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <EditorProvider>
      <div className="min-h-screen bg-background">
        <EditorHeader />
        <EditorContent />
      </div>
    </EditorProvider>
  )
}
