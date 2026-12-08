"""Inspect the actual glTF timeline of a stationary product tour."""
import json, os, struct, unittest
from pathlib import Path

@unittest.skipUnless(os.environ.get('C3D_EXPORT_FIXTURE'), 'Run tests/run_tests.sh for Blender export fixtures')
class PassiveGuideExportTests(unittest.TestCase):
    def test_tour_keeps_all_exported_transforms_stationary(self):
        for name in ['passive-guide','passive-guide-fast']:
            with self.subTest(export=name):
                self.check_tour(name)

    def check_tour(self,name):
        folder=Path(os.environ['C3D_EXPORT_FIXTURE'])
        manifest=json.loads((folder/(name+'.manifest.json')).read_text())
        self.assertEqual(len(manifest['guides'][0]['steps']),2)
        self.assertFalse(manifest['joints'])
        raw=(folder/(name+'.glb')).read_bytes();size=struct.unpack_from('<I',raw,12)[0]
        doc=json.loads(raw[20:20+size]);binary=raw[28+size:]
        animation=next(a for a in doc['animations'] if a['name']=='how_to_use')
        self.assertTrue(animation['channels'])
        max_time=0
        for sampler in animation['samplers']:
            for role in ['input','output']:
                a=doc['accessors'][sampler[role]];v=doc['bufferViews'][a['bufferView']]
                self.assertEqual(a['componentType'],5126)
                width={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
                start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',width*4)
                values=[struct.unpack_from('<'+'f'*width,binary,start+i*stride) for i in range(a['count'])]
                if role=='input':max_time=max(max_time,values[-1][0])
                else:self.assertTrue(all(all(abs(x-y)<1e-6 for x,y in zip(row,values[0])) for row in values))
        self.assertAlmostEqual(max_time,7,places=4)
