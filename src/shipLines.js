import {MathUtils} from 'three'
import {specs} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
const {smoothstep,lerp}=MathUtils,{sin}=Math
export function lines(s){
 // Her deck and rail come from the lines everybody walks by.
 const skiff=s.hull==='swift'||s.hull==='mackinaw'
 const h=specs(s),{H}=h,f=form(s.hull),{half,width,sheer,inward}=f
 function skinAt(side,t,u,pad=0){
  const cap=sheer(t),base=H*(-.98+.52*t**4-.32*t**5)*f.keel
  // The shallow boats need a full bilge below the lowered cabin sole.
  const y=base+(cap-base)*u,full=skiff?smoothstep(t,.32,.57)*smoothstep(y,-.72,-.06):0
  return [side*(width(t)*lerp(sin(u*1.82)**f.flat,.973,full*(1-smoothstep(u,.7,1)))+pad),y,half*t*(1-.08*(1-u)*t**4*(1-full))]
 }
 const outer=(side,t,y,pad=0)=>[side*(width(t)-inward(y)+pad),sheer(t)+y,half*t]
 return {...h,h,...f,people:s.hunt==='raid'&&!s.post&&!s.warrant?'dwarf':h.people,hull:s.hull,skinAt,outer}
}
