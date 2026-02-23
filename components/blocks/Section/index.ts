import type { ComponentConfig } from "@puckeditor/core";
import { Section as SectionComponent } from "./Section";

export { Section as SectionComponent } from "./Section";

type SectionProps = {
  backgroundColor: string;
  padding: number;
};

export const Section: ComponentConfig<SectionProps> = {
  fields: {
    backgroundColor: { type: "text" },
    padding: { type: "number" },
  },
  defaultProps: {
    backgroundColor: "#ffffff",
    padding: 48,
  },
  render: SectionComponent,
};
