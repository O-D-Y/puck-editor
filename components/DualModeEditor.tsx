"use client";

import { useState, useCallback } from "react";
import type { Config, Data } from "@puckeditor/core";
import { Puck } from "@puckeditor/core";
import { MonacoEditor } from "./MonacoEditor";
import { PreviewFrame } from "./PreviewFrame";
import { generateJSX, generatePreviewJSX, parseJSX } from "../lib/code-generator";

type EditorMode = "visual" | "code" | "preview";
type LayoutMode = "tabs" | "split";

interface DualModeEditorProps {
  config: Config;
  data: Partial<Data>;
  onPublish?: (data: Data) => Promise<void>;
}

export function DualModeEditor({
  config,
  data: initialData,
  onPublish,
}: DualModeEditorProps) {
  const [mode, setMode] = useState<EditorMode>("visual");
  const [layout, setLayout] = useState<LayoutMode>("tabs");
  const [puckData, setPuckData] = useState<Partial<Data>>(initialData);
  const [code, setCode] = useState<string>(() =>
    generateJSX(initialData, config)
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  // Update code when Puck data changes
  const handlePuckChange = useCallback(
    (newData: Data) => {
      setPuckData(newData);
      const newCode = generateJSX(newData, config);
      setCode(newCode);
      setSyncError(null);
    },
    [config]
  );

  // Update Puck data when code changes
  const handleCodeChange = useCallback(
    (newCode: string) => {
      setCode(newCode);

      // Try to parse the code back to Puck data
      const parsedData = parseJSX(newCode, config);
      if (parsedData) {
        setPuckData(parsedData);
        setSyncError(null);
      } else {
        setSyncError("Code contains syntax that cannot be synced to visual editor");
      }
    },
    [config]
  );

  // Handle publish
  const handlePublish = useCallback(
    async (data: Data) => {
      if (onPublish) {
        await onPublish(data);
      }
    },
    [onPublish]
  );

  // Generate preview code from Puck data (renders actual HTML)
  const previewCode = generatePreviewJSX(puckData, config);

  // Render the appropriate editor panel
  const renderPanel = (panelMode: EditorMode) => {
    switch (panelMode) {
      case "visual":
        return (
          <Puck
            config={config}
            data={puckData}
            onChange={handlePuckChange}
            onPublish={handlePublish}
          />
        );
      case "code":
        return (
          <MonacoEditor
            value={code}
            onChange={handleCodeChange}
            language="typescriptreact"
          />
        );
      case "preview":
        return <PreviewFrame code={previewCode} />;
    }
  };

  return (
    <div style={styles.container}>
      {/* Header with mode toggle */}
      <div style={styles.header}>
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              ...(mode === "visual" && layout === "tabs" ? styles.activeTab : {}),
            }}
            onClick={() => setMode("visual")}
          >
            Visual
          </button>
          <button
            style={{
              ...styles.tab,
              ...(mode === "code" && layout === "tabs" ? styles.activeTab : {}),
            }}
            onClick={() => setMode("code")}
          >
            Code
          </button>
          <button
            style={{
              ...styles.tab,
              ...(mode === "preview" && layout === "tabs" ? styles.activeTab : {}),
            }}
            onClick={() => setMode("preview")}
          >
            Preview
          </button>
        </div>

        <div style={styles.layoutToggle}>
          <button
            style={{
              ...styles.layoutButton,
              ...(layout === "tabs" ? styles.activeLayout : {}),
            }}
            onClick={() => setLayout("tabs")}
            title="Tab view"
          >
            ☐
          </button>
          <button
            style={{
              ...styles.layoutButton,
              ...(layout === "split" ? styles.activeLayout : {}),
            }}
            onClick={() => setLayout("split")}
            title="Side-by-side view (Code + Preview)"
          >
            ▥
          </button>
        </div>

        {syncError && (
          <div style={styles.syncError}>
            ⚠️ {syncError}
          </div>
        )}
      </div>

      {/* Editor content */}
      <div style={styles.content}>
        {layout === "tabs" ? (
          // Tab mode: show one panel at a time
          <div style={styles.editorPanel}>{renderPanel(mode)}</div>
        ) : (
          // Split mode: show Code + Preview side-by-side
          <div style={styles.splitContainer}>
            <div style={styles.splitPanel}>
              <div style={styles.panelHeader}>Code Editor</div>
              <div style={styles.panelContent}>
                <MonacoEditor
                  value={code}
                  onChange={handleCodeChange}
                  language="typescriptreact"
                />
              </div>
            </div>
            <div style={styles.divider} />
            <div style={styles.splitPanel}>
              <div style={styles.panelHeader}>Live Preview</div>
              <div style={styles.panelContent}>
                <PreviewFrame code={previewCode} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    width: "100%",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "8px 16px",
    borderBottom: "1px solid #e0e0e0",
    backgroundColor: "#fafafa",
  },
  tabs: {
    display: "flex",
    gap: "4px",
  },
  tab: {
    padding: "8px 16px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderRadius: "4px",
    backgroundColor: "#fff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 500,
    transition: "all 0.2s",
  },
  activeTab: {
    backgroundColor: "#1a1a1a",
    color: "#fff",
    borderColor: "#1a1a1a",
  },
  layoutToggle: {
    display: "flex",
    gap: "4px",
    marginLeft: "auto",
  },
  layoutButton: {
    padding: "6px 10px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderRadius: "4px",
    backgroundColor: "#fff",
    cursor: "pointer",
    fontSize: "16px",
  },
  activeLayout: {
    backgroundColor: "#e0e0e0",
  },
  syncError: {
    padding: "4px 12px",
    backgroundColor: "#fff3cd",
    color: "#856404",
    borderRadius: "4px",
    fontSize: "12px",
  },
  content: {
    flex: 1,
    overflow: "hidden",
  },
  editorPanel: {
    height: "100%",
    width: "100%",
  },
  splitContainer: {
    display: "flex",
    height: "100%",
    width: "100%",
  },
  splitPanel: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  panelHeader: {
    padding: "8px 12px",
    backgroundColor: "#f5f5f5",
    borderBottom: "1px solid #e0e0e0",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "#666",
  },
  panelContent: {
    flex: 1,
    overflow: "hidden",
  },
  divider: {
    width: "4px",
    backgroundColor: "#e0e0e0",
    cursor: "col-resize",
  },
};
