# Dense exploded exhibits

Use when the user requests an all-component exploded view and allows approximate hidden construction. Keep observed, inferred and illustrative geometry distinct. This does not assert manufacturer part counts or service order. Establish assembled fidelity with [product fidelity](product-fidelity.md) before adding dense internals.

## Parts that justify their presence

Choose detail from the product and evidence; there is no component-count quota. Plan actual families such as enclosure panels, structural supports, functional modules, user-removable items, seals and fasteners. Some products have few separable parts. Do not invent gears, fluid circuits or electronic assemblies to fill space. Repeated genuine hardware can be separate; integrated fins, ribs and decorative details remain part of their parent component.

Separate rigid components at meaningful interfaces. Keep the exterior recognizable and any physical mechanism coherent. Approximate unseen construction only within scope and label it. Added illustrative parts can remain static when their actual motion is unknown. Save an early buildable baseline before multiplication. Never conceal checker failures or call unchecked geometry engineering-valid.

## Every modeled component separates in this mode

The schema supports one display group per exported part. In an all-component exhibit, use distinct groups with `parts: [part_id]`, stable semantic IDs and nonzero offsets, including the main housing. Physical parenting and display grouping serve different purposes. An assembly overview that moves whole modules is a different presentation, not a complete per-part explosion.

Choose deterministic lanes from assembly relationships: outer panels, functional modules, then nested components and hardware. Give adjacent parts distinct endpoints while preserving recognizable order and leaving the center understandable. Avoid a random spherical cloud. Fit both the complete layout and a selected subsystem in the viewport.

For example, a radial engine can use radial cylinder stations and axial drive layers; a layered enclosure can use panel-normal lanes and subsystem rows. These are layout examples, not required geometry. Stage outer covers first, then modules, then nested stacks, with overlapping intervals for continuous motion. These offsets are explanatory display transforms, not tested extraction paths. Restore all transforms exactly at slider zero and before playback.

## Presentation and verification

Show the assembled product, gradual separation, a useful subsystem/interface close-up, and reassembly. Explain the actual product function; do not require a crank, cylinder or moving mechanism. Keep the interactive viewer and guide controls. A baked guide explosion is optional: label it a display layout and keep it separate from physical `run_cycle` tracks/check claims. Review browser slider poses at 0, .25, .5, .75 and 1, then reset and replay. Save screenshots and identify inspected poses; Blender frames alone do not establish browser review.

After export run `scripts/audit_explosion.py --manifest model.manifest.json --explorer explorer.json --minimum 1 --out checks/explosion-audit.json`. This verifies count, exact coverage and per-part nonzero offsets; it does not prove visual spacing, collision freedom or CAD accuracy. Report modeled part count, moving part count, display-group count, evidence limits and remaining technical failures separately. Meaningful decomposition, function metadata and visual coherence decide quality; a high count alone does not.
