"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface DraggableDividerProps {
  direction: "horizontal" | "vertical";
  onResize: (delta: number) => void;
}

export function DraggableDivider({ direction, onResize }: DraggableDividerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const startPosRef = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startPosRef.current = direction === "horizontal" ? e.clientX : e.clientY;
  }, [direction]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const currentPos = direction === "horizontal" ? e.clientX : e.clientY;
      const delta = currentPos - startPosRef.current;
      startPosRef.current = currentPos;
      onResize(delta);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, direction, onResize]);

  const isHorizontal = direction === "horizontal";

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        width: isHorizontal ? "6px" : "100%",
        height: isHorizontal ? "100%" : "6px",
        backgroundColor: isDragging ? "#1a1a1a" : "#e0e0e0",
        cursor: isHorizontal ? "col-resize" : "row-resize",
        flexShrink: 0,
        transition: isDragging ? "none" : "background-color 0.2s",
        position: "relative",
      }}
    >
      {/* Visual handle indicator */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: isHorizontal ? "2px" : "24px",
          height: isHorizontal ? "24px" : "2px",
          backgroundColor: isDragging ? "#fff" : "#999",
          borderRadius: "1px",
        }}
      />
    </div>
  );
}
