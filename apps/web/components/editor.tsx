"use client"

import React from "react";
import {
  EditorProvider,
  PPTEditor,
  CanvasProvider,
  Canvas,
  useEditor
} from "@ppt-builder/editor";

export default function App() {
  return (
    <EditorProvider
      config={{
        gridSize: 10,
        autoSave: true,
        autoSaveInterval: 2000
      }}
      eventHandlers={{
        onPresentationChange: (presentation) => {
          console.log("Presentation changed", presentation);
        },
        onSlideChange: (index) => {
          console.log("Slide changed to:", index);
        },
        onSelectionChange: (selected) => {
          console.log("Selection changed:", selected);
        }
      }}
    >
      <CanvasProvider>
        <MainEditor />
      </CanvasProvider>
    </EditorProvider>
  );
}

function MainEditor() {
  const { editor, history } = useEditor();

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Toolbar */}
      <div style={{ width: "200px", background: "#f0f0f0", padding: "1rem" }}>
        <button onClick={history.undo} disabled={!history.canUndo}>Undo</button>
        <button onClick={history.redo} disabled={!history.canRedo}>Redo</button>
        <button onClick={() => editor.addSlide()}>Add Slide</button>
      </div>

      {/* Canvas Area */}
      <div style={{ flex: 1, background: "#fff" }}>
        <PPTEditor />
        <Canvas />
      </div>
    </div>
  );
}
