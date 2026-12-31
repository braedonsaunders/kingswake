"""Copy the finished sheets into the game and list them."""
import os,shutil,json
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));done=os.listdir('out/done')
for kind,name in(('crags','cragIndex'),('woods','woodIndex')):
    L=[]
    done=os.listdir('out/done')
    had={tuple(v) for v in json.loads(open(f'{R}/shared/{name}.js').read().split('sheets=')[1])}
    for s in sorted(set(done)|{'%d_%d'%t for t in had}):
        a=f'out/{kind}/{s}.bin';b=f'{R}/public/lake/{kind}/{s}.bin'
        if not os.path.exists(a):continue
        L.append([int(v) for v in s.split('_')])
        if s in done and (not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a)):shutil.copy2(a,b)
    L.sort();open(f'{R}/shared/{name}.js','w').write('// Written with the sheets by tools/sharp.\nexport const sheets='+str(L).replace(' ','')+'\n')
    print(kind,len(L),sum(os.path.getsize(f'{R}/public/lake/{kind}/{a}_{b}.bin') for a,b in L)//1024,'KB')
