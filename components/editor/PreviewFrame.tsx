"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { bundleCode, generatePreviewHTML, BundleResult } from "../../lib/bundler";

interface PreviewFrameProps {
  code: string;
  debounceMs?: number;
}

export function PreviewFrame({ code, debounceMs = 500 }: PreviewFrameProps) {
  const [html, setHtml] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const compileAndRender = useCallback(async (sourceCode: string) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log("[Preview] Starting compilation...");
      const result: BundleResult = await bundleCode(sourceCode);
      console.log("[Preview] Compilation result:", result.success ? "success" : result.error);

      if (result.success && result.code) {
        const previewHtml = generatePreviewHTML(result.code);
        setHtml(previewHtml);
        setError(null);
      } else {
        setError(result.error || "Unknown compilation error");
      }
    } catch (err) {
      console.error("[Preview] Compilation error:", err);
      setError(err instanceof Error ? err.message : "Compilation failed");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Debounce compilation
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      compileAndRender(code);
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [code, debounceMs, compileAndRender]);

  return (
    <div style={styles.container}>
      {isLoading && (
        <div style={styles.loadingOverlay}>
          <div style={styles.spinner} />
          <span>Compiling...</span>
        </div>
      )}

      {error && (
        <div style={styles.errorContainer}>
          <div style={styles.errorHeader}>Compilation Error</div>
          <pre style={styles.errorMessage}>{error}</pre>
        </div>
      )}

      {!error && (
        <iframe
          ref={iframeRef}
          srcDoc={html}
          style={styles.iframe}
          sandbox="allow-scripts"
          title="Preview"
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: "relative",
    width: "100%",
    height: "100%",
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  iframe: {
    width: "100%",
    height: "100%",
    border: "none",
    backgroundColor: "#fff",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    zIndex: 10,
    fontSize: "14px",
    color: "#666",
  },
  spinner: {
    width: "24px",
    height: "24px",
    borderWidth: "3px",
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderTopColor: "#1a1a1a",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  errorContainer: {
    padding: "20px",
    height: "100%",
    overflow: "auto",
    backgroundColor: "#fff5f5",
  },
  errorHeader: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#c53030",
    marginBottom: "12px",
  },
  errorMessage: {
    fontSize: "13px",
    fontFamily: "monospace",
    color: "#742a2a",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    margin: 0,
    padding: "12px",
    backgroundColor: "#fed7d7",
    borderRadius: "4px",
  },
};
