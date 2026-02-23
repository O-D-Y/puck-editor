type ButtonProps = {
  text: string;
  href: string;
  variant: "primary" | "secondary" | "outline";
  size: "small" | "medium" | "large";
};

export function Button({ text, href, variant, size }: ButtonProps) {
  const baseStyles: React.CSSProperties = {
    display: "inline-block",
    padding:
      size === "small"
        ? "8px 16px"
        : size === "large"
        ? "16px 32px"
        : "12px 24px",
    fontSize: size === "small" ? "14px" : size === "large" ? "18px" : "16px",
    fontWeight: 600,
    textDecoration: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "all 0.2s",
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: "#1a1a1a",
      color: "#ffffff",
      border: "2px solid #1a1a1a",
    },
    secondary: {
      backgroundColor: "#f5f5f5",
      color: "#1a1a1a",
      border: "2px solid #e0e0e0",
    },
    outline: {
      backgroundColor: "transparent",
      color: "#1a1a1a",
      border: "2px solid #1a1a1a",
    },
  };

  return (
    <div style={{ padding: "16px 24px" }}>
      <a href={href} style={{ ...baseStyles, ...variantStyles[variant] }}>
        {text}
      </a>
    </div>
  );
}
