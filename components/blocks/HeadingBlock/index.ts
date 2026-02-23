import type { ComponentConfig } from "@puckeditor/core";
import { HeadingBlock as HeadingBlockComponent } from "./HeadingBlock";

export { HeadingBlock as HeadingBlockComponent } from "./HeadingBlock";

type HeadingBlockProps = {
  title: string;
  level: "h1" | "h2" | "h3" | "h4";
  align: "left" | "center" | "right";
};

export const HeadingBlock: ComponentConfig<HeadingBlockProps> = {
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
  render: HeadingBlockComponent,
};
