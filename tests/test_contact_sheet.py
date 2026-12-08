"""Reference intake must preserve drawings and report unread PDF evidence."""
import importlib.util
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "contact_sheet.py"
spec = importlib.util.spec_from_file_location("contact_sheet", SCRIPT)
contact_sheet = importlib.util.module_from_spec(spec)
spec.loader.exec_module(contact_sheet)


class ContactSheetTests(unittest.TestCase):
    def test_transparent_palette_is_composited_on_white(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "drawing.gif"
            image = Image.new("P", (2, 1), 0)
            image.putpalette([0, 0, 0, 255, 0, 0] + [0] * 762)
            image.putpixel((1, 0), 1)
            image.save(path, transparency=0)
            result = contact_sheet.reference_image(path)
            self.assertEqual(result.getpixel((0, 0)), (255, 255, 255))
            self.assertEqual(result.getpixel((1, 0)), (255, 0, 0))

    def test_drawings_are_included_and_nested_output_is_excluded(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            out = src / "sheets"
            out.mkdir()
            for filename in ("assembly.gif", "side.tiff"):
                Image.new("RGB", (32, 32), "white").save(src / filename)
            Image.new("RGB", (32, 32), "red").save(out / "old.png")
            subprocess.run([sys.executable, str(SCRIPT), str(src), str(out)], check=True,
                           capture_output=True, text=True)
            index = (out / "index.md").read_text()
            self.assertIn("assembly.gif", index)
            self.assertIn("side.tiff", index)
            self.assertNotIn("old.png", index)
            self.assertTrue((out / "photos-01.jpg").is_file())

    def test_requested_pdf_cannot_silently_skip_missing_tools(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            pdf = src / "manual.pdf"
            pdf.touch()
            out = src / "output"
            with patch.object(sys, "argv", [str(SCRIPT), str(src), str(out), "--pdf", str(pdf)]), \
                 patch.object(contact_sheet.shutil, "which", return_value=None), \
                 patch("sys.stderr"):
                with self.assertRaises(SystemExit) as result:
                    contact_sheet.main()
            self.assertEqual(result.exception.code, 2)
            self.assertFalse(out.exists())

    def test_unsupported_phone_photo_reports_conversion_instead_of_silent_loss(self):
        with tempfile.TemporaryDirectory() as tmp:
            src=Path(tmp)
            Image.new('RGB',(32,32),'white').save(src/'front.jpg')
            (src/'side.heic').write_bytes(b'unsupported HEIC fixture')
            result=subprocess.run([sys.executable,str(SCRIPT),str(src),str(src/'sheets')],
                                  capture_output=True,text=True)
            self.assertNotEqual(result.returncode,0)
            self.assertIn('side.heic',result.stderr)
            self.assertIn('JPEG or PNG',result.stderr)
            self.assertNotIn('Traceback',result.stderr)


if __name__ == "__main__":
    unittest.main()
