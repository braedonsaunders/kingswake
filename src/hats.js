import {hatCut} from './hatCut.js'
import * as T from 'three'
import {heads,headNo,faceOf,kinds} from './kinds.js'
import {piece,stock,whenReady} from './props.js'
import {weathering} from './seasonView.js'
import {rigOf} from './tailorShop.js'
import {BUILD} from './rig.js'

// A hat on somebody's head. Every hat is made to one block (tools/props/hats.py):
// its rim is an oval on y = 0. Where the brow is and how far apart the eyes are
// say how big the skull is and where the rim goes; whatever hair would come
// through the crown is pressed down inside it by the figure's own shader.
// RIM: how far over the eyes.
const RX=.088,RZ=.106,RIM=.042
// How much further up or down it is worn, how far it tips back, how tight, and
// how much room there is inside.
const worn={
 felt:[.002,.1,.97,.105],straw:[.004,.12,.96,.08],coif:[.001,.07,1,.101],nasal:[.005,.04,1,.118],
 circlet:[.004,.13,1,0],kettle:[.004,.07,1,.104],fur:[-.005,.14,.97,.106]
}
// Who has which. A number is what the felt or the wool was dyed with.
const pegs={
 'Kit Gannet':['felt'],'Moss Pellar':['felt',0x5c6244],'Tansy Wenlow':['felt',0x5a4c40],'Mother Sesska':['straw'],'Rissek':['felt'],
 'Lord Thorn':['kettle'],'Silke Redhand':['straw'],'Jon Brack':['coif',0x8c3a30],'Jan Sedge':['felt',0x3c383a],'Lord Alder':['felt',0x3a3030],'Nan Plumb':['coif',0x6c7a56],'Giles Fir':['felt',0x7a7668],
 'Tom Little':['felt'],'Sola Vir':['felt',0x3e4c78],'Rufus Clay':['felt',0x545046],'Vanna Tin':['circlet'],'Sim Senn':['felt'],'Mogra':['felt',0xa05a34],'Dura Mudlark':['coif',0x9c7a54],'Ulgan Nineteeth':['felt',0x9a6048],
 'Lady Vey':['fur'],'Ames Drake':['felt',0x343036],'Hollis Row':['felt',0x6a7c50],'Hroom':['straw'],'Glaum':['coif',0xa49c8c],'Odo Penn':['felt'],'Fara Nine':['coif',0xa04658],
 'Lorn Rust':['felt',0x7c6450],'Hart Oxley':['fur'],'Will Tern':['felt',0xb83a30],'Ussha':['straw'],'Skeesh':['fur'],'Lissk':['coif',0x5c8070],'Pike Summer':['felt'],'Lew Hart':['straw'],
 'Rue Moss':['felt',0x6a3e54],'Edra Flint':['kettle'],'Old Kitto':['felt',0x6c8494],
 // Behind the counters, and across the card tables.
 'Ephraim Cobb':['coif',0x5c6e78],'Bertil Winnow':['straw'],'Zotique':['felt',0xb83a30],'Télesphore Cobb':['felt',0x68747e],'Oona Drift':['straw'],
 Baptiste:['felt',0x3f7a66],'Tansy Boot':['felt',0x4c6242],'Barnaby Rusk':['coif',0x5a7480],'Ember Dunn':['felt',0xb83a30],Gannick:['fur'],Hake:['kettle'],'Corin Thatch':null,Tolliver:null,'Gaunt Perrick':null,Sallow:null,'Rafe Cotter':null,Stannard:null,'Ivo Quince':null,Pale:null,
 // In the rooms on the quays.
 'Lucius Bittern':['coif',0x7c3a4c],'Gil Fairlead':['felt',0x5c7c54],'Anders Holm':['felt',0x4c78a4],'Quincy Ashpole':['felt'],'Percival Inkpen':['felt',0x565c78],'An old pilot':['felt'],'A docker':['coif',0x86604c],'A visitor':['felt',0x86745a],
 // Three brothers who have at least each chosen their own.
 Hobb:['felt'],Lucien:['coif',0x31518c],Ozias:['felt',0x3e5c46],'The man in the long coat':['felt',0x2c2a2c],'The bread woman':['straw'],
 // And whoever has no more than a place where they are to be found.
 'camp.guide':['felt',0x6a6a44],'camp.shipwright':['felt',0x6c7c84],'camp.fiddler':['felt',0x5c4636],'camp.eater1':['straw'],'camp.eater3':['felt',0xb83a30],'camp.guest':['straw'],'camp.drinker':['fur'],'camp.dancer':['straw'],
 'music.leader':['felt',0x8a4632],'music.fid2':['felt',0x6c705c],'music.fid':['felt',0x3f6a78],'music.low':['felt'],'music.drums':['coif',0x5c5a56],'music.brewer':['straw'],'music.dancer':['straw'],'music.sleeper':['straw'],
 'haven.c1':['straw'],'haven.c3':['felt'],'haven.c4':['coif',0x8c7a3c],'haven.c6':['coif',0x6c3a30],'haven.c9':['felt',0x565c40],'haven.gardener':['straw'],
 'fleche.pour':['straw'],'brigade.guide':['felt',0xb83a30],'brigade.f1':['fur'],'brigade.f2':['felt',0x3f5c8c],'brigade.f3':['felt',0xb83a30],'brigade.f5':['felt',0x4a4238],'brigade.f6':['felt',0x8c8a80],'brigade.f7':['felt'],'brigade.f8':['felt',0x5c7a4c],
 'gullrock.keeper':['straw'],'wasi.keeper':['straw'],'duchesnay.painter':['straw'],'lavase.sentry':['felt'],'lavase.captain':['felt'],'lavase.c1':['felt',0xb83a30],'lavase.c2':['felt',0x5a6c80],'lavase.g3':['fur'],
 'sturgeon.rollo':['felt',0x6c6a50],'grand.doctor':['felt',0x6a5c48],'grand.boatman':['straw'],'grand.pies':['felt'],'grand.camper':['straw'],'grand.camper2':['felt',0x7a6a54]
}
// Some heads have more hair than any hat would hold.
const big=(face,look)=>!look?.hairStyle&&!heads[headNo(face)]?.hat
export const hatOf=(who,kind,look)=>{const q=(!look?.people||look.people==='human')&&who in pegs?pegs[who]:kinds[kind]?.hat&&[kinds[kind].hat];return q&&!big(faceOf(kind,look),look)?{name:q[0],tint:q[1]??null,lean:q[2]||0}:null}
// Where a hat goes on this head, and what room is in it, in the tailor's own measure.
export function block(marks,name){
 const [up,tip,snug,room]=worn[name]||worn.felt,[a,b]=marks.eyes,long=marks.back-marks.front,s=Math.min(Math.max(1,marks.wide/(2*RX+.006)),Math.max(.76,(marks.wide+.006)/(2*RX),(Math.min(long,marks.wide*1.27)-.004)/(2*RZ)))*snug
 return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2+RIM+up,z:(marks.front+marks.back)/2,tip,s,room:room*s*(hatCut('hat_'+name)?.[1]??1)*.93,rx:RX*s,rz:RZ*s}
}
// A brim that slopes has to be cleared as well: metres down for a metre out, and
// a minus where it is mostly behind.
const drop={straw:.29,kettle:.46}
const press=(marks,name)=>{if(name==='circlet')return null;const q=block(marks,name);return {at:new T.Vector4(q.x,q.y,q.z,q.tip),room:new T.Vector4(q.rx*.92,q.rz*.92,q.room,drop[name]||0),low:Math.abs(drop[name]||0)>.3?.036:.016}}
// Tells the hair what it is under.
export function capFor(material,hat){
 const {uniforms:own,cut}=material.userData,set=()=>{const p=cut.marks?.eyes&&press(cut.marks,hat.name);if(!p)return;own.capAt.value=p.at;own.capRoom.value=p.room;own.capLow.value=p.low;own.capTop.value=0}
 if(cut.ready)set();else cut.waiting.push(set)
}
const lay=(o,marks,sex,name,lean=0)=>{const q=block(marks,name),k=BUILD[sex].head,rig=rigOf(sex).head,neck=marks.neck;o.position.set((q.x-neck[0])*k,(q.y-neck[1])*k,(q.z-neck[2])*k+(marks.fore||0));o.rotation.set(q.tip,0,lean);o.scale.setScalar(k)}
// A close hat has its own draw. Leave the town's shared goods alone.
let hatMaterial
function settled(hat){
 const m=hat.children[0]
 if(!m?.material.kw)return
 if(!hatMaterial){
  hatMaterial=m.material.clone()
  hatMaterial.defines={...m.material.defines}
  hatMaterial.userData={...m.material.userData,hat:true}
  hatMaterial.kw={...m.material.kw,key:'hat'}
 }
 m.material=hatMaterial
}
// Use the same batched goods layout as the first hat on a close head.
export function warmHat(root){
 const sample=stock([piece('hat_felt',0,0,0)])
 root.add(sample)
 whenReady(()=>{
  settled(sample)
  const m=sample.children[0]
  if(!m)return
  m.frustumCulled=false
  // Keep the batch for every loading pass, including the sun cameras.
  m.onBeforeRender=m.onBeforeShadow=()=>{
   m._multiDrawCount=1
   m._multiDrawCounts[0]=0
  }
 })
 return sample
}
export function wearHat(group,kind,hat){
 const head=group.getObjectByName('head'),cut=group.children[0].material.userData.cut;if(!head||!cut)return null
 const o=stock([piece('hat_'+hat.name,0,0,0,hat.turn||0,1,hat.tint)]);o.visible=false;head.add(o)
 // The plain goods program is already live in every port. Only a hat
 // worn in the cold needs the separate snow layer.
 if(hatWeather(0)===2)whenReady(()=>settled(o))
 const set=()=>{if(!cut.marks?.eyes)return;lay(o,cut.marks,cut.sex,hat.name,hat.lean||0);o.scale.multiplyScalar(block(cut.marks,hat.name).s);o.visible=!o.covered};if(cut.ready)set();else cut.waiting.push(set)
 return o
}
// The rest of the town. Whoever has no name still has a head, and it is dealt
// from what they are wearing, so the same person always comes out in the same hat.
// kind: how many in ten have one, and which. Whoever wears a kerchief already is asked less often.
const dealt={
 sailor:'felt felt straw',merchant:'felt fur straw',deckhand:'straw coif',cook:'coif straw',elder:'felt fur',crone:'straw coif',lad:'felt coif',cub:'coif felt',lass:'straw coif',
 docker:'coif felt straw',lord:'fur felt',clerk:'felt coif straw',captain:'felt straw',rover:'felt fur straw',smith:'felt coif',goodwife:'straw coif coif felt',maid:'straw coif coif'
},felts=[0x5a4c40,0x3c383a,0x5c6244,0x7a7668,0x6a4632,0x545046,0x4c4a58,0x8a7452,0x46343a],linens=[0xbdb19b,0xb3a48b,0x93877b,0xd6caaa]
export const rack=Object.keys(worn)
export const fits=(kind,look)=>!big(faceOf(kind,look),look)
// One choice per spell of weather. Snow cover lasts between storms.
export const hatWeather=rain=>weathering.snow>.12||weathering.cold>.65?2:rain>.32?1:0
export function hatFor(kind,look,weather=0){
 const k=kinds[kind];if(!look||big(faceOf(kind,look),look))return null
 if(look.people&&look.people!=='human'&&!k.hat&&!weather&&!look.streetHat)return null
 if(k.hat&&!weather)return {name:k.hat,tint:k.hat==='felt'?0x4a4634:null,lean:0}
 const d=dealt[kind];if(!d)return null
 let h=2166136261;for(const v of [look.top,look.bottom,look.second,look.style,look.shape?.[0],look.shape?.[1]])h=Math.imul(h^(Math.round((v??7)*100)|0),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995)>>>0;h^=h>>>15
 if((h>>>0)%20<(look.streetHat&&look.people&&look.people!=='human'?8:1)&&!weather)return null
 const list=d.split(' '),dry=list[(h>>>5)%list.length]
 const name=weather===2?(h&3?'felt':'fur'):weather===1?'straw':dry
 const dyes=name==='felt'?felts:name==='coif'?linens:null
 return {name,tint:dyes?dyes[(h>>>9)%dyes.length]:null,lean:((h>>>14)%7-3)*.02}
}
// For a crowd that is drawn all at once: everybody's own number on this rack says
// which rim their hair goes under, and none at all is nought. Every head of one
// sex has its eyes in the same place, so one measure does for all of them.
const usual={}
export const usualMarks=sex=>usual[sex]??=(l=>({...l[0].marks,wide:l.reduce((n,h)=>n+h.marks.wide,0)/l.length,front:l.reduce((n,h)=>n+h.marks.front,0)/l.length,back:l.reduce((n,h)=>n+h.marks.back,0)/l.length}))(heads.filter(h=>!h.people&&h.sex===sex))
export function capAll(){
 const list=['m','w','c'].flatMap(s=>rack.map(name=>press(usualMarks(s),name)))
 return {at:list.map(u=>u?u.at:new T.Vector4(0,9,0,0)),room:list.map(u=>u?u.room:new T.Vector4(1,1,1,0)),low:list.map(u=>u?u.low:.01)}
}
export const capNo=(sex,name)=>'mwc'.indexOf(sex)*rack.length+rack.indexOf(name)+1
// Where any hat goes on this head, against the tailor's own measure of it; and
// what is left for the hat itself to say.
export function crownOf(sex,lift=[0,0,0]){const m=usualMarks(sex),q=block(m,'felt');return new T.Matrix4().makeTranslation(q.x+lift[0],(m.eyes[0][1]+m.eyes[1][1])/2+RIM+lift[1],q.z+lift[2]).scale(new T.Vector3().setScalar(q.s/worn.felt[2]))}
export const setOf=name=>{const [up,tip,snug]=worn[name];return new T.Matrix4().compose(new T.Vector3(0,up,0),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),tip),new T.Vector3(snug,snug,snug))}
