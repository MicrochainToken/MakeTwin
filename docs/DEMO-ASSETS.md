# Hosted demo assets

The site keeps one browser runtime in `docs/livedemo/viewer/`. Product folders
contain their GLB, model metadata, cameras and review documents; their old page
URLs redirect to the shared runtime. The old watch image-folder URL also redirects.

After changing `templates/viewer/`, run:

```sh
python3 scripts/sync_demo_viewer.py
python3 scripts/sync_demo_viewer.py --check
```

CI checks synchronization and exercises both products at 1440, 800 and 375 pixels.
Product-specific authored layouts and camera directions remain beside each model.
The browser needs no CDN or generation backend.

Unused duplicate exports and review-render caches have been removed from the
current tree. The two demo GLBs remain local so the Pages site and offline clones
continue to work. Moving them to release assets requires publishing those assets
first and changing the model URLs together. No speculative download URL or Git
LFS pointer is committed. The installable skill ZIP already excludes hosted demos.

This cleanup reduces the checked-out files; old Git objects remain in repository
history. Reducing historical clone size would require a separately coordinated
history migration. No history rewrite is part of this change.
