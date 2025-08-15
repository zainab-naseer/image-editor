export interface TextLayer {
  id: string
  text: string
  x: number
  y: number
  fontSize: number
  fontFamily: string
  fontWeight: number
  color: string
  opacity: number
  rotation: number
  scaleX: number
  scaleY: number
  visible: boolean
  name: string
  fontStyle: string
  textAlign: string
  underline: boolean
}

export interface HistoryEntry {
  id: string
  action: string
  timestamp: number
  state: EditorState
}

export interface EditorState {
  textLayers: TextLayer[]
  selectedLayerId: string | null
  imageUrl: string | null
  canvasWidth: number
  canvasHeight: number
  history: HistoryEntry[]
  historyIndex: number
}
