import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {relative,resolve,sep} from 'node:path'
import {PNG} from 'playwright-core/lib/utilsBundle'

// Mean and worst 5% tile mean in 100 × OKLab, minimum brightness SSIM.
const limits={
 default:[.25,1,.995],
 cave:[.85,1.6,.993],
 harbour:[.4,1.2,.994],
 village:[.4,1.2,.994]
}

const linear=Float64Array.from({length:256},(_,i)=>{
 const c=i/255
 return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
})
function lab(rgb,i,out){
 const r=linear[rgb[i]],g=linear[rgb[i+1]],b=linear[rgb[i+2]]
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b)
 const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b)
 const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
 out[0]=.2104542553*l+.793617785*m-.0040720468*s
 out[1]=1.9779984951*l-2.428592205*m+.4505937099*s
 out[2]=.0259040371*l+.7827717662*m-.808675766*s
}

function measure(a,b,path){
 const {width,height}=a
 if(width!==b.width||height!==b.height)throw Error('Different image dimensions')
 const diff=new PNG({width,height}),tiles=[],p=[],q=[]
 let total=0,structure=0
 for(let y=0;y<height;y+=16)for(let x=0;x<width;x+=16){
  let n=0,u=0,v=0,uu=0,vv=0,uv=0,sum=0
  for(let j=y;j<Math.min(y+16,height);j++)for(let k=x;k<Math.min(x+16,width);k++){
   const i=4*(j*width+k)
   lab(a.data,i,p)
   lab(b.data,i,q)
   const l=p[0],r=q[0]
   sum+=100*Math.sqrt((l-r)**2+(p[1]-q[1])**2+(p[2]-q[2])**2)
   n++;u+=l;v+=r;uu+=l*l;vv+=r*r;uv+=l*r
   for(let c=i;c<i+3;c++)diff.data[c]=Math.min(255,8*Math.abs(a.data[c]-b.data[c]))
   diff.data[i+3]=255
  }
  u/=n;v/=n
  structure+=n*(2*u*v+.0001)/(u*u+v*v+.0001)*(2*(uv/n-u*v)+.0009)/(uu/n-u*u+vv/n-v*v+.0009)
  total+=sum
  tiles.push(sum/n)
 }
 writeFileSync(path,PNG.sync.write(diff))
 const tail=tiles.sort((a,b)=>b-a).slice(0,Math.ceil(tiles.length*.05))
 return [total/(width*height),tail.reduce((a,b)=>a+b)/tail.length,structure/(width*height)]
}

export function compare(a,b){
 const names=dir=>readdirSync(dir).filter(f=>/^[a-z0-9-]+\.png$/.test(f)).map(f=>f.slice(0,-4))
 const all=new Set([...names(a),...names(b)])
 if(!all.size)throw Error('No views')
 const rows=[]
 for(const name of all){
  const paths=[resolve(a,name+'.png'),resolve(b,name+'.png'),resolve(b,name+'.diff.png')]
  let score=Infinity,msg='Missing or unreadable view'
  try{
   const [mean,tail,ssim]=measure(PNG.sync.read(readFileSync(paths[0])),PNG.sync.read(readFileSync(paths[1])),paths[2])
   const [m,t,s]=limits[name]||limits.default
   score=Math.max(mean/m,tail/t,(1-ssim)/(1-s))
   msg=[mean,tail,ssim].map(x=>x.toFixed(5)).join(' / ')
  }catch(e){if(e.message==='Different image dimensions')msg=e.message}
  const fail=score>1
  if(fail)process.exitCode=1
  const label=(fail?'FAIL ':'PASS ')+name+' '+msg
  const images=Number.isFinite(score)?paths.map((p,i)=>{
   const url=relative(b,p).split(sep).map(encodeURIComponent).join('/')
   return '<a href="'+url+'"><img alt="'+['A','B','8× difference'][i]+'" src="'+url+'"></a>'
  }).join(''):''
  rows.push({score,label,html:'<h2 class="'+(fail?'bad':'')+'">'+label+'</h2><div>'+images+'</div>'})
 }
 rows.sort((a,b)=>b.score-a.score)
 console.log('View · mean / worst 5% / SSIM')
 for(const r of rows)console.log(r.label)
 writeFileSync(resolve(b,'index.html'),'<!doctype html><meta charset="utf-8"><title>Views</title><style>body{background:#16191c;color:#ddd;font:14px system-ui}h2{font:16px monospace}.bad{color:salmon}div{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}img{width:100%}</style><h1>A · B · absolute difference ×8</h1>Mean / worst 5% / SSIM'+rows.map(r=>r.html).join(''))
}
