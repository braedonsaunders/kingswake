// The ward streams these with its landmarks so the same spire guides
// a boat in from the lake and a walker up the last street.
import {flag,banner} from '../../portsStreet.js'
import {bell} from '../../portsTrades.js'
import {brass,soot,sides} from '../../portsMason.js'
import {profile} from './profile.js'

export function belfry(m,lot,far=false){
 const p=profile(lot),{ridge,eave,l}=p,dye=lot.colour??l.dye
 const r=Math.min(2,lot.w*.31,lot.d*.29),y=ridge+2.6,h=4.9+(lot.seed%4)*.63
 const a=m.at(0,y,lot.d*.12),tile=[0x43464d,0x525553,0x50515b,0x665348][lot.seed%4]
 a.box('granite',l.rock,0,eave-y,0,r*1.82,y-eave,r*1.82)
 for(const v of [-.34,3.31])a.box('oak',dye,0,v,0,r*2.24,.39,r*2.24)
 for(const f of sides)for(const k of sides)a.box('oak',soot,r*f*.87,0,r*k*.87,.29,3.38,.29)
 // Flared skirts of slate above the open bell chamber.
 const top=a.at(0,3.66,0,Math.PI/8)
 top.facets('slate',tile,0,0,0,1.59*r,1.21,r,8)
 top.facets('slate',tile,0,1.2,0,r,h,.11,8)
 if(far){
  a.facets('plain',brass,0,.91,0,1.03,1.36,.47,6)
  a.box('oak',soot,0,h+4.8,0,.18,3,.18)
  for(const f of sides)a.at(1.34,0,0,f<0?Math.PI:0).panel('plain',dye,0,h+6.3,0,2.68,1.41)
  return
 }
 bell(a,0,1.02,0,1.02)
 a.box('oak',soot,0,2.74,0,2*r,.31,.43)
 for(let i=0;i<4;i++){
  const side=a.at(0,0,0,i*Math.PI/2).at(0,0,r*.87)
  for(const f of sides){
   side.beam('oak',l.style.rim,[r*f,.08,0],[f*.35,2.92,0],.15)
   side.beam('oak',soot,[r*f,2.08,0],[f*.48,3.38,0],.24)
   side.box('granite',l.rock,f*r*.93,-2.64,0,.39,2.61,.45)
   side.box('oak',l.style.rim,f*r*.93,-.58,0,.52,.21,.56)
  }
  side.box('oak',soot,0,.47,.08,r*2,.14,.14)
  side.box('brass',brass,0,3.48,r*.26,2.26*r,.053,.08)
  banner(side,0,-.48,.22,1.3,1.8,dye)
 }
 for(let i=0;i<8;i++){
  const rib=top.at(0,0,0,i*Math.PI/4)
  rib.beam('oak',soot,[0,0,r*1.59],[0,1.21,r],.12)
  rib.beam('oak',soot,[0,1.21,r],[0,h+1.21,.11],.103)
 }
 a.round('brass',brass,0,h+4.67,0,.32,.48,.16,10)
 flag(a,0,h+4.82,0,3,2.9,dye)
}
