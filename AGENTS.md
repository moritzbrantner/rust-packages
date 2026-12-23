# Agent instructions

Rust-first multimodal analysis workspace (video, audio, image, text, vector, data, math, animation, 3D, ComfyUI interoperability). The Rust crates must stay composable, testable and usable from the frontend packages; prototypes, generated output and runtime concerns must not leak into core crates. Read `CONTEXT.md` and the decisions in `docs/adr/` before domain work ([domain context](docs/agents/domain.md)).

## Where code belongs

- `crates/`: reusable library logic without app or runtime concerns. Put heavy or optional integrations behind features, and keep third-party types out of public APIs unless that is the crate's purpose.
- `src/lib.rs`: the root `video-analysis` facade. Keep its exports deliberate; no app logic.
- `tests/`: cross-crate behaviour and public API tests, with small intentional fixtures. Refresh a fixture only when the requested behaviour requires it.
- `packages/`: reusable frontend packages. `packages/*-wasm/pkg/` and `packages/video-analysis-ui/dist/` are build output (`bun run ui:build`). The operation workbench of the `*-app` packages comes from `platform-packages`, pinned in the `catalog` of the root `package.json`.
- `prototypes/`: runnable experiments, including the web app in `prototypes/web/video-analysis-web`. They exercise package surfaces and do not define crate architecture.
- `references/pyscenedetect/` and `vendor/whisper.cpp/`: read-only unless the task targets them. References define expected behaviour; they are never runtime dependencies.
- `use-case-output/`: small reviewed report snapshots only.

Check workspace membership, features and dependencies with `cargo metadata --no-deps`.

## Checks

Setup: `rustup target add wasm32-unknown-unknown`, `cargo install wasm-pack --locked --version 0.14.0`, `bun install`.

Run the narrowest check that proves the change, and repair failures without weakening expected behaviour.

| Change | Check |
| --- | --- |
| One crate | `cargo check -p <crate>` and `cargo test -p <crate>`; more when a public API or shared utility changes |
| Workspace dependencies or features | `cargo check --workspace`, `bun run lint`, then `python3 scripts/generate_dependency_chart.py` |
| Frontend package | that package's checks, then `bun run test` and `bun run lint` |
| WASM | the Rust crate, its wasm-pack build and the packages that use it |
| Routing, bundling, browser behaviour, large or cross-surface change | `scripts/check-preflight.sh` |
| Repository boundaries or release tooling | the [repository split checks](CONTRIBUTING.md#repository-split-checks) |
| Documentation only | `bun run snapshot:check` when a generated snapshot is involved |
| Release handoff or external tools | `scripts/check.sh` |

- `scripts/check-fast.sh` is the changed-aware gate for daily work. It skips browser tests, production builds and benchmarks; widen it with `CHECK_FAST_SCOPE=workspace`, `CHECK_FAST_FRONTEND=all` or `CHECK_FAST_PROGRESS=all`.
- `scripts/check-e2e.sh` needs local tools from `scripts/setup_e2e_external_tools.sh fast`. `scripts/check-e2e-slow.sh` is for dedicated radiance/Nerfstudio runners. Features named `external-tests` need real tools, models or network access.
- Benchmarks run only through `bun run bench` or `performance-ci`. Do not add them, large media or models to the default gate.
- For large changes, store the preflight evidence for the exact head before handoff. The hosted `merge-ready` check must pass before merge.

## Generated files

Do not edit or commit build output, caches, reports or local app data. `bun run hygiene:generated` finds tracked ones; its exceptions are in `scripts/generated_artifacts.allow`. Reviewed documentation snapshots are listed in `scripts/generated_snapshots.allow` and must pass `bun run snapshot:check`.

## Dependencies

Look for an existing crate or package first. Declare shared Rust dependencies at workspace level, avoid duplicate versions, and say why a new heavy dependency is needed. Resolve a conflict in this order: adapter boundary, feature gate, replacement, small internal implementation, larger architecture change. Map what depends on the crate before the last three. Do not add a frontend dependency to a package only for a prototype's convenience.

## Handoff and release

- Keep pull requests to one purpose. Split dependency changes from behaviour, public API from UI integration, and refactoring from features.
- When comparing with a reference implementation, report the input, the behaviour on both sides, and the gaps or deliberate differences.
- Publish only the exact packages and versions a release issue and validated manifest authorize: [release checklist](docs/RELEASE_CHECKLIST.md), [agent-driven releases](docs/AGENT_DRIVEN_RELEASES.md). `scripts/release_preflight.py` validates and prints the order; it never publishes.
- "Apply the Crate Surface Audit Protocol to `<crate>`" means [this protocol](docs/CRATE_SURFACE_AUDIT_PROTOCOL.md), one crate at a time.

## Shared conventions

`conventions.json` selects this repository's modules from
[`coding-agent-conventions`](https://github.com/moritzbrantner/coding-agent-conventions).
No copy is kept here: read the current rules that cover your change at the source,
or list them with `coding-tooling conventions resolve`. This file wins where they
conflict.
