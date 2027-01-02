import {fieldcraft} from '../shared/fieldcraft.js'
import {dayOfYear} from '../shared/season.js'
import {floats} from '../shared/flush.js'
import {isNight} from '../shared/talk.js'

// One voice from the family. Calls, the first startled step and the
// rush away have separate rhythms. Flight, strikes and splashes stay
// with their animation events.
export function fieldCalls(g){
 const last=new Map()
 return function calls(a,e,clock,q,x,y,z,d,snow){
  const {h,k}=a,kind=h.kind,f=fieldcraft[kind]
  if(!f||e.den||e.submerged||e.hp<=0||y<-.5||d>f.reach&&d>36||e.flush||e.wind||e.warn||e.running)return
  const bolt=e.flee>clock,alert=e.listen>clock,step=e.speed>.48&&!h.sky&&!h.perch&&!h.trunk&&!floats(kind)&&!e.phase
  const alarm=bolt&&!a.fled
  a.fled=bolt
  function play(key,rate,v,r){
   if(d>r||last.get(key)>clock)return
   last.set(key,clock+(key.startsWith('step-')||key.startsWith('hoof')?.12:1.65))
   const at={x,y:y+.17,z}
   if(g.sound?.emit)g.sound.emit(key,{at,rate,v,r,delay:d/340})
   else g.sound?.near?.(key,at,q,v)
  }
  if(alarm){
   play(f.alarm,f.rate,.65,34)
   a.call=clock+13
   return
  }
  if(step&&d<17&&clock>=(a.stepAt||0)){
   const hoof=['moose','elk','deer'].includes(kind)
   const heavy=hoof||kind==='bear'||kind==='wolf'
   a.stepAt=clock+Math.min(.87,(heavy?.87:.52)/e.speed+.12)
   play(hoof?(snow>.22?'hoof-snow':'hoof'):snow>.22?'step-grass':'step-forest',heavy?.91:1.36,heavy?.35:.2,heavy?19:11)
  }
  if(k||bolt||alert||e.stalk||d>f.reach||clock<(a.call||0))return
  const day=dayOfYear(g.w),night=isNight(clock)
  a.call=clock+13+26*h.seed
  if(f.call.startsWith('step-')||kind==='eagle'||kind==='heron'||kind==='cormorant')return
  if((kind==='wolf'||kind==='coyote')&&!night&&snow<.25)return
  if((kind==='moose'||kind==='elk')&&(day<89||day>118))return
  if(kind==='frog'&&!night&&clock%2400>210&&clock%2400<1100)return
  if((kind==='beaver'||kind==='turtle'||kind==='muskrat'||kind==='mink')&&!e.speed)return
  if(g.weather?.storm>.38&&kind!=='canadaGoose')return
  if(kind==='wolf'||kind==='coyote')a.call+=65
  play(f.call,f.rate,kind==='frog'?.85:.53,f.reach)
 }
}
