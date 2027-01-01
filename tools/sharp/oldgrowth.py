"""Restore modern clearings in the survey. Run after woods.py and before publishing.
Use the untouched out/woods, img and fri directories and a clean land.bin.
"""
import argparse
import gzip
import json
from pathlib import Path
import struct
import subprocess
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from shapely import Polygon, intersects_xy

ROOT = Path(__file__).resolve().parents[2]
SIDE, PATCH, STEP = 2304, 64, 4
N, P = SIDE // STEP, SIDE // PATCH
# Keep the same families as species.py and the seven canopy planes in bake-land.py.
FAMILY = np.array([0,6,6,2,0,6,6,3,1,6,6,5,0,6,6,4])
WET, RIDGE, SLOPE = [19,27,31], [16,24,26,28], [17,18,21,23]

# Ask the game itself. A separate approximation of all the sites, bridge
# approaches, cave mouths and yards goes stale whenever a road moves.
GAME = """
import {loadAtlas} from './server/atlas.js'
import {reserved} from './shared/grove.js'
import {sites} from './shared/sites.js'
import {camps} from './shared/marches.js'
import {placeSize} from './shared/residents.js'
import {reserves} from './shared/reserves.js'
import {yardAt} from './shared/farms.js'
import {track} from './shared/roads.js'
import {mineralAt,outcrops} from './shared/resources.js'
import {readSync} from 'node:fs'
const a=loadAtlas(),c=a.country
const ports=a.ports.map(p=>[p.landX,p.landZ,p.people.length===1&&p.people[0]==='elf'])
const towns=ports.concat(sites.filter(s=>['hamlet','village','town','city'].includes(placeSize(s))).map(s=>[s.x,s.z]))
const places=sites.map(s=>[s.x,s.z,s.r+12]).concat(camps.map(s=>[s.x,s.z,60]),ports.map(([x,z])=>[x,z,220]))
for(const o of outcrops)places.push([o.x,o.z,80])
for(const p of a.ports)if(p.kind==='forge')places.push([p.landX,p.landZ,500])
const send=b=>new Promise(resolve=>process.stdout.write(b,resolve))
await send(JSON.stringify({towns,places,rings:reserves.flatMap(r=>r.rings)})+'\\n')
function read(n){
 const b=Buffer.alloc(n)
 for(let i=0;i<n;){
  const bytes=readSync(0,b,i,n-i)
  if(!bytes)return
  i+=bytes
 }
 return b
}
for(let h;h=read(4);){
 const n=h.readUInt32LE(),xy=new Int32Array(read(n*8).buffer),out=Buffer.alloc(n)
 for(let i=0;i<n;i++){
  const x=xy[i*2]+.5,z=xy[i*2+1]+.5,k=c.kind(x,z)
  if(k>=1&&k<=5||k===9||mineralAt(x,z,0)||reserved(a,x,z,5)||track(x,z,5)||yardAt(a,x,z,8))continue
  if(c.still(x,z)!==null||a.height(x,z)<.75||a.water(x,z))continue
  out[i]=1
 }
 await send(out)
}
"""


def unpack(path):
    raw = gzip.decompress(path.read_bytes())
    magic,x,z,count,g,r = struct.unpack_from('<4siiIII',raw)
    assert magic == b'KWW1'
    b = np.frombuffer(raw,'u1',offset=24)
    gaps = b[:g]
    pos = np.cumsum(np.where(gaps,gaps,255),dtype='i4')[gaps>0]-1
    assert len(pos) == count
    shapes,kinds = b[g:g+2*count].reshape(2,count)
    runs = b[-2*r:].reshape(2,r)
    length = runs[0]+((runs[1].astype('i4')&15)<<8)+1
    floor = np.repeat(runs[1]>>4,length).reshape(SIDE//2,-1)
    return x,z,pos,shapes,kinds,floor


def pack(x,z,pos,shapes,kinds,floor):
    order = np.argsort(pos)
    gaps = np.diff(pos[order],prepend=-1)
    assert np.all(gaps>0)
    zeros = (gaps-1)//255
    stream = np.zeros(len(pos)+zeros.sum(),'u1')
    stream[np.cumsum(zeros)+np.arange(len(pos))] = gaps-255*zeros
    flat = floor.ravel()
    at = np.r_[0,np.flatnonzero(np.diff(flat))+1]
    length = np.diff(np.r_[at,flat.size])
    long = length>4096
    if long.any():
        at = np.sort(np.concatenate([at]+[np.arange(a+4096,a+n,4096) for a,n in zip(at[long],length[long])]))
        length = np.diff(np.r_[at,flat.size])
    runs = (flat[at].astype('<u2')<<12)|(length-1).astype('<u2')
    header = struct.pack('<4siiIII',b'KWW1',x,z,len(pos),len(stream),len(runs))
    raw = header+stream.tobytes()+shapes[order].tobytes()+kinds[order].tobytes()+runs.view('u1').reshape(-1,2).T.tobytes()
    return gzip.compress(raw,9,mtime=0)


def land_layers(path):
    raw = bytearray(gzip.decompress(path.read_bytes()))
    n = struct.unpack_from('<I',raw,4)[0]
    offset = 8+n
    layers = {}
    for k,size in json.loads(raw[8:offset])['layout'].items():
        layers[k] = np.frombuffer(raw,'u1',size,offset)
        offset += size
    return raw,layers['cover'].reshape(2304,5120),layers['canopy'].reshape(5,576,1280)


def inventory(path):
    x,z,pos,shape,kind,floor = unpack(path)
    # Record forest openings across sheet joins, even where the inventory
    # missed the road. The two-metre floor distinguishes gaps from low crowns.
    y,u = divmod(pos,SIDE)
    top = np.zeros((N,N),'u1')
    np.maximum.at(top,(y//STEP,u//STEP),3+(shape&31))
    seen = (floor==0).reshape(N,2,N,2).sum((1,3))
    gap = (top<5)&(seen<=1)
    height = np.load(source/'img'/(path.stem+'.tall.npy'),mmap_mode='r')[1,10:-8:4,10:-8:4].astype('f4')/50-95.63
    # A stand keeps its leaders, including the spaces between them.
    patch = y//PATCH*P+u//PATCH
    order = np.argsort(patch,kind='stable')
    stems = np.column_stack((u%PATCH,y%PATCH,shape,kind))[order].astype('u1')
    counts = np.bincount(patch,minlength=P*P)
    def mean(v):
        return v.reshape(P,16,P,16).mean((1,3)).ravel()
    land = classes(x,z)
    ground = mean(height)
    slope = mean(np.hypot(*np.gradient(height,STEP)))
    rise = ground-mean(nd.uniform_filter(height,39))
    wet = (ground<2)|((rise<-.3)&(slope<.07))
    knoll = (rise>.85)|(slope>.18)
    terrain = np.select([wet,knoll,slope>.08],[1,2,3],0)
    v,h = np.indices((P,P)).reshape(2,-1)
    features = np.column_stack(((x+PATCH*(h+.5))/850,(z+PATCH*(v+.5))/850,
                                ground/35,slope*9,rise.clip(-3,3)*.45))
    match = np.zeros(P*P)
    for k,group in enumerate([WET,RIDGE,SLOPE],1):
        share = np.bincount(patch,weights=np.isin(kind,group),minlength=P*P)/counts.clip(1)
        match[terrain==k] = share[terrain==k]
    suitable = (mean(land==10)>.94)&(counts>=36)&(counts<=105)&(mean(top>=7)>.11)
    return gap,features,terrain,match,suitable,counts,stems


def classes(x,z):
    return fri[(z+24000)//8:(z+24000+SIDE)//8,(x+54000)//8:(x+54000+SIDE)//8].repeat(2,0).repeat(2,1)


def corridors(x,z):
    # Look along 24 bearings for a clear run of about 100 m with woods
    # on BOTH sides. A single open glade or a long forest edge won't do.
    rim = 18
    g = np.ones((N+2*rim,N+2*rim),'u1')
    for i in (-1,0,1):
        for j in (-1,0,1):
            tile = gaps.get((x+i*SIDE,z+j*SIDE))
            if tile is None:
                continue
            a,b = rim+j*N,rim+i*N
            h,w = max(0,a),max(0,b)
            end,side = min(len(g),a+N),min(len(g),b+N)
            g[h:end,w:side] = tile[h-a:end-a,w-b:side-b]
    def offset(a,b):
        i,j = rim+round(a),rim+round(b)
        return g[i:i+N,j:j+N]
    core = offset(0,0).astype(bool)
    line = np.zeros_like(core)
    for theta in np.arange(24)*np.pi/24:
        s,c = np.sin(theta),np.cos(theta)
        along = sum(offset(t*s,t*c) for t in range(-12,13,2))
        def bank(d):
            return sum(offset(t*s+d*c,t*c-d*s) for t in (-8,-4,0,4,8))
        line |= (along>=12)&(bank(6)<=2)&(bank(-6)<=2)
    return core & nd.maximum_filter(line,5)


def untouched(x,z,pad):
    mask = np.zeros(np.broadcast_shapes(x.shape,z.shape),bool)
    if not mask.size:
        return mask
    for area in protected:
        a,b,c,d = area.bounds
        if x.max()>=a-pad and x.min()<=c+pad and z.max()>=b-pad and z.min()<=d+pad:
            mask |= intersects_xy(area.buffer(pad),x,z)
    for u,v,r in keep:
        if x.max()>=u-r-pad and x.min()<=u+r+pad and z.max()>=v-r-pad and z.min()<=v+r+pad:
            mask |= (x-u)**2+(z-v)**2<=(r+pad)**2
    return mask


def wave(x,z,scale,seed):
    # Sample the same noise on both sides of every sheet boundary.
    return nd.map_coordinates(noise[seed],np.broadcast_arrays(z/scale,x/scale),order=1,mode='grid-wrap')


def mask(x,z):
    land = classes(x,z)
    X = np.arange(x+2,x+SIDE,STEP)
    Z = np.arange(z+2,z+SIDE,STEP)[:,None]
    country = cover[((Z+23040)//20).clip(0,2303),((X+51200)//20).clip(0,5119)]&15
    corridor = (land==10)&(corridors(x,z)|(country==10))
    modern = (land==5)|corridor
    farm = (land==2)|(land==3)
    # The near side of the field has hedges along winding boundaries.
    # Beyond the farms the same waves leave broad tongues of meadow.
    near = np.zeros_like(farm)
    elf = np.zeros_like(farm)
    for u,v,*people in game['towns']:
        if abs(x+SIDE/2-u)>SIDE/2+1600 or abs(z+SIDE/2-v)>SIDE/2+1600:
            continue
        d = np.hypot(X-u,Z-v)
        near |= d<1200+wave(X,Z,170,0)*95
        if people and people[0]:
            elf |= d<1500
    distant = farm&~near
    edge = wave(X,Z,123,1)+.47*wave(X,Z,42,2)+.21*wave(X,Z,14,3)
    wild = distant&(edge>-.31)
    hedge = farm&near&(abs(edge)<.08)
    # Rock in the photographic classifier includes asphalt and concrete.
    # Keep exposed granite in the woods, wetlands and the natural shore.
    dry = ((country==0)|(country==6)|(country==7)|(country==8)|(country==10))
    # Built-up polygons run right to the water. Leave the first ledge
    # and the reed fringe intact even on developed sections of shore.
    dry &= ~bank[(Z+24000)//8,(X+54000)//8]
    dry &= ~untouched(X,Z,10)
    for u,v,r in game['places']:
        if abs(x+SIDE/2-u)<SIDE/2+r and abs(z+SIDE/2-v)<SIDE/2+r:
            dry &= (X-u)**2+(Z-v)**2>(r+4)**2
    return modern&dry,wild&dry,hedge&dry,farm&near&dry,elf,distant&dry


def transplant(index,path):
    x,z,pos,shape,kind,floor = unpack(path)
    modern,wild,hedge,pasture,elf,distant = mask(x,z)
    choice = modern|wild|pasture
    stats = np.array([distant.sum(),wild.sum(),0,0,0,0])
    if not choice.any():
        return None,stats
    rng = np.random.default_rng(81001+index)
    target = np.flatnonzero(choice.reshape(P,16,P,16).any((1,3)))
    ids = index*P*P+target
    # Shortlist nearby intact stands on similar relief, then favour their
    # local species mix, and break ties differently on each piece of ground.
    distance,idx = tree.query(features[ids],k=24)
    options = donors[idx]
    score = distance + .65*(terrain[ids,None]!=terrain[options])-.85*match[options]+rng.random(idx.shape)*.55
    src = options[np.arange(len(ids)),score.argmin(1)]
    num = counts[src]
    block = np.repeat(np.arange(len(src)),num)
    pick = starts[src][block]+np.arange(len(block))-np.repeat(num.cumsum()-num,num)
    u,v,s,k = stems[pick].T.copy()
    turns = rng.integers(4,size=len(src))[block]
    for i in range(3):
        swap = turns>i
        u,v = np.where(swap,PATCH-1-v,u),np.where(swap,u,v)
    X = (target[block]%P)*PATCH+u
    Z = (target[block]//P)*PATCH+v
    cell = Z//4,X//4
    ground = floor[Z//2,X//2]
    roll = rng.random(len(X))
    oak = pasture[cell]&~hedge[cell]&(roll<.006)
    grow = modern[cell]|wild[cell]|hedge[cell]|oak
    grow &= (ground<=3)|(ground==6)
    # A flat paved surface can have the colour of stone. Exclude
    # ledges, and never reinterpret rock outside the built or linear mask.
    grow &= (ground!=1)|(modern[cell]&(features[ids[block],3]<1.6))
    grow &= (terrain[ids[block]]!=2)|(roll<.73)
    # Leave every occupied grove cell alone, including the order of
    # multiple stems that share a cell (their persistent felling IDs).
    y,w = divmod(pos,SIDE)
    def grove(u,v):
        return ((2*v+1)//9)*512+(2*u+1)//9
    occupied = np.zeros(512*512,bool)
    occupied[grove(w,y)] = True
    grow &= ~occupied[grove(X,Z)]
    grow &= (X>=2)&(Z>=2)&(X<SIDE-2)&(Z<SIDE-2)
    if len(pos) and grow.any():
        grow[grow] &= cKDTree(np.column_stack((w,y))).query(np.column_stack((X[grow],Z[grow])),distance_upper_bound=3.6)[0]>=3.6
    # Replace the occasional drowned snag away from its original pool.
    k[k==6] = 17
    k[oak] = 26
    s[oak] = (5<<5)+14
    ancient = elf[cell]&~oak&((s&31)>9)
    s[ancient] = (np.minimum(31,(s[ancient]&31)+5+(roll[ancient]*6).astype('u1')) |
                  (np.minimum(7,(s[ancient]>>5)+1)<<5))
    k[ancient&(k==16)] = 20
    X,Z,s,k = X[grow],Z[grow],s[grow],k[grow]
    # One approval for each small floor patch as well as each exact stem.
    # No tile is packed before both answers arrive.
    r,c = np.nonzero(choice.reshape(288,2,288,2).any((1,3)))
    query = np.column_stack((x+np.r_[X,c*8+4],z+np.r_[Z,r*8+4])).astype('<i4')
    return (x,z,pos,shape,kind,floor,modern,wild,hedge,pasture,elf,X,Z,s,k,r,c,query),stats


def approve(result):
    data,stats = result
    if data is None:
        return None,stats
    query = data[-1]
    node.stdin.write(struct.pack('<I',len(query))+query.tobytes())
    node.stdin.flush()
    ok = np.frombuffer(node.stdout.read(len(query)),bool)
    assert len(ok)==len(query)
    return (*data[:-1],ok),stats


def finish(path,result):
    data,stats = result
    if data is None:
        return path.read_bytes(),None,stats
    x,z,pos,shape,kind,floor,modern,wild,hedge,pasture,elf,X,Z,s,k,r,c,ok = data
    clear = np.zeros((288,288),bool)
    clear[r,c] = ok[len(X):]
    clear = clear.repeat(2,0).repeat(2,1)
    accepted = ok[:len(X)]&clear[Z//4,X//4]
    X,Z,s,k = X[accepted],Z[accepted],s[accepted],k[accepted]
    cell = Z//4,X//4
    stats[2:] = [modern[cell].sum(),wild[cell].sum(),pasture[cell].sum(),(elf[cell]&((s&31)>=24)).sum()]
    if not len(X):
        return path.read_bytes(),None,stats
    # Keep wet cover. Replace the bright strips between stems as well
    # as the squares directly under them, leaving grass in the glades.
    roof = np.zeros_like(clear)
    roof[cell] = True
    roof = nd.maximum_filter(roof,5)&clear&(modern|wild|hedge)
    paint = roof.repeat(2,0).repeat(2,1)
    floor[paint&((floor<=3)|(floor==6))&((floor!=1)|modern.repeat(2,0).repeat(2,1))] = 0
    packed = pack(x,z,np.r_[pos,Z*SIDE+X],np.r_[shape,s],np.r_[kind,k],floor)
    return packed,(x+X,z+Z,s,k),stats


def horizon(additions):
    # The sky is drawn from land.bin even when the detailed sheet is
    # kilometres outside the streaming radius. Match its closure, mix and
    # dominant height to the same new leaders, without another texture.
    X,Z,s,k = [np.concatenate(v) for v in zip(*additions)]
    X,Z = X+51200,Z+23040
    ok = (X>=0)&(X<102400)&(Z>=0)&(Z<46080)
    X,Z,s,k = X[ok],Z[ok],s[ok],k[ok]
    i,j = X//20,Z//20
    r,c = np.nonzero(np.bincount(j*5120+i,minlength=cover.size).reshape(cover.shape)>=2)
    land = cover[r,c]&15
    use = np.isin(land,[6,7,8,10])&~untouched(c*20-51190,r*20-23030,50)
    # Preserve the meadow/rock blend where a coarse square touches
    # the bank. Its soil pockets still feed the first row of sedge.
    use &= ~bank[(r*20+970)//8,(c*20+2810)//8]
    cover[r[use],c[use]] &= 240
    index = j//4*1280+i//4
    total = np.bincount(index,minlength=576*1280)
    cells = np.flatnonzero(total>=6)
    r,c = divmod(cells,1280)
    cells = cells[~untouched(c*80-51160,r*80-23000,120)]
    r,c = divmod(cells,1280)
    old = canopy[:,r,c]
    orig = np.array([old[a//2]>>(4*(a%2))&15 for a in range(9)],float)
    n = total[cells]
    fam = FAMILY[k-16]
    mix = np.array([np.bincount(index[fam==a],minlength=len(total))[cells] for a in range(7)])
    height = np.bincount(index,weights=3+(s&31),minlength=len(total))[cells]/n
    # A typical full patch has about 90 leaders per 80 m cell.
    weight = np.minimum(1,n/90)
    orig[:7] = orig[:7]*(1-weight)+15*weight*mix/n
    orig[7] = np.maximum(orig[7],(height+4)/2*np.minimum(1,weight*3))
    orig[8] = np.minimum(15,orig[8]+weight*13)
    out = np.rint(orig).clip(0,15).astype('u1')
    canopy[:4,r,c] = out[:8:2]|(out[1:8:2]<<4)
    canopy[4,r,c] = out[8]


def run(args):
    global source,fri,bank,cover,canopy,protected,keep,game,noise
    global gaps,features,terrain,match,counts,starts,stems,tree,donors
    source = args.source
    fri = np.load(source/'fri/land.npy',mmap_mode='r')
    bank = nd.maximum_filter((fri==1)|(fri==9),5)
    raw,cover,canopy = land_layers(args.land)
    noise = np.random.default_rng(9173).normal(size=(4,1024,1024)).astype('f4')
    keep = [(q['x'],q['z'],q['r']) for q in json.loads(args.keep.read_text())] if args.keep else []
    if any(r<0 or not np.isfinite([x,z,r]).all() for x,z,r in keep):
        raise ValueError("Invalid exclusion circle")
    files = sorted((source/'out/woods').glob('*.bin'))
    assert {p.name for p in files}=={p.name for p in (ROOT/'public/lake/woods').glob('*.bin')}
    out = args.output/'woods'
    assert out.resolve()!=(source/'out/woods').resolve()
    out.mkdir(parents=True,exist_ok=True)
    game = json.loads(node.stdout.readline())
    protected = [Polygon(np.array(p).reshape(-1,2)).buffer(61) for p in game['rings']]
    with ThreadPoolExecutor(4) as pool:
        print('Reading stands',flush=True)
        rows = list(pool.map(inventory,files))
        gaps = {tuple(int(v)*SIDE for v in p.stem.split('_')):row[0] for p,row in zip(files,rows)}
        features,terrain,match,suitable,counts,stems = [np.concatenate(v) for v in list(zip(*rows))[1:]]
        del rows
        donors = np.flatnonzero(suitable)
        tree = cKDTree(features[donors])
        starts = counts.cumsum()-counts
        print(len(donors),'donor stands',flush=True)
        stats = np.zeros(6,int)
        additions = []
        for start in range(0,len(files),12):
            batch = files[start:start+12]
            pending = []
            for path,result in zip(batch,pool.map(transplant,range(start,start+len(batch)),batch)):
                pending.append(pool.submit(finish,path,approve(result)))
            for path,future in zip(batch,pending):
                packed,added,n = future.result()
                (out/path.name).write_bytes(packed)
                stats += n
                if added is not None:
                    additions.append(added)
            if start%60==0:
                print(start+len(batch),stats,flush=True)
        horizon(additions)
        (args.output/'land.bin').write_bytes(gzip.compress(raw,9,mtime=0))
        print('Remote grass and farms, forest share',stats[1]/stats[0])
        print('Urban and corridors, reclaimed fields, pasture, tall near elves',stats[2:])
        print('Woods bytes',sum((out/p.name).stat().st_size for p in files))


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source',type=Path)
    cli.add_argument('land',type=Path)
    cli.add_argument('output',type=Path)
    cli.add_argument('--keep',type=Path,help='JSON array of circles with x, z, r in metres')
    options = cli.parse_args()
    with subprocess.Popen(['node','--input-type=module','-e',GAME],cwd=ROOT,
                          stdin=subprocess.PIPE,stdout=subprocess.PIPE) as node:
        run(options)
