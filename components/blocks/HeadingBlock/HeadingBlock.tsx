type HeadingBlockProps = {
  title: string;
  level: "h1" | "h2" | "h3" | "h4";
  align: "left" | "center" | "right";
};

export function HeadingBlock({ title, level, align }: HeadingBlockProps) {
  const headingStyle = { margin: 0 };
  const containerStyle: React.CSSProperties = { padding: "16px 24px", textAlign: align };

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
}
