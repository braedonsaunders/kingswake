import * as T from 'three'
import faces from './faces.js'
import cast from './cast.js'
import {piece,stock} from './props.js'

// A hat on somebody's head. Every hat is made to one block (tools/props/hats.py):
// its rim is an oval on y = 0. Where the brow is and how far apart the eyes are
// say how big the skull is and where the rim goes; whatever hair would come
// through the crown is pressed down inside it by the figure's own shader.
const RX=.088,RZ=.106
// How much further up or down it is worn, how far it tips back, how tight, and
// how much room there is inside.
const worn={
 felt:[.004,.1,1,.1],straw:[.006,.12,1,.08],tricorne:[.002,.1,1,.085],topper:[.008,.06,.98,.112],tuque:[-.004,.16,1.02,.1],bonnet:[.003,.12,1,.062],
 peaked:[.001,.1,.99,.06],souwester:[.002,.12,1.01,.1],circlet:[.004,.13,1,0],kettle:[-.002,.07,1.03,.104],fur:[-.002,.14,1.03,.106]
}
// Who has which. A number is what the felt or the wool was dyed with.
const pegs={
 'Kit Gannet':['tricorne'],'Osric Grey':['bonnet',0x3a5688,-.05],'Moss Pellar':['felt',0x5c6244],'Hester Wick':['felt',0x5a4c40],'Ulla Greyfen':['straw'],'Dar Willet':['topper'],
 'Lord Thorn':['kettle'],'Silke Haw':['straw'],'Jon Brack':['bonnet',0x8c3a30],'Jan Sedge':['felt',0x3c383a],'Lord Alder':['felt',0x3a3030],'Nan Plumb':['bonnet',0x6c7a56],'Giles Fir':['felt',0x7a7668],
 'Tom Little':['topper'],'Sola Vir':['tuque',0x3e4c78],'Rufus Clay':['felt',0x545046],'Vanna Tin':['circlet'],'Sim Senn':['topper'],'Mag Crowle':['felt',0xa05a34],'Arthur Loam':['bonnet',0x9c7a54],'Pip Cole':['felt',0x9a6048],
 'Lady Vey':['fur'],'Ames Drake':['felt',0x343036],'Hollis Row':['felt',0x6a7c50],'Rain Crow':['straw'],'May Dove':['bonnet',0xa49c8c],'Odo Penn':['topper'],'Fara Nine':['bonnet',0xa04658],
 'Colm Rust':['felt',0x7c6450],'Hart Oxley':['fur'],'Will Tern':['tuque',0xb83a30],'Tamsin Gill':['souwester'],'Bay Red':['fur'],'Win Reed':['bonnet',0x5c8070],'Pike Summer':['tricorne'],'Lew Hart':['souwester'],
 'Rue Moss':['felt',0x6a3e54],'Edra Flint':['kettle'],'Old Kitto':['tuque',0x6c8494],
 // Behind the counters, and across the card tables.
 'Ephraim Cobb':['bonnet',0x5c6e78],'Bertil Winnow':['straw'],'Zotique':['tuque',0xb83a30],'Télesphore Cobb':['felt',0x68747e],'Oona Drift':['souwester'],
 Baptiste:['tuque',0xb83a30],'Corin Thatch':['felt',0x72786c],'Tolliver':['felt',0x74486c],'Gaunt Perrick':['topper'],Sallow:['felt',0x3e3a34],'Barnaby Rusk':['topper'],'Rafe Cotter':['bonnet',0x60707c],Stannard:['peaked'],'Ivo Quince':['tricorne'],
 // In the rooms on the quays.
 'Lucius Bittern':['bonnet',0x7c3a4c],'Gil Fairlead':['tuque',0x5c7c54],'Anders Holm':['tuque',0x4c78a4],'Quincy Ashpole':['topper'],'Percival Inkpen':['felt',0x565c78],'An old pilot':['peaked'],'A docker':['bonnet',0x86604c],'A visitor':['felt',0x86745a],
 // Three brothers who have at least each chosen their own.
 Hobb:['peaked'],Lucien:['bonnet',0x31518c],Ozias:['felt',0x3e5c46],'The man in the long coat':['felt',0x2c2a2c],'The bread woman':['straw'],
 // And whoever has no more than a place where they are to be found.
 'camp.guide':['felt',0x6a6a44],'camp.shipwright':['tuque',0x6c7c84],'camp.fiddler':['felt',0x5c4636],'camp.eater1':['straw'],'camp.eater3':['tuque',0xb83a30],'camp.guest':['straw'],'camp.drinker':['fur'],'camp.dancer':['straw'],
 'music.leader':['felt',0x8a4632],'music.fid2':['felt',0x6c705c],'music.fid':['tuque',0x3f6a78],'music.low':['topper'],'music.drums':['bonnet',0x5c5a56],'music.brewer':['straw'],'music.dancer':['straw'],'music.sleeper':['straw'],
 'haven.c1':['straw'],'haven.c3':['topper'],'haven.c4':['bonnet',0x8c7a3c],'haven.c6':['bonnet',0x6c3a30],'haven.c9':['felt',0x565c40],'haven.gardener':['straw'],
 'fleche.pour':['straw'],'brigade.guide':['tuque',0xb83a30],'brigade.f1':['fur'],'brigade.f2':['tuque',0x3f5c8c],'brigade.f3':['tuque',0xb83a30],'brigade.f5':['felt',0x4a4238],'brigade.f6':['tuque',0x8c8a80],'brigade.f7':['topper'],'brigade.f8':['tuque',0x5c7a4c],
 'gullrock.keeper':['souwester'],'wasi.keeper':['straw'],'duchesnay.painter':['straw'],'lavase.sentry':['tricorne'],'lavase.captain':['tricorne'],'lavase.c1':['tuque',0xb83a30],'lavase.c2':['tuque',0x5a6c80],'lavase.g3':['fur'],
 'sturgeon.rollo':['felt',0x6c6a50],'grand.doctor':['felt',0x6a5c48],'grand.boatman':['souwester'],'grand.pies':['topper'],'grand.camper':['straw'],'grand.camper2':['felt',0x7a6a54]
}
export const hatOf=(who,kind)=>{const q=pegs[who];return q&&faces[kind]?{name:q[0],tint:q[1]??null,lean:q[2]||0}:null}
export function block(kind,name){
 const f=faces[kind],[up,tip,snug,room]=worn[name]||worn.felt;if(!f)return null
 const [a,b]=f.eyes.map(e=>e.at),s=Math.min(1.09,Math.max(.97,Math.abs(a[0]-b[0])/.069))*snug
 return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2+.05+up,z:(a[2]+b[2])/2-.006+RZ*s,tip,s,room:room*s,rx:RX*s,rz:RZ*s}
}
// A brim that slopes has to be cleared as well: metres down for a metre out, and
// a minus where it is mostly behind.
const drop={kettle:.46,souwester:-.72,felt:-.12,bonnet:0}
// For the figure's shader: where the rim lies, and what is left of the hair.
export const capUniforms=(kind,hat)=>{const q=hat&&hat.name!=='circlet'&&block(kind,hat.name);return q?{capAt:{value:new T.Vector4(q.x,q.y,q.z,q.tip)},capRoom:{value:new T.Vector4(q.rx*.945,q.rz*.945,q.room,drop[hat.name]||0)},capLow:{value:kind==='merchant'?.062:Math.abs(drop[hat.name]||0)>.3?.05:.016}}:null}
export const capVertex=`
  {float c=cos(capAt.w),s=sin(capAt.w);vec3 q=transformed-capAt.xyz;q.yz=vec2(c*q.y+s*q.z,-s*q.y+c*q.z);
   if(q.y>-.08&&transformed.y>1.6){float r=length(q.xz/capRoom.xy),slope=capRoom.w>0.?capRoom.w:-capRoom.w*(.3+.7*clamp(q.z/.07,0.,1.));
    if(r>1.&&slope>0.){float under=-slope*length(q.xz)*(1.-1./r)-.005;q.y=mix(q.y,min(q.y,under),1.-smoothstep(.012,.03,q.y));}
    float in1=smoothstep(-capLow,.02-capLow*.75,q.y);q.xz*=mix(1.,min(1.,1./max(r,.001)),in1);
    // Rounded off towards the top, so that nothing stands in the corners.
    float lid=capRoom.z*sqrt(max(0.,1.-.7*pow(min(1.,length(q.xz/capRoom.xy)),2.)));q.y=mix(q.y,min(q.y,lid),in1);
    q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z);transformed=q+capAt.xyz;}}`
export function wearHat(group,kind,hat){
 const q=block(kind,hat.name),head=group.getObjectByName('head');if(!q||!head)return null
 const at=cast[kind].joints.head,o=stock([piece('hat_'+hat.name,0,0,0,hat.turn||0,q.s,hat.tint)])
 o.position.set(q.x-at[0]/100,q.y-at[1]/100,q.z-at[2]/100);o.rotation.x=q.tip;o.rotation.z=hat.lean||0;head.add(o)
 return o
}
