# Hosted demo assets

The public demo intentionally uses the v1.2.0 viewer, before component outlines
and the responsive layout changes. Its original click-to-name labels remain.
The generated-delivery viewer in `templates/viewer/` is independent and retains
the features shipped in v1.3.0.

The site keeps one browser runtime in `docs/livedemo/viewer/`. Product pages use
that runtime while keeping their GLBs, metadata and cameras beside each model.
The old watch image-folder URL redirects to the watch product page.

`docs/livedemo/VIEWER-BASELINE.json` records the source release commit and hashes
of the restored runtime and product pages. Asset URLs and the shared picker
import are rebased, with separate cache keys for the restored assets. Run:

```sh
python3 scripts/sync_demo_viewer.py --check
```

While a baseline is present, both normal and check mode verify its hashes and
leave the hosted files untouched. Template updates do not update the public
demo. A deliberate demo revision must update its baseline and pass
`tests/browser_demo.cjs`; removing the baseline resumes template synchronization.

CI checks that both product pages load, play, identify parts with their original
name labels and never install outline or measurement-card overlays. The original
desktop layout is retained; newer responsive-layout guarantees apply to generated
deliveries, not this pinned demo. The browser needs no CDN or generation backend.

Unused duplicate exports and review-render caches have been removed from the
current tree. The two demo GLBs remain local so the Pages site and offline clones
continue to work. Moving them to release assets requires publishing those assets
first and changing the model URLs together. No speculative download URL or Git
LFS pointer is committed. The installable skill ZIP already excludes hosted demos.

This cleanup reduces the checked-out files; old Git objects remain in repository
history. Reducing historical clone size would require a separately coordinated
history migration. No history rewrite is part of this change.
