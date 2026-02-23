type TextProps = {
  content: string;
  fontSize: number;
  color: string;
  align: "left" | "center" | "right";
};

export function Text({ content, fontSize, color, align }: TextProps) {
  return (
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
  );
}
