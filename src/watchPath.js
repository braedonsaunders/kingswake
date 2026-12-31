import {outfit,shows} from './wardrobe.js'

// Consecutive members of a watch have different faces under the same colours.
export function uniform(id,top){
 let n=Math.abs(id)*7919
 const rng=()=>((n=n*48271%2147483647)/2147483647)
 const kind=id%2?'captain':'guard',look=outfit(kind,rng)
 // The colour goes on whatever shows most, which under a coat is not the shirt.
 return {kind,look:{...look,top,[shows(kind,look)]:top},height:.956+.09*rng()}
}

// Only a quiet patrol bends its path around a conversation. Pick one side
// for the entire pass, including camera changes and the turn back at the end
// of a beat. A fight always uses the server position.
const {abs,sin,cos,hypot,max,min,atan2}=Math
export function passBy(actor,e,q,shot,town,dt){
 if(e.target||e.down){actor.pass=null;return q}
 let path=actor.pass
 if(!path&&!shot)return q
 if(!path){
  if(hypot(q.x-shot.face.x,q.z-shot.face.z)>6)return q
  const ux=-sin(e.angle),uz=-cos(e.angle),X=q.x,Z=q.z
  const project=p=>[(p.x-X)*ux+(p.z-Z)*uz,(p.x-X)*uz-(p.z-Z)*ux]
  const [a,b]=project(shot.face),[c,d]=project(shot.eye)
  const lo=min(a,c),hi=max(a,c),left=min(b-1.6,d-1),right=max(b+1.6,d+1)
  if(left>=0||right<=0||hi< -2.5)return q
  const shape=t=>{const f=max(0,min(1,1-max(0,lo-t,t-hi)/2.65));return f*f*(3-2*f)}
  const at=(t,r)=>({x:X+ux*t+uz*r,z:Z+uz*t-ux*r})
  const clear=r=>{
   if(!town)return true
   for(let t=max(0,lo-2.65);t<hi+2.65;t+=.23){
    const {x,z}=at(t,r*shape(t))
    if(town.blocked(x,z)||abs(town.ground(x,z)-q.y)>.55)return false
   }
   return true
  }
  const sides=abs(left)<right?[left,right]:[right,left],side=sides.find(clear)
  // No room to pass between the walls. Wait short of the speaker.
  path=actor.pass={project,at,shape,side,lo,hi,x:q.x,z:q.z}
 }
 const [t,v]=path.project(q),r=path.side
 const point=!shot?q:r==null?path.at(min(t,path.lo-1.55),v):path.at(t,v+(r-v)*path.shape(t))
 const dx=point.x-path.x,dz=point.z-path.z,l=hypot(dx,dz),step=min(1,dt*3.8/(l||1))
 path.x+=dx*step;path.z+=dz*step
 const x=path.x,z=path.z
 if((!shot||t>path.hi+2.65||t<path.lo-2.65&&path.started)&&hypot(x-q.x,z-q.z)<.02)actor.pass=null
 if(t>=path.lo-2.65)path.started=true
 return {x,z,y:town?.ground(x,z)??q.y,angle:l>.001?atan2(-dx,-dz):e.angle}
}
