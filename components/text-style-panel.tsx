"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useEditor } from "../lib/editor-context"
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, Type, Palette, Eye } from "lucide-react"

const FONT_FAMILIES = [
  "Arial",
  "Helvetica",
  "Times New Roman",
  "Georgia",
  "Verdana",
  "Courier New",
  "Impact",
  "Comic Sans MS",
  "Trebuchet MS",
  "Palatino",
]

const FONT_WEIGHTS = [
  { value: "300", label: "Light" },
  { value: "400", label: "Normal" },
  { value: "600", label: "Semi Bold" },
  { value: "700", label: "Bold" },
  { value: "900", label: "Black" },
]

export function TextStylePanel() {
  const { selectedLayer, updateLayer, addTextLayer, reset } = useEditor()
  const [colorInput, setColorInput] = useState("#000000")

  const handleStyleUpdate = (property: string, value: any) => {
    console.log('In handleStyleUpdate', property, value)
    if (selectedLayer) {
      if (property === "text" && typeof value === "string") {
        if (value.length > 1000) {
          console.log("Text too long, truncating to 1000 characters")
          value = value.substring(0, 1000)
        }
      }

      const propertyMap: Record<string, string> = {
        fill: "color",
        fontSize: "fontSize",
        fontFamily: "fontFamily",
        fontWeight: "fontWeight",
        textAlign: "textAlign",
        fontStyle: "fontStyle",
        underline: "underline",
        opacity: "opacity",
        text: "text",
      }

      const mappedProperty = propertyMap[property] || property

      console.log('Property mapping:', property, '->', mappedProperty)

      try {
        updateLayer(selectedLayer.id, { [mappedProperty]: value })
      } catch (error) {
        console.log("Error updating layer:", error)
        if (property === "text") {
          updateLayer(selectedLayer.id, { [mappedProperty]: "Text" })
        }
      }
    }
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    // Prevent processing if value is null or undefined
    if (value == null) return

    handleStyleUpdate("text", value)
  }

  const handleColorChange = (color: string) => {
    setColorInput(color)
    handleStyleUpdate("color", color)
  }

  const handleAddText = () => {
    addTextLayer()
  }

  return (
    <Card className="w-80 h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Type className="w-4 h-4" />
          Text Styling
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Text Button */}
        <Button onClick={handleAddText} className="w-full" size="sm">
          Add Text Layer
        </Button>

        <Separator />

        {selectedLayer ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="text-content">Text Content</Label>
              <Textarea
                id="text-content"
                value={selectedLayer.text || ""}
                onChange={handleTextChange}
                placeholder="Enter your text..."
                className="min-h-[60px]"
                maxLength={1000}
              />
            </div>

            {/* Font Family */}
            <div className="space-y-2">
              <Label>Font Family</Label>
              <Select
                value={selectedLayer.fontFamily || "Arial"}
                onValueChange={(value) => handleStyleUpdate("fontFamily", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONT_FAMILIES.map((font) => (
                    <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                      {font}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Font Size */}
            <div className="space-y-2">
              <Label>Font Size: {selectedLayer.fontSize || 24}px</Label>
              <Slider
                value={[selectedLayer.fontSize || 24]}
                onValueChange={([value]) => handleStyleUpdate("fontSize", value)}
                min={8}
                max={200}
                step={1}
                className="w-full"
              />
            </div>

            {/* Font Weight */}
            <div className="space-y-2">
              <Label>Font Weight</Label>
              <Select
                value={String(selectedLayer.fontWeight || "400")}
                onValueChange={(value) => handleStyleUpdate("fontWeight", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONT_WEIGHTS.map((weight) => (
                    <SelectItem key={weight.value} value={weight.value}>
                      {weight.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Color
              </Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={selectedLayer.color || "#000000"}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-12 h-8 p-1 border rounded"
                />
                <Input
                  type="text"
                  value={selectedLayer.color || "#000000"}
                  onChange={(e) => handleColorChange(e.target.value)}
                  placeholder="#000000"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Opacity: {Math.round((selectedLayer.opacity || 1) * 100)}%
              </Label>
              <Slider
                value={[(selectedLayer.opacity || 1) * 100]}
                onValueChange={([value]) => handleStyleUpdate("opacity", value / 100)}
                min={0}
                max={100}
                step={1}
                className="w-full"
              />
            </div>

            {/* Text Alignment */}
            <div className="space-y-2">
              <Label>Text Alignment</Label>
              <div className="flex gap-1">
                <Button
                  variant={selectedLayer.textAlign === "left" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleStyleUpdate("textAlign", "left")}
                >
                  <AlignLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant={selectedLayer.textAlign === "center" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleStyleUpdate("textAlign", "center")}
                >
                  <AlignCenter className="w-4 h-4" />
                </Button>
                <Button
                  variant={selectedLayer.textAlign === "right" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleStyleUpdate("textAlign", "right")}
                >
                  <AlignRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Text Style</Label>
              <div className="flex gap-1">
                <Button
                  variant={
                    selectedLayer.fontWeight === 700 || selectedLayer.fontWeight === 900 ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => handleStyleUpdate("fontWeight", selectedLayer.fontWeight === 700 ? 400 : 700)}
                >
                  <Bold className="w-4 h-4" />
                </Button>
                <Button
                  variant={selectedLayer.fontStyle === "italic" ? "default" : "outline"}
                  size="sm"
                  onClick={() =>
                    handleStyleUpdate("fontStyle", selectedLayer.fontStyle === "italic" ? "normal" : "italic")
                  }
                >
                  <Italic className="w-4 h-4" />
                </Button>
                <Button
                  variant={selectedLayer.underline ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleStyleUpdate("underline", !selectedLayer.underline)}
                >
                  <Underline className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <Type className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Select a text layer to edit its properties</p>
          </div>
        )}

        <Button onClick={reset} className="w-full" size="sm" variant="destructive">
          Reset All Edits
        </Button>
      </CardContent>
    </Card>
  )
}
