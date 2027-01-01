#!/usr/bin/env python3
"""Put props drawn by forged.py on the end of the library, on sheets of their
own, without moving anything that is there already.

 append.py <work dir> <gltfpack> <scans dir> <surface scans dir> <name>...

A name that is in the library already is replaced. Whatever was appended
before is drawn again, so running this twice leaves the same files."""
import json,struct,sys
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parent))
import pack
from forged import FORGED,forge
from scene import setup
work,packer,scans,skins,names=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3]),sys.argv[4],sys.argv[5:]
root=Path(__file__).resolve().parents[2];out=root/'public/props';book=root/'src/library.js'
lib=json.loads(book.read_text().split('export default ',1)[1]);raw=(out/'props.bin').read_bytes()
verts,total=struct.unpack_from('<2I',raw)
was=lib.pop('added',None) or dict(sheets=lib['sheets'],verts=verts,index=total,names=[])
# The whole added shelf is being replaced. A retired hat must not
# keep a pointer into the new meshes.
for n in was['names']:lib['props'].pop(n,None)
names=[n for n in was['names'] if n in FORGED]+[n for n in names if n not in was['names']]
setup(work,packer,scans);pack.start(work,packer,out)
pack.blob.extend(raw[8:8+was['verts']*20]);pack.count=was['verts'];pack.index.extend(np.frombuffer(raw,np.uint32,was['index'],8+verts*20).tolist());pack.used.append((was['sheets']-1,))
for name in sorted(names,key=lambda n:-FORGED[n][2]):
 groups,mats,px=forge(name,skins);pack.add(name,groups,mats,1<<30,px,glow=('glow',))
(out/'props.bin').write_bytes(struct.pack('<2I',pack.count,len(pack.index))+bytes(pack.blob)+np.array(pack.index,np.uint32).tobytes())
for s in range(was['sheets'],lib['sheets']):
 for k in 'cn':(out/f'{s}.{k}.ktx2').unlink(missing_ok=True)
pack.sheets();lib['props'].update(pack.book)
book.write_text('// Written by tools/props/build.py\nexport default '+json.dumps(dict(sheets=max(pack.colours)+1,added={**was,'names':names},props=lib['props']),separators=(',',':'))+'\n')
print(len(names),'drawn on',len(pack.colours),'sheets',[(out/f'{s}.{k}.ktx2').stat().st_size>>10 for s in pack.colours for k in 'cn'],'KB')
