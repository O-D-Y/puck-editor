import React from "react";

export type SourceType = "upload" | "library" | "icon" | "shape";
export type RenderingMode = "raster" | "vector";

export type ImageProps = {
  // Core
  sourceType: SourceType;
  src: string;
  alt: string;

  // Dimensions (shared)
  width: number;
  height: number;

  // Raster-specific (png/jpg/webp)
  objectFit: "cover" | "contain" | "fill" | "none";
  focalPointX: number;
  focalPointY: number;
  borderRadius: number;

  // Vector-specific (svg)
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;

  // Icon-specific
  iconName: string;
  iconSize: number;

  // Shape-specific
  shapeType: "circle" | "square" | "triangle" | "hexagon" | "star";
  shapeColor: string;
  shapeStrokeColor: string;
  shapeRotation: number;

  // Advanced override (only for upload/library)
  renderingModeOverride: RenderingMode | "auto";
};

// Built-in icon SVG paths (common UI icons)
export const ICON_PATHS: Record<string, string> = {
  arrow_right: "M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z",
  arrow_left: "M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z",
  close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z",
  menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
  search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  settings: "M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
  user: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  heart: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
  star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  email: "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
  phone: "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z",
  cart: "M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z",
  plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  minus: "M19 13H5v-2h14v2z",
};

// Shape SVG generators
function generateShapeSVG(
  type: ImageProps["shapeType"],
  size: number,
  fillColor: string,
  strokeColor: string,
  rotation: number
): React.ReactNode {
  const halfSize = size / 2;
  const style = { transform: `rotate(${rotation}deg)` };

  switch (type) {
    case "circle":
      return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style}>
          <circle cx={halfSize} cy={halfSize} r={halfSize - 2} fill={fillColor} stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
    case "square":
      return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style}>
          <rect x="2" y="2" width={size - 4} height={size - 4} fill={fillColor} stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
    case "triangle":
      const triPoints = `${halfSize},4 ${size - 4},${size - 4} 4,${size - 4}`;
      return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style}>
          <polygon points={triPoints} fill={fillColor} stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
    case "hexagon":
      const hexPoints = generateHexagonPoints(halfSize, halfSize, halfSize - 4);
      return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style}>
          <polygon points={hexPoints} fill={fillColor} stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
    case "star":
      const starPoints = generateStarPoints(halfSize, halfSize, halfSize - 4, (halfSize - 4) / 2, 5);
      return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style}>
          <polygon points={starPoints} fill={fillColor} stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
    default:
      return null;
  }
}

function generateHexagonPoints(cx: number, cy: number, r: number): string {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    points.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return points.join(" ");
}

function generateStarPoints(cx: number, cy: number, outerR: number, innerR: number, numPoints: number): string {
  const points: string[] = [];
  for (let i = 0; i < numPoints * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / numPoints) * i - Math.PI / 2;
    points.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return points.join(" ");
}

// Detect rendering mode from file extension
export function detectRenderingMode(src: string): RenderingMode {
  if (!src) return "raster";
  const ext = src.split(".").pop()?.toLowerCase().split("?")[0] || "";
  if (ext === "svg") return "vector";
  return "raster";
}

// Get effective rendering mode (considering override)
export function getEffectiveRenderingMode(
  src: string,
  override: RenderingMode | "auto"
): RenderingMode {
  if (override === "auto") {
    return detectRenderingMode(src);
  }
  return override;
}

export function Image({
  sourceType = "upload",
  src,
  alt,
  width,
  height,
  objectFit = "cover",
  focalPointX = 50,
  focalPointY = 50,
  borderRadius = 0,
  fillColor = "#333333",
  strokeColor = "transparent",
  strokeWidth = 0,
  iconName = "star",
  iconSize = 48,
  shapeType = "circle",
  shapeColor = "#3b82f6",
  shapeStrokeColor = "#1d4ed8",
  shapeRotation = 0,
  renderingModeOverride = "auto",
}: ImageProps) {
  const containerStyle: React.CSSProperties = {
    padding: "16px 24px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };

  // Shape source: render generated SVG shape
  if (sourceType === "shape") {
    return (
      <div style={containerStyle}>
        {generateShapeSVG(shapeType, width || 100, shapeColor, shapeStrokeColor, shapeRotation)}
      </div>
    );
  }

  // Icon source: render icon from library
  if (sourceType === "icon") {
    const iconPath = ICON_PATHS[iconName] || ICON_PATHS.star;
    return (
      <div style={containerStyle}>
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          style={{ display: "block" }}
        >
          <path d={iconPath} />
        </svg>
      </div>
    );
  }

  // Upload/Library: determine rendering based on file type (or override)
  const effectiveMode = getEffectiveRenderingMode(src, renderingModeOverride);

  // Vector mode: render SVG with color controls
  if (effectiveMode === "vector" && src) {
    return (
      <div style={containerStyle}>
        <img
          src={src}
          alt={alt}
          style={{
            width: width ? `${width}px` : "100%",
            height: height ? `${height}px` : "auto",
            display: "block",
            maxWidth: "100%",
          }}
        />
      </div>
    );
  }

  // Raster mode: render standard image with focal point
  return (
    <div style={containerStyle}>
      <img
        src={src}
        alt={alt}
        style={{
          width: width ? `${width}px` : "100%",
          height: height ? `${height}px` : "auto",
          objectFit,
          objectPosition: `${focalPointX}% ${focalPointY}%`,
          display: "block",
          maxWidth: "100%",
          borderRadius: borderRadius ? `${borderRadius}px` : undefined,
        }}
      />
    </div>
  );
}
