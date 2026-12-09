# Targeted edits and saved revisions

Use this workflow when a user asks to change an existing model. Feedback arrives
in normal agent chat. The static viewer helps the user point to a component by
name, location or screenshot; no viewer comment form, backend or ID-copy feature
is required. A supplied part ID is useful but optional.

## Resolve the request

Identify the supplied baseline delivery and the requested component using its
source, metadata and relevant original photos/manual pages. Establish whether the
supplied build source, saved Blender file and export represent the same revision,
using available hashes, check reports and review notes. If they disagree, preserve
them and resolve which is current before rebuilding from possibly stale source.
Resolve natural
language such as “the grip beside the right-hand pipe” against the model. Ask a
short clarification only when plausible alternatives would change the edit.
Do not ask for an ID the user cannot see, or imply the viewer can submit edits.
If only a GLB is supplied, establish what can be recovered from it; do not claim
the original build source or editable constraints are available.

State the intended change and the affected interfaces. Inspect parent/child
relationships, shared mesh data, dimensions, material datablocks, textures, joints and guide
references before editing. A change to a shared material can alter many parts;
make the affected mesh/material/texture data local when the user requested only one component. Include neighbouring
changes needed for fit or function and explain them. Seek clarification if a
necessary change would materially expand the user's request. Never freeze a
bad interface merely to claim that only one object changed.

## Preserve a recoverable baseline

Before overwriting source or generated files, preserve the complete current
delivery in a separate revision folder and create a new working revision. For
example, keep sibling folders `product/revisions/rev-001/` and `rev-002/`.
An existing active-output layout can stay in use if its baseline is saved outside
the folder being rebuilt. Exclude revision history itself when copying so snapshots
do not nest recursively. Do not delete earlier revisions to save space without
the user's agreement.

Retain the files that actually exist: `build.py`, companion source, editable
`.blend`, GLB and manifest, part/explorer metadata, viewer assets, textures,
checks, renders and review notes. Preserve referenced dependencies or use stable
paths to immutable inputs; avoid links to mutable files in the new revision.
A GLB alone is a viewing checkpoint, not a complete reproducible backup. Preserve
partial or failing baselines with their original status. If storage prevents a
complete snapshot, resolve that before overwriting the only recoverable copy.

## Edit and verify

Modify the build source and rebuild when that source is available. Preserve
unrelated geometry, placement, motion, materials and IDs. Keep the same ID when a
part's shape or finish changes. If evidence requires a physical split or merge,
record an old-to-new mapping and update metadata, guides, joints and explorer
references, camera targets and contact declarations together; never silently reuse
an old ID for a different component. For example, splitting `handle` into two
physical pieces can retire it in favor of `handle_outer` and `handle_inner`,
recording `handle -> [handle_outer, handle_inner]`. A merge records the inverse
relationship. Update all consumers; the mapping documents history and does not
automatically migrate existing files.
Document any inherited approximation that the requested edit does not resolve.

Review the target and affected neighbours against the evidence, then check the
assembled whole for unintended changes. Inspect the source diff and affected
shared parameters/materials. Existing model fingerprints can assist comparison,
but do not cover every texture, UV, shader or modifier change; a matching
fingerprint alone does not prove unrelated surfaces stayed unchanged.

During iteration, focus renders on the changed part and affected interfaces.
Before delivery, run the existing model checks on the new saved `.blend`, export
that revision, validate parts and explorer IDs, and verify delivery using the
existing workflow. Inspect affected motion/guide clips and record any visual or
browser checks not performed. Confirm that clicking different finishes of the
part still identifies the same component and that isolation/reset works.
A material-only edit still needs checks/export for the new saved revision; do
not reuse a previous revision's passing report or change its validation status.

In the new `REVIEW.md`, record the revision ID, baseline path, user's request,
changed parts/dependencies, any ID mapping, completed checks and remaining issues.
State the current delivery/viewer folder in chat so the user does not open an old
export accidentally. Keep the established time/usage and repair limits; a
revision request does not authorize extra unattended or paid model jobs. If work
stops, retain the prior delivery and label the new revision partial. To roll
back, select the previous complete delivery, including its matching metadata and
viewer, rather than mixing an older GLB with newer files.
