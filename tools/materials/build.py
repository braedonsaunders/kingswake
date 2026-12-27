#!/usr/bin/env python3
"""Fetch CC0 photo-scanned surfaces from Poly Haven and pack them for the game.

 build.py <work dir> <gltfpack> [name ...]

Each surface becomes two ETC1S KTX2 files, so it costs two samplers. <name>.c is
the colour, darkened in its crevices, with roughness in alpha. <name>.n has the
normal's x in red, green and blue and its y in alpha, which gives each axis a
block of its own. src/materials.js holds the real size in metres and the mean
linear colour."""
import io,json,sys,urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from ktx import encode

SETS={
 'rubble':'castle_wall_slates','ashlar':'medieval_blocks_03','sandstone':'large_sandstone_blocks_01',
 'cottage':'rustic_stone_wall_02','brick':'castle_brick_02_red','plaster':'grey_plaster_03',
 'timber':'rough_wood','planks':'weathered_brown_planks','boards':'old_planks_02',
 'slate':'roof_slates_02','tiles':'clay_roof_tiles_03','thatch':'thatch_roof_angled',
 'cobble':'cobblestone_floor_08','flags':'rock_tile_floor',
 'linen':'rough_linen','hessian':'hessian_230','leather':'brown_leather',
 'iron':'metal_plate_02','rust':'rusty_metal_04',
 'leaves':'forest_leaves_03','forest':'forrest_ground_01','grass':'leafy_grass','mud':'brown_mud_leaves_01',
 'trail':'rocky_trail','sand':'coast_sand_04','pebbles':'ganges_river_pebbles','gravel':'rocks_ground_02',
 'cliff':'rock_face_03','moss':'mossy_rock','lichen':'lichen_rock',
 'pine':'pine_bark','bark':'bark_brown_02',
}
# These repeat every few decimetres, so half the width holds the same detail.
SMALL={'timber','linen','hessian','leather','iron','rust','thatch'}
# Saw-cut timber runs along u, the way the carpentry lays its boards.
TURN={'timber'}
work,packer=Path(sys.argv[1]),sys.argv[2]
root=Path(__file__).resolve().parents[2]
out=root/'public/materials';out.mkdir(parents=True,exist_ok=True)
manifest=root/'src/materials.js';HEAD='// Written by tools/materials/build.py\nexport default '
book=json.loads(manifest.read_text()[len(HEAD):]) if manifest.exists() else {}
def get(url,path):
 if not path.exists():
  r=urllib.request.Request(url,headers={'User-Agent':'texture-fetch/1.0'})
  path.write_bytes(urllib.request.urlopen(r,timeout=120).read())
 return path
def ktx(png,name,kind):encode(png,out/(name+'.ktx2'),kind,work,packer)
for name in sys.argv[3:] or SETS:
 slug=SETS[name];d=work/slug;d.mkdir(parents=True,exist_ok=True)
 files=json.loads(get('https://api.polyhaven.com/files/'+slug,d/'files.json').read_text())
 info=json.loads(get('https://api.polyhaven.com/info/'+slug,d/'info.json').read_text())
 px=512 if name in SMALL else 1024
 image=lambda key:Image.open(get(files[key]['1k']['jpg']['url'],d/(key+'.jpg'))).convert('RGB').resize((px,px),Image.LANCZOS)
 colour,normal,arm=image('Diffuse'),np.asarray(image('nor_gl')),np.asarray(image('arm'))
 colour=np.asarray(colour)
 if name in TURN:
  colour,arm=np.rot90(colour),np.rot90(arm)
  n=np.rot90(normal);normal=np.dstack([255-n[...,1],n[...,0],n[...,2]])
 lin=(colour/255.)**2.2*(.35+.65*arm[...,:1]/255.)
 Image.fromarray(np.dstack([(lin**(1/2.2)*255+.5).astype(np.uint8),arm[...,1]])).save(d/'c.png')
 Image.fromarray(np.dstack([normal[...,0]]*3+[normal[...,1]])).save(d/'n.png')
 ktx(d/'c.png',name+'.c','color')
 ktx(d/'n.png',name+'.n','attrib')
 w,h=info['dimensions']
 book[name]={'size':[round(w/1000,3),round(h/1000,3)],'mean':[round(float(x),4) for x in lin.mean((0,1))],
  'rough':round(float(arm[...,1].mean()/255),3),'source':slug}
 manifest.write_text(HEAD+json.dumps(book,indent=1)+'\n')
 print(name,slug,*[(out/f'{name}.{k}.ktx2').stat().st_size>>10 for k in 'cn'],'KB',flush=True)
