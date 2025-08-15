# Image Editor

A web-based image editor for creating annotated PNGs with advanced text layer controls, built with React, Next.js, and Fabric.js.

---

##Setup & Run Instructions

1. **Install dependencies:**
   npm install
   # or
   yarn install

2. **Start the development server:**
   npm run dev
   # or
   yarn dev

3. **Open in browser:**
   http://localhost:3000

---

## Architecture Overview

- **Frontend:** React (Next.js) for UI, state management, and routing.
- **Canvas Engine:** Fabric.js for rendering, manipulating, and exporting the canvas and text layers.
- **State Management:** Context + useReducer for editor state, undo/redo, and autosave.
- **Persistence:** Autosave to browser localStorage; restored on refresh.
- **Styling:** Tailwind CSS for rapid, responsive UI.

**Main Components:**
- `ImageCanvas`: Handles Fabric.js canvas, image upload, text layer rendering, and transformations.
- `TextStylePanel`: Sidebar for editing text layer properties.
- `EditorContext`: Centralized state, undo/redo, autosave, and reset logic.

---

## ⚙️ Technology Choices & Trade-offs

- **Fabric.js:** Chosen for robust canvas manipulation and text transformation features. Trade-off: Larger bundle size, but much easier than custom canvas logic.
- **Next.js:** Enables fast development and SSR, but SSR is not used for the canvas itself.
- **Tailwind CSS:** Rapid prototyping and easy theming, but requires some custom CSS for Fabric.js integration.
- **LocalStorage Autosave:** Simple persistence, but only works per-browser (no cloud sync).

---

## Bonus Features Implemented

- **Multi-line text editing** (single text box, supports line breaks)
- **Snap-to-center** (vertical & horizontal guides)
- **Nudge text layers with arrow keys**
- **Layer reordering**
- **Undo/Redo** (20+ steps, visible history)
- **Autosave to localStorage**
- **Reset button** (clears all edits and localStorage)
- **Export PNG** (maintains original image dimensions and aspect ratio)

---

## Known Limitations

- **No cloud sync:** Designs are only saved in the browser.
- **No image cropping or advanced filters:** Only text annotation is supported.
- **Limited mobile UX:** Optimized for desktop use.
- **Font selection:** Only Google Fonts available; custom font uploads not supported.
- **No collaborative editing:** Single-user only.
- **PNG only:** Other formats (SVG, PDF) not supported.

---

## Core Features

- **Upload PNG background:** Canvas matches image aspect ratio and exports at original dimensions.
- **Multiple editable text layers:** Font family, size, weight, color, opacity, alignment, multi-line.
- **Transform text layers:** Drag, resize, rotate, snap-to-center, nudge.
- **Undo/Redo:** 20+ steps, visible history.
- **Autosave:** Restores design after refresh.
- **Reset:** Clears all edits and saved state.

---

## 📄