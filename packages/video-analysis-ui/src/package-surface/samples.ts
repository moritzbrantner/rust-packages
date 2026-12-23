import { publicAssetUrl, type FileInputSample } from "@moritzbrantner/analysis-workbench";

export const COLMAP_TEST_VIDEO_PATH = "prototypes/web/video-analysis-web/public/samples/video/test-video.mp4";
export const COLMAP_TEST_VIDEO_URL = "/samples/video/test-video.mp4";
export const COLMAP_TEST_VIDEO_OUTPUT_DIR = ".external-test-tools/colmap-runs/test-video";
export const COLMAP_TEST_VIDEO_SETUP_COMMAND = "bun run setup:colmap-video";

export function colmapTestVideoSample(): FileInputSample {
  return {
    id: "colmap-test-video",
    label: "COLMAP Test Video",
    url: publicAssetUrl(COLMAP_TEST_VIDEO_URL),
    description: "Optional downloaded video for native COLMAP reconstruction.",
    missingHint: `Create it with ${COLMAP_TEST_VIDEO_SETUP_COMMAND}.`,
    patches: [
      { targetPath: ["videoPath"], value: COLMAP_TEST_VIDEO_PATH },
      { targetPath: ["videoUrl"], value: COLMAP_TEST_VIDEO_URL },
      { targetPath: ["outputDir"], value: COLMAP_TEST_VIDEO_OUTPUT_DIR },
    ],
  };
}
