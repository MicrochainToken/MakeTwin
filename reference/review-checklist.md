# Review checklist

Use it after every render pass (`renders/views.png` and `renders/clip-*.png`), comparing side by side with the reference photos. Write findings in `REVIEW.md` as **important** (anyone would notice), **minor** (only a close look shows it) or **ok**. Fix important findings first, largest first.

## 1. Proportions and silhouette (most important)
- [ ] Overall width : depth : height matches the photos.
- [ ] Main features sit in the right place (door edge, control panel, display, handle).
- [ ] The outline in front and side views matches: which corners are rounded, which faces slope or curve.
- [ ] Nothing is missing that is visible in the photos at normal viewing distance.
- [ ] Working clearances and other negative spaces match the evidence, not just overall bounds.
- [ ] The assembled shell closes around internals; profile transitions, recesses and deck/panel junctions match front, side and rear evidence. Genuine openings remain open.
- [ ] Distinctive handles, loops, outlets, guides, supports and selector profiles are checked against close-ups where present; mark unsupported or unseen features unverified.
- [ ] Variant-specific or optional accessories are included only for the chosen configuration.

## 2. Parts and construction
- [ ] Every separate real part is a separate object, and the seams between them are visible as thin gaps. Finish/texture boundaries do not invent extra components; shared materials do not merge real parts.
- [ ] Edges are rounded like the real product (no knife-sharp 90° edges).
- [ ] Curved surfaces look smooth at the closest view: no facets on round knobs, handles or bodies.
- [ ] No flicker or stripes where two surfaces meet (`zfight` is clean).
- [ ] Details have depth: vents are cut in, buttons stand proud, screens sit behind glass.

## 3. Materials
- [ ] Each part's colour and gloss matches the photo (see `materials.md`).
- [ ] Metal parts look metallic, plastic does not.
- [ ] Glazing transmission, tint and printed regions match the evidence; texture scale and grain/brush direction follow construction. Check texture loading and appearance in the exported browser viewer.
- [ ] Clicking different material regions of one component identifies the same part; isolate, take-apart and reset preserve that identity and restore its materials.
- [ ] Finish-only changes preserve the existing surface, including bevels; new face boundaries do not silently alter non-planar geometry.
- [ ] No pure-black or pure-white surfaces, no mirror-perfect plastic.

## 4. Motion (per clip sheet: chronological phases and midpoints)
- [ ] Each part moves about the right pivot: a hinged door stays attached at its hinge edge.
- [ ] Direction is right (doors open outwards, buttons go in).
- [ ] The end pose is believable (door opening angle, drawer travel).
- [ ] Nothing passes through anything (`motion_collision` is clean).
- [ ] If an evidence-supported `power_on` clip exists, its lights visibly change.
- [ ] Prerequisites are inside the same clip and remain held while later steps move.
- [ ] Enclosed parts exit through an opening before moving sideways; fixed details ride with their parent.
- [ ] `explode` has been checked too; all exported clips have actual sheet files.

## 5. Delivery
- [ ] `check_model.py`: 0 errors; every warning fixed or explained in `PLAN.md`.
- [ ] GLB opens in `templates/viewer/index.html` and every clip plays and reverses.
- [ ] Assumptions and known limitations are listed for the user. For a revision, preserve the baseline, identify the current delivery and record changed IDs and any ID mapping in `REVIEW.md`.
- [ ] Optional parts are registered and included, or genuinely omitted from the export; zero scale is not an omission.

## Common problems and fixes

| You see | Likely cause | Fix |
|---|---|---|
| Model looks like a toy | sharp edges, uniform colours | bevel everything; add seams and two-tone finishes |
| Looks like plastic when it should be metal | metallic 0 or high roughness | metal preset, roughness 0.2–0.4 |
| Stripes or flicker on a face | coplanar surfaces | `core.gap()` offset |
| Round part looks polygonal | too few segments or flat shading | more segments, `core.smooth` |
| Door detaches when opening | pivot not on the hinge line | move the pivot to the fixed edge |
| Door swings into the body | axis sign wrong | flip the axis (see `animations.md`) |
| Glass looks like a grey sheet | nothing behind it, or it is opaque | cut an opening behind it; use the glass preset |
