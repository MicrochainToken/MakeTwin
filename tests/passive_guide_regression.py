"""A passive product can carry captions/cameras without invented joints or movement."""
from pathlib import Path
import json, sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import bpy
from c3d import anim, core, materials, shapes
core.reset_scene(product_size=(.3, .2, .1), fps=30)
part = core.part(shapes.rounded_box('passive_tray', (.3, .2, .04), radius=.006, center=(0, 0, .02)),
                 'passive_tray', material=materials.get('wood_oak'))
bpy.context.view_layer.update()
rest = part.matrix_world.copy()
guide = anim.guide(title='Tray overview')
evidence = [dict(source='synthetic fixture', locator='tests/passive_guide_regression.py')]
guide.step('surface', 'Inspect the stationary tray surface.', seconds=2, hold=1,
           evidence=evidence, camera=dict(view='top', parts=['passive_tray'], transitionSeconds=.5))
guide.step('edge', 'Inspect the edge profile.', seconds=2, hold=1,
           evidence=evidence, camera=dict(view='front', parts=['passive_tray'], transitionSeconds=.5))
guide.finish()
assert not any(o.get('c3d_joint') or o.get('c3d_glow') for o in bpy.context.scene.objects)
track = part.animation_data.nla_tracks[0]
assert track.name == 'how_to_use' and track.mute
track.mute = False
for frame in [0, 15, 60, 120, 210]:
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()
    assert max(abs(part.matrix_world[i][j] - rest[i][j]) for i in range(4) for j in range(4)) < 1e-6
track.mute = True
assert len(json.loads(bpy.context.scene['c3d_guides'])[0]['steps']) == 2
core.finish('passive-guide.blend')
layout=dict(schemaVersion=1, notice='Synthetic stationary tray; separation is illustrative.', groups=[dict(
    id='passive_tray',label='Tray',parts=['passive_tray'],offset=[.1,0,0],start=0,end=1,
    evidence='illustrative',note='Display offset only; the product has no physical joint.')])
for name in ['passive-guide','passive-guide-fast']:
    Path(name+'.explorer.json').write_text(json.dumps(layout,indent=2)+'\n')
print('ok passive guide: stationary part, no invented joint/glow, caption/camera timeline saved')
