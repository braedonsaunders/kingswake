import {hitching} from './hitching.js'
import {roadLines} from './roadLines.js'
export {roadLines}
const index=new Map(),cell=n=>Math.floor(n/128),key=(x,z)=>x+z*2048
export const stands=[]
for(const [port,to,width,line] of roadLines){
 const [a,b,x,z]=line
 if(to==='gate'){
  const out=roadLines.find(r=>r[0]===port&&r[1]!=='gate'&&r[2]>3)||roadLines.find(r=>r[0]===port&&r[1]!=='gate')
  const yaw=out?Math.atan2(out[3][2]-x,z-out[3][3]):Math.atan2(x-a,b-z)
  stands.push({port,x,z,yaw})
 }
 for(let i=2;i<line.length;i+=2){
  const u=line[i-2],v=line[i-1],dx=line[i]-u,dz=line[i+1]-v,rr=dx*dx+dz*dz
  if(!rr)continue
  const span={u,v,dx,dz,rr,r:width*.5}
  for(let c=cell(Math.min(u,u+dx)-9);c<=cell(Math.max(u,u+dx)+9);c++)
   for(let d=cell(Math.min(v,v+dz)-9);d<=cell(Math.max(v,v+dz)+9);d++){
    const id=key(c,d)
    if(!index.has(id))index.set(id,[])
    index.get(id).push(span)
   }
 }
}
export function track(x,z,pad=0){
 const list=index.get(key(cell(x),cell(z)))
 if(list)for(const {u,v,dx,dz,rr,r} of list){
  const a=x-u,b=z-v,t=Math.min(1,Math.max(0,(a*dx+b*dz)/rr))
  if((a-t*dx)**2+(b-t*dz)**2<=(r+pad)**2)return true
 }
 return false
}
export function spans(x,z,r){
 const found=new Set()
 for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
  const list=index.get(key(i,j))
  if(list)for(const s of list)found.add(s)
 }
 return found
}

export const rails=hitching.map(([port,kind,x,z,yaw,side])=>({
 port,kind,id:port+'-'+kind,x,z,yaw:yaw-side*.44,v:0,turn:0,side
}))
const yardCells=new Map()
for(const rail of rails){
 for(let i=cell(rail.x-5);i<=cell(rail.x+5);i++)for(let j=cell(rail.z-5);j<=cell(rail.z+5);j++){
  const k=key(i,j)
  if(!yardCells.has(k))yardCells.set(k,[])
  yardCells.get(k).push(rail)
 }
}
export function atRail(x,z){
 const nearby=yardCells.get(key(cell(x),cell(z)))
 return nearby&&nearby.some(v=>Math.abs(v.x-x)<5&&Math.abs(v.z-z)<5)
}
