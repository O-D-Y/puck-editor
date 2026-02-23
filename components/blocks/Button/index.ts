import type { ComponentConfig } from "@puckeditor/core";
import { Button as ButtonComponent } from "./Button";

export { Button as ButtonComponent } from "./Button";

type ButtonProps = {
  text: string;
  href: string;
  variant: "primary" | "secondary" | "outline";
  size: "small" | "medium" | "large";
};

export const Button: ComponentConfig<ButtonProps> = {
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
  render: ButtonComponent,
};
