import type { Config, Data } from "@puckeditor/core";

/**
 * Generates JSX code from Puck JSON data.
 * This allows developers to see and edit the generated React components.
 */
export function generateJSX(data: Partial<Data>, config: Config): string {
  const lines: string[] = [];

  lines.push("// React components for this page");

  // Extract unique component types used
  const usedComponents = new Set<string>();
  if (data.content) {
    for (const component of data.content) {
      usedComponents.add(component.type);
    }
  }

  // Add component imports comment
  if (usedComponents.size > 0) {
    lines.push("// Components used: " + Array.from(usedComponents).join(", "));
    lines.push("");
  }

  // Generate the Page component
  lines.push("export default function Page() {");
  lines.push("  return (");
  lines.push("    <>");

  // Generate each component
  if (data.content && data.content.length > 0) {
    for (const component of data.content) {
      const jsxLines = generateComponentJSX(component, config, 3);
      lines.push(...jsxLines);
    }
  } else {
    lines.push("      {/* No components yet. Add components in the Visual editor. */}");
  }

  lines.push("    </>");
  lines.push("  );");
  lines.push("}");

  return lines.join("\n");
}

/**
 * Generates JSX for a single component.
 */
function generateComponentJSX(
  component: { type: string; props: Record<string, unknown> },
  config: Config,
  indentLevel: number
): string[] {
  const indent = "  ".repeat(indentLevel);
  const lines: string[] = [];

  const { type, props } = component;
  const { id, ...restProps } = props;

  // Generate props string
  const propEntries = Object.entries(restProps).filter(
    ([key]) => key !== "puck"
  );

  if (propEntries.length === 0) {
    lines.push(`${indent}<${type} />`);
  } else if (propEntries.length <= 2) {
    const propsStr = propEntries.map(([k, v]) => formatProp(k, v)).join(" ");
    lines.push(`${indent}<${type} ${propsStr} />`);
  } else {
    lines.push(`${indent}<${type}`);
    for (const [key, value] of propEntries) {
      lines.push(`${indent}  ${formatProp(key, value)}`);
    }
    lines.push(`${indent}/>`);
  }

  return lines;
}

/**
 * Formats a single prop for JSX.
 */
function formatProp(key: string, value: unknown): string {
  if (typeof value === "string") {
    return `${key}="${escapeJSX(value)}"`;
  }
  if (typeof value === "number") {
    return `${key}={${value}}`;
  }
  if (typeof value === "boolean") {
    return value ? key : `${key}={false}`;
  }
  if (value === null || value === undefined) {
    return "";
  }
  return `${key}={${JSON.stringify(value)}}`;
}

/**
 * Escapes special characters for JSX strings.
 */
function escapeJSX(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Unescapes JSX string values.
 */
function unescapeJSX(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/**
 * Generates preview JSX code that renders actual HTML elements.
 */
export function generatePreviewJSX(data: Partial<Data>, config: Config): string {
  const lines: string[] = [];

  lines.push("// Preview render code");
  lines.push("function Page() {");
  lines.push("  return (");
  lines.push("    <>");

  if (data.content && data.content.length > 0) {
    for (const component of data.content) {
      const jsxLines = generateComponentPreviewHTML(component, 3);
      lines.push(...jsxLines);
    }
  } else {
    lines.push("      <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>");
    lines.push("        No components yet. Add components in the Visual editor.");
    lines.push("      </div>");
  }

  lines.push("    </>");
  lines.push("  );");
  lines.push("}");

  return lines.join("\n");
}

/**
 * Generates preview HTML for a single component.
 */
function generateComponentPreviewHTML(
  component: { type: string; props: Record<string, unknown> },
  indentLevel: number
): string[] {
  const indent = "  ".repeat(indentLevel);
  const lines: string[] = [];

  const { type, props } = component;
  const { id, ...restProps } = props;

  switch (type) {
    case "HeadingBlock": {
      const title = restProps.title as string || "Heading";
      const level = restProps.level as string || "h1";
      const align = restProps.align as string || "left";
      lines.push(`${indent}<div style={{ padding: "16px 24px", textAlign: "${align}" }}>`);
      lines.push(`${indent}  <${level} style={{ margin: 0 }}>${escapeJSX(title)}</${level}>`);
      lines.push(`${indent}</div>`);
      break;
    }

    case "Text": {
      const content = restProps.content as string || "";
      const fontSize = restProps.fontSize as number || 16;
      const color = restProps.color as string || "#333333";
      const align = restProps.align as string || "left";
      lines.push(`${indent}<p style={{ fontSize: "${fontSize}px", color: "${color}", textAlign: "${align}", padding: "8px 24px", margin: 0, lineHeight: 1.6 }}>`);
      lines.push(`${indent}  ${escapeJSX(content)}`);
      lines.push(`${indent}</p>`);
      break;
    }

    case "Image": {
      const src = restProps.src as string || "";
      const alt = restProps.alt as string || "";
      const width = restProps.width as number;
      const height = restProps.height as number;
      const objectFit = restProps.objectFit as string || "cover";
      const widthStyle = width ? `"${width}px"` : '"100%"';
      const heightStyle = height ? `"${height}px"` : '"auto"';
      lines.push(`${indent}<div style={{ padding: "16px 24px" }}>`);
      lines.push(`${indent}  <img src="${escapeJSX(src)}" alt="${escapeJSX(alt)}" style={{ width: ${widthStyle}, height: ${heightStyle}, objectFit: "${objectFit}", display: "block", maxWidth: "100%" }} />`);
      lines.push(`${indent}</div>`);
      break;
    }

    case "Button": {
      const text = restProps.text as string || "Click me";
      const href = restProps.href as string || "#";
      const variant = restProps.variant as string || "primary";
      const size = restProps.size as string || "medium";

      const padding = size === "small" ? "8px 16px" : size === "large" ? "16px 32px" : "12px 24px";
      const fontSize = size === "small" ? "14px" : size === "large" ? "18px" : "16px";

      let bgColor = "#1a1a1a";
      let textColor = "#ffffff";
      let borderColor = "#1a1a1a";
      if (variant === "secondary") {
        bgColor = "#f5f5f5";
        textColor = "#1a1a1a";
        borderColor = "#e0e0e0";
      } else if (variant === "outline") {
        bgColor = "transparent";
        textColor = "#1a1a1a";
        borderColor = "#1a1a1a";
      }

      lines.push(`${indent}<div style={{ padding: "16px 24px" }}>`);
      lines.push(`${indent}  <a href="${escapeJSX(href)}" style={{ display: "inline-block", padding: "${padding}", fontSize: "${fontSize}", fontWeight: 600, textDecoration: "none", borderRadius: "6px", backgroundColor: "${bgColor}", color: "${textColor}", border: "2px solid ${borderColor}" }}>`);
      lines.push(`${indent}    ${escapeJSX(text)}`);
      lines.push(`${indent}  </a>`);
      lines.push(`${indent}</div>`);
      break;
    }

    case "Section": {
      const backgroundColor = restProps.backgroundColor as string || "#ffffff";
      const padding = restProps.padding as number || 48;
      lines.push(`${indent}<section style={{ backgroundColor: "${backgroundColor}", padding: "${padding}px", minHeight: "100px" }}>`);
      lines.push(`${indent}  {/* Section content */}`);
      lines.push(`${indent}</section>`);
      break;
    }

    default: {
      lines.push(`${indent}<div style={{ padding: "16px", background: "#f0f0f0", border: "1px dashed #ccc" }}>`);
      lines.push(`${indent}  Unknown component: ${type}`);
      lines.push(`${indent}</div>`);
    }
  }

  return lines;
}

/**
 * Parses JSX code back to Puck data format.
 * Only parses known Puck components - ignores everything else.
 */
export function parseJSX(code: string, config: Config): Partial<Data> | null {
  try {
    const components: Array<{ type: string; props: Record<string, unknown> }> = [];

    // Match Puck component tags: <ComponentName prop="value" />
    const componentRegex = /<(\w+)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g;
    let match;

    while ((match = componentRegex.exec(code)) !== null) {
      const [, componentType, propsString] = match;

      // Skip HTML elements (lowercase) and React fragments
      if (componentType[0] === componentType[0].toLowerCase()) continue;
      if (componentType === "React" || componentType === "Fragment") continue;

      // Check if this component type exists in config
      const componentConfig = (config.components as Record<string, unknown>)[componentType];
      if (!componentConfig) continue;

      // Parse props
      const props: Record<string, unknown> = {
        id: `${componentType}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      };

      // Parse string props: prop="value"
      const stringPropRegex = /(\w+)="([^"]*)"/g;
      let propMatch;
      while ((propMatch = stringPropRegex.exec(propsString)) !== null) {
        const [, propName, propValue] = propMatch;
        props[propName] = unescapeJSX(propValue);
      }

      // Parse number props: prop={123}
      const numberPropRegex = /(\w+)=\{(\d+(?:\.\d+)?)\}/g;
      while ((propMatch = numberPropRegex.exec(propsString)) !== null) {
        const [, propName, propValue] = propMatch;
        props[propName] = parseFloat(propValue);
      }

      // Parse boolean props: prop={true} or prop={false}
      const boolPropRegex = /(\w+)=\{(true|false)\}/g;
      while ((propMatch = boolPropRegex.exec(propsString)) !== null) {
        const [, propName, propValue] = propMatch;
        props[propName] = propValue === "true";
      }

      components.push({
        type: componentType,
        props,
      });
    }

    return {
      content: components,
      root: { props: {} },
    };
  } catch (error) {
    console.error("Failed to parse JSX:", error);
    return null;
  }
}
