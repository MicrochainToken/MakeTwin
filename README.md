<div align="center">

<h4 align="center"><img src="assets/maketwin-logo.png" width="112" alt="MakeTwin logo" /><br /><img src="assets/maketwin-wordmark.svg" width="260" alt="MakeTwin" /></h4>

**Your digital product explorer.**

[![CI](https://github.com/MicrochainToken/MakeTwin/actions/workflows/ci.yml/badge.svg)](https://github.com/MicrochainToken/MakeTwin/actions/workflows/ci.yml) [![Version](https://img.shields.io/badge/version-1.3.0-green.svg)](CHANGELOG.md) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Blender](https://img.shields.io/badge/tested_Blender-4.2.23_%7C_5.2.2-orange.svg)](https://www.blender.org) [![Python](https://img.shields.io/badge/Python-3.10%2B-3776ab.svg)](requirements.txt) [![Viewer](https://img.shields.io/badge/viewer-Three.js-000000.svg)](https://threejs.org)

</div>

MakeTwin turns product photos and manuals into explorable digital twins, built with your own coding agent. Model appliances, furniture and other products, then refine individual components in normal chat. **Version 1.3.0 adds component outlines, a clearer viewer and simpler setup.**

<h2 align="center">
  <a href="https://microchaintoken.github.io/MakeTwin/livedemo/">Try the live demo</a>
</h2>

<p align="center"><img src="docs/demo.gif" width="720" alt="MakeTwin demo: a guided take-apart tour of a radial engine"></p>

## Quick start

1. Install the [native tools](#setup), or use the optional [Docker setup](docs/DOCKER.md).
2. Build the bundled example: `python3 scripts/doctor.py --smoke --out ../maketwin-example`.
3. Run `python3 scripts/view.py ../maketwin-example`, then open http://127.0.0.1:8000.

To model your own product, open the skill in your coding agent and provide photos,
a manual if available, and a separate output folder. See [your first model](#make-your-first-model).

## What you get

- **Named, reusable parts**: a Blender model and GLB where every part has an ID, a function, and relationships to its neighbours.
- **A browser viewer**: take apart, isolate, see through, and cut sections of the model, with a guided tour.
- **Honest evidence labels**: details are tagged observed, inferred, or illustrative, and checks report what passed and what did not.

The skill's install name is `maketwin`. Existing `mechanical-explorer-test` installations keep working; see [migration notes](docs/MIGRATION.md) before replacing one.

## Setup

**Optional Docker setup:** Follow the [Docker guide](docs/DOCKER.md) to run the tools and
bundled example without installing Blender, Python or Poppler on your computer.
Your coding agent runs on the host with its existing model access. The native
setup remains available below.

| Tool | When you need it |
| --- | --- |
| Blender 4.2+ | Geometry, animation, rendering, and GLB export. See [tested versions](docs/VALIDATION.md). |
| Python 3.10+ | Setup, image preparation, metadata checks, and the local viewer server. |
| Pillow | Preparing product photos; included in `requirements.txt`. |
| Poppler | Reading PDF manuals: `pdftoppm`, `pdftotext`, and `pdfinfo`. |
| A coding agent with file and shell access | Reading the skill and authoring the model. It uses your own model access. |

Install Blender from [blender.org](https://www.blender.org/download/) and put it on PATH (or set `BLENDER` below). On Debian/Ubuntu, install `python3-venv` if `python3 -m venv` reports missing ensurepip.

From this folder, on macOS/Linux:

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 scripts/doctor.py
```

<details>
<summary>Windows setup</summary>

Use PowerShell from this folder. These commands do not require activating the environment:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts\doctor.py
```

Install Poppler separately if you supply a PDF. Add Blender to PATH or set `BLENDER` to its executable. Shell-based build/test commands also need Bash, such as Git Bash. Native Windows execution has not been validated locally.

</details>

<details>
<summary>Blender is installed but the check cannot find it</summary>

On macOS:

```sh
export BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
python3 scripts/doctor.py
```

On Linux, use the path to your Blender executable. On Windows PowerShell, use `$env:BLENDER = "C:\path\to\blender.exe"`.

</details>

Install Poppler with your operating system’s package manager; on macOS, `brew install poppler`. `doctor.py` prints a short checklist and makes no model/provider calls. Use `--json` for the complete machine-readable result, or `--report FILE` to save it. Node.js 22+ is needed for the viewer regression tests. Poppler and Node.js are not needed to open a finished viewer.

## Try the bundled example

From this skill folder after setup, choose a new empty output directory:

```sh
python3 scripts/doctor.py --smoke --out ../maketwin-example
python3 scripts/view.py ../maketwin-example
```

Open http://127.0.0.1:8000. The smoke run builds, checks and exports the synthetic
mini oven, copies the complete viewer, and validates its bundled `parts.json` and
`explorer.json`. It needs Blender but makes no model calls. The oven is a deterministic tooling example; see [limitations](#limitations).

Smoke output does not include review renders or a human acceptance report. For
agent-generated deliveries, follow SKILL.md's full render/review workflow. To
rebuild the copied example source, set `MAKETWIN_SKILL_DIR` to this skill folder
and run `scripts/blender.sh -b --python ../maketwin-example/build.py -- --out ../maketwin-example/model.blend`.

## Make your first model

Use a separate product folder for inputs and generated files. Supply photos from several angles, close-ups of important interfaces, and any available manual or dimensions. You can start with photos alone, or ask the agent for a product-specific photo guide first.

Export HEIC phone photos to JPEG or PNG before intake; the default installation does not include a HEIC decoder. GIF and TIFF inputs use their first frame/page, so supply additional relevant frames separately.

Open this folder in your coding agent and ask:

```text
Read SKILL.md. Model the product shown in /path/to/product/photos.
Use /path/to/product/manual.pdf if available, and save the result in
/path/to/product/output.

Create separate named parts, a reusable Blender model and GLB, and parts.json
with functions, assemblies, interfaces, evidence, and supported movement.
Keep the exterior recognizable. Use meaningful detail, label uncertain internals,
and include a short How it works demo in the supplied viewer.
Run the checks and include remaining findings in REVIEW.md.
```

Use any coding agent with file and shell access. MakeTwin makes no model or provider calls of its own; usage is whatever your agent bills.

## Refine an existing model

Describe changes to your agent in normal chat. You can click a component in the
viewer to outline its outer shape and see its name, or supply a screenshot; a
part ID is optional. The smaller Model size values are generated-model dimensions,
rounded to one decimal place, not verified real-world measurements. Ask the
agent to revise the current delivery using the [revision workflow](reference/model-revisions.md),
preserve the previous version and report which output folder contains the update.

## Open and share the output

In the generated output folder:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Use **Play full tour**, **Take apart**, **Isolate**, **Transparent context**, and the separation slider. The section preview is an uncapped visual cut.

New agent deliveries use `export_glb.py --layout organized`; legacy flat exports remain supported. Keep primary model/metadata/source files at the top level, tool reports in `checks/`, and review images in `renders/`.

Share the complete output folder, including `model.glb`, its manifest, `parts.json`, `explorer.json`, and all viewer assets. Opening only the HTML file or sharing only the GLB will not provide the complete viewer experience. The `.blend` and `.glb` can also be opened independently in compatible desktop tools.

| Output | Contents |
| --- | --- |
| `model.blend` | Editable parts, physical hierarchy, and pivots. |
| `model.glb` + `model.manifest.json` | Portable geometry, named animation clips, and export metadata. |
| `parts.json` | Part IDs, functions, assemblies, attachments, interfaces, evidence, and movement. |
| `explorer.json` | Staged display offsets and selection groups. |
| `build.py` | Rebuildable scene source; retain referenced helpers or companion source files. |
| `viewer/` | Portable browser assets; open through the root entry point or `scripts/view.py`. |
| `checks/` | Geometry/metadata reports and tool logs. |
| `REVIEW.md`, `renders/` | Assumptions, review images, and remaining problems. |

## Metadata other tools can use

IDs match the exported parts. A record can explain that a filter removes debris, that a screw fastens a particular cover, or that a shaft rotates about a declared axis. Unsupported movement stays unknown.

See the [part metadata contract](reference/reusable-parts.md) for the schema and [take-apart contract](reference/take-apart.md) for display groups. These files let other agents address the model without depending on this viewer.

## Limitations

General product fidelity is not yet validated. Review each delivery before relying on its dimensions or function. There is no component-count target. Model detail should explain a function or a visible interface. Hidden construction can be inferred when useful, with explicit evidence labels. Unknown specifications and performance numbers must stay unknown.

An exploded display is an inspection arrangement, not automatically a physically valid service procedure. Passing metadata validation establishes ID/schema consistency; it does not certify the model’s geometry or function. The workflow preserves failed checks and partial status. See [validation notes](docs/VALIDATION.md) for implementation evidence and known limitations.

## Developer tools

<details>
<summary>Check a generated model and its metadata</summary>

Run from this skill folder, replacing the output path:

```sh
python3 scripts/validate_parts.py --manifest /path/to/output/model.manifest.json --parts /path/to/output/parts.json --out /path/to/output/checks/parts-audit.json
python3 scripts/audit_explosion.py --manifest /path/to/output/model.manifest.json --explorer /path/to/output/explorer.json --minimum 1 --out /path/to/output/checks/explosion-audit.json
python3 scripts/verify_delivery.py /path/to/output --report /path/to/output/checks/delivery-report.json
```

The Blender geometry checker and exporters are documented in [SKILL.md](SKILL.md). Normal export preserves joint hierarchy. `--fast-transform-export` is available for dense rigid-transform animations; it flattens GLB mesh nodes while the Blender source and metadata retain assembly meaning. It does not export animated mesh deformation.

</details>

<details>
<summary>Run regressions or package the skill</summary>

Choose a new output directory/file:

```sh
bash tests/run_tests.sh ./test-output
python3 scripts/package_showcase.py --out ./maketwin-1.3.0.zip
```

These commands make no model calls. The suite includes Blender fixtures, export guards, metadata checks, and viewer tests. The ZIP uses the `maketwin/` root (`--legacy-id` retains the previous install name) and includes VERSION, documentation, examples, tests, the portable viewer and its bundled preview. It excludes local inputs, outputs, caches and Git history.

</details>

Retain the bundled [Three.js license](templates/viewer/THREE-LICENSE.txt), the embedded [Earcut license](templates/viewer/EARCUT-LICENSE.txt), and vendor source records when distributing the viewer. Runtime origins and attribution are recorded in [PROVENANCE.md](PROVENANCE.md).

## Repository layout

| Path | Purpose |
| --- | --- |
| `SKILL.md` | The agent skill: workflow instructions. |
| `reference/` | Modeling, mechanism, take-apart, and metadata guides. |
| `scripts/` | Blender build/check/export tools, validators, and packaging tools. |
| `templates/viewer/` | The browser viewer and a bundled sample model. |
| `examples/` | Small reference builds. |
| `tests/` | Regression suites; run `bash tests/run_tests.sh`. |
| `docs/VALIDATION.md` | Validation evidence and known limitations. |
| `docs/MIGRATION.md` | Install-name and output-layout compatibility. |
| `docs/DEMO-ASSETS.md` | Shared demo maintenance and asset-storage policy. |
| `assets/` | Logo and README images. |

## Release highlights

| Version | Highlights |
| --- | --- |
| **1.0.0** | Initial workflow for mechanical products, named Blender/glTF parts and an interactive viewer. |
| **1.1.0** | Broader product modeling, stationary-product tours and click-to-name component identification. |
| **1.2.0** | Optional Docker setup and targeted component revisions with recoverable snapshots. |
| **1.3.0** | Component outlines, responsive viewer layouts, simpler setup and MIT licensing. |

See [CHANGELOG.md](CHANGELOG.md) for detailed changes and unreleased improvements.

## Versioning and changes

Releases follow [Semantic Versioning](https://semver.org); the current version is in [`VERSION`](VERSION) and changes are listed in the [changelog](CHANGELOG.md). See [CONTRIBUTING.md](CONTRIBUTING.md) to propose changes.

MakeTwin's source code and documentation are licensed under the [MIT License](LICENSE). Bundled third-party libraries retain their own licenses and notices (see above).
