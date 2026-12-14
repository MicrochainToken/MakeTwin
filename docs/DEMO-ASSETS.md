# Hosted demo assets

The site keeps one browser runtime in `docs/livedemo/viewer/`. Product pages use
that runtime while keeping their GLBs, metadata and cameras beside each model.
The old watch image-folder URL redirects to the watch product page.

`docs/livedemo/VIEWER-BASELINE.json` records the source viewer commit and hashes
of the shared runtime and product pages. The pinned viewer uses the restored
layout with part outlines and the details card. Run:

```sh
python3 scripts/sync_demo_viewer.py --check
```

While a baseline is present, both normal and check mode verify its hashes and
leave the hosted files untouched. Template updates do not update the public
demo. A deliberate demo revision must update its baseline and pass
`tests/browser_demo.cjs`; removing the baseline resumes template synchronization.

CI checks that both product pages load, play, outline a selected part and show
its details below the guide dropdown. The browser needs no CDN or generation
backend.

Unused duplicate exports and review-render caches have been removed from the
current tree. The two demo GLBs remain local so the Pages site and offline clones
continue to work. Moving them to release assets requires publishing those assets
first and changing the model URLs together. No speculative download URL or Git
LFS pointer is committed. The installable skill ZIP already excludes hosted demos.

This cleanup reduces the checked-out files; old Git objects remain in repository
history. Reducing historical clone size would require a separately coordinated
history migration. No history rewrite is part of this change.
