import {sides,iron} from './portsMason.js'
import {hash} from './timbers.js'
import {log,boulder,rubble,cabin,grey,peeled,sign} from './backwoods.js'
import {plant} from './portsGreens.js'
import {makeFolk} from './folk.js'
import {makeBeast} from './beasts.js'
import {coated} from './dealers.js'
import {straw,well} from './farmYard.js'
import {each,boards,trim,roofZ,rails,strawFloor,hayHeap,wheelOff,washing,woodstack,garden,silver,sawn,frameHouse,gallery,dimmed} from './wayKit.js'
import {house,pot,posting} from '../shared/wayPlans.js'
// Houses that stand by themselves along the road, and who has them.
const {sin,cos,PI,min,max,abs,hypot,floor,round,atan2}=Math
// Beasts that belong to a place. Each has a patch to walk about in: x,z,r.
export function herd(kit,list){
 const all=(list||[]).map((o,i)=>{const q=makeBeast(o.kind,{scale:o.size||1,seed:hash(i,kit.site.index||1)}),v={o,q,x:o.x,z:o.z,a:o.a||0,gx:o.x,gz:o.z,wait:4+9*hash(i,2),go:0};if(o.coat&&o.coat!=='bay')q.mesh.material=v.skin=coated(q.mesh.material,o.coat);kit.root.add(q.group);return v})
 return {all,update({t,dt,d}){for(const [i,v] of all.entries()){const {o,q}=v;q.group.visible=d<150;if(d>=150)continue
   v.wait-=dt;let speed=0
   if(o.r&&v.wait<0){const x=v.gx-v.x,z=v.gz-v.z,L=hypot(x,z);if(!v.go||L<.3){v.go=1;const a=(hash(i,floor(t))*2-1)*PI,r=o.r*hash(i+3,floor(t));if(L<.3||v.go===0||!v.set){v.set=true;v.gx=o.x+r*sin(a);v.gz=o.z+r*cos(a)}if(L<.3){v.wait=6+14*hash(i,floor(t)+5);v.set=false}}else{speed=q.way.walk*.7;const want=atan2(-x,-z),off=atan2(sin(want-v.a),cos(want-v.a));v.a+=max(-dt*1.4,min(dt*1.4,off));if(abs(off)<.8){v.x-=sin(v.a)*speed*dt;v.z-=cos(v.a)*speed*dt}else speed*=.4}}
   const y=o.y??kit.ground(v.x,v.z);q.group.position.set(v.x,y,v.z);q.group.rotation.y=v.a;q.update(t+i*7,dt,speed,{graze:!speed&&o.graze!==false&&sin(t*.13+i*2.1)>-.2?1:0,look:.7*sin(t*.31+i*3)},d)}},
  dispose(){for(const v of all){v.q.dispose();v.skin?.dispose()}}}
}
// Whoever is about, and everything that breathes.
export function living(kit,{more=[],update,dispose}={}){const dim=dimmed(kit.lights),folk=makeFolk(kit,kit.site.folk||[]),beasts=herd(kit,[...(kit.site.beasts||[]),...more]);return {update(o){dim(o);folk.update(o);beasts.update(o);update?.(o)},dispose(){folk.dispose();beasts.dispose();dispose?.()}}}
const weeds=(b,ground,n,at,seed=1,h=.8)=>each(n,i=>{const [x,z]=at(i);plant(b,[2,10,4,3,2][(i+seed)%5],x,ground(x,z)-.03,z,h*(.7+.6*hash(i,seed)),h*(.6+.5*hash(i,seed+2)),i*1.7,{shade:.85+.2*hash(i,4)})})
export {weeds}
const dyes=[0x7a2f2a,0x2f5a6a,0x3f5f4a,0x8a6a2a,0x4a3a5a,0x6e4a30],walls=[grey,peeled,[0xa8845c,0x9a7752,0xb59067,0x8d6c49],[0x8f7a60,0x837058,0x9c876b,0x776450]]
export function* homestead(kit){
 const {b,site:s,palette,ground,root,lights}=kit;straw(palette)
 const H={...house,...s.house},m=b.at(H.x,H.y,H.z),look=s.look||0,dark=!!s.dark,tone=walls[look%4],dye=dyes[look%6],seed=s.index||1,side=look%2?-1:1
 cabin(m,{w:H.w,d:H.d,h:2.45,porch:H.porch,seed,lit:!dark,base:.3,inside:false,tints:tone,rise:1.9+.25*(look%3),chimney:{x:side*(H.w/2+.35),z:-.3,wide:1},holes:[{side:'f',at:-.9,w:1.05,y0:0,y1:2.05,kind:'door',dye,ajar:0},{side:'f',at:1.55,w:.95,y0:.85,y1:1.85,kind:'window',dye},{side:side>0?'l':'r',at:-.2,w:.9,y0:.9,y1:1.85,kind:'window',dye},{side:'b',at:0,w:.8,y0:.95,y1:1.8,kind:'window',dye}]})
 if(dark)b.fx.smoke=b.fx.smoke?.filter?.(()=>false)
 m.box('plain',0x2a2018,0,0,0,H.w-.35,2.4,H.d-.35);each(2,i=>b.box('oak',grey[i],H.x-.9,H.y-.17-.15*i,H.z+H.d/2+H.porch+.28+.3*i,1.5,.06,.32));for(const f of sides)b.beam('oak',0x6b4d33,[H.x-.9+f*.65,H.y-.1,H.z+H.d/2+H.porch+.05],[H.x-.9+f*.65,-.12,H.z+H.d/2+H.porch+.9],.06,.16)
 yield
 const P=H.z+H.d/2
 if(dark){for(const [y,r] of [[.75,.12],[1.35,-.1]])m.at(-.9,y,H.d/2+.16,0).beam('oak',grey[2],[-.8,-r*.5,0],[.8,r*.5,0],.16,.03);for(const [y,r] of [[1.1,.2],[1.5,-.12]])m.at(1.55,y,H.d/2+.2).beam('oak',grey[1],[-.75,-r*.5,0],[.75,r*.5,0],.15,.03);{const n=m.at(-1.12,1.5,H.d/2+.2,.0);n.box('lime',0xf3ead2,0,0,-.004,.24,.32,.008,.95);n.round('plain',iron,0,.29,0,.012,.02,.012,6)}m.put('chair',1.2,0,H.d/2+.8,2.6,1,null,.0,1.5)}
 else{m.lamp(-.05,2.12,H.d/2+.42,.7,{glow:1.9});lights.push({x:H.x-.05,y:H.y+1.8,z:P+.55,power:8});m.put('chair',2.3,0,H.d/2+.75,-.3,1);m.put('basket',.6,0,H.d/2+.5,.4,.9);m.put('broom',-2.2,.0,H.d/2+.22,.2,1,null,-.12);if(look%2)m.put('cat',2.9,0,H.d/2+1.2,.5,1);else m.put('pumpkin',3.0,0,H.d/2+1.3,.5,1);each(3,i=>m.put(['garlic','onions','herbs'][i],-2.8+i*.3,1.95,H.d/2+.24,0,1.2))}
 yield
 if(s.garden){const [x,z]=s.garden,w=s.garden[2]||6.4,d=s.garden[3]||5.2;garden(b,ground,x,z,w,d,{seed});if(look%2===0){const q=b.at(x-1.2,ground(x-1.2,z+.2),z+.2,.4);q.round('oak',grey[1],0,0,0,.045,1.8,.035,7);q.beam('oak',grey[2],[-.7,1.36,0],[.7,1.42,0],.05);q.box('canvas',0x6a4a3a,0,.7,0,.42,.72,.2);for(const f of sides)q.beam('canvas',0x6a4a3a,[f*.2,1.36,0],[f*.62,1.32,0],.16,.14);q.round('canvas',0xd2bb8e,0,1.5,0,.14,.26,.11,10);q.put('hat_straw',0,1.7,0,.3,1)}yield}
 if(s.well){const [x,z]=s.well;well(b.at(x,ground(x,z),z,.3*look))}
 if(s.stack){const [x,z,L]=s.stack;woodstack(b,x,ground(x,z),z,.03,L||3,{seed});b.put('stump',x+2.6,ground(x+2.6,z+1.4)-.04,z+1.4,.3,.9);if(!dark)b.put('axe',x+2.6,ground(x+2.6,z+1.4)+.38,z+1.4,.7,1,null,0,-2.2);each(7,i=>log(b,[x+1.8+1.5*hash(i,2),ground(x+2,z+2)+.07,z+1.9+.9*hash(i,3)],[x+2+1.5*hash(i,4),ground(x+2,z+2)+.08,z+2.1+.9*hash(i,5)],.06,{sides:6}))}
 yield
 if(s.lean){const {x,z}=s.lean,q=b.at(x,ground(x,z),z);for(const f of sides){for(const v of [-3.05,1.8])log(q,[f*1.95,-.4,v],[f*1.95,v<0?2.35:3.1,v],.09,{tint:peeled[1]});log(q,[f*1.95,2.33,-3.2],[f*1.95,3.2,2.1],.075,{tint:peeled[2]})}boards(q.at(0,0,-3.12,PI),3.9,2.35,[],silver,{seed:seed+3});for(const f of sides)boards(q.at(f*2,0,-.6,f*PI/2),5,u=>2.7-f*u*.17,[],silver,{seed:seed+4+f});roofZ(q.at(0,0,-.55,PI/2),[[3.2,2.42],[-3.0,3.36]],-2.35,2.35,{f:1,seed,edge:0x7a6751});q.put('barrel',1.5,0,-2.7,.4,1);q.put('hay',-1.4,0,-2.6,.2,1);strawFloor(q,0,-.6,3.4,4.4,{seed,n:90});collarOn(q,seed);yield}
 if(s.paddock){const p=s.paddock,X=p.w/2,Z=p.d/2;rails(b,ground,[[p.x-1.6,p.z+Z],[p.x-X,p.z+Z],[p.x-X,p.z-Z],[p.x+X,p.z-Z],[p.x+X,p.z+Z],[p.x+1.6,p.z+Z]],{seed});b.put('trough',p.x+X-1,ground(p.x+X-1,p.z-Z+1.4),p.z-Z+1.4,PI/2,1);if(dark){log(b,[p.x-1.5,ground(p.x,p.z+Z)+.12,p.z+Z+.5],[p.x+1.4,ground(p.x,p.z+Z)+.1,p.z+Z+1.1],.05,{tint:grey[1]});log(b,[p.x-1.2,ground(p.x,p.z+Z)+.1,p.z+Z+1],[p.x+1.6,ground(p.x,p.z+Z)+.12,p.z+Z+.3],.05,{tint:grey[2]})}
  // The tree somebody left standing for the shade of it.
  hayHeap(b,p.x-X+1.6,ground(p.x-X+1.6,p.z-Z+1.6)-.05,p.z-Z+1.6,1.0,.95,seed);yield}
 if(s.line_){const [x,z]=s.line_,L=s.line_[2]||4.8;washing(b,ground,[x,z-L/2],[x+.3,z+L/2],{seed,n:dark?1:6});b.put('basket',x+.9,ground(x+.9,z),z,.4,1.1)}
 if(dark&&s.id==='find.horse')washing(b,ground,[-11.8,2],[-11.4,6.6],{seed:3,n:1})
 for(const o of s.goods||[])b.put(o[0],o[1],ground(o[1],o[2])+(o[5]||0),o[2],o[3]||0,o[4]||1)
 if(s.hens)each(s.hens,i=>{const x=2+5*(hash(i,seed)-.5),z=3+4*(hash(i,seed+1)-.5);b.put('hen',x,ground(x,z),z,i*2.1,1)})
 // Flowers where somebody is at home, and thistles where nobody is.
 weeds(b,ground,s.grown?46:16,i=>s.grown?[(hash(i,5)-.5)*25,(hash(i,6)-.5)*18+.5]:[H.x+(i%2?1:-1)*(1.9+1.5*hash(i,5)),P+H.porch+.25+.2*hash(i,6)],seed,s.grown?.85:.6)
 // A gate on the road, for the look of it.
 for(const f of sides){const x=H.x-.9+f*1.1,z=10.4,y=ground(x,z);log(b,[x,y-.4,z],[x,y+1.35,z],.08,{tint:grey[2]});rails(b,ground,[[x,z],[x+f*(f<0?4.6:5.4),z]],{seed:seed+f,h:.95,rows:[.35,.8]})}
 if(s.sign)sign(kit,s.sign,{x:H.x+.9,y:ground(H.x+.9,10.5)+1.05,z:10.62,w:1.5,h:.4,size:.55})
 return living(kit)
}
function collarOn(q,seed){wheelOff(q,-1.72,0,-1.2,.5,{a:PI/2,lie:-.13});q.put('coil',1.4,0,-1.8,.4,.8)}
// ---------------------------------------------------------------------------
export function* limekiln(kit){
 const {b,site:s,palette,ground,lights}=kit;straw(palette)
 const K=pot,seed=s.index||1,tones=[0xb8ae9d,0xa89d8c,0xc4b9a5,0x9a8f80,0xcfc5b2]
 // Dry stone, battered, a course at a time, with one arch in the front of it.
 let y=-.6;for(let j=0;y<K.h;j++){const h=.3+.1*hash(j,3),R=K.r+.42-.13*max(0,y);for(let a=hash(j,9)*.4,end=a+2*PI;a<end-.05;){const w=min((end-a)*R,.5+.55*hash(a*9,j+seed)),q=a+w/R/2,u=R*sin(q),v=R*cos(q);if(!(v>0&&abs(u)<.64+w*.3&&y<1.5)){const m=b.at(K.x+u*(1+.012*(hash(q,j)-.5)),y,K.z+v*(1+.012*(hash(j,q)-.5)),q+.07*(hash(q*3,j)-.5));m.box('rock',tones[floor(hash(q*7,j+seed)*5)],0,.012,-.22,w-.028,h-.026,.52+.09*hash(q*5,j),.72+.18*hash(q,j+4))}a+=w/R}y+=h;if(j%4===3)yield}
 b.round('rock',0x5a5249,K.x,-.5,K.z,K.r+.24,K.h+.42,K.r-.36,24,false);for(let i=0;i<9;i++){const a=PI*(i+.5)/9;boulder(b,K.x+.72*cos(a),1.32+.6*sin(a),K.z+K.r+.16,.34,.5,.6,{seed:i,fine:1,moss:0,a:0,tint:tones[i%5]})}
 b.box('plain',0x16100c,K.x,-.1,K.z+K.r-.45,1.3,1.6,.2);b.box('plain',0xefe9dc,K.x,-.06,K.z+K.r+.1,1.1,.3,1.0,.9);b.fire(K.x,.25,K.z+K.r-.1,.7,.55,{smoke:0,halo:3});b.round('plain',0x1a130e,K.x,K.h-.05,K.z,K.r-.75,.06,K.r-.75,18);b.fire(K.x,K.h-.1,K.z,1.4,.7,{smoke:0,halo:4});for(const [i,k] of [.9,1.2,.8].entries())b.effect('smoke',K.x+(i-1)*.7,K.h+.5+i*.2,K.z,.9*k,.55);lights.push({x:K.x,y:.8,z:K.z+3.2,power:16,colour:0xff8038},{x:K.x,y:K.h+1,z:K.z,power:12,colour:0xff8038})
 for(const f of sides)for(const v of [-.7,.7])log(b,[K.x+f*(K.r+.35),-.3,K.z+v],[K.x+f*(K.r-.2),K.h-.2,K.z+v],.1,{tint:0x7a6a58});yield
 // The bridge from the bank to the lip, for the barrow.
 {const z0=K.z-K.r-2.8,z1=K.z-K.r+.75;each(18,i=>b.box('oak',grey[i%4],K.x,K.h-.08,z0+(i+.5)*(z1-z0)/18,1.7,.06,(z1-z0)/18-.012));for(const f of sides){log(b,[K.x+f*.8,K.h-.2,z0-.3],[K.x+f*.8,K.h-.2,z1],.1,{tint:grey[3]});log(b,[K.x+f*.85,K.h-.3,z0+.5],[K.x+f*.85,K.h+.95,z0+.5],.05,{tint:grey[1]});log(b,[K.x+f*.85,K.h-.3,z1-.6],[K.x+f*.85,K.h+.95,z1-.6],.05,{tint:grey[1]});log(b,[K.x+f*.85,K.h+.85,z0],[K.x+f*.85,K.h+.85,z1],.04,{tint:grey[2]})}b.put('wheelbarrow',K.x,K.h,z0+.9,PI,1)}
 rubble(b,ground,[[-10.6,-8.2,1.5],[-9.6,-7.0,1.1],[-3.0,-8.0,1.3],[-2.4,-6.9,.8],[-11.2,-5.6,.9]].map(o=>[...o,o[2]*.7,.3,{moss:.2}]))
 // Stone waiting to go in, and lime that has come out.
 each(24,i=>boulder(b,-10.6+(hash(i,1)-.5)*2,ground(-10.6,2.6)+.15+.6*hash(i,3)*(1-abs(hash(i,1)-.5)),2.6+(hash(i,2)-.5)*2.4,.55,.42,.5,{seed:i,fine:1,moss:0,tint:tones[i%5]}));yield
 {const X=2.6,Z=-4.4;for(const f of sides)for(const z of [-6.5,-2.3])b.box('oak',0x7c6044,X+f*2.6,-.4,z,.17,z<-4?3.1:3.7,.17);boards(b.at(X,0,-6.6,PI),5.4,2.65,[],silver,{seed});for(const f of sides)boards(b.at(X+f*2.65,0,Z,f*PI/2),4.4,u=>2.95-f*u*.14,[],silver,{seed:seed+f+3});roofZ(b.at(X,0,Z,PI/2),[[2.55,2.72],[-2.55,3.45]],-3.05,3.05,{f:1,seed,edge:0x7a6751})
  each(7,i=>b.put('barrel',X-1.9+(i%4)*.75,i<4?0:.0,-6+(i>3?.85:0),i,1));each(5,i=>b.put('sack',X+1.4+.45*(i%2),.24*floor(i/2),-5.8+.3*(i%3),i,1,0xf4f0e6));{let last;const n=12;for(let j=0;j<=4;j++){const row=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,r=1.25*(1-j/4)**.8*(1+.08*sin(a*3));row.push(b.vertex('plain',0xf2eee4,[X+.2+r*sin(a),j/4*.85-.03,-3.6+r*cos(a)],[sin(a)*.6,.8,cos(a)*.6],0,0,.82+.05*j))}if(last)for(let i=0;i<n;i++)b.link('plain',last[i],last[i+1],row[i+1],last[i],row[i+1],row[i]);last=row}}
  b.put('spade',X+1.0,.3,-3.0,.4,1,null,.5);b.lamp(X,2.6,-2.4,.7,{glow:2});lights.push({x:X,y:2.3,z:-2.2,power:8})}
 // The fence, as it was left by a man with both arms in the air.
 rails(b,ground,[[11.6,-7],[11.6,10],[9.6,10]],{seed});rails(b,ground,[[-12,10],[4.4,10]],{seed:seed+1});each(5,i=>{const x=5+4*hash(i,1),z=9.4+1.2*(hash(i,2)-.5),a=hash(i,3)*3;log(b,[x,ground(x,z)+.07,z],[x+1.6*cos(a),ground(x,z)+.1+.2*hash(i,4),z+1.6*sin(a)],.045,{tint:grey[i%4]})})
 // White crumbs of it wherever a barrow has gone.
 each(90,i=>{const t=hash(i,1),x=K.x+(8.6)*t+(hash(i,2)-.5)*2.2,z=.6-3*t*t+(hash(i,3)-.5)*2.4+(t<.2?1:0),r=.03+.07*hash(i,4)**2;b.at(x,ground(x,z),z,i).round('plain',0xeae5d9,0,-.01,0,r,r*.9,r*.55,5)})
 b.put('bucket',-1.6,ground(-1.6,1.1),1.1,.3,1,0xf2eee4);b.put('trough',8.8,ground(8.8,-3),-3,PI/2,1);b.put('pick',-8.6,ground(-8.6,2.2)+.4,2.2,.4,1,null,.9);weeds(b,ground,14,i=>[-12+24*hash(i,7),9.2+.7*hash(i,8)],seed)
 return living(kit,{more:[{kind:'horse',x:9.2,z:-4.6,a:.4,size:.82,coat:'roan',graze:true}]})
}
// ---------------------------------------------------------------------------
export function* posthouse(kit){
 const {b,site:s,palette,ground,lights}=kit;straw(palette)
 const H=posting,S=H.shed,q=b.at(H.x,H.y,H.z),wall=0xdcc79a,T=0x7a2f26,roof=[0x6f665c,0x645b52,0x7b7166,0x5c544b],seed=s.index||1
 yield* frameHouse(q,{w:H.w,d:H.d,h:2.8,rise:2.3,wall,trim:0xf0e6cc,roof,dye:T,base:.3,seed,chimneys:[[H.w/2-.7,0,.8],[-H.w/2+.7,0,.7]],holes:[{side:'f',at:0,w:1.05,y1:2.15,kind:'door',light:.4},...[-3.3,-1.75,1.75,3.3].map((at,i)=>({side:'f',at,w:.85,y0:.75,y1:1.95,lit:i!==0})),{side:'l',at:0,w:.9,y0:.8,y1:1.95},{side:'r',at:0,w:.9,y0:.8,y1:1.95},{side:'l',at:0,w:.7,y0:3.3,y1:4.1,plain:true},{side:'r',at:0,w:.7,y0:3.3,y1:4.1,plain:true},{side:'b',at:-2,w:.9,y0:.8,y1:1.9},{side:'b',at:2,w:.9,y0:.8,y1:1.9}]})
 gallery(q,H.w,H.d/2,H.porch,{trim:0xf0e6cc,roof,seed,wall:2.95,h:2.3,step:0,gap:1.6,down:.35});yield
 // The bench, the clock that tells the time of a coach, a bag that was never collected.
 {const z=H.d/2;q.box('oak',0x7a5a3a,2.6,.44,z+.5,1.9,.06,.42);q.box('oak',0x7a5a3a,2.6,.62,z+.3,1.9,.4,.05);for(const f of sides)q.box('oak',0x6b4d33,2.6+f*.8,0,z+.5,.08,.44,.4);q.put('clock',4.1,0,z+.42,-.3,1);q.put('sack',-1.2,0,z+.45,.4,1);q.box('lime',0xf0e6cc,-2.42,1.35,z+.045,.42,.56,.012,.95);q.box('oak',0x4a3524,-2.42,1.31,z+.04,.5,.04,.03);q.lamp(1.0,2.2,z+.5,.75,{glow:2.2});lights.push({x:H.x+1,y:H.y+1.9,z:H.z+z+.7,power:9})}
 sign(kit,'ROYAL MAIL\nBELLSOUND  ·  PINEFAST',{x:H.x,y:H.y+3.16,z:H.z+H.d/2+H.porch*.72,w:3.9,h:.78,size:.5,double:false,wood:['#6d251e','#521a15'],ink:'#f4e6be'})
 // The coach arch. One wheel has worn a groove in the stone, always the same one.
 {const m=b.at(S.x,0,S.z),X=S.w/2,Z=S.d/2,slope=x=>3.55+(X-abs(x))/X*1.7;for(const f of sides){boards(m.at(f*X,0,0,f*PI/2),S.d,3.55,[],[0xb9a57c,0xad9a72,0xc4b088,0xa28f69],{seed:seed+f+2});for(const z of [-Z+.12,0,Z-.12])m.box('oak',0x6b4d33,f*(X-.12),-.2,z,.18,3.7,.18)}boards(m.at(0,0,-Z,PI),S.w,slope,[],[0xb9a57c,0xad9a72,0xc4b088,0xa28f69],{seed:seed+6});boards(m.at(0,0,Z),S.w,slope,[[-2.4,2.4,-.2,3.35]],[0xb9a57c,0xad9a72,0xc4b088,0xa28f69],{seed:seed+7});trim(m.at(0,0,Z),[-2.4,2.4,-.1,3.35],T,{sill:false,w:.18})
  for(const f of sides)m.beam('oak',T,[f*2.45,2.4,Z+.03],[f*1.5,3.4,Z+.03],.16,.06);for(const z of [-Z+.1,0,Z-.1])for(const f of sides)m.beam('oak',0x6b4d33,[f*(X-.1),3.5,z],[0,5.12,z],.13);roofZ(m,[[X+.45,3.36],[0,5.32]],-Z-.4,Z+.4,{seed,colours:roof,edge:0xf0e6cc});m.box('oak',0x5f564c,0,5.3,0,.3,.06,S.d+.8);b.box('flag',0xb0a898,S.x,-.2,S.z,S.w-.3,.22,S.d-.3);strawFloor(m,0,-1,4.6,5,{seed,n:70});wheelOff(m,-2.7,0,-2.2,.62,{a:PI/2,lie:-.14});collarHook(m,X)
  m.lamp(0,3.2,Z+.3,.85,{glow:2.6});lights.push({x:S.x,y:2.9,z:S.z+Z+.4,power:11});const k=b.at(S.x-.0,5.45,S.z+.0);k.round('plain',iron,0,-.1,0,.02,.9,.014,6);k.at(0,.72,0,.5).face('plain',0x4a3a24,[-.4,0,0],[.35,0,0],[.2,.26,0],[-.3,.22,0]);k.at(0,.72,0,.5).face('plain',0x4a3a24,[-.3,.22,.002],[.2,.26,.002],[.35,0,.002],[-.4,0,.002])}
 yield
 b.put('trough',-10.4,ground(-10.4,4.6),4.6,PI/2,1.15);b.put('bucket',-9.7,ground(-9.7,3.4),3.4,.5,1);for(const x of [-3,-.4]){const y=ground(x,6.4);b.box('oak',peeled[2],x,y-.3,6.4,.12,1.35,.12)}b.box('oak',peeled[2],-1.7,ground(-1.7,6.4)+.92,6.4,2.9,.1,.1);woodstack(b,1.2,ground(1.2,-8.4),-8.4,0,3,{seed})
 weeds(b,ground,30,i=>i<16?[-10+10*(i/16),H.z+H.d/2+H.porch+.35+.3*hash(i,3)+(abs(-10+10*(i/16)-H.x)<1.1?1.5:0)]:[-12+24*hash(i,7),8.6+1.6*hash(i,8)],seed,.65)
 return living(kit)
}
function collarHook(m,X){for(const z of [.4,1.0]){m.box('oak',0x5f4530,X-.12,1.9,z,.16,.05,.05);m.cord([[X-.18,1.92,z],[X-.24,1.3,z+.12],[X-.2,.9,z],[X-.18,1.92,z]],.016,0x4a2a18)}}
