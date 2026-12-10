"""Replace delivery assets atomically, even when a previous copy was read-only."""
import os
from pathlib import Path
import tempfile


VIEWER_DIR = Path(__file__).resolve().parents[1] / "templates/viewer"
PREVIEW_FILES = frozenset({"model.glb", "model.manifest.json", "explorer.json", "explosion-audit.json"})

REQUIRED_VIEWER_FILES = (
    'EARCUT-LICENSE.txt',
    'THREE-LICENSE.txt',
    'camera-director.js',
    'camera-views.json',
    'explorer-controller.js',
    'explorer-state.js',
    'explorer.css',
    'guide-core.js',
    'guide-player.js',
    'guide.css',
    'index.html',
    'maketwin-logo.png',
    'maketwin.css',
    'part-picker.js',
    'part-selection.js',
    'reference-ui.css',
    'showcase-state.js',
    'vendor-build-three.module.js',
    'vendor-examples-jsm-controls-OrbitControls.js',
    'vendor-examples-jsm-environments-RoomEnvironment.js',
    'vendor-examples-jsm-loaders-GLTFLoader.js',
    'vendor-examples-jsm-utils-BufferGeometryUtils.js',
    'vendor-sources.json',
)

def viewer_assets():
    """Return the portable viewer files shared by all product deliveries."""
    return sorted(path for path in VIEWER_DIR.iterdir()
                  if path.is_file() and not path.name.startswith(".") and path.name not in PREVIEW_FILES)


def copy_asset(source, target):
    source, target = Path(source), Path(target)
    if source.is_symlink() or target.is_symlink():
        raise ValueError('Delivery assets must not be symlinks')
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix='.asset-', dir=target.parent)
    tmp = Path(name)
    try:
        with os.fdopen(fd, 'wb') as out:
            out.write(source.read_bytes())
        tmp.chmod(0o644)
        tmp.replace(target)
    finally:
        tmp.unlink(missing_ok=True)
    return target


def report_path(project, name="checks.json"):
    """Prefer organized reports, while accepting legacy flat deliveries."""
    project = Path(project)
    organized = project / "checks" / name
    return organized if organized.is_file() else project / name


def viewer_path(project):
    project = Path(project)
    return project / "viewer" if (project / "viewer/index.html").is_file() else project


def organize_delivery(project, model="model.glb"):
    """Install an organized viewer without moving product data or arbitrary files.

    Legacy exports remain supported. This helper owns only known viewer assets;
    it never guesses which companion source files belong to a build.
    """
    import json
    project = Path(project)
    target = project / "viewer"
    for asset in viewer_assets():
        source = project / asset.name if asset.name == 'camera-views.json' and (project / asset.name).is_file() else asset
        copy_asset(source, target / asset.name)
    page = target / "index.html"
    page.write_text(page.read_text().replace("params.get('model') || 'model.glb'",
                    "params.get('model') || " + json.dumps("../" + model)))
    # A root entry point preserves bookmarked delivery URLs and query options.
    entry = project / "index.html"
    entry.write_text('<!doctype html><html lang="en"><meta charset="utf-8">'
                     '<title>MakeTwin explorer</title><script>'
                     'const target=new URL("viewer/",location.href);target.search=location.search;'
                     'for(const key of ["model","metadata"]){const value=target.searchParams.get(key);'
                     'if(value)target.searchParams.set(key,new URL(value,location.href).href);}'
                     'location.replace(target.href + location.hash);'
                     '</script><a href="viewer/">Open product explorer</a></html>\n')
    # Remove only exact copies installed by a prior flat export, never custom files.
    for asset in viewer_assets():
        old = project / asset.name
        if asset.name != "index.html" and old.is_file() and not old.is_symlink() and old.read_bytes() == asset.read_bytes():
            old.unlink()
    return target
