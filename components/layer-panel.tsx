"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEditor } from "@/lib/editor-context"
import { Eye, EyeOff, Trash2, Layers, GripVertical, Edit3, RotateCw, Move } from "lucide-react"

export function LayerPanel() {
  const { layers, selectedLayer, selectLayer, updateLayer, deleteLayer, reorderLayers } = useEditor()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")

  const handleStartEdit = (layer: any) => {
    setEditingId(layer.id)
    setEditingName(layer.name || `Layer ${layer.id}`)
  }

  const handleFinishEdit = (layerId: string) => {
    const trimmedName = editingName?.trim() || ""
    if (trimmedName && trimmedName.length > 0 && trimmedName.length <= 50) {
      try {
        updateLayer(layerId, { name: trimmedName })
      } catch (error) {
        console.log("Error updating layer name:", error)
      }
    }
    setEditingId(null)
    setEditingName("")
  }

  const handleToggleVisibility = (layerId: string, currentVisibility: boolean) => {
    updateLayer(layerId, { visible: !currentVisibility })
  }

  const handleDelete = (layerId: string) => {
    deleteLayer(layerId)
  }

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain", index.toString())
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    const dragIndex = Number.parseInt(e.dataTransfer.getData("text/plain"))
    if (dragIndex !== dropIndex) {
      reorderLayers(dragIndex, dropIndex)
    }
  }

  const getLayerIcon = (layer: any) => {
    if (layer.angle && layer.angle !== 0) return <RotateCw className="w-3 h-3" />
    if (layer.scaleX !== 1 || layer.scaleY !== 1) return <Move className="w-3 h-3" />
    return null
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value != null && value.length <= 50) {
      setEditingName(value)
    }
  }

  return (
    <Card className="h-full rounded-none border-0">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Layers className="w-4 h-4" />
          Layers ({layers.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-3">
        {layers.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No layers yet</p>
            <p className="text-xs">Add text to create layers</p>
          </div>
        ) : (
          layers.map((layer, index) => (
            <div
              key={layer.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              className={`
                group flex items-center gap-2 p-2 rounded-md border cursor-pointer transition-all
                ${
                  selectedLayer?.id === layer.id
                    ? "bg-primary/10 border-primary"
                    : "bg-background border-border hover:bg-muted/50"
                }
              `}
              onClick={() => selectLayer(layer.id)}
            >
              <GripVertical className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="flex-1 min-w-0">
                {editingId === layer.id ? (
                  <Input
                    value={editingName}
                    onChange={handleNameChange}
                    onBlur={() => handleFinishEdit(layer.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleFinishEdit(layer.id)
                      if (e.key === "Escape") setEditingId(null)
                    }}
                    className="h-6 text-xs"
                    maxLength={50}
                    autoFocus
                  />
                ) : (
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium truncate">{layer.name || `Layer ${layer.id}`}</span>
                    {getLayerIcon(layer)}
                    {layer.fontWeight === "700" && <span className="text-xs font-bold text-muted-foreground">B</span>}
                  </div>
                )}
                <div className="text-xs text-muted-foreground truncate">{layer.text || "Empty text"}</div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleStartEdit(layer)
                  }}
                >
                  <Edit3 className="w-3 h-3" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggleVisibility(layer.id, layer.visible !== false)
                  }}
                >
                  {layer.visible !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(layer.id)
                  }}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
