// FARM=1 OUT=output/farm SIZE=900x532@1 node tests/wild.mjs
import {homeAt} from '../shared/farms.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {district} from '../shared/streets.js'
import {outpostError} from '../shared/lakeside.js'
import {breeds} from '../shared/pens.js'
const list=[
 ['Milk cow','west.byre',0],['Ox','west.byre',1],['Pig','west.pigsty',0],
 ['Piglet','west.pigsty',2],['Goat','thorn.goat',0],['Sheep','oak.sheepfold',1],
 ['Horse','thorn.horse',0],['Hen','cairn.henHouse',0],['Goose','veil.goose',0],
 ['Still Water','west.byre'],['Sylhaven','oak.sheepfold'],['Hammer Point','cairn.pigsty'],
 ['Clay plain','field'],...Object.entries(breeds).map(([k,b])=>[b.name,k]),['Feeding time','elm.byre']]
export async function shoot(page,out,c){
 let field
 for(let i=-244;i<=244&&!field;i++)for(let j=-30;j<=30;j++){
  const h=homeAt(c.source||c,i,j)
  if(h?.pens.length===3){field=h.pens[1];break}
 }
 const x0=-20388,z0=3607
 const pens=Object.entries(breeds).map(([kind,b],i)=>({id:93000+i,x:x0+(i%2)*17,z:z0+Math.floor(i/2)*18,kind,r:0,done:true,herd:{n:Math.min(b.max,5)}}))
 const test={logs:{},builds:[],holds:[{x:x0,z:z0-32,grade:2}]}
 for(const b of pens){
  const why=outpostError(test,c,b)
  if(why)throw Error(why)
  b.y=c.height(b.x,b.z);test.builds.push(b)
 }
 const sellers=c.ports.flatMap(p=>district(c.source||c,p).pens)
 await page.evaluate(async pens=>{
  const {structure}=await import('/src/foundation.js')
  g.hearths={}
  for(const b of pens){
   const o=structure(b,(x,z)=>chart.height(x,z));o.position.set(b.x,b.y,b.z);env.scene.add(o)
   w.province.builds.push(b)
  }
  window.camPen=(b,i,field,t)=>{
   const a=b.a||0,c=Math.cos(a),s=Math.sin(a),y=b.platform??chart.height(b.x,b.z)
   const q=g.walker={steps:0,lift:0,pitch:-.19,yaw:0}
   w.time=t;g.clock+=1;g.options.fov=i==null?53:42
   window.framePen=dt=>{
    w.time+=dt;g.clock+=dt
    const yard=g.stockyards.live.get(b.id)?.yard,animal=yard?.animals[i]?.body
    let x=b.x,z=b.z,top=y+.74,X=field?-7:5,Z=field?-26:14,h=field?21:6.5
    if(animal){
     const v=animal.group.position
     x+=v.x*c+v.z*s;z+=v.z*c-v.x*s
     const H={pig:.46,goat:.67,hen:.18,goose:.31,sheep:.59,cow:1,ox:1,horse:1.12}[animal.kind]*animal.group.scale.x
     top=b.y+v.y+H
     const side=Math.sign(-Math.sin(animal.group.rotation.y))
     X=H*side*1.44;Z=H*(animal.kind==='pig'?-3.55:3.17);h=H*.93
     if(animal.kind==='horse'||animal.kind==='cow'||animal.kind==='ox')h=H*1.24
    }
    q.x=x+X*c+Z*s;q.z=z+Z*c-X*s
    q.y=top+h-1.67;q.yaw=Math.atan2(x-q.x,q.z-z);q.pitch=Math.atan2(-h,Math.hypot(X,Z))
    env.onFoot(dt,q)
    return {live:yard?.animals.length,kind:animal?.kind,ready:animal?.mesh?.visible,y:q.y}
   }
  }
 },pens)
 const shots=[]
 if(!process.env.PERF)for(const [label,id,i] of list){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id)){
   const pic=readFileSync(out+'/'+label.replaceAll(' ','-')+'.jpg')
   shots.push({label,pic:'data:image/jpeg;base64,'+pic.toString('base64')})
   continue
  }
  const b=id==='field'?field:sellers.find(o=>o.id===id)||pens.find(o=>o.kind===id)
  const r=await page.evaluate(async ([b,i,field,t])=>{
   camPen(b,i,field,t)
   let r
   for(let k=0;k<76;k++){r=framePen(k<44?.002:.016);if(k%6===0)await new Promise(f=>setTimeout(f,12))}
   return r
  },[b,i,id==='field',Number(process.env.TIME||(id==='west.pigsty'?220:232))])
  console.log(label,JSON.stringify(r))
  if(!r.live||r.ready===false)throw Error('Missing '+label)
  const path=out+'/'+label.replaceAll(' ','-')+'.jpg'
  await page.screenshot({path,type:'jpeg',quality:94});shots.push({label,pic:'data:image/jpeg;base64,'+readFileSync(path).toString('base64')})
 }
 if(!process.env.PERF){
  const result=await page.evaluate(async shots=>{
   const c=document.createElement('canvas'),w=687,h=406
   c.width=3*w+44;c.height=6*(h+49)
   const g=c.getContext('2d')
   g.fillStyle='#0e1919';g.fillRect(0,0,c.width,c.height)
   for(const [i,row] of shots.entries()){
    const x=11+(i%3)*(w+11),y=40+Math.floor(i/3)*(h+49)
    g.font='bold 25px sans-serif';g.fillStyle='#f4dba6';g.fillText(row.label,x,y-10)
    const pic=new Image();pic.src=row.pic;await pic.decode();g.drawImage(pic,x,y,w,h)
   }
   return c.toDataURL('image/jpeg',.94)
  },shots)
  writeFileSync(out+'/all.jpg',Buffer.from(result.split(',')[1],'base64'))
 }
 const perf=await page.evaluate(async b=>{
  camPen(b,null,false,580)
  const costs=[],long=[],yards=g.stockyards,update=yards.update
  let sample=0
  yards.update=(...a)=>{const start=performance.now();update(...a);sample=performance.now()-start}
  for(let i=-480;i<300;i++){
   await new Promise(requestAnimationFrame);framePen(1/60)
   if(i>=0){costs.push(sample);if(sample>.7)long.push([i,sample])}
  }
  costs.sort((a,b)=>a-b)
  const direct=[]
  // Direct simulation, with neither scene streaming nor driver submission.
  for(let i=0;i<600;i++){
   w.time+=1/60;g.clock+=1/60
   yards.update(1/60,env.camera)
   direct.push(sample)
  }
  direct.sort((a,b)=>a-b)
  return {direct:{median:direct[300],p95:direct[570],worst:direct.at(-1)},long,pens:[...yards.live.keys()],frames:costs.length,median:costs[150],p95:costs[285],worst:costs.at(-1)}
 },pens[0])
 console.log(perf)
 writeFileSync(out+'/perf.json',JSON.stringify(perf))
}
