import type { Config, Data } from "@puckeditor/core";

/**
 * Generates JSX code from Puck JSON data.
 * This allows developers to see and edit the generated React components.
 */
export function generateJSX(data: Partial<Data>, config: Config): string {
  const lines: string[] = [];

  // Add imports
  lines.push('import React from "react";');
  lines.push("");

  // Extract unique component types used
  const usedComponents = new Set<string>();
  if (data.content) {
    for (const component of data.content) {
      usedComponents.add(component.type);
    }
  }

  // Add component imports comment
  if (usedComponents.size > 0) {
    lines.push("// Components used in this page:");
    lines.push(`// ${Array.from(usedComponents).join(", ")}`);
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

  // Check if component has children/content
  const hasChildren = "children" in restProps || "content" in restProps;
  const propsString = generatePropsString(restProps, indentLevel);

  if (hasChildren) {
    // Component with children
    const children = (restProps.children || restProps.content) as string;
    delete restProps.children;
    delete restProps.content;
    const cleanPropsString = generatePropsString(restProps, indentLevel);

    if (cleanPropsString) {
      lines.push(`${indent}<${type}`);
      lines.push(`${indent}  ${cleanPropsString}`);
      lines.push(`${indent}>`);
    } else {
      lines.push(`${indent}<${type}>`);
    }
    lines.push(`${indent}  ${escapeJSX(String(children))}`);
    lines.push(`${indent}</${type}>`);
  } else if (propsString) {
    // Self-closing with props
    if (propsString.length > 60) {
      // Multi-line props for readability
      lines.push(`${indent}<${type}`);
      const propPairs = Object.entries(restProps);
      for (const [key, value] of propPairs) {
        lines.push(`${indent}  ${formatProp(key, value)}`);
      }
      lines.push(`${indent}/>`);
    } else {
      lines.push(`${indent}<${type} ${propsString} />`);
    }
  } else {
    // Self-closing without props
    lines.push(`${indent}<${type} />`);
  }

  return lines;
}

/**
 * Generates a props string for JSX attributes.
 */
function generatePropsString(
  props: Record<string, unknown>,
  indentLevel: number
): string {
  const entries = Object.entries(props).filter(
    ([key]) => key !== "id" && key !== "children" && key !== "content"
  );

  if (entries.length === 0) return "";

  return entries.map(([key, value]) => formatProp(key, value)).join(" ");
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
  // Objects and arrays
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
 * Parses JSX code back to Puck data format.
 * This is a simplified parser that handles basic component patterns.
 */
export function parseJSX(code: string, config: Config): Partial<Data> | null {
  try {
    const components: Array<{ type: string; props: Record<string, unknown> }> = [];

    // Simple regex-based parsing for component tags
    // This handles: <ComponentName prop="value" /> and <ComponentName prop="value">content</ComponentName>
    const componentRegex = /<(\w+)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g;
    let match;

    while ((match = componentRegex.exec(code)) !== null) {
      const [, componentType, propsString, children] = match;

      // Skip HTML elements (lowercase) and React fragments
      if (componentType[0] === componentType[0].toLowerCase()) continue;
      if (componentType === "React" || componentType === "Fragment") continue;

      // Check if this component type exists in config
      const componentConfig = (config.components as Record<string, unknown>)[componentType];
      if (!componentConfig) continue;

      // Parse props
      const props: Record<string, unknown> = {
        id: `${componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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

      // Handle children content
      if (children && children.trim()) {
        props.content = children.trim();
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
