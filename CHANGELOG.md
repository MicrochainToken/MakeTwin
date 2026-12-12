# Changelog

All notable changes are documented here. This project follows [Semantic Versioning](https://semver.org).

## [Unreleased]

### Fixed
- Restore the hosted demo to its pre-outline v1.2.0 appearance and click-to-name labels, independently of the released skill templates.

## [1.3.0] - 2026-12-10

### Added
- Click-to-outline component inspection with a name-first card and secondary model dimensions rounded to one decimal place.
- MIT license for project source code and documentation, with third-party notices retained.

### Changed
- Use the public `maketwin` install name, with an explicit legacy archive option.
- Improve responsive viewer layout, product titles, and readable touch controls.
- Add concise setup diagnostics, organized example output and a local viewing command.
- Share hosted demo runtime assets and remove redundant demo exports.
- Add Blender 5.2.2 integration coverage alongside 4.2 LTS.

## [1.2.0] - 2026-12-10

### Added
- Optional Docker setup with checksum-pinned Blender plus Python, Pillow, Poppler and Node.js, mounted inputs/outputs, and a local viewer service.
- Container regression, export and browser checks in CI.

### Changed
- Define normal-chat component revisions with recoverable delivery snapshots, stable IDs and explicit split/merge mappings.
- Clarify that material and texture regions can belong to one physical component.
- Review exported textures, component selection and material restoration in the browser; preserve existing surface geometry during finish-only revisions.

## [1.1.0] - 2026-12-08

### Added
- Updated branding, hosted live demos and click-to-name part labels in exported viewers.
- Caption/camera-only tours for stationary products, without invented physical joints or motion.
- Static-model viewer inspection and browser regressions for part picking and zero-animation models.

### Changed
- Review assembled proportions, negative spaces, shell continuity and distinctive features before adding hidden detail.
- Choose evidence-consistent product variants and functional/assembly explanations without requiring an engine-like mechanism.
- Generalize dense take-apart guidance while preserving the existing install ID and metadata contracts.

### Fixed
- Keep hosted live-demo assets out of the reusable skill ZIP; remove unused generated backup folders containing server paths.
- Pair custom model downloads with their matching metadata.
- Explain HEIC conversion when the default image decoder cannot read phone photos.
- Include GIF/TIFF drawings in contact sheets, composite transparent images on white, and report missing PDF tools explicitly.

## [1.0.1] - 2026-11-25

### Fixed
- Wrap download and playback controls on narrow screens so navigation remains accessible.
- Hide physical guide captions during display-only inspection and restore them on playback.
- Release archives include VERSION and a complete preview asset set under the stable skill install ID; exclude local inputs, output and Git history.
- Setup checks cover every viewer dependency and verify vendor module hashes.
- The synthetic mini-oven smoke run includes validated part semantics and authored take-apart metadata.
- Boolean regression expectations now respect Blender 4.2–4.4's EXACT solver while retaining volume and fallback checks.
- Full regression runs now include the camera export/render fixture and stop early when Blender is unavailable.
- Bundled Mapbox Earcut attribution is retained alongside the Three.js license.

### Added
- A separate Blender/browser integration workflow with saved test logs and screenshots.

### Documentation
- Add a runnable example, Linux setup guidance and Conventional Commit guidance.
- Align viewer/camera instructions with the shipped interface; remove deleted supervisor/broker assumptions and outdated release labels.
- Describe the illustrative preview and its partial validation status explicitly.

## [1.0.0] - 2026-11-24

First official release of MakeTwin. This version focuses on mechanical products; general product support is planned.

### Added
- Dark-mode "MakeTwin" browser viewer with take-apart, isolate, transparent context, section preview, and guided tour.
- Named-part Blender/glTF workflow with function, relationship, and evidence metadata (`parts.json`, `explorer.json`).
- Validation tooling: geometry/collision checker, metadata and explosion audits, delivery verification.
- Packaging scripts and regression suites.

### Changed
- Promoted from the `mechanical-explorer-test` preview; the installation ID `mechanical-explorer-test` is kept for compatibility.
- Removed the optional Codex-specific batch runner so the skill is provider-agnostic: it runs in any coding agent with file and shell access.
- Validation notes moved to `docs/VALIDATION.md`.

### Fixed
- Viewer controller test mock now supports the dark-mode panel lookup.
