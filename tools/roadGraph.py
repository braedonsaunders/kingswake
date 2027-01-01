"""Keep surveyed junctions. A crossing without a shared vertex (e.g.
an overpass) is not a turn. Insert tie-ins from supplementary lines."""
from collections import defaultdict, Counter
from math import dist
import json
import sys
from pathlib import Path
import shapely as sh
import numpy as np

root = Path(sys.argv[1])
rows = [(c,p) for c,p in json.load(open(root/"lines.json")) if p]
lines = [sh.LineString(p) for c,p in rows]
tree = sh.STRtree(lines)
adds = defaultdict(set)
for i,line in enumerate(lines):
    for p in [line.coords[0],line.coords[-1]]:
        q = sh.Point(p)
        for j in tree.query(q,predicate='dwithin',distance=.03):
            if j==i:
                continue
            l = lines[j]
            d = l.project(q)
            if .05<d<l.length-.05:
                adds[j].add((d,p))

def key(p):
    return tuple(round(x*10) for x in p)


paths = []
junctions = defaultdict(list)
used = set()
for i,(c,line) in enumerate(rows):
    if i in adds:
        s = np.insert(np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1)),0,0)
        line = [p for _,p in sorted([*zip(s,map(tuple,line)),*adds[i]])]
    p = []
    for q in line:
        a = key(q)
        if p and p[-1]==a:
            continue
        if p:
            edge = tuple(sorted([a,p[-1]]))
            if edge in used:
                if len(p)>1:
                    paths.append((c,p))
                p = []
            used.add(edge)
        p.append(a)
    if len(p)>1:
        paths.append((c,p))

# Join consecutive arcs by class and tangent so carriers can continue
# through intermediate crossroads. Keep all intermediate junction vertices.
for i,(c,p) in enumerate(paths):
    for end in [0,-1]:
        a,b = p[end],p[1 if end==0 else -2]
        length = dist(a,b)
        junctions[a].append((i,end,c,(b[0]-a[0])/length,(b[1]-a[1])/length))
pairs = {}
for group in junctions.values():
    opts = [(x*u+y*v,(i,a),(j,b)) for i,a,c,x,y in group for j,b,k,u,v in group if i<j and c==k]
    for dot,a,b in sorted(opts):
        if dot<-.55 and a not in pairs and b not in pairs:
            pairs[a],pairs[b] = b,a
visited = set()
out = []
ends = [(i,j) for i in range(len(paths)) for j in (0,-1)]
for i,end in sorted(ends,key=lambda q:q in pairs):
    while i not in visited:
        c = paths[i][0]
        path = []
        length = 0
        while i not in visited:
            visited.add(i)
            p = paths[i][1]
            if end:
                p = p[::-1]
            path.extend(p[1:] if path else p)
            length += sum(map(dist,p,p[1:]))/10
            link = pairs.get((i,-1-end))
            if not link:
                break
            i,end = link
            if length>5000:
                break
        out.append([c,[[x/10,z/10] for x,z in path]])
out.sort(key=lambda o:(o[1][0][1]//2304,o[1][0][0]//2304))
json.dump(out,open(root/'graph.json','w'))
# Source vertices, including all forks, survive to a tenth of a metre.
v = np.concatenate([p for c,p in rows])
error = np.linalg.norm(v-np.round(v,1),axis=1)
print('vertices',len(v),'median/worst m',np.median(error),max(error))
print('paths',len(out),'tied junctions',len(adds),'source ends',sum(len(x)==1 for x in junctions.values()))
print('km', {k:round(sum(sh.LineString(p).length for c,p in out if c==k)/1000,3) for k in ('king','main','lane','forest')})

# Check the actual emitted graph, including broken arcs and duplicated edges.
degree = Counter()
for _,p in out:
    degree.update(map(key,p))
    degree.update(map(key,p[1:-1]))
tips = {k for k,d in degree.items() if d==1}
unexplained = tips-{key(p[i]) for _,p in rows for i in (0,-1)}
network = sh.STRtree([sh.LineString(p) for _,p in out])
points = sh.points(v)
errors = sh.distance(points,network.geometries[network.nearest(points)])
print('vertex to graph median/worst m',np.median(errors),max(errors))
# Also measure the original geometry before reconciling the ends
# of OSM ways with the primary survey. Include points along straights.
for source,raw in [('Ontario', lines[:int((root/'primary.count').read_text())]),
                   ('OSM', [sh.LineString(p) for p in json.load(open(root/'unsnapped.json'))])]:
    samples = sh.points(sh.get_coordinates(sh.segmentize(raw,4)))
    errors = sh.distance(samples,network.geometries[network.nearest(samples)])
    print(source,'4m samples',len(samples),'median/p95/worst m',np.percentile(errors,[50,95,100]))
print('terminals',len(tips),'unexplained',len(unexplained))
near = Counter()
for x,z in tips:
    pt = sh.Point(x/10,z/10)
    distances = [pt.distance(network.geometries[i]) for i in network.query(pt,predicate='dwithin',distance=2)]
    if len(distances)>1:
        near[round(sorted(distances)[1],1)] += 1
print('terminal near misses to another path, metres',near)
