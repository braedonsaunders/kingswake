// Draw the actual fitted hulls broadside from 500 m, with no paint or sky.
// A common focal length keeps the sizes comparable.
import {voyage} from './harness.mjs'
import {writeFileSync} from 'node:fs'
process.env.VITE_DIAG='1'
const v=await voyage('profiles',({p,w})=>{
 w.time=675;p.travel=null;p.shipless=false;p.atYard=false
 Object.assign(p.ship,{active:true,x:-17000,z:1500,anchor:true,grace:1e9,total:9000})
},{preload:'./tests/fightFixture.mjs'})
try{
 await v.until(s=>s.mode==='nav')
 const png=await v.page.evaluate(async hunts=>{
  const {model}=await import('/src/shipwright.js'),{vessel,hulls}=await import('/shared/navy.js')
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  const W=hunts?830:576,H=hunts?492:384;c.width=W*4;c.height=H*(hunts?3:4)+124
  ctx.fillStyle='#faf8f0';ctx.fillRect(0,0,c.width,c.height)
  ctx.fillStyle='#1e353c';ctx.font='bold 39px Georgia';ctx.fillText(hunts?'Kingswake    /    Ten ships worth hunting':'Kingswake    /    Ships of the lake',38,62)
  ctx.font='23px Georgia';ctx.fillText('Broadside    ·    '+(hunts?600:500)+' m    ·    One scale    ·    60° trim',c.width-624,60)
  let n=0
  const {huntById}=await import('/shared/patrols.js'),{seaPrizes}=await import('/shared/seaPrizes.js')
  const row=hunts?['night','tongs','raid','assize','needle','queen','match','bellows','ox','warden'].map(key=>{
   const r=huntById.get(key)
   return [r.hull,key,seaPrizes[key].ship||r.name]
  }):Object.keys(hulls).map(k=>[k])
  for(const [id,hunt,name] of row){
   const h=hulls[id]
   if(h.tier<3)continue
   const s=Object.assign(vessel(1,{x:0,z:0},id),{active:true,anchor:false,canvas:1,trim:60,speed:7,yaw:0,sail:3,powder:true})
   if(hunt)Object.assign(s,{hunt,post:0,raidFit:huntById.get(hunt).role})
   const m=model(s,false)
   m.update(s,8,1,null)
   m.root.position.set(0,0,0);m.root.rotation.set(0,0,0);m.root.updateMatrixWorld(true)
   const x=n%4*W+W/2,y=100+Math.floor(n/4)*H+H-58;n++
   ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(-W/2,-H+58,W,H-58);ctx.clip()
   ctx.fillStyle='black'
   m.root.traverseVisible(o=>{
    if(!o.isMesh||o.material.transparent&&o.material.opacity<.8)return
    const total=o.isInstancedMesh?o.count:1
    for(let instance=0;instance<total;instance++){
    let mat=o.matrixWorld
    if(o.isInstancedMesh){
     mat=mat.clone()
     o.getMatrixAt(instance,mat)
     mat.premultiply(o.matrixWorld)
    }
    const g=o.geometry,p=g.attributes.position,a=mat.elements,idx=g.index?.array
    const points=new Float32Array(p.count*2)
    for(let j=0;j<p.count;j++){
     const u=p.getX(j),v=p.getY(j),w=p.getZ(j)
     const scale=(hunts?4640:3520)/((hunts?600:500)+a[0]*u+a[4]*v+a[8]*w+a[12])
     points[j*2]=(a[2]*u+a[6]*v+a[10]*w+a[14])*scale
     points[j*2+1]=-(a[1]*u+a[5]*v+a[9]*w+a[13])*scale
    }
    const end=Math.min(idx?.length??p.count,g.drawRange.count)
    ctx.beginPath()
    for(let j=0;j<end;j+=3){
     const a=(idx?idx[j]:j)*2,b=(idx?idx[j+1]:j+1)*2,d=(idx?idx[j+2]:j+2)*2
     if(points[a+1]>=0&&points[b+1]>=0&&points[d+1]>=0)continue
     if(o.material.side!==2&&(points[b]-points[a])*(points[d+1]-points[a+1])<(points[d]-points[a])*(points[b+1]-points[a+1]))continue
     ctx.moveTo(points[a],points[a+1])
     if(o.material.side===2&&(points[b]-points[a])*(points[d+1]-points[a+1])<(points[d]-points[a])*(points[b+1]-points[a+1])){
      ctx.lineTo(points[d],points[d+1]);ctx.lineTo(points[b],points[b+1])
     }else{ctx.lineTo(points[b],points[b+1]);ctx.lineTo(points[d],points[d+1])}
     ctx.closePath()
     if(j%6000===5997){ctx.fill();ctx.beginPath()}
    }
    ctx.fill()
    }
   })
   ctx.restore();m.dispose()
   ctx.fillStyle='#89928e';ctx.fillRect(x-W*.44,y,W*.88,1)
   ctx.textAlign='center';ctx.fillStyle='#173039';ctx.font='bold 25px Georgia';ctx.fillText(name||h.name,x,y+32)
   ctx.font='17px Georgia';ctx.fillText('TIER '+h.tier+'    /    '+h.L+' m',x,y+55)
  }
  return c.toDataURL().split(',')[1]
 },!!process.env.HUNTS)
 writeFileSync(v.out+'/broadside.png',Buffer.from(png,'base64'))
 if(v.errors.length)throw Error(v.errors[0])
}finally{await v.close()}
