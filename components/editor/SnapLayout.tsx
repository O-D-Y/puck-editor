"use client";

import { useState, useCallback, useRef, useEffect, ReactNode } from "react";

export type SnapPosition =
  | "full"
  | "left"
  | "right"
  | "top"
  | "bottom"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface PanelConfig {
  id: string;
  title: string;
  content: ReactNode;
  position: SnapPosition;
  visible: boolean;
}

interface SnapLayoutProps {
  panels: PanelConfig[];
  onLayoutChange: (panels: PanelConfig[]) => void;
}

const STORAGE_KEY = "puck-editor-layout";

// Define which positions overlap with each other
const POSITION_CONFLICTS: Record<SnapPosition, SnapPosition[]> = {
  "full": ["left", "right", "top", "bottom", "top-left", "top-right", "bottom-left", "bottom-right"],
  "left": ["full", "top-left", "bottom-left"],
  "right": ["full", "top-right", "bottom-right"],
  "top": ["full", "top-left", "top-right"],
  "bottom": ["full", "bottom-left", "bottom-right"],
  "top-left": ["full", "left", "top"],
  "top-right": ["full", "right", "top"],
  "bottom-left": ["full", "left", "bottom"],
  "bottom-right": ["full", "right", "bottom"],
};

// Define complementary positions (where to move a conflicting panel)
// Prioritize "scrunching" on the same side before moving to opposite side
const COMPLEMENTARY_POSITIONS: Record<SnapPosition, SnapPosition[]> = {
  "full": [],
  "left": ["right", "top-right", "bottom-right"],
  "right": ["left", "top-left", "bottom-left"],
  "top": ["bottom", "bottom-left", "bottom-right"],
  "bottom": ["top", "top-left", "top-right"],
  // For corners: prefer same-side positions first (scrunch), then opposite
  "top-left": ["bottom-left", "top-right", "bottom-right", "right", "bottom"],
  "top-right": ["bottom-right", "top-left", "bottom-left", "left", "bottom"],
  "bottom-left": ["top-left", "bottom-right", "top-right", "right", "top"],
  "bottom-right": ["top-right", "bottom-left", "top-left", "left", "top"],
};

/**
 * Resolve conflicts when panels overlap.
 * Moves conflicting panels to complementary positions.
 */
function resolveConflicts(panels: PanelConfig[], movedPanelId: string): PanelConfig[] {
  const result = [...panels];
  const movedPanel = result.find(p => p.id === movedPanelId);
  if (!movedPanel || !movedPanel.visible) return result;

  const conflictingPositions = POSITION_CONFLICTS[movedPanel.position];
  const occupiedPositions = new Set(
    result.filter(p => p.visible && p.id !== movedPanelId).map(p => p.position)
  );

  // Find panels that conflict with the moved panel
  for (const panel of result) {
    if (panel.id === movedPanelId || !panel.visible) continue;

    // Check if this panel's position conflicts with the moved panel
    if (conflictingPositions.includes(panel.position)) {
      // Find a new position for this panel
      const newPosition = findAvailablePosition(
        panel.position,
        movedPanel.position,
        occupiedPositions
      );

      if (newPosition) {
        panel.position = newPosition;
        occupiedPositions.add(newPosition);
      }
    }
  }

  return result;
}

/**
 * Find an available position for a displaced panel.
 */
function findAvailablePosition(
  currentPosition: SnapPosition,
  blockerPosition: SnapPosition,
  occupiedPositions: Set<SnapPosition>
): SnapPosition | null {
  // Get complementary positions based on where the blocker is
  const complementary = COMPLEMENTARY_POSITIONS[blockerPosition];

  // Try complementary positions first
  for (const pos of complementary) {
    if (!occupiedPositions.has(pos) && !POSITION_CONFLICTS[blockerPosition].includes(pos)) {
      return pos;
    }
  }

  // Fall back to any available non-conflicting position
  const allPositions: SnapPosition[] = [
    "left", "right", "top", "bottom",
    "top-left", "top-right", "bottom-left", "bottom-right"
  ];

  for (const pos of allPositions) {
    if (!occupiedPositions.has(pos) && !POSITION_CONFLICTS[blockerPosition].includes(pos)) {
      return pos;
    }
  }

  return null;
}

const SPLIT_STORAGE_KEY = "puck-editor-split-ratios";

interface SplitRatios {
  horizontal: number; // 0-1, represents where vertical divider is (left panel width)
  vertical: number;   // 0-1, represents where horizontal divider is (top panel height)
}

export function SnapLayout({ panels, onLayoutChange }: SnapLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggedPanel, setDraggedPanel] = useState<string | null>(null);
  const [dropZone, setDropZone] = useState<SnapPosition | null>(null);
  const [splitRatios, setSplitRatios] = useState<SplitRatios>({ horizontal: 0.5, vertical: 0.5 });
  const [resizing, setResizing] = useState<"horizontal" | "vertical" | null>(null);

  // Load split ratios from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SPLIT_STORAGE_KEY);
      if (saved) {
        setSplitRatios(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load split ratios:", e);
    }
  }, []);

  // Save split ratios to localStorage
  const saveSplitRatios = useCallback((ratios: SplitRatios) => {
    localStorage.setItem(SPLIT_STORAGE_KEY, JSON.stringify(ratios));
  }, []);

  // Get visible panels
  const visiblePanels = panels.filter((p) => p.visible);

  // Handle drag start
  const handleDragStart = useCallback((panelId: string) => {
    setDraggedPanel(panelId);
  }, []);

  // Handle drag end - resolve conflicts when panels overlap
  const handleDragEnd = useCallback(() => {
    if (draggedPanel && dropZone) {
      const updatedPanels = resolveConflicts(
        panels.map((p) =>
          p.id === draggedPanel ? { ...p, position: dropZone } : p
        ),
        draggedPanel
      );
      onLayoutChange(updatedPanels);
    }
    setDraggedPanel(null);
    setDropZone(null);
  }, [draggedPanel, dropZone, panels, onLayoutChange]);

  // Handle mouse move during drag
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!draggedPanel || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      // Determine drop zone based on position
      const edgeThreshold = 0.15;
      const cornerThreshold = 0.3;

      let zone: SnapPosition = "full";

      // Check corners first
      if (x < cornerThreshold && y < cornerThreshold) {
        zone = "top-left";
      } else if (x > 1 - cornerThreshold && y < cornerThreshold) {
        zone = "top-right";
      } else if (x < cornerThreshold && y > 1 - cornerThreshold) {
        zone = "bottom-left";
      } else if (x > 1 - cornerThreshold && y > 1 - cornerThreshold) {
        zone = "bottom-right";
      }
      // Then check edges
      else if (x < edgeThreshold) {
        zone = "left";
      } else if (x > 1 - edgeThreshold) {
        zone = "right";
      } else if (y < edgeThreshold) {
        zone = "top";
      } else if (y > 1 - edgeThreshold) {
        zone = "bottom";
      }

      setDropZone(zone);
    },
    [draggedPanel]
  );

  // Set up global mouse listeners during drag
  useEffect(() => {
    if (draggedPanel) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleDragEnd);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleDragEnd);
      };
    }
  }, [draggedPanel, handleMouseMove, handleDragEnd]);

  // Handle resize start
  const handleResizeStart = useCallback((direction: "horizontal" | "vertical") => {
    setResizing(direction);
  }, []);

  // Handle resize mouse move
  const handleResizeMove = useCallback((e: MouseEvent) => {
    if (!resizing || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();

    if (resizing === "horizontal") {
      const x = (e.clientX - rect.left) / rect.width;
      const newRatio = Math.max(0.2, Math.min(0.8, x)); // Clamp between 20% and 80%
      setSplitRatios(prev => {
        const newRatios = { ...prev, horizontal: newRatio };
        saveSplitRatios(newRatios);
        return newRatios;
      });
    } else {
      const y = (e.clientY - rect.top) / rect.height;
      const newRatio = Math.max(0.2, Math.min(0.8, y)); // Clamp between 20% and 80%
      setSplitRatios(prev => {
        const newRatios = { ...prev, vertical: newRatio };
        saveSplitRatios(newRatios);
        return newRatios;
      });
    }
  }, [resizing, saveSplitRatios]);

  // Handle resize end
  const handleResizeEnd = useCallback(() => {
    setResizing(null);
  }, []);

  // Set up resize listeners
  useEffect(() => {
    if (resizing) {
      document.addEventListener("mousemove", handleResizeMove);
      document.addEventListener("mouseup", handleResizeEnd);
      return () => {
        document.removeEventListener("mousemove", handleResizeMove);
        document.removeEventListener("mouseup", handleResizeEnd);
      };
    }
  }, [resizing, handleResizeMove, handleResizeEnd]);

  // Toggle panel visibility
  const togglePanel = useCallback(
    (panelId: string) => {
      const updatedPanels = panels.map((p) =>
        p.id === panelId ? { ...p, visible: !p.visible } : p
      );
      onLayoutChange(updatedPanels);
    },
    [panels, onLayoutChange]
  );

  // Calculate panel styles based on positions (using split ratios)
  const getPanelStyle = (position: SnapPosition): React.CSSProperties => {
    const gap = 4; // Gap between panels in pixels
    const hRatio = splitRatios.horizontal;
    const vRatio = splitRatios.vertical;
    const base: React.CSSProperties = {
      position: "absolute",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    };

    switch (position) {
      case "full":
        return { ...base, top: gap, left: gap, right: gap, bottom: gap };
      case "left":
        return { ...base, top: gap, left: gap, width: `calc(${hRatio * 100}% - ${gap * 1.5}px)`, bottom: gap };
      case "right":
        return { ...base, top: gap, right: gap, width: `calc(${(1 - hRatio) * 100}% - ${gap * 1.5}px)`, bottom: gap };
      case "top":
        return { ...base, top: gap, left: gap, right: gap, height: `calc(${vRatio * 100}% - ${gap * 1.5}px)` };
      case "bottom":
        return { ...base, bottom: gap, left: gap, right: gap, height: `calc(${(1 - vRatio) * 100}% - ${gap * 1.5}px)` };
      case "top-left":
        return { ...base, top: gap, left: gap, width: `calc(${hRatio * 100}% - ${gap * 1.5}px)`, height: `calc(${vRatio * 100}% - ${gap * 1.5}px)` };
      case "top-right":
        return { ...base, top: gap, right: gap, width: `calc(${(1 - hRatio) * 100}% - ${gap * 1.5}px)`, height: `calc(${vRatio * 100}% - ${gap * 1.5}px)` };
      case "bottom-left":
        return { ...base, bottom: gap, left: gap, width: `calc(${hRatio * 100}% - ${gap * 1.5}px)`, height: `calc(${(1 - vRatio) * 100}% - ${gap * 1.5}px)` };
      case "bottom-right":
        return { ...base, bottom: gap, right: gap, width: `calc(${(1 - hRatio) * 100}% - ${gap * 1.5}px)`, height: `calc(${(1 - vRatio) * 100}% - ${gap * 1.5}px)` };
      default:
        return base;
    }
  };

  // Get drop zone preview style
  const getDropZoneStyle = (position: SnapPosition): React.CSSProperties => {
    const hRatio = splitRatios.horizontal;
    const vRatio = splitRatios.vertical;
    const base: React.CSSProperties = {
      position: "absolute",
      backgroundColor: "rgba(59, 130, 246, 0.3)",
      border: "2px dashed #3b82f6",
      borderRadius: "4px",
      pointerEvents: "none",
      zIndex: 100,
    };

    switch (position) {
      case "full":
        return { ...base, top: 8, left: 8, right: 8, bottom: 8 };
      case "left":
        return { ...base, top: 8, left: 8, width: `calc(${hRatio * 100}% - 12px)`, bottom: 8 };
      case "right":
        return { ...base, top: 8, right: 8, width: `calc(${(1 - hRatio) * 100}% - 12px)`, bottom: 8 };
      case "top":
        return { ...base, top: 8, left: 8, right: 8, height: `calc(${vRatio * 100}% - 12px)` };
      case "bottom":
        return { ...base, bottom: 8, left: 8, right: 8, height: `calc(${(1 - vRatio) * 100}% - 12px)` };
      case "top-left":
        return { ...base, top: 8, left: 8, width: `calc(${hRatio * 100}% - 12px)`, height: `calc(${vRatio * 100}% - 12px)` };
      case "top-right":
        return { ...base, top: 8, right: 8, width: `calc(${(1 - hRatio) * 100}% - 12px)`, height: `calc(${vRatio * 100}% - 12px)` };
      case "bottom-left":
        return { ...base, bottom: 8, left: 8, width: `calc(${hRatio * 100}% - 12px)`, height: `calc(${(1 - vRatio) * 100}% - 12px)` };
      case "bottom-right":
        return { ...base, bottom: 8, right: 8, width: `calc(${(1 - hRatio) * 100}% - 12px)`, height: `calc(${(1 - vRatio) * 100}% - 12px)` };
      default:
        return base;
    }
  };

  // Resolve overlapping positions - stack panels with same position
  const resolvePositions = (panelList: PanelConfig[]): Map<string, React.CSSProperties> => {
    const styles = new Map<string, React.CSSProperties>();
    const positionGroups = new Map<SnapPosition, PanelConfig[]>();

    // Group panels by position
    for (const panel of panelList) {
      const group = positionGroups.get(panel.position) || [];
      group.push(panel);
      positionGroups.set(panel.position, group);
    }

    // Calculate styles for each panel
    for (const [position, group] of Array.from(positionGroups.entries())) {
      if (group.length === 1) {
        styles.set(group[0].id, getPanelStyle(position));
      } else {
        // Stack multiple panels in the same position
        const baseStyle = getPanelStyle(position);
        group.forEach((panel, index) => {
          const heightPercent = 100 / group.length;
          styles.set(panel.id, {
            ...baseStyle,
            height: `${heightPercent}%`,
            top: baseStyle.top !== undefined
              ? `calc(${typeof baseStyle.top === 'number' ? `${baseStyle.top}px` : baseStyle.top} + ${index * heightPercent}%)`
              : undefined,
            bottom: baseStyle.bottom !== undefined && index === group.length - 1
              ? baseStyle.bottom
              : undefined,
          });
        });
      }
    }

    return styles;
  };

  const panelStyles = resolvePositions(visiblePanels);

  // Determine if we need resize handles based on panel positions
  const needsHorizontalDivider = visiblePanels.some(p =>
    ["left", "top-left", "bottom-left"].includes(p.position)
  ) && visiblePanels.some(p =>
    ["right", "top-right", "bottom-right"].includes(p.position)
  );

  const needsVerticalDivider = visiblePanels.some(p =>
    ["top", "top-left", "top-right"].includes(p.position)
  ) && visiblePanels.some(p =>
    ["bottom", "bottom-left", "bottom-right"].includes(p.position)
  );

  return (
    <div style={styles.wrapper}>
      {/* Panel toggle buttons */}
      <div style={styles.toggleBar}>
        {panels.map((panel) => (
          <button
            key={panel.id}
            onClick={() => togglePanel(panel.id)}
            style={{
              ...styles.toggleButton,
              ...(panel.visible ? styles.toggleButtonActive : {}),
            }}
          >
            {panel.title}
          </button>
        ))}
      </div>

      {/* Layout container */}
      <div ref={containerRef} style={styles.container}>
        {/* Render visible panels */}
        {visiblePanels.map((panel) => (
          <div
            key={panel.id}
            style={{
              ...panelStyles.get(panel.id),
              zIndex: draggedPanel === panel.id ? 50 : 1,
              opacity: draggedPanel === panel.id ? 0.7 : 1,
            }}
          >
            {/* Panel wrapper with outline */}
            <div style={styles.panelWrapper}>
              {/* Panel header - draggable */}
              <div
                style={styles.panelHeader}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleDragStart(panel.id);
                }}
              >
                <span style={styles.dragHandle}>⋮⋮</span>
                <span>{panel.title}</span>
              </div>
              {/* Panel content */}
              <div style={styles.panelContent}>{panel.content}</div>
            </div>
          </div>
        ))}

        {/* Horizontal resize handle (vertical divider line) */}
        {needsHorizontalDivider && !draggedPanel && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `calc(${splitRatios.horizontal * 100}% - 3px)`,
              width: "6px",
              cursor: "col-resize",
              backgroundColor: resizing === "horizontal" ? "rgba(59, 130, 246, 0.3)" : "transparent",
              zIndex: 20,
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              handleResizeStart("horizontal");
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "4px",
                height: "40px",
                backgroundColor: resizing === "horizontal" ? "#3b82f6" : "#ccc",
                borderRadius: "2px",
                transition: resizing ? "none" : "background-color 0.2s",
              }}
            />
          </div>
        )}

        {/* Vertical resize handle (horizontal divider line) */}
        {needsVerticalDivider && !draggedPanel && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `calc(${splitRatios.vertical * 100}% - 3px)`,
              height: "6px",
              cursor: "row-resize",
              backgroundColor: resizing === "vertical" ? "rgba(59, 130, 246, 0.3)" : "transparent",
              zIndex: 20,
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              handleResizeStart("vertical");
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "40px",
                height: "4px",
                backgroundColor: resizing === "vertical" ? "#3b82f6" : "#ccc",
                borderRadius: "2px",
                transition: resizing ? "none" : "background-color 0.2s",
              }}
            />
          </div>
        )}

        {/* Drop zone preview */}
        {draggedPanel && dropZone && (
          <div style={getDropZoneStyle(dropZone)} />
        )}
      </div>
    </div>
  );
}

// Helper to save layout to localStorage
export function saveLayout(panels: PanelConfig[]): void {
  const layoutData = panels.map(({ id, position, visible }) => ({
    id,
    position,
    visible,
  }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(layoutData));
}

// Helper to load layout from localStorage
export function loadLayout(): Array<{ id: string; position: SnapPosition; visible: boolean }> | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error("Failed to load layout:", e);
  }
  return null;
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    width: "100%",
  },
  toggleBar: {
    display: "flex",
    gap: "4px",
    padding: "8px 16px",
    backgroundColor: "#fafafa",
    borderBottom: "1px solid #e0e0e0",
  },
  toggleButton: {
    padding: "6px 12px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderRadius: "4px",
    backgroundColor: "#fff",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 500,
    opacity: 0.6,
  },
  toggleButtonActive: {
    backgroundColor: "#1a1a1a",
    color: "#fff",
    borderColor: "#1a1a1a",
    opacity: 1,
  },
  container: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
  },
  panelHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    backgroundColor: "#f5f5f5",
    borderBottom: "1px solid #e0e0e0",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "#666",
    cursor: "grab",
    userSelect: "none",
    flexShrink: 0,
  },
  dragHandle: {
    color: "#999",
    fontSize: "14px",
  },
  panelContent: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  panelWrapper: {
    display: "flex",
    flexDirection: "column" as const,
    height: "100%",
    width: "100%",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)",
    borderRadius: "4px",
    overflow: "hidden",
    margin: "2px",
    boxSizing: "border-box" as const,
  },
};
