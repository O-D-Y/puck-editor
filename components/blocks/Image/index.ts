import type { ComponentConfig, Fields } from "@puckeditor/core";
import { Image as ImageComponent, ImageProps, detectRenderingMode } from "./Image";

export { Image as ImageComponent, detectRenderingMode } from "./Image";
export type { ImageProps, RenderingMode, SourceType } from "./Image";

// Partial fields type for dynamic resolution
type PartialFields = Partial<Fields<ImageProps>>;

// Icon options for the icon picker
const ICON_OPTIONS = [
  { label: "Arrow Right", value: "arrow_right" },
  { label: "Arrow Left", value: "arrow_left" },
  { label: "Check", value: "check" },
  { label: "Close", value: "close" },
  { label: "Menu", value: "menu" },
  { label: "Search", value: "search" },
  { label: "Home", value: "home" },
  { label: "Settings", value: "settings" },
  { label: "User", value: "user" },
  { label: "Heart", value: "heart" },
  { label: "Star", value: "star" },
  { label: "Email", value: "email" },
  { label: "Phone", value: "phone" },
  { label: "Cart", value: "cart" },
  { label: "Plus", value: "plus" },
  { label: "Minus", value: "minus" },
];

// Shape options
const SHAPE_OPTIONS = [
  { label: "Circle", value: "circle" },
  { label: "Square", value: "square" },
  { label: "Triangle", value: "triangle" },
  { label: "Hexagon", value: "hexagon" },
  { label: "Star", value: "star" },
];

// Source field (always shown first)
const sourceField: PartialFields = {
  sourceType: {
    type: "select",
    label: "Source",
    options: [
      { label: "Upload", value: "upload" },
      { label: "Library", value: "library" },
      { label: "Icon", value: "icon" },
      { label: "Shape", value: "shape" },
    ],
  },
};

// Fields for raster images (PNG, JPG, WebP)
const rasterFields: PartialFields = {
  ...sourceField,
  src: { type: "text", label: "Image URL" },
  alt: { type: "text", label: "Alt Text" },
  width: { type: "number", label: "Width (px)" },
  height: { type: "number", label: "Height (px)" },
  objectFit: {
    type: "select",
    label: "Object Fit",
    options: [
      { label: "Cover", value: "cover" },
      { label: "Contain", value: "contain" },
      { label: "Fill", value: "fill" },
      { label: "None", value: "none" },
    ],
  },
  focalPointX: {
    type: "number",
    label: "Focal Point X (%)",
    min: 0,
    max: 100,
  },
  focalPointY: {
    type: "number",
    label: "Focal Point Y (%)",
    min: 0,
    max: 100,
  },
  borderRadius: {
    type: "number",
    label: "Border Radius (px)",
    min: 0,
  },
  // Advanced section
  renderingModeOverride: {
    type: "select",
    label: "Rendering Mode (Advanced)",
    options: [
      { label: "Auto-detect", value: "auto" },
      { label: "Force Raster", value: "raster" },
      { label: "Force Vector", value: "vector" },
    ],
  },
};

// Fields for vector SVG images
const vectorFields: PartialFields = {
  ...sourceField,
  src: { type: "text", label: "SVG URL" },
  alt: { type: "text", label: "Alt Text" },
  width: { type: "number", label: "Width (px)" },
  height: { type: "number", label: "Height (px)" },
  fillColor: { type: "text", label: "Fill Color" },
  strokeColor: { type: "text", label: "Stroke Color" },
  strokeWidth: { type: "number", label: "Stroke Width", min: 0 },
  // Advanced section
  renderingModeOverride: {
    type: "select",
    label: "Rendering Mode (Advanced)",
    options: [
      { label: "Auto-detect", value: "auto" },
      { label: "Force Raster", value: "raster" },
      { label: "Force Vector", value: "vector" },
    ],
  },
};

// Fields for icon mode
const iconFields: PartialFields = {
  ...sourceField,
  iconName: {
    type: "select",
    label: "Icon",
    options: ICON_OPTIONS,
  },
  iconSize: {
    type: "number",
    label: "Size (px)",
    min: 12,
    max: 256,
  },
  fillColor: { type: "text", label: "Icon Color" },
  strokeColor: { type: "text", label: "Stroke Color" },
  strokeWidth: { type: "number", label: "Stroke Width", min: 0, max: 4 },
};

// Fields for shape mode
const shapeFields: PartialFields = {
  ...sourceField,
  shapeType: {
    type: "select",
    label: "Shape",
    options: SHAPE_OPTIONS,
  },
  width: { type: "number", label: "Size (px)", min: 20 },
  shapeColor: { type: "text", label: "Fill Color" },
  shapeStrokeColor: { type: "text", label: "Stroke Color" },
  shapeRotation: {
    type: "number",
    label: "Rotation (deg)",
    min: 0,
    max: 360,
  },
};

export const Image: ComponentConfig<ImageProps> = {
  label: "Image",

  // Dynamic field resolution based on source type and detected file type
  resolveFields: (data) => {
    const { sourceType, src, renderingModeOverride } = data.props;

    // Icon source
    if (sourceType === "icon") {
      return iconFields as Fields<ImageProps>;
    }

    // Shape source
    if (sourceType === "shape") {
      return shapeFields as Fields<ImageProps>;
    }

    // Upload/Library: detect based on file extension (or use override)
    const effectiveMode =
      renderingModeOverride === "auto"
        ? detectRenderingMode(src)
        : renderingModeOverride;

    if (effectiveMode === "vector") {
      return vectorFields as Fields<ImageProps>;
    }

    return rasterFields as Fields<ImageProps>;
  },

  defaultProps: {
    sourceType: "upload",
    src: "https://via.placeholder.com/400x300",
    alt: "Image description",
    width: 400,
    height: 300,
    objectFit: "cover",
    focalPointX: 50,
    focalPointY: 50,
    borderRadius: 0,
    fillColor: "#333333",
    strokeColor: "transparent",
    strokeWidth: 0,
    iconName: "star",
    iconSize: 48,
    shapeType: "circle",
    shapeColor: "#3b82f6",
    shapeStrokeColor: "#1d4ed8",
    shapeRotation: 0,
    renderingModeOverride: "auto",
  },

  render: ImageComponent,
};
