import {crowns} from '../shared/purse.js'
// The ones who come after dark: how a bear stands at somebody else's store, and
// everything there is to say about it.
import {makeBeast} from './beasts.js'
import {whereIs} from '../shared/holds.js'
import {nearbyGround} from '../shared/lakeside.js'
import {bearOf,bearLines,thiefLines,earshot} from '../shared/callers.js'
const {sin,cos,atan2,hypot,min,max,exp}=Math
const wrap=a=>atan2(sin(a),cos(a)),out={}
export function makeCallers(scene,chart,g){
 let bear=null,huff=-9,noise=-9,shook=0
 function drop(){if(!bear)return;bear.body.group.removeFromParent();bear.body.dispose();bear=null}
 // Heavier than the ones that keep out of people's way. It has been eating well.
 function draw(h,d,time,dt,eye){
  const e=d.call?.k==='bear'&&d.call.who[0];if(!e){if(bear?.id===h.id)drop();return}
  if(bear&&bear.id!==h.id)return
  if(!bear){const body=makeBeast('bear',{seed:h.id%9,scale:1.12});scene.add(body.group);bear={id:h.id,body,x:0,z:0,y:null,a:null,v:0}}
  whereIs(e,time,out);const {x,z,a}=out,b=bear,far=hypot(x-eye.x,z-eye.z);b.e=e;b.h=h;b.tame=d.call.tame
  const v=out.walking?e.v||1.5:0,y=far<60?nearbyGround(chart,{x,y:(b.y??chart.height(x,z))+.5,z},x,z,g.w.province):chart.height(x,z)
  b.y=b.y==null?y:b.y+(y-b.y)*(1-exp(-dt*9));b.a=b.a==null?a:b.a+wrap(a-b.a)*(1-exp(-dt*(v>4?6:3.4)));b.x=x;b.z=z;b.far=far
  // The ground it stands on, from nose to tail.
  const f=-sin(b.a),q=-cos(b.a),tilt=atan2(chart.height(x+f*.8,z+q*.8)-chart.height(x-f*.8,z-q*.8),1.6);b.tilt=(b.tilt||0)+(tilt-(b.tilt||0))*(1-exp(-dt*4))
  b.body.group.position.set(x,b.y,z);b.body.group.rotation.set(b.tilt,b.a,0,'YXZ')
  const me=g.walker,look=me&&!out.walking?max(-1,min(1,wrap(atan2(-(me.x-x),-(me.z-z))-b.a)/1.1)):0
  shook=max(0,shook-dt)
  b.body.update(g.clock,dt,v,{graze:e.st==='eat'?1:0,rear:e.st==='up'?1:0,look:e.st==='eat'?0:look,up:e.st==='up'?.35:0},far)
  if(e.st==='up'&&!b.up&&far<120)g.sound?.near('bear',{x,y:b.y+1.6,z},eye)
  else if(e.st==='eat'&&far<60&&g.clock>(b.chew||0)){b.chew=g.clock+4+6*((h.id*.37+g.clock)%1);g.sound?.near(b.chew%2<1?'munch':'clatter',{x,y:b.y+.5,z},eye,.8)}
  b.up=e.st==='up'
 }
 // ---- What can be done about it ---------------------------------------------
 function at(){
  const q=g.walker;if(!bear||!q||q.swim||bear.e.st==='go')return null
  const dx=bear.x-q.x,dz=bear.z-q.z,r=hypot(dx,dz);if(r>earshot||r>2&&(dx*sin(q.yaw)-dz*cos(q.yaw))/r<.6)return null
  return bear
 }
 const label=b=>b.tame?'Say good evening to '+bearOf(b.h):b.e.st==='up'?'Bang the pan again':'Bang the pan'
 function use(hit){
  const b=at();if(!b||g.clock-noise<.85)return false
  noise=g.clock;if(!b.tame){g.sound?.play('pan',.9);setTimeout(()=>g.sound?.play('pan',.8),170);setTimeout(()=>g.sound?.play('pan',.9),330)}
  g.shout?.();g.report?.('hold',{hold:b.id,op:'shoo',hit:!!hit});return true
 }
 // A swing of anything at all, near enough to one of them.
 function swing(){
  const q=g.walker;if(!q)return
  if(bear&&bear.e.st!=='go'&&hypot(bear.x-q.x,bear.z-q.z)<3.4)g.report?.('hold',{hold:bear.id,op:'shoo',hit:true})
  for(const h of g.w.province.holds||[]){const c=g.hearths[h.id]?.call;if(c?.k==='thieves'&&hypot(h.x-q.x,h.z-q.z)<160&&c.who.length)g.report?.('hold',{hold:h.id,op:'shoo',hit:true})}
 }
 // Where to run, for as long as there is a reason to.
 function pin(h){
  const c=g.hearths[h.id]?.call,q=g.walker;if(!c||!q||c.tame||c.k==='raid')return null
  if(c.k==='bear'){if(!bear||bear.id!==h.id||bear.e.st==='go')return null;const seen=c.bell||c.said||hypot(bear.x-q.x,bear.z-q.z)<32||bear.e.st!=='come';return seen?{x:bear.x,z:bear.z,y:(bear.y||0)+2,name:c.n?bearOf(h):'A bear',text:bear.e.st==='up'?'Bang again while it stands.':'Face it within '+earshot+' m. Bang the pan twice.'}:null}
  let best=null,r=1e9;for(const e of c.who)if(!['down','free','boat'].includes(e.st)){whereIs(e,g.w.time,out);const d=hypot(out.x-q.x,out.z-q.z);if(d<r){r=d;best={x:out.x,z:out.z,loot:e.load,st:e.st}}}
  if(!best||!c.bell&&best.st==='sneak'&&r>24)return null
  return {x:best.x,z:best.z,name:'Thieves',text:best.loot?'Run them down before the boat':'One of them is right there'}
 }
 // ---- What is said about it -------------------------------------------------
 const word=(t,o)=>t.replace(/\{(\w)\}/g,(m,k)=>o[k]??m)
 function event(m,h){
  const near=g.walker&&h&&hypot(g.walker.x-h.x,g.walker.z-h.z)<200;if(!near)return
  const x=bearOf(h),say=(l,o={},w={})=>g.places.say(word(l[0],{x,...w}),word(l[1],{x,n:m.took,...w}),o)
  if(m.op==='huff'){huff=g.clock;if(bear&&!m.up)g.sound?.near('huff',{x:bear.x,y:1,z:bear.z},g.walker,1.2);return}
  if(m.op!=='caller')return
  if(m.ev==='bear'){say(m.n?bearLines.again:bearLines.first,{kind:'In the night',time:6,now:true,urgent:true});g.sound?.play('clatter',.9)}
  if(m.ev==='tame')say(bearLines.tame,{kind:'Good evening',time:6})
  if(m.ev==='fled'){say(bearLines.fled,{kind:'Gone',time:6,now:true});g.sound?.play('success',.7);if(m.named)setTimeout(()=>say(bearLines.named,{kind:'In '+h.name,time:7}),6200)}
  if(m.ev==='fed')say(bearLines.fed,{kind:'In the night',time:6},{n:m.took+(m.took===1?' ration':' rations')})
  if(m.ev==='bell'){say(thiefLines.bell,{kind:'From the tower',time:6,now:true,urgent:true});g.sound?.play('bell-alarm',.8)}
  if(m.ev==='landed'){say(thiefLines.landed,{kind:'Thieves',time:6,now:true,urgent:true});g.sound?.play('clatter',.9)}
  if(m.ev==='both'){say(thiefLines.both,{big:true,kind:'The Magpies came by',note:'+'+crowns(m.gold)+', dropped on the way to the boat',time:8,now:true});g.sound?.play('victory',.7)}
  if(m.ev==='away'){say(thiefLines.away,{kind:'Thieves',time:6,now:true,urgent:true});g.sound?.play('clatter',.7)}
  if(m.ev==='one'||m.ev==='none')say(thiefLines[m.ev],{kind:'The Magpies came by',note:'Take the Magpie on the lake, and it comes home',time:9,now:true},{n:m.took})
 }
 return {draw,at,label,use,swing,pin,event,drop,get bear(){return bear}}
}
