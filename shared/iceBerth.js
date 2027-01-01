import {form,spars} from './hullDeck.js'
import {hulls} from './navy.js'
// Two skids hung from iron collars on a ship's post. The feet are on
// the partners themselves. There is headroom under the whole span.
const places={
 liner:[-9.83,0],heron:[.47,1],frigate:[-4.7,1],gunscow:[-4.57,0],
 longbarge:[-8.62,0],sovereign:[-4,1],crown:[-6.62,1],packet:[-6.66,0]
}
const sizes={runner:[3.8,1.3,1.35],yacht:[5.5,1.4,1.6],cutter:[5.6,1.45,1.7],steam:[5.8,1.45,1.9],dread:[9.6,3,2.65]}
export function iceBerth(hull,kind,side=1){
 const place=places[hull],size=sizes[kind],h=hulls[hull]
 if(!place||!size||h.tier<6||h.enemy||kind==='dread'&&hull!=='crown')return
 const [length,beam,height]=size,[z,i]=place,f=form(hull),mast=spars(hull)[i]
 // The Wind-Runner stacks the runner plank on edge to clear both
 // sets of raked shrouds. Set the War-Hulk's skids forward of her lug.
 const width=hull==='heron'?1.15:beam
 const x=side*(width*.5+(hull==='heron'?.43:hull==='gunscow'?.52:.72))
 const y=Math.max(...[-1,1].map(k=>f.sheer((z+k*length*.5)/f.half)))+2.4
 return {x,y,z,length,width,height,side,post:mast.z,head:mast.height,top:y+height+1.12,reach:h.B/2+13}
}
export function acrossSkids(b,f,u,v){
 return b&&Math.abs(f.x-b.x)<u+b.width*.5+.08&&Math.abs(f.z-b.z)<v+b.length*.5+.11
}
