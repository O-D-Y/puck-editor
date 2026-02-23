import type { ComponentConfig } from "@puckeditor/core";
import { Text as TextComponent } from "./Text";

export { Text as TextComponent } from "./Text";

type TextProps = {
  content: string;
  fontSize: number;
  color: string;
  align: "left" | "center" | "right";
};

export const Text: ComponentConfig<TextProps> = {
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
  render: TextComponent,
};
