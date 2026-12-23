import {
  PackageSurfaceWorkbench as AnalysisWorkbench,
  type PackageAppConfig,
} from "@moritzbrantner/analysis-workbench";
import { useMemo } from "react";

import { colmapTestVideoSample } from "./samples";

export * from "@moritzbrantner/analysis-workbench";
export * from "./samples";

/** The shared workbench plus the COLMAP sample video, which only this repository can create. */
export function PackageSurfaceWorkbench({ config }: { config: PackageAppConfig }) {
  const configWithSamples = useMemo(
    () => ({ ...config, videoSamples: [colmapTestVideoSample(), ...(config.videoSamples ?? [])] }),
    [config],
  );
  return <AnalysisWorkbench config={configWithSamples} />;
}
