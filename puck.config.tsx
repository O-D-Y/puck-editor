import type { Config } from "@puckeditor/core";
import { HeadingBlock } from "./components/blocks/HeadingBlock";
import { Text } from "./components/blocks/Text";
import { Image } from "./components/blocks/Image";
import { Button } from "./components/blocks/Button";
import { Section } from "./components/blocks/Section";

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
    sourceType: "upload" | "library" | "icon" | "shape";
    src: string;
    alt: string;
    width: number;
    height: number;
    objectFit: "cover" | "contain" | "fill" | "none";
    focalPointX: number;
    focalPointY: number;
    borderRadius: number;
    fillColor: string;
    strokeColor: string;
    strokeWidth: number;
    iconName: string;
    iconSize: number;
    shapeType: "circle" | "square" | "triangle" | "hexagon" | "star";
    shapeColor: string;
    shapeStrokeColor: string;
    shapeRotation: number;
    renderingModeOverride: "auto" | "raster" | "vector";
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
    HeadingBlock,
    Text,
    Image,
    Button,
    Section,
  },
};

export default config;
