import * as T from 'three/webgpu'
import {reactionAt} from '../shared/citizens.js'
import {wearShipKit} from './kitOutWear.js'

const {sin,cos,atan2,hypot,min,max}=Math
const P=new T.Vector3()

export function registerDeckHull(g,id,entry){
 if(!g)return
 ;(g.deckHulls??=new Map()).set(id,entry)
}
export function unregisterDeckHull(g,id){
 g?.deckHulls?.delete(id)
}

function deckHullRoot(g,ref){
 if(!ref||!g)return null
 if(ref.root)return ref.root
 if(ref.kind==='ship')return g.drawnHull?.(ref.id)||null
 if(ref.kind==='galley'){
  const l=g.galleys?.list?.find(o=>o.s.id===ref.id)
  return l?.near?.visible?l.near:l?.far?.visible?l.far:null
 }
 if(ref.kind==='hull')return g.deckHulls?.get(ref.id)?.root||null
 return null
}

// World yaw of any hull root (top-level or nested) from its updated matrixWorld.
function rootYaw(root){
 const e=root.matrixWorld.elements
 return atan2(e[8],e[10])
}

// Place a vessel person on their live hull matrix in the same frame the hull
// moved, preserving wound/startle facing and applying ship kit overrides.
export function deckPlace(g,p,q){
 const ref=p.deckHull
 if(!ref)return false
 const at=p.at
 if(ref.overboard){
  q._dl=null
  const root=deckHullRoot(g,ref)
  if(root){
   root.updateMatrixWorld()
   const wy=rootYaw(root),c=cos(wy),s=sin(wy)
   q.x=root.matrixWorld.elements[12]+c*at.lx+s*at.lz
   q.z=root.matrixWorld.elements[14]-s*at.lx+c*at.lz
   const wave=g.seaWave?.(q.x,q.z,g.clock)||0
   q.y=at.ly+wave
   if(!reactionAt(g.w,p.key))q.a=wy+(at.lyaw||0)
  }
 }else if(ref.kind!=='point'){
  const root=deckHullRoot(g,ref)
  if(root){
   root.updateMatrixWorld()
   let lx=at.lx,ly=at.ly,lz=at.lz,moveYaw=null
   if(ref.kind==='ship'){
    const now=g.clock??g.w?.time??0,dl=q._dl
    // Somebody being dragged goes where they are dragged, not at a walk.
    if(ref.flat||!dl||dl.id!==ref.id||dl.root!==root.id){
     q._dl={id:ref.id,root:root.id,x:lx,y:ly,z:lz,t:now}
    }else{
     const dt=min(.12,max(0,now-dl.t))
     dl.t=now
     const dx=lx-dl.x,dy=ly-dl.y,dz=lz-dl.z,d=hypot(dx,dz)
     if(d>.04&&d<9){
      const step=min(d,(d>.9?3.8:2.6)*dt)
      dl.x+=dx/d*step;dl.z+=dz/d*step;dl.y+=dy*min(1,dt*10)
      if(!reactionAt(g.w,p.key)&&d>.22){
       q.clip=d>1?'run':'walk';q.run=now;q.prop=null
       moveYaw=atan2(dx,dz)
      }
     }else{
      dl.x=lx;dl.y=ly;dl.z=lz
     }
    }
    lx=q._dl.x;ly=q._dl.y;lz=q._dl.z
   }
   P.set(lx,ly,lz).applyMatrix4(root.matrixWorld)
   q.x=P.x;q.y=P.y;q.z=P.z
   if(!reactionAt(g.w,p.key))q.a=rootYaw(root)+(moveYaw??(at.lyaw||0))
  }
 }
 if(ref.kind==='ship')q.hand.flat=!!ref.flat
 if(ref.kind==='ship'&&ref.ship&&ref.seat>=0){
  wearShipKit(q.hand,ref.ship,ref.seat)
 }
 if(p.talk)q.hand.talk=p.talk
 if(p.galley){
  q.lx=at.lx;q.ly=at.ly;q.lz=at.lz;q.do=q.clip
  if(q.hand.voice==null)q.hand.voice=p.seed%6
 }
 return true
}

function deckRootOf(g,deck){
 if(!deck||!g)return null
 const id=String(deck.id||'')
 if(deck.hull||id.startsWith('e:')||id.startsWith('p:')){
  return g.drawnHull?.(+id.slice(2))||null
 }
 if(deck.site||id.startsWith('site:')){
  return g.deckHulls?.get('site:'+(deck.site||id.slice(5)))?.root||null
 }
 const l=g.galleys?.list?.find(o=>o.s.id===deck.id)
 return l?.near?.visible?l.near:l?.far?.visible?l.far:null
}

// Height change per metre along the two deck axes. A fighter's root
// stays upright, but each sole takes the hull's roll and pitch.
export function deckGrade(g,deck,out){
 const root=deckRootOf(g,deck)
 if(root){
  root.updateWorldMatrix(true,false)
  const m=root.matrixWorld.elements
  return out.set(m[1],0,m[9])
 }
 const y=deckStand(g,deck,0,0,0,out).y
 const x=deckStand(g,deck,1,0,0,out).y-y
 const z=deckStand(g,deck,0,0,1,out).y-y
 return out.set(x,0,z)
}

// Transform a deck-local point into world space for any vessel or floating site.
export function deckStand(g,deck,x,y,z,out=new T.Vector3()){
 if(!deck)return out.set(x,y,z)
 const root=deckRootOf(g,deck)
 if(root){
  root.updateMatrixWorld()
  return out.set(x,y,z).applyMatrix4(root.matrixWorld)
 }
 const id=String(deck.id||'')
 if((deck.hull||id.startsWith('e:')||id.startsWith('p:'))&&g.boarders?.stand){
  return g.boarders.stand(id,x,y,z,out)
 }
 return g.galley?.stand?g.galley.stand(deck,x,y,z,out):out.set(x,y,z)
}

export function deckStandYaw(g,deck,fallback=0){
 if(!deck||deck.a==null)return fallback
 const root=deckRootOf(g,deck)
 if(!root)return fallback
 root.updateMatrixWorld()
 return rootYaw(root)+deck.a
}
