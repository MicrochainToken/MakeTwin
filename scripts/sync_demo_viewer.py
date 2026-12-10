#!/usr/bin/env python3
"""Refresh the shared GitHub Pages viewer from the portable template."""
from pathlib import Path
import argparse
from delivery_files import viewer_assets


def sync(root=None, check=False):
    root = Path(root) if root else Path(__file__).resolve().parents[1]
    target = root / 'docs/livedemo/viewer'
    expected = {asset.name: asset.read_bytes() for asset in viewer_assets()}
    text = expected['index.html'].decode().replace('<div class="titlebar">', '<nav class="demo-nav"><a class="demo-home-link" href="../index.html">All demos</a></nav>\n  <div class="titlebar">')
    text = text.replace('</head>', '<link rel="stylesheet" href="../products/viewer-nav.css">\n</head>')
    text = text.replace('    document.title =', "    if (params.get('metadata')) metadataLink.href = params.get('metadata');\n    document.title =")
    expected['index.html'] = text.encode()
    expected['guide-core.js'] = expected['guide-core.js'].decode().replace("fetch('camera-views.json')", "fetch(new URL('camera-views.json', new URL(file, location.href)))").encode()
    for name, data in expected.items():
        destination = target / name
        if check:
            if not destination.is_file() or destination.read_bytes() != data:
                raise ValueError('Demo runtime is stale: ' + name + '; run python3 scripts/sync_demo_viewer.py')
        else:
            import tempfile
            target.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile(dir=target, delete=False) as temp:
                temp.write(data)
                staged = Path(temp.name)
            staged.chmod(0o644)
            staged.replace(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fail if published runtime differs from the template.')
    sync(check=parser.parse_args().check)
