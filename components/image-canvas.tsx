"use client"

import type React from "react"
import { useRef, useEffect, useCallback } from "react"
import { fabric } from "fabric/dist/fabric.min.js"
import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Upload, Plus } from "lucide-react"

export function ImageCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const {
    layers, // Updated to use 'layers' instead of 'textLayers'
    selectedLayer,
    imageUrl,
    canvasWidth,
    canvasHeight,
    addTextLayer,
    updateLayer, // Updated to use 'updateLayer' instead of 'updateTextLayer'
    selectLayer,
    setImage,
  } = useEditor()

  // Initialize Fabric.js canvas
  useEffect(() => {
    if (canvasRef.current && !fabricCanvasRef.current) {
      try {
        console.log("Initializing canvas with dimensions:", canvasWidth, canvasHeight)

        const canvasElement = canvasRef.current
        const context = canvasElement.getContext("2d")
        if (!context) {
          console.error("Failed to get 2D context")
          return
        }

        const canvas = new fabric.Canvas(canvasElement, {
          width: canvasWidth,
          height: canvasHeight,
          backgroundColor: "#ffffff",
        })

        // Enhanced selection controls
        canvas.set({
          borderColor: "#2563eb",
          cornerColor: "#2563eb",
          cornerSize: 8,
          transparentCorners: false,
          cornerStyle: "circle",
        })

        fabricCanvasRef.current = canvas

        // Handle object selection
        canvas.on("selection:created", (e) => {
          try {
            const obj = e.selected?.[0] as fabric.Text
            if (obj && obj.data?.layerId) {
              console.log("Layer selected:", obj.data.layerId)
              selectLayer(obj.data.layerId)
            }
          } catch (error) {
            console.error("Error in selection:created:", error)
          }
        })

        canvas.on("selection:updated", (e) => {
          try {
            const obj = e.selected?.[0] as fabric.Text
            if (obj && obj.data?.layerId) {
              selectLayer(obj.data.layerId)
            }
          } catch (error) {
            console.error("Error in selection:updated:", error)
          }
        })

        canvas.on("selection:cleared", () => {
          try {
            selectLayer(null)
          } catch (error) {
            console.error("Error in selection:cleared:", error)
          }
        })

        // Handle object modifications
        canvas.on("object:modified", (e) => {
          try {
            const obj = e.target as fabric.Text & { data?: { layerId: string } }
            if (obj && obj.data?.layerId) {
              updateLayer(obj.data.layerId, {
                x: obj.left || 0,
                y: obj.top || 0,
                rotation: obj.angle || 0,
                scaleX: obj.scaleX || 1,
                scaleY: obj.scaleY || 1,
              })
            }
          } catch (error) {
            console.error("Error in object:modified:", error)
          }
        })

        // Keyboard shortcuts
        const handleKeyDown = (e: KeyboardEvent) => {
          const activeObject = canvas.getActiveObject()
          if (activeObject && document.activeElement === document.body) {
            switch (e.key) {
              case "Delete":
              case "Backspace":
                e.preventDefault()
                const layerId = (activeObject as any).data?.layerId
                if (layerId) {
                  canvas.remove(activeObject)
                  // Note: deleteTextLayer would be called from the layer panel
                }
                break
              case "ArrowLeft":
                e.preventDefault()
                activeObject.set("left", (activeObject.left || 0) - (e.shiftKey ? 10 : 1))
                canvas.renderAll()
                break
              case "ArrowRight":
                e.preventDefault()
                activeObject.set("left", (activeObject.left || 0) + (e.shiftKey ? 10 : 1))
                canvas.renderAll()
                break
              case "ArrowUp":
                e.preventDefault()
                activeObject.set("top", (activeObject.top || 0) - (e.shiftKey ? 10 : 1))
                canvas.renderAll()
                break
              case "ArrowDown":
                e.preventDefault()
                activeObject.set("top", (activeObject.top || 0) + (e.shiftKey ? 10 : 1))
                canvas.renderAll()
                break
            }
          }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
          window.removeEventListener("keydown", handleKeyDown)
          try {
            if (canvas && !canvas.disposed) {
              canvas.dispose()
            }
          } catch (error) {
            console.error("Error disposing canvas:", error)
          }
          fabricCanvasRef.current = null
        }
      } catch (error) {
        console.error("Error initializing canvas:", error)
      }
    }
  }, [canvasWidth, canvasHeight])

  // Load background image
  useEffect(() => {
    if (fabricCanvasRef.current && !fabricCanvasRef.current.disposed && imageUrl) {
      fabric.Image.fromURL(imageUrl, (img) => {
        if (fabricCanvasRef.current && !fabricCanvasRef.current.disposed) {
          try {
            fabricCanvasRef.current.setBackgroundImage(
              img,
              fabricCanvasRef.current.renderAll.bind(fabricCanvasRef.current),
              {
                scaleX: canvasWidth / (img.width || 1),
                scaleY: canvasHeight / (img.height || 1),
              },
            )
          } catch (error) {
            console.error("Error setting background image:", error)
          }
        }
      })
    }
  }, [imageUrl, canvasWidth, canvasHeight])

  const createFabricTextObject = useCallback(
    (layer: any, index: number) => {
      try {
        // Validate and sanitize text
        let text = layer.text
        if (!text || typeof text !== "string") {
          text = ""
        }

        // Remove problematic characters
        text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")

        // Limit length
        if (text.length > 1000) {
          text = text.substring(0, 1000) + "..."
        }

        // Ensure we have valid text
        text = text.trim() || "New Text"

        console.log("Creating Fabric text object with text:", text.substring(0, 50))

        const centerX = canvasWidth / 2
        const centerY = canvasHeight / 2
        const offsetY = index * 40

        const textObj = new fabric.Text(text, {
          left: Math.max(0, Math.min(layer.x || centerX - 50, canvasWidth - 100)),
          top: Math.max(0, Math.min(layer.y || centerY - 20 + offsetY, canvasHeight - 50)),
          fontSize: Math.max(8, Math.min(layer.fontSize || 24, 200)),
          fontFamily: layer.fontFamily || "Arial",
          fontWeight: layer.fontWeight || 400,
          fill: layer.color || "#000000",
          opacity: Math.max(0, Math.min(layer.opacity || 1, 1)),
          angle: layer.rotation || 0,
          scaleX: Math.max(0.1, Math.min(layer.scaleX || 1, 10)),
          scaleY: Math.max(0.1, Math.min(layer.scaleY || 1, 10)),
          visible: layer.visible !== false,
          selectable: true,
          editable: true,
          textAlign: layer.textAlign || "left",
          underline: layer.underline || false,
          fontStyle: layer.fontStyle || "normal",
        })

        // Store layer ID for reference
        ;(textObj as any).data = { layerId: layer.id }

        return textObj
      } catch (error) {
        console.error("Error creating Fabric text object:", error)
        // Return a fallback text object
        const fallbackText = new fabric.Text("Error Text", {
          left: 100,
          top: 100,
          fontSize: 24,
          fontFamily: "Arial",
          fill: "#ff0000",
        })
        ;(fallbackText as any).data = { layerId: layer.id }
        return fallbackText
      }
    },
    [canvasWidth, canvasHeight],
  )

  // Sync text layers with canvas
  useEffect(() => {
    if (!fabricCanvasRef.current) {
      console.log("Canvas not ready, skipping layer sync")
      return
    }

    const canvas = fabricCanvasRef.current

    // If there are no layers and no image, clear the canvas completely
    if ((!layers || layers.length === 0)) {
      canvas.clear()
      canvas.backgroundColor = "#ffffff"
      if (canvas.backgroundImage) {
        canvas.setBackgroundImage(null, canvas.renderAll.bind(canvas))
      }
      canvas.renderAll()
      canvas.discardActiveObject()
      localStorage.clear()
      return
    }

    // Remove all text objects
    const objects = canvas.getObjects().filter((obj) => obj.type === "text")
    objects.forEach((obj) => {
      try {
        canvas.remove(obj)
      } catch (error) {
        console.error("Error removing object:", error)
      }
    })

    // Add current text layers
    if (layers && Array.isArray(layers)) {
      layers.forEach((layer, index) => {
        try {
          const textObj = createFabricTextObject(layer, index)
          canvas.add(textObj)
          if (selectedLayer && layer.id === selectedLayer.id) {
            canvas.setActiveObject(textObj)
          }
        } catch (error) {
          console.error("Error adding layer:", layer.id, error)
        }
      })
    }

    canvas.renderAll()
  }, [layers, selectedLayer, createFabricTextObject, imageUrl])

  const handleAddText = useCallback(() => {
    try {
      console.log("Adding new text layer")
      if (!imageUrl) {
        console.log("No image loaded, cannot add text")
        return
      }
      addTextLayer()
    } catch (error) {
      console.error("Error adding text layer:", error)
    }
  }, [addTextLayer, imageUrl])

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          setImage(e.target?.result as string, img.width, img.height)
        }
        img.src = e.target?.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Canvas Controls */}
      <div className="flex items-center gap-2 p-4 border-b">
        <Button variant="outline"onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2">
          <Upload className="w-4 h-4"/>
          Upload Image
        </Button>

        <Button onClick={handleAddText} disabled={!imageUrl} className="flex items-center gap-2">
          <Plus className="w-4 h-4"/>
          Add Text
        </Button>

        <input ref={fileInputRef} type="file"accept="image/*"onChange={handleImageUpload} className="hidden"/>
      </div>

      {/* Canvas Container */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
        {imageUrl ? (
          <div className="border border-gray-300 shadow-lg">
            <canvas ref={canvasRef} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-gray-300 rounded-lg">
            <Upload className="w-12 h-12 text-gray-400 mb-4"/>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload an image to get started</h3>
            <p className="text-gray-500 mb-4">PNG, JPG, or other image formats supported</p>
            <Button onClick={() => fileInputRef.current?.click()}>Choose Image</Button>
          </div>
        )}
      </div>
    </div>
  )
}
