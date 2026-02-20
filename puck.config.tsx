import type { Config } from "@puckeditor/core";

type Props = {
  HeadingBlock: {
    title: string;
    level: "h1" | "h2" | "h3" | "h4";
    align: "left" | "center" | "right";
  };
  Text: {
    content: string;
    fontSize: number;
    color: string;
    align: "left" | "center" | "right";
  };
  Image: {
    src: string;
    alt: string;
    width: number;
    height: number;
    objectFit: "cover" | "contain" | "fill";
  };
  Button: {
    text: string;
    href: string;
    variant: "primary" | "secondary" | "outline";
    size: "small" | "medium" | "large";
  };
  Section: {
    backgroundColor: string;
    padding: number;
  };
};

export const config: Config<Props> = {
  components: {
    HeadingBlock: {
      fields: {
        title: { type: "text" },
        level: {
          type: "select",
          options: [
            { label: "H1", value: "h1" },
            { label: "H2", value: "h2" },
            { label: "H3", value: "h3" },
            { label: "H4", value: "h4" },
          ],
        },
        align: {
          type: "select",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: {
        title: "Heading",
        level: "h1",
        align: "left",
      },
      render: ({ title, level, align }) => {
        const headingStyle = { margin: 0 };
        const containerStyle = { padding: "16px 24px", textAlign: align as const };

        switch (level) {
          case "h1":
            return <div style={containerStyle}><h1 style={headingStyle}>{title}</h1></div>;
          case "h2":
            return <div style={containerStyle}><h2 style={headingStyle}>{title}</h2></div>;
          case "h3":
            return <div style={containerStyle}><h3 style={headingStyle}>{title}</h3></div>;
          case "h4":
            return <div style={containerStyle}><h4 style={headingStyle}>{title}</h4></div>;
          default:
            return <div style={containerStyle}><h1 style={headingStyle}>{title}</h1></div>;
        }
      },
    },

    Text: {
      fields: {
        content: { type: "textarea" },
        fontSize: { type: "number" },
        color: { type: "text" },
        align: {
          type: "select",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: {
        content: "Enter your text here...",
        fontSize: 16,
        color: "#333333",
        align: "left",
      },
      render: ({ content, fontSize, color, align }) => (
        <p
          style={{
            fontSize: `${fontSize}px`,
            color,
            textAlign: align,
            padding: "8px 24px",
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          {content}
        </p>
      ),
    },

    Image: {
      fields: {
        src: { type: "text" },
        alt: { type: "text" },
        width: { type: "number" },
        height: { type: "number" },
        objectFit: {
          type: "select",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
            { label: "Fill", value: "fill" },
          ],
        },
      },
      defaultProps: {
        src: "https://via.placeholder.com/400x300",
        alt: "Image description",
        width: 400,
        height: 300,
        objectFit: "cover",
      },
      render: ({ src, alt, width, height, objectFit }) => (
        <div style={{ padding: "16px 24px" }}>
          <img
            src={src}
            alt={alt}
            style={{
              width: width ? `${width}px` : "100%",
              height: height ? `${height}px` : "auto",
              objectFit,
              display: "block",
              maxWidth: "100%",
            }}
          />
        </div>
      ),
    },

    Button: {
      fields: {
        text: { type: "text" },
        href: { type: "text" },
        variant: {
          type: "select",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Outline", value: "outline" },
          ],
        },
        size: {
          type: "select",
          options: [
            { label: "Small", value: "small" },
            { label: "Medium", value: "medium" },
            { label: "Large", value: "large" },
          ],
        },
      },
      defaultProps: {
        text: "Click me",
        href: "#",
        variant: "primary",
        size: "medium",
      },
      render: ({ text, href, variant, size }) => {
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
      },
    },

    Section: {
      fields: {
        backgroundColor: { type: "text" },
        padding: { type: "number" },
      },
      defaultProps: {
        backgroundColor: "#ffffff",
        padding: 48,
      },
      render: ({ backgroundColor, padding, puck }) => (
        <section
          style={{
            backgroundColor,
            padding: `${padding}px`,
            minHeight: "100px",
          }}
        >
          {/* @ts-expect-error - Puck slot rendering */}
          {puck?.renderDropZone?.({ zone: "content" })}
        </section>
      ),
    },
  },
};

export default config;
