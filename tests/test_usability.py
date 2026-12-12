"""Public CLI and migration contracts; no Blender or provider access needed."""
import contextlib
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import doctor
from delivery_files import organize_delivery, report_path, viewer_path
from package_showcase import package


class UsabilityTests(unittest.TestCase):
    def test_pinned_demo_is_not_overwritten_by_template_sync(self):
        from sync_demo_viewer import sync
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            site = root / 'docs/livedemo'
            site.mkdir(parents=True)
            asset = site / 'page.html'
            asset.write_bytes(b'approved demo')
            (site / 'VIEWER-BASELINE.json').write_text(json.dumps({
                'version': '1.2.0',
                'files': {'page.html': hashlib.sha256(asset.read_bytes()).hexdigest()},
            }))
            sync(root)
            self.assertEqual(asset.read_bytes(), b'approved demo')
            asset.write_bytes(b'unapproved replacement')
            with self.assertRaisesRegex(ValueError, 'Pinned demo asset changed'):
                sync(root, check=True)

    def test_case_archive_retains_original_inputs_outside_skill_root(self):
        import tarfile
        with tempfile.TemporaryDirectory() as tmp:
            case = Path(tmp) / 'case'
            (case / 'inputs').mkdir(parents=True)
            (case / 'inputs/manual.pdf').write_bytes(b'original manual fixture')
            (case / 'CASE.md').write_text('case instructions')
            out = Path(tmp) / 'case.tgz'
            package(out, case=case)
            with tarfile.open(out) as archive:
                self.assertEqual(archive.extractfile('inputs/manual.pdf').read(), b'original manual fixture')

    def test_archive_identity_and_hashes_match_for_both_names(self):
        with tempfile.TemporaryDirectory() as tmp:
            for legacy, name in [(False, 'maketwin'), (True, 'mechanical-explorer-test')]:
                out = Path(tmp) / (name + '.zip')
                package(out, legacy_id=legacy)
                with zipfile.ZipFile(out) as archive:
                    manifest = json.loads(archive.read(name + '/PACKAGE-MANIFEST.json'))
                    self.assertEqual(manifest['skill'], name)
                    self.assertIn('name: ' + name + '\n', archive.read(name + '/SKILL.md').decode())
                    self.assertTrue((archive.getinfo(name + '/scripts/blender.sh').external_attr >> 16) & 0o111)
                    for filename, digest in manifest['files'].items():
                        self.assertEqual(hashlib.sha256(archive.read(name + '/' + filename)).hexdigest(), digest)

    def test_organized_delivery_preserves_primary_files_and_custom_camera(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for name in ['model.blend', 'model.glb', 'parts.json', 'explorer.json', 'REVIEW.md']:
                (folder / name).write_text('original ' + name)
            camera = '{"custom": true}'
            (folder / 'camera-views.json').write_text(camera)
            organize_delivery(folder, 'special.glb')
            self.assertEqual(viewer_path(folder), folder / 'viewer')
            self.assertEqual((folder / 'viewer/camera-views.json').read_text(), camera)
            self.assertIn('../special.glb', (folder / 'viewer/index.html').read_text())
            for name in ['model.blend', 'model.glb', 'parts.json', 'explorer.json', 'REVIEW.md']:
                self.assertEqual((folder / name).read_text(), 'original ' + name)
            self.assertIn('target.search=location.search', (folder / 'index.html').read_text())

    def test_reports_support_legacy_and_organized_layouts(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            self.assertEqual(viewer_path(folder), folder)
            (folder / 'checks.json').write_text('old')
            self.assertEqual(report_path(folder), folder / 'checks.json')
            (folder / 'checks').mkdir()
            (folder / 'checks/checks.json').write_text('new')
            self.assertEqual(report_path(folder), folder / 'checks/checks.json')

    def test_doctor_json_is_explicit_and_node_optional_for_agent(self):
        checks = [dict(name='Python 3.10+', available=True, required=True, fix=None)]
        for json_flag in [False, True]:
            out = io.StringIO()
            argv = ['doctor.py'] + (['--json'] if json_flag else [])
            with patch.object(sys, 'argv', argv), patch.object(doctor, 'inspect', return_value=(checks, None)), contextlib.redirect_stdout(out):
                self.assertEqual(doctor.main(), 0)
            if json_flag:
                self.assertTrue(json.loads(out.getvalue())['passed'])
            else:
                self.assertIn('✓ Python', out.getvalue())
                self.assertNotIn('"checks":', out.getvalue())
        with patch.object(doctor, 'find_blender', return_value=None), patch.object(doctor.shutil, 'which', return_value=None):
            checks, _ = doctor.inspect(agent=True)
        self.assertFalse(next(c for c in checks if c['name'].startswith('Node.js'))['required'])

    def test_view_rejects_incomplete_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = subprocess.run([sys.executable, str(ROOT / 'scripts/view.py'), tmp], text=True, capture_output=True)
            self.assertEqual(result.returncode, 2)
            self.assertIn('complete exported delivery', result.stderr)
