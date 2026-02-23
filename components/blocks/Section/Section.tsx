type SectionProps = {
  backgroundColor: string;
  padding: number;
  puck?: {
    renderDropZone?: (props: { zone: string }) => React.ReactNode;
  };
};

export function Section({ backgroundColor, padding, puck }: SectionProps) {
  return (
    <section
      style={{
        backgroundColor,
        padding: `${padding}px`,
        minHeight: "100px",
      }}
    >
      {puck?.renderDropZone?.({ zone: "content" })}
    </section>
  );
}
