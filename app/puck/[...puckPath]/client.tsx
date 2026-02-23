"use client";

import type { Data } from "@puckeditor/core";
import config from "../../../puck.config";
import { DualModeEditor } from "../../../components/editor/DualModeEditor";

export function Client({ path, data }: { path: string; data: Partial<Data> }) {
  return (
    <DualModeEditor
      config={config}
      data={data}
      onPublish={async (data) => {
        await fetch("/puck/api", {
          method: "post",
          body: JSON.stringify({ data, path }),
        });
      }}
    />
  );
}
