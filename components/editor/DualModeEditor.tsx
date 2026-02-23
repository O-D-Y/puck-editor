"use client";

import { useState, useCallback, useEffect } from "react";
import type { Config, Data } from "@puckeditor/core";
import { Puck, usePuck } from "@puckeditor/core";
import { MonacoEditor } from "./MonacoEditor";
import { PreviewFrame } from "./PreviewFrame";
import { SnapLayout, PanelConfig, saveLayout, loadLayout } from "./SnapLayout";
import { generateJSX, generatePreviewJSX, parseJSX } from "../../lib/code-generator";

type EditorMode = "visual" | "code" | "preview";
type LayoutMode = "tabs" | "split";

interface DualModeEditorProps {
  config: Config;
  data: Partial<Data>;
  onPublish?: (data: Data) => Promise<void>;
}

// Wix-style circular sidebar toggle button at panel edge
function SidebarEdgeToggle({ side }: { side: "left" | "right" }) {
  const { appState, dispatch } = usePuck();
  const isVisible = side === "left" ? appState.ui.leftSideBarVisible : appState.ui.rightSideBarVisible;

  // Left sidebar has extra nav section (~50px for Blocks/Outline icons)
  const LEFT_NAV_WIDTH = 50;

  // Get sidebar width from Puck state
  const sidebarWidth = side === "left"
    ? (appState.ui.leftSideBarWidth ?? 186) + LEFT_NAV_WIDTH
    : (appState.ui.rightSideBarWidth ?? 240);

  const toggle = () => {
    if (side === "left") {
      dispatch({ type: "setUi", ui: { leftSideBarVisible: !isVisible } });
    } else {
      dispatch({ type: "setUi", ui: { rightSideBarVisible: !isVisible } });
    }
  };

  // Chevron points inward when expanded (to collapse), outward when collapsed (to expand)
  const icon = side === "left"
    ? (isVisible ? "‹" : "›")
    : (isVisible ? "›" : "‹");

  // Position at the edge of the sidebar, or at the screen edge if collapsed
  const edgeOffset = isVisible ? sidebarWidth - 12 : 4;

  return (
    <button
      onClick={toggle}
      style={{
        position: "fixed",
        top: "50%",
        transform: "translateY(-50%)",
        ...(side === "left"
          ? { left: `${edgeOffset}px` }
          : { right: `${edgeOffset}px` }
        ),
        width: "24px",
        height: "24px",
        borderRadius: "50%",
        background: "#fff",
        border: "1px solid #e0e0e0",
        boxShadow: "0 2px 4px rgba(0,0,0,0.12)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        fontWeight: "bold",
        color: "#666",
        zIndex: 1000,
        transition: "left 0.15s, right 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "#f5f5f5";
        e.currentTarget.style.borderColor = "#ccc";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "#fff";
        e.currentTarget.style.borderColor = "#e0e0e0";
      }}
      title={isVisible ? `Collapse ${side} sidebar` : `Expand ${side} sidebar`}
    >
      {icon}
    </button>
  );
}

export function DualModeEditor({
  config,
  data: initialData,
  onPublish,
}: DualModeEditorProps) {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("tabs");
  const [activeTab, setActiveTab] = useState<EditorMode>("visual");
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

  // Generate preview code from Puck data
  const previewCode = generatePreviewJSX(puckData, config);

  // Puck overrides to add Wix-style edge toggle buttons
  const puckOverrides = {
    puck: ({ children }: { children: React.ReactNode }) => (
      <>
        {children}
        <SidebarEdgeToggle side="left" />
        <SidebarEdgeToggle side="right" />
      </>
    ),
  };

  // Panel content renderers
  const renderVisual = () => (
    <Puck
      config={config}
      data={puckData}
      onChange={handlePuckChange}
      onPublish={handlePublish}
      overrides={puckOverrides}
    />
  );

  const renderCode = () => (
    <MonacoEditor
      value={code}
      onChange={handleCodeChange}
      language="typescriptreact"
    />
  );

  const renderPreview = () => <PreviewFrame code={previewCode} />;

  // Render content for tabs mode
  const renderTabContent = () => {
    switch (activeTab) {
      case "visual":
        return renderVisual();
      case "code":
        return renderCode();
      case "preview":
        return renderPreview();
    }
  };

  // Default panel configuration for split mode
  const defaultPanels: PanelConfig[] = [
    { id: "visual", title: "Visual", content: renderVisual(), position: "left", visible: true },
    { id: "code", title: "Code", content: renderCode(), position: "right", visible: true },
    { id: "preview", title: "Preview", content: renderPreview(), position: "right", visible: false },
  ];

  const [panels, setPanels] = useState<PanelConfig[]>(defaultPanels);

  // Load layout from localStorage on mount
  useEffect(() => {
    const savedLayout = loadLayout();
    if (savedLayout) {
      setPanels((currentPanels) =>
        currentPanels.map((panel) => {
          const saved = savedLayout.find((s) => s.id === panel.id);
          if (saved) {
            return { ...panel, position: saved.position, visible: saved.visible };
          }
          return panel;
        })
      );
    }
  }, []);

  // Update panel content when data changes (keep positions/visibility)
  useEffect(() => {
    setPanels((currentPanels) =>
      currentPanels.map((panel) => {
        switch (panel.id) {
          case "visual":
            return { ...panel, content: renderVisual() };
          case "code":
            return { ...panel, content: renderCode() };
          case "preview":
            return { ...panel, content: renderPreview() };
          default:
            return panel;
        }
      })
    );
  }, [puckData, code, previewCode]);

  // Handle layout changes in split mode
  const handleLayoutChange = useCallback((updatedPanels: PanelConfig[]) => {
    setPanels(updatedPanels);
    saveLayout(updatedPanels);
  }, []);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        {/* Tab buttons (only in tabs mode) */}
        {layoutMode === "tabs" && (
          <div style={styles.tabs}>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === "visual" ? styles.activeTab : {}),
              }}
              onClick={() => setActiveTab("visual")}
            >
              Visual
            </button>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === "code" ? styles.activeTab : {}),
              }}
              onClick={() => setActiveTab("code")}
            >
              Code
            </button>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === "preview" ? styles.activeTab : {}),
              }}
              onClick={() => setActiveTab("preview")}
            >
              Preview
            </button>
          </div>
        )}

        {/* Spacer */}
        {layoutMode === "split" && <div style={{ flex: 1 }} />}

        {/* Layout mode toggle */}
        <div style={styles.layoutToggle}>
          <button
            style={{
              ...styles.layoutButton,
              ...(layoutMode === "tabs" ? styles.activeLayout : {}),
            }}
            onClick={() => setLayoutMode("tabs")}
            title="Full screen with tabs"
          >
            Tabs
          </button>
          <button
            style={{
              ...styles.layoutButton,
              ...(layoutMode === "split" ? styles.activeLayout : {}),
            }}
            onClick={() => setLayoutMode("split")}
            title="Split screen with custom layout"
          >
            Split
          </button>
        </div>

        {/* Sync error */}
        {syncError && (
          <div style={styles.syncError}>
            ⚠️ {syncError}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={styles.content}>
        {layoutMode === "tabs" ? (
          <div style={styles.fullPanel}>{renderTabContent()}</div>
        ) : (
          <SnapLayout panels={panels} onLayoutChange={handleLayoutChange} />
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
    padding: "6px 12px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderRadius: "4px",
    backgroundColor: "#fff",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 500,
  },
  activeLayout: {
    backgroundColor: "#1a1a1a",
    color: "#fff",
    borderColor: "#1a1a1a",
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
  fullPanel: {
    height: "100%",
    width: "100%",
  },
};
