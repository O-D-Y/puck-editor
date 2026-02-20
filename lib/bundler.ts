let esbuild: typeof import("esbuild-wasm") | null = null;
let initialized = false;
let initPromise: Promise<void> | null = null;

/**
 * Initialize esbuild-wasm. Must be called before bundling.
 */
async function initEsbuild(): Promise<void> {
  if (initialized && esbuild) return;

  if (initPromise) {
    await initPromise;
    return;
  }

  initPromise = (async () => {
    try {
      console.log("[Bundler] Loading esbuild-wasm...");
      // Dynamic import for Next.js compatibility
      esbuild = await import("esbuild-wasm");

      console.log("[Bundler] Initializing esbuild...");
      await esbuild.initialize({
        wasmURL: "https://unpkg.com/esbuild-wasm@0.27.3/esbuild.wasm",
      });

      initialized = true;
      console.log("[Bundler] esbuild initialized successfully");
    } catch (error) {
      console.error("[Bundler] Failed to initialize:", error);
      initPromise = null;
      throw error;
    }
  })();

  await initPromise;
}

/**
 * Bundle JSX/TSX code for preview in an iframe.
 * Returns compiled JavaScript that can be executed in a browser.
 */
export async function bundleCode(code: string): Promise<BundleResult> {
  try {
    await initEsbuild();

    if (!esbuild) {
      throw new Error("esbuild not initialized");
    }

    // Wrap the code to render into a root element
    const wrappedCode = `
${code}

// Find the default export and render it
const App = typeof Page !== "undefined" ? Page : (() => React.createElement("div", null, "No component to render"));

const container = document.getElementById("root");
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(React.createElement(App));
}
`;

    console.log("[Bundler] Transforming code...");

    // Use transform instead of build - simpler and works in browser
    const result = await esbuild.transform(wrappedCode, {
      loader: "tsx",
      format: "iife",
      target: "es2020",
      jsx: "transform",
      jsxFactory: "React.createElement",
      jsxFragment: "React.Fragment",
    });

    console.log("[Bundler] Transform successful");

    return {
      success: true,
      code: result.code,
      error: null,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown bundling error";
    console.error("[Bundler] Error:", errorMessage);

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
 * Generate the HTML document for the preview iframe.
 * React is loaded from CDN to avoid bundling complexity.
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
  <!-- Load React from CDN -->
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
</head>
<body>
  <div id="root"></div>
  <div id="error"></div>
  <script>
    // Error handling
    window.onerror = (message, source, lineno, colno, error) => {
      const errorDiv = document.getElementById("error");
      errorDiv.style.display = "block";
      errorDiv.textContent = "Runtime Error: " + message;
      document.getElementById("root").style.display = "none";
      return true;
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
