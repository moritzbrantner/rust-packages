import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { PackageSurfaceWorkbench, type PackageAppConfig, type SurfaceResponse } from "./index";

const operationResponse: SurfaceResponse = {
  operation: "demo.run",
  value: {
    ok: true,
    count: 1,
    title: "Demo result",
    message: "Demo operation completed.",
    summary: { count: 1 },
  },
  diagnostics: [{ code: "demo", message: "diagnostic" }],
  artifacts: [{ id: "artifact-1" }],
};

function config(overrides: Partial<PackageAppConfig> = {}): PackageAppConfig {
  return {
    library: "demo-package",
    title: "Demo Package",
    description: "Demo package workbench.",
    domain: "text",
    wasm: {
      init: vi.fn(async () => undefined),
      packageSurface: vi.fn(() => ({
        library: "demo-package",
        version: "0.1.0",
        capabilities: {},
        operations: [
          {
            id: "demo.run",
            name: "Run demo",
            description: "Runs the demo operation.",
            inputSchema: {},
            outputSchema: {},
            exampleRequest: { text: "hello" },
            wasmSupported: true,
            serverSupported: true,
          },
        ],
      })),
      runOperation: vi.fn(async () => operationResponse),
    },
    server: {
      scopedRoute: "/api/rust/packages/demo-package",
      standaloneRoute: "",
    },
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
  vi.restoreAllMocks();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/health")) {
        return jsonResponse({ ok: true, package: "demo-package-server", library: "demo-package" });
      }
      if (url.endsWith("/api/package")) {
        return jsonResponse({
          library: "demo-package",
          version: "0.1.0",
          operations: [
            {
              id: "demo.run",
              name: "Run demo",
              description: "Runs the demo operation.",
              exampleRequest: { text: "server", includeNearDuplicates: true },
              wasmSupported: true,
              serverSupported: true,
            },
          ],
        });
      }
      if (url.endsWith("/api/models")) {
        return jsonResponse([
          {
            id: "large-model",
            label: "Large model",
            task: "demo",
            runtime: "onnx",
            supported: false,
            fallback: "small-model",
            note: "Requires optional runtime.",
          },
        ]);
      }
      if (url.endsWith("/api/run")) {
        return jsonResponse(operationResponse);
      }
      if (url.endsWith(".webm") || url.endsWith(".mp4")) {
        const type = url.endsWith(".mp4") ? "video/mp4" : "video/webm";
        return new Response(new Blob(["sample video"], { type }), {
          status: 200,
          headers: { "content-type": type },
        });
      }
      return new Response("not found", { status: 404 });
    }),
  );
});

afterEach(() => cleanup());

describe("PackageSurfaceWorkbench", () => {
  test("loads bundled video samples into the request form", async () => {
    render(<PackageSurfaceWorkbench config={config({ domain: "video" })} />);

    await screen.findByDisplayValue(/hello|server/);
    expect(await screen.findByRole("button", { name: "Test Pattern" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Color Bars" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Moving Box" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "COLMAP Test Video" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Test Pattern" }));

    const editor = (await screen.findByDisplayValue(/data:video\/webm/)) as HTMLTextAreaElement;
    expect(editor.value).toContain("data:video/webm");
  });

  test("loads COLMAP sample patches and preview data into the request form", async () => {
    render(<PackageSurfaceWorkbench config={config({ domain: "video" })} />);

    await screen.findByDisplayValue(/hello|server/);
    fireEvent.click(screen.getByRole("button", { name: "COLMAP Test Video" }));

    await waitFor(() => {
      const editors = screen.getAllByDisplayValue(/test-video\.mp4/) as HTMLTextAreaElement[];
      expect(editors.some((editor) => editor.value.includes("prototypes/web/video-analysis-web/public/samples/video/test-video.mp4"))).toBe(true);
    });
    expect(
      (screen.getAllByDisplayValue(/\/samples\/video\/test-video\.mp4/) as HTMLTextAreaElement[]).some((editor) =>
        editor.value.includes("/samples/video/test-video.mp4"),
      ),
    ).toBe(true);
    expect((screen.getByDisplayValue(/\.external-test-tools\/colmap-runs\/test-video/) as HTMLTextAreaElement).value).toContain(
      ".external-test-tools/colmap-runs/test-video",
    );
    expect(((await screen.findByDisplayValue(/data:video\/mp4/)) as HTMLTextAreaElement).value).toContain("data:video/mp4");
  });

  test("shows setup guidance when the optional COLMAP sample is missing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("/health")) {
          return jsonResponse({ ok: true, package: "demo-package-server", library: "demo-package" });
        }
        if (url.endsWith("/api/package")) {
          return jsonResponse({
            library: "demo-package",
            version: "0.1.0",
            operations: [
              {
                id: "demo.run",
                name: "Run demo",
                description: "Runs the demo operation.",
                exampleRequest: { text: "server" },
                wasmSupported: true,
                serverSupported: true,
              },
            ],
          });
        }
        if (url.endsWith("/api/models")) {
          return jsonResponse([]);
        }
        if (url.endsWith(".mp4")) {
          return new Response("missing", { status: 404 });
        }
        return new Response("not found", { status: 404 });
      }),
    );
    render(<PackageSurfaceWorkbench config={config({ domain: "video" })} />);

    await screen.findByDisplayValue(/hello|server/);
    fireEvent.click(screen.getByRole("button", { name: "COLMAP Test Video" }));

    expect(await screen.findByText(/bun run setup:colmap-video/)).toBeTruthy();
    await waitFor(() => {
      const editors = screen.getAllByDisplayValue(/test-video\.mp4/) as HTMLTextAreaElement[];
      expect(editors.some((editor) => editor.value.includes("test-video.mp4"))).toBe(true);
    });
  });
});

function jsonResponse(value: unknown): Response {
  return new Response(JSON.stringify(value), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
