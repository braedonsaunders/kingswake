"""Bake every sheet whose pictures and points are here. bake.py workers [i_j ...]"""
import sys,os,json,subprocess,time
from concurrent.futures import ThreadPoolExecutor,as_completed
HERE=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(HERE));OUT=os.path.abspath('out');E=dict(os.environ,KW_BARE='1',OMP_NUM_THREADS='2',OPENBLAS_NUM_THREADS='2');PY=sys.executable
tiles={(t[3],t[4]) for t in json.load(open('tiles.json'))}
def need(i,j):
    x0,z0=i*2304-12,j*2304-12;x1,z1=x0+2336,z0+2336
    return {(X,Z) for X in range(x0//1000*1000,x1,1000) for Z in range(z0//1000*1000,z1,1000)}&tiles
def ready(s):
    i,j=map(int,s.split('_'));return all(os.path.exists(f'img/{s}.{k}.npy') for k in('spring','summer','tall')) and all(os.path.exists(f'raw/{X}_{Z}.npz') for X,Z in need(i,j))
def one(s):
    i,j=s.split('_');t=time.time();log=''
    for c in (['node',HERE+'/crags.mjs',R,'edge',s],[PY,HERE+'/crags.py','cells',i,j],['node',HERE+'/crags.mjs',R,'base',s],[PY,HERE+'/crags.py','pack',OUT+'/crags',i,j],[PY,HERE+'/woods.py','pack',i,j,OUT+'/woods']):
        p=subprocess.run(c,env=E,capture_output=True,text=True);log+=p.stdout
        if p.returncode:return s,False,p.stderr[-600:]
    for e in('npz','cells','base','edge'):
        if os.path.exists(f'crag/{s}.{e}'):os.remove(f'crag/{s}.{e}')
    open(f'out/done/{s}','w').write(log);return s,True,'%d s '%(time.time()-t)+' '.join(log.split('\n')[1:3])
os.makedirs('out/done',exist_ok=True);W=int(sys.argv[1]);only=sys.argv[2:]
S=only or sorted({f.split('.')[0] for f in os.listdir('img')})
todo=[s for s in S if ready(s) and (only or not os.path.exists(f'out/done/{s}'))];print(len(todo),'ready',flush=True)
with ThreadPoolExecutor(W) as p:
    for f in as_completed([p.submit(one,s) for s in todo]):print(*f.result(),flush=True)
