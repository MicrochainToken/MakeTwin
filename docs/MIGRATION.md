# Install and delivery migration

These changes ship in v1.3.0. Earlier releases and existing installed skills remain available.

## Skill name

New archives contain `maketwin/`, with `name: maketwin` in SKILL.md. Extract it
into the agent's skill directory. Move the previous `mechanical-explorer-test/`
installation outside that directory first, so the agent does not discover two
copies. Keep a backup until the new installation passes `scripts/doctor.py`.
Existing output folders and Blender sources do not need a rename.

For an integration pinned to the old ID, build a compatibility archive:

```sh
python3 scripts/package_showcase.py --legacy-id --out ../maketwin-legacy.zip
```

Its folder name, frontmatter and package manifest all use the legacy ID. Do not
install the canonical and legacy archives together. No unsupported YAML aliases
are used. Historical changelog names remain unchanged.

## Output folders

New workflows request `export_glb.py --layout organized`. Primary artifacts
(`model.blend`, `model.glb`, its manifest, `parts.json`, `explorer.json`, source
and `REVIEW.md`) stay at the top level. Browser assets go in `viewer/`, reports
and logs in `checks/`, and renders in `renders/`. The root `index.html` opens the
viewer while preserving query parameters. Keep the entire folder together.

The exporter's default remains flat for existing scripts; `--layout flat` is
also explicit. `verify_delivery.py` accepts either layout and locates checks
in `checks/checks.json` first, then the legacy root. It still requires review
renders and checks bound to the exact Blender source and GLB bytes.

Use `python3 scripts/view.py /path/to/output` with either layout. It serves only
localhost and provides no feedback, history or model-generation backend.
