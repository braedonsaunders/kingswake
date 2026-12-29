import * as T from 'three'
import {standAt} from '../shared/forestStand.js'

// What kind of ground each corner of a terrain tile is, for the shader:
// marsh, meadow, field and bare rock, then sand, leaf fall, depth of water and damp.
export function dressPoint(a,b,i,X,Z,h,country,far=false){
 const k=4*i,m=country.mix(X,Z)
 let marsh=Math.min(1,m[1]+m[3]+m[4]),mead=Math.min(1,m[6]+m[10]*.85+m[7]*.5),rock=m[8]
 const f=country.forest(X,Z),leaf=f.leaf,needle=f.pine+f.jack+f.spruce+f.fir+f.cedar+f.larch,near=country.nearWater(X,Z)
 let litter=Math.min(1,leaf/(leaf+needle+.06))
 let damp=Math.min(1,m[2]*.8+(near<5?1-near/5:0))
 const st=standAt(country,X,Z,h,{w:f,near})
 if(st.strength>.2){
  const s=st.strength,kind=st.kind
  if(kind==='cedar_swamp'){damp=Math.min(1,damp+.55*s);litter*=(1-.65*s)}
  else if(kind==='pine_rock'){rock=Math.min(1,rock+.52*s);litter*=(1-.75*s);damp*=(1-.5*s)}
  else if(kind==='birch_hill'){litter=Math.min(1,litter+.55*s);mead=Math.min(1,mead+.22*s)}
  else if(kind==='burn'){rock=Math.min(1,rock+.28*s);litter*=(1-.6*s);damp*=(1-.5*s)}
  else if(kind==='beaver_meadow'){mead=Math.min(1,mead+.68*s);damp=Math.min(1,damp+.3*s)}
  else if(kind==='sugar_bush'){litter=Math.min(1,litter+.78*s);mead*=(1-.5*s)}
  else if(kind==='boulder_field'){rock=Math.min(1,rock+.42*s);damp=Math.min(1,damp+.25*s)}
  else if(kind==='hemlock_dark'){litter*=(1-.82*s);damp=Math.min(1,damp+.24*s);mead*=(1-.6*s)}
 }
 a[k]=255*marsh;a[k+1]=255*mead;a[k+2]=255*m[5];a[k+3]=255*rock
 b[k]=255*m[9];b[k+1]=255*litter
 // How deep it lies under a pond or a brook, in quarters of ten metres.
 const pool=country.still(X,Z)
 b[k+2]=pool===null?0:far?255:255*Math.min(1,Math.max(0,pool-h)/2.5)
 b[k+3]=255*damp
}

export function dressGround(geo,x,z,scale,chart,y=0,far=false){
 const country=(chart.source||chart).country,p=geo.attributes.position,n=p.count
 const a=new Uint8Array(4*n),b=new Uint8Array(4*n)
 if(country){
  const seen=new Map(),width=1<<14
  for(let i=0;i<n;i++){
   const u=p.getX(i)*scale,v=p.getZ(i)*scale,key=Math.round(u*16)+width*Math.round(v*16),was=seen.get(key)
   if(was!==undefined){for(let j=0;j<4;j++){a[4*i+j]=a[4*was+j];b[4*i+j]=b[4*was+j]}continue}
   seen.set(key,i)
   dressPoint(a,b,i,x+u,z+v,y+p.getY(i)*scale,country,far)
  }
 }
 geo.setAttribute('groundA',new T.BufferAttribute(a,4,true))
 geo.setAttribute('groundB',new T.BufferAttribute(b,4,true))
}
