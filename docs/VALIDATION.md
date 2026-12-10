# Validation status

## v1.3.0 validation

Local validation on 2026-12-10 covers Blender 4.2.23 LTS and 5.2.2 LTS,
Python 3.11.2 with Pillow 13.0.0, Node.js 22.23.5 and native Chromium with
Playwright 1.65.1. Both Blender binaries ran through the x86-64 compatibility
runtime on ARM Linux. The pinned versions are also in the integration CI matrix;
both matrix jobs passed in [PR #5 integration CI](https://github.com/MicrochainToken/MakeTwin/actions/runs/48502021572) on candidate `3182d36`.

The full regression suite passed on both Blender versions, including geometry,
motion, normal/fast export, camera/render, Python and five Node suites. The
organized first-model output passed build/check/export and metadata audits.
Browser checks covered authored layout loading, display inspection, reset/replay,
part picking, static models and stationary normal/fast guides. Both hosted demos
were checked at 1440, 800 and 375 pixels for loading, product titles, horizontal
overflow, touch-sized downloads and separation of hints, controls and the model
canvas, without console/page errors or failed requests. Click-to-outline checks
on the mini oven and hosted engine also cover real raycast selection, largest
outer contour, camera tracking, unchanged source materials/transforms, clearing
and playback reset. At 1280, 375 and 320 pixels, the approved grey card aligns
with the guide dropdown, keeps the name larger than the model dimensions and
fits values rounded to at most one decimal place. These sizes describe generated
geometry, not independently verified physical measurements.

Canonical and legacy archive identities and every manifest hash are tested.
Legacy flat and organized delivery layouts retain source-revision validation;
organized reports take precedence and cannot silently fall back to old passing
reports. See [migration notes](MIGRATION.md).

These checks do not validate product fidelity, native macOS/Windows execution or
all Blender versions above 4.2. Docker configuration was updated for the renamed
archive and organized output. [PR #5 Docker CI](https://github.com/MicrochainToken/MakeTwin/actions/runs/48502021571)
passed on candidate `3182d36`, including a fresh build from the public ZIP,
regressions, persistent exports and browser selection. Docker is unavailable in
the local preparation environment. A user-reported Apple Silicon Docker Desktop
test predates the final outline integration; final native host behavior remains
unverified. Project source and documentation use the MIT license; third-party
notices are retained.

## v1.2.0 validation

This release adds optional Docker tooling and instructions for targeted component
edits, recoverable delivery snapshots and stable component identity across
multiple materials or textures. Revision history is maintained by the coding
agent following the instructions; there is no automatic history service or
viewer feedback backend. The native setup remains supported.

### Combined candidate checks

Local checks on 2026-12-10 passed a clean Python requirements install,
`doctor.py --agent --smoke`, skill frontmatter validation and the complete
`bash tests/run_tests.sh` suite: Blender geometry/motion, Boolean, collision-cache,
normal/fast-export and camera/render fixtures, 55 Python tests with no skips,
and all five Node suites. Chromium loaded the example's model, manifest and
authored layout without console/page errors or failed requests. Desktop/mobile
inspection, reset/replay, part picking, static models and caption/camera-only
normal/fast exports passed the browser fixtures.

The environment used Python 3.11.2, Pillow 13.0.0, Node.js 22.23.5,
Blender 4.2.23 LTS through the x86-64 compatibility runtime on ARM Linux,
and native Chromium 156 with Playwright 1.65.1. This is local native-tool
validation of the combined source, not a fresh Docker build or a host-platform
support matrix.

### Revision workflow trials

Synthetic mini-oven tests on 2026-12-09 exercised a finish-only edit, a handle
shape edit, a two-material component, a UV-textured component and rollback to
the original delivery. The five saved deliveries passed geometry and delivery
checks. Normal and fast GLB exports retained component identity; eight browser
cases passed without console/page errors or failed requests. The UV-textured
variant retained the original mesh triangles exactly. An earlier surface-distance
comparison also reported a residual for an unchanged self-control, so that
metric was rejected and is not acceptance evidence. These trials do not validate
every possible split/merge migration or shader workflow.

A real robot reconstruction from four 480 × 360 photos and a manual produced
76 parts and two clips. A subsequent front-bezel roughness edit preserved the
GLB geometry, textures, animation payload and component metadata; the material
isolation audit passed. Rollback restored all 87 baseline delivery files, with
their hashes independently rechecked after fetching. The model remains **partial**:
10 rest overlaps and 22 faceting warnings remain. Interactive browser review of
that product was not performed during generation. The run had two interrupted
agent attempts and a recovered monitoring failure; it is not an uninterrupted
reliability benchmark. These results support the bounded revision workflow,
not guaranteed reconstruction accuracy or collision-free geometry.

### Docker validation and limits

The combined Docker and revision candidate at `20ef1da` passed
[Docker integration](https://github.com/MicrochainToken/MakeTwin/actions/runs/48459623359),
[native Blender/browser integration](https://github.com/MicrochainToken/MakeTwin/actions/runs/48459623328)
and [standard CI](https://github.com/MicrochainToken/MakeTwin/actions/runs/48459623395)
on 2026-12-10. Container checks built from the public ZIP, verified
input/context isolation and output ownership, ran Blender/Python/Node fixtures,
exported the synthetic example, and exercised the container-served viewer.

Docker is unavailable in the release-preparation workspace. Apple Silicon
Docker emulation and Windows/WSL2 host integration remain unverified. No image
is published to a registry. The image supplies tools, not an agent or model
access, and the native installation remains available.

## v1.1.0 validation

Release checks on 2026-12-08 use Python 3.11.2, Pillow 13.0.0, Node.js
22.23.5, Blender 4.2.23 LTS and Chromium 156.0.8078.129 (Playwright 1.65.1).
Blender's Linux x86-64 binary runs through Rosetta on an ARM Linux container;
Chromium is native ARM Linux. This is not a native Windows or full platform matrix.

- Clean venv/requirements install and `doctor.py --agent --smoke`: passed.
- `bash tests/run_tests.sh`: passed the Blender geometry/motion, collision-cache,
  Boolean, normal/fast-export and camera/render fixtures; all 54 Python tests
  passed with no skips, and all five Node suites passed.
- Passive tray fixture: caption/camera-only `how_to_use` exports through both
  normal and fast paths with a seven-second timeline, no physical joints and no
  changing product transforms. Actual browser playback retains captions and duration.
- Chromium: synthetic oven loads its model, manifest and authored layout without
  console/page errors or failed requests. Separation at 0, .25, .5, .75 and 1,
  selection, isolation, section/context, reset/replay and mobile framing pass.
  Dedicated browser fixtures cover click-to-name labels, drag suppression, empty
  clicks, clear-glass picking, moving label anchors, section clipping and touch.
  A zero-animation model initializes inspection with hidden playback controls.
  Custom model names download their matching manifest.
- Image intake covers GIF/TIFF, transparent palettes, generated-sheet exclusion,
  missing PDF tools and an actionable HEIC-to-JPEG/PNG conversion failure. HEIC
  decoding is not included in the default requirements.

### Product trials and limits

Earlier compute trials used the generalized instructions. Their saved outputs
are useful evaluation cases, not accepted manufacturer reconstructions:

| Product | Parts | Geometry errors / warnings | Technical status |
| --- | ---: | ---: | --- |
| Coffee maker | 79 | 18 / 15 | Partial; original run ended without a delivery report. |
| Office chair | 45 | 10 / 1 | Partial; rest overlaps/coplanar findings remain. |
| Radial engine | 199 | 2 / 7 | Partial; rear pipe overlaps remain. |
| Caravan | 156 | 3 / 0 | Partial; seal and wheel-badge findings remain. |

On 2026-12-08, all four saved outputs passed part/layout coverage checks and
loaded in the current viewer with separation, playback reset and mobile layout,
without console/page errors or failed resource requests. These checks reused
saved geometry; they were not new model generations or fresh technical acceptance.
The caravan material revision preserves its geometry, IDs and animation while
adding transmitting glazing, subtle directional wood textures and metal finish
changes. Exported materials load in the browser; this does not prove exact
manufacturer material or dimensional fidelity.

The coffee-maker trial originally could not read CASE.md and instead used a
readable evidence file for its product checks, limiting that trial's workflow
coverage. Photo comparisons and trial reviews retain shape/clearance discrepancies.
General product fidelity remains unvalidated. The skill supports product-specific
visual reconstruction and honest partial delivery, not guaranteed engineering
accuracy. Source photos, manuals and generated trial models remain outside the
reusable skill package.

## v1.0.1 baseline

The deliverable is a named-part Blender/glTF model plus parts.json with functions,
evidence, assemblies, interfaces, attachments and supported movement. The viewer
demonstrates those assets. Approximate internals must be labeled; metadata/schema
checks do not certify physical or manufacturer accuracy.

The synthetic mini-oven has no product photos or manual. Its smoke command builds,
checks and exports the model and validates bundled part/take-apart metadata.
The bundled engine preview and docs/demo.gif are separate illustrative generated
assets; the engine manifest remains partial. See [provenance](../PROVENANCE.md).

## Release checks

Local release checks on 2026-11-25 used Python 3.11.2, Pillow 13.0.0, Node.js
22.23.5, Blender 4.2.23 LTS and Chromium 159.0.8154.6 (Playwright 1.65.1).
Blender's official Linux x86-64 build ran through Rosetta on an ARM Linux host;
this is not a native Linux or Windows version matrix.

- Clean venv/requirements installation and `doctor.py --smoke`: passed.
- Synthetic oven: 0 geometry errors, 0 warnings; 13 physical parts plus one
  illustrative indicator overlay. All 14 exported IDs pass part and take-apart
  validation. The export contains seven animation clips.
- `bash tests/run_tests.sh`: passed all Blender regression fixtures, camera
  build/check/export/render coverage, 48 Python tests with no skips, and all five
  Node suites. The camera fixture uses CPU Cycles to avoid software EEVEE overhead.
- Chromium: model.glb, manifest and explorer.json load successfully; no page or
  console errors or failed resource requests. Authored separation at 0, .25, .5,
  .75 and 1, selection/isolation/section, playback reset and mobile navigation
  are exercised. Desktop and 390-pixel mobile screenshots were reviewed.
- Release packaging: stable install root, VERSION, complete preview, required
  licenses, file hashes and README/SKILL relative links checked after extraction.

The normal GitHub unit job runs only the non-Blender subset. A separate
Blender/browser workflow (`.github/workflows/integration.yml` in a Git checkout) covers integration
checks and retains logs/screenshots; its hosted execution has not been claimed
from these local results. The release handoff retains local logs and screenshots
outside the source tree.

## Scope and limitations

Normal export preserves joint hierarchy. Fast transform export flattens rigid
mesh-node transforms; physical hierarchy stays in Blender and logical assemblies
in parts.json. It does not export mesh deformation/skinning. The checker caches
rigid BVHs and uses an AABB broad phase while retaining its collision tests and
authored samples. Sampled collision checks can miss containment and collisions
between samples; passing them is not continuous-clearance certification.

The 1.0.0 notes reported an older local 448-part comparison (1,321 errors, 58
warnings; 425.484 versus 90.950 seconds). The original benchmark artifacts are
not bundled, so those figures are historical context, not reproduced 1.0.1
release evidence. The executable collision-cache fixtures are part of the suite.

Geometry/motion checks, semantic coverage, display-layout validation and browser
interaction must be reported separately. The delivery checker validates revision
and render/export consistency; run validate_parts.py and audit_explosion.py as
well. Human fidelity and evidence review remain required. Native Windows and
other unlisted platform/version combinations are not certified by these checks.
