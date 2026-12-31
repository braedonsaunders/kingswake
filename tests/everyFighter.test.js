// A census, not a sample: every kind of foe as he is drawn on the road, every
// move he has. A fault of the kind shows up here whoever is wearing it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {roadFighter} from '../src/road.js'
import {bladeLength} from '../server/blade.js'
import {blows,fighters} from '../shared/combat.js'
import {heavy} from '../shared/heavy.js'

const everybody=[
 ...Object.keys(fighters).map(kind=>({kind})),
 ...Object.entries(heavy).map(([danger,h])=>({kind:h.kind,danger,size:h.scale,leader:true,group:'x'}))
]
const moves=Object.keys(blows).filter(m=>m!=='arrow'&&m!=='shot')
const figure=(who,move)=>{
 const e={id:1,index:0,x:0,y:0,z:0,hp:100,target:2,move,duration:.7,wind:0,swung:0,stun:0,...who}
 return {e,a:roadFighter(e),frame(now){this.a.update(now,0,0,false,this.e,now);this.a.group.updateMatrixWorld(true)}}
}

test('nobody’s head or hand jumps, whether a blow lands, is knocked aside or is heard early',()=>{
 const names=['head','hand1','hand-1'],at=new Vector3(),faults=[]
 for(const who of everybody)for(const move of moves)for(const scene of ['lands','knocked aside','heard early']){
  const f=figure(who,move),{e}=f
  let was,worst=0
  for(let i=0;i<130;i++){
   const now=1+i/60
   if(i===30)e.wind=now+.7
   // The stamp for a blow can be a little ahead of the time guessed by the page.
   if(e.wind&&now>=e.wind){e.swung=now+(scene==='heard early'?.05:0);e.wind=0}
   if(scene==='knocked aside'&&i===55){e.wind=0;e.stun=now+.7}
   f.frame(now)
   const pose=names.map(n=>f.a.bones[n].getWorldPosition(at).clone())
   if(was&&i>10)worst=Math.max(worst,...pose.map((q,k)=>q.distanceTo(was[k])))
   was=pose
  }
  // A clean swing carries a hand about 14 cm in a sixtieth of a second, and a
  // long-armed brute further. Half a metre or a metre is a snap.
  if(worst>.35*(who.size||1))faults.push([who.danger||who.kind,move,scene,+worst.toFixed(2)].join(' '))
 }
 assert.deepEqual(faults,[])
})

test('no foe can hit from further off than the weapon he is drawn with',()=>{
 const hilt=new Vector3(),tip=new Vector3(),faults=[]
 for(const who of everybody)for(const move of moves){
  // A shove is the body behind a shield. A knife belongs to those who follow up with one.
  if(move==='shove'||move==='knife'&&!['bandit','corsair'].includes(who.kind))continue
  const f=figure(who,move),{e}=f
  e.wind=2
  for(let i=0;i<=60;i++)f.frame(1+i/60)
  e.wind=0;e.swung=2
  let drawn=0
  for(let i=0;i<8;i++){f.frame(2+i/60);if(f.a.edge(hilt,tip))drawn=Math.max(drawn,-tip.z)}
  if(Math.abs(bladeLength(e,move)-drawn)>.1)faults.push([who.danger||who.kind,move,'drawn',drawn.toFixed(2),'allowed',bladeLength(e,move)].join(' '))
 }
 assert.deepEqual(faults,[])
})
