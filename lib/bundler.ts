import * as esbuild from "esbuild-wasm";

let initialized = false;
let initPromise: Promise<void> | null = null;

/**
 * Initialize esbuild-wasm. Must be called before bundling.
 */
async function initEsbuild(): Promise<void> {
  if (initialized) return;

  if (initPromise) {
    await initPromise;
    return;
  }

  initPromise = esbuild.initialize({
    wasmURL: "https://unpkg.com/esbuild-wasm@0.24.2/esbuild.wasm",
  });

  await initPromise;
  initialized = true;
}

/**
 * Bundle JSX/TSX code for preview in an iframe.
 * Returns compiled JavaScript that can be executed in a browser.
 */
export async function bundleCode(code: string): Promise<BundleResult> {
  try {
    await initEsbuild();

    // Wrap the code to render into a root element
    const wrappedCode = `
import React from "react";
import { createRoot } from "react-dom/client";

${code}

// Find the default export and render it
const App = typeof Page !== "undefined" ? Page : (() => <div>No component to render</div>);

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
`;

    const result = await esbuild.build({
      stdin: {
        contents: wrappedCode,
        loader: "tsx",
        resolveDir: "/",
      },
      bundle: true,
      write: false,
      format: "esm",
      target: "es2020",
      jsx: "automatic",
      jsxImportSource: "react",
      define: {
        "process.env.NODE_ENV": '"development"',
      },
      plugins: [unpkgPlugin()],
    });

    const outputCode = result.outputFiles?.[0]?.text || "";

    return {
      success: true,
      code: outputCode,
      error: null,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown bundling error";

    return {
      success: false,
      code: null,
      error: errorMessage,
    };
  }
}

export interface BundleResult {
  success: boolean;
  code: string | null;
  error: string | null;
}

/**
 * Plugin to resolve and fetch packages from unpkg CDN.
 */
function unpkgPlugin(): esbuild.Plugin {
  const cache = new Map<string, string>();

  return {
    name: "unpkg-plugin",
    setup(build) {
      // Handle bare module imports (e.g., "react", "react-dom/client")
      build.onResolve({ filter: /^[^./]/ }, (args) => {
        return {
          path: `https://unpkg.com/${args.path}?module`,
          namespace: "unpkg",
        };
      });

      // Handle relative imports within unpkg modules
      build.onResolve({ filter: /.*/, namespace: "unpkg" }, (args) => {
        const url = new URL(args.path, args.importer);
        return {
          path: url.href,
          namespace: "unpkg",
        };
      });

      // Fetch and return module contents
      build.onLoad({ filter: /.*/, namespace: "unpkg" }, async (args) => {
        // Check cache first
        if (cache.has(args.path)) {
          return {
            contents: cache.get(args.path),
            loader: "js",
          };
        }

        try {
          const response = await fetch(args.path);
          if (!response.ok) {
            throw new Error(`Failed to fetch ${args.path}: ${response.status}`);
          }

          const contents = await response.text();
          cache.set(args.path, contents);

          return {
            contents,
            loader: "js",
          };
        } catch (error) {
          return {
            errors: [
              {
                text: `Failed to load ${args.path}: ${error}`,
              },
            ],
          };
        }
      });
    },
  };
}

/**
 * Generate the HTML document for the preview iframe.
 */
export function generatePreviewHTML(bundledCode: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.5;
      color: #333;
    }
    #root {
      min-height: 100vh;
    }
    #error {
      padding: 20px;
      background: #fee;
      color: #c00;
      font-family: monospace;
      white-space: pre-wrap;
      display: none;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <div id="error"></div>
  <script type="module">
    // Error handling
    window.onerror = (message, source, lineno, colno, error) => {
      const errorDiv = document.getElementById("error");
      errorDiv.style.display = "block";
      errorDiv.textContent = "Runtime Error: " + message;
      document.getElementById("root").style.display = "none";
    };

    try {
      ${bundledCode}
    } catch (error) {
      const errorDiv = document.getElementById("error");
      errorDiv.style.display = "block";
      errorDiv.textContent = "Error: " + error.message;
      document.getElementById("root").style.display = "none";
    }
  </script>
</body>
</html>
`;
}
