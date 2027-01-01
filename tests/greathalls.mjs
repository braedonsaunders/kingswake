// In at the big doors, with keys and a mouse only: who is there, what they say,
// what there is to be touched, and the big chair.
// node tests/greathalls.mjs west   (or tarn, bell, veil, kiln, saint, cairn …)
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {halls} from '../shared/greatHalls.js'
import {company,touches,tune} from '../shared/greatFolk.js'
// Whom to speak to and from where, and where to stand for the other thing.
const plan={west:[2,[1.2,-1.6],[4.4,-2.2]],oak:[0,[-2.6,2.5],[0,2.35]],veil:[0,[-3.2,3.2]],thorn:[0,[-1.2,-2.6],[2.2,.1]],cairn:[1,[-3.3,3.6]],elm:[0,[1.9,-3],[1.2,-8.5]],lamp:[1,[-2.9,-1.6]],saint:[2,[-1.3,1.9]],salt:[1,[2.6,1.4],[4.7,2.4]],kiln:[3,[0,5]],rook:[0,[-1,-2.9],[3.7,-2.6]],white:[1,[.6,4.2],[0,-6.6]],crown:[2,[-2.2,4.3]],pine:[2,[.2,3.6]],drift:[1,[0,0]],ash:[0,[-4.1,.9]],bell:[0,[1.2,0]],tarn:[0,[-2.4,-.8]]}
const id=process.argv[2]||'west',fail=m=>{throw Error(m)};let d,l
const v=await voyage('great-'+id,({p,w,world,ashore})=>{
 w.time=+process.env.T||640;p.shipless=false;d=district(world.atlas,world.atlas.ports.find(k=>k.id===id));l=d.lots.find(l=>l.great)
 const q=d.world(l.x,l.z+l.great.Z+3.4);ashore(q.x,q.z,l.y,d.yaw);p.places=['a'];p.great=Object.fromEntries(['a','b','c','d','e'].map(k=>[k,1]));if(id==='saint')p.hp=40
},{width:+process.env.W||1100,height:+process.env.H||660,quality:process.env.Q||'balanced',dpr:+process.env.DPR||1})
const {page}=v;page.setDefaultTimeout(5000)
const see=()=>v.state(),text=s=>page.evaluate(s=>{const e=document.querySelector(s);return e&&!e.hidden?e.innerText.replace(/\s+/g,' '):''},s),prompt=()=>text('#prompt'),said=()=>text('#subtitle')
const spot=(x,z)=>d.world(l.x+x,l.z+z),q=l.great
const at=async(x,y,z)=>{const p=(await see()).travel,t=spot(x,z),far=Math.hypot(t.x-p.x,t.z-p.z);await v.face(Math.atan2(t.x-p.x,p.z-t.z),Math.atan2(l.y+y-p.y-1.67,far));await wait(260)}
const go=(x,z,o)=>{const t=spot(x,z);return v.walk(t.x,t.z,{near:.35,t:9000,...o})}
const want=async re=>{const p=await prompt();if(!re.test(p))fail('wanted '+re+', got "'+p+'"')}
const press=async()=>{await v.key('KeyE',90);await wait(450)}
try{
 await v.until(s=>s.mode==='play'&&s.great?.id===id,40000);await wait(2000);await v.snap('door')
 await go(0,q.Z-2);await wait(900);const card=await text('#landfall');if(!card.toUpperCase().includes(halls[id].name.toUpperCase())||!/6 of 18/i.test(card))fail('card: '+card);await v.snap('card')
 if(!(await see()).great.folk)fail('nobody is in')
 // A word with the first of them who is awake.
 const f=company[id][plan[id][0]],[,name,,,x,z,,,pose,,more={}]=f,[tx,tz]=plan[id][1]
 await go(tx,tz,{near:.6});await at(x,(more.y||0)+(pose==='sit'?1.05:1.45),z);await want(new RegExp(name.replace(/^(An?|The) /,''),'i'));await press();const line=await said();if(line.length<12)fail('nothing said: '+line);console.log(name,'→',line);await v.snap('word')
 // The thing in the room.
 const o=touches[id][0],T=plan[id][2]||[o.at[0]*.62,o.at[2]+1.2]
 if(id==='elm')await go(3.3,-8.4)
 await go(...T,{near:.45});await at(...o.at)
 if(id==='bell'){for(const n of tune){const b=touches.bell[n-1];await go(b.at[0],b.at[2]+1.15,{near:.3,t:5000});await at(...b.at);await want(/Pull the/);await v.key('KeyE',70);await wait(120)}await wait(500);await v.snap('ringing');await v.until(async()=>true,10);await wait(1700);console.log('tune →',await said());if(!/clap/.test(await said()))fail('no applause')}
 else if(id==='tarn'){await want(/motion/i);await press();await wait(500);console.log(await text('#landfall'));await v.snap('motion');await go(-2.7,.9);await at(-4.05,.9,.9);await want(/ayes/i);await press();await wait(2600);const c=await text('#landfall');console.log(c);if(!/have it|all\./i.test(c))fail('no vote: '+c);await v.snap('vote');await v.key('KeyE',90);await wait(900)}
 else{await want(new RegExp(o.text.slice(0,10),'i'));await press();await wait(700);if(o.op==='prices'){await page.waitForSelector('.sl');await v.snap('prices');await page.keyboard.press('Escape');await wait(500)}else{const s=await said();if(s.length<12)fail('nothing came of it');console.log(o.text,'→',s);await v.snap('touch')}
  if(id==='saint'&&(await see()).hp<99.5)fail('not mended')
  if(id==='cairn'){for(const w of [[-2.2,1.4],[-5.4,1.1],[-5.4,-1.9]])await go(...w);await at(-7.4,2.2,-1.9);await want(/slate/i);await press();await page.waitForSelector('.sl');await wait(300);await v.snap('prices');await page.keyboard.press('Escape');await wait(400)}}
 // And the chair.
 const S=q.seat;if(id!=='veil'){const near=id==='elm'?[1.2,S[2]+.1]:[0,S[2]+(id==='crown'?1.35:1.3)];if(id==='elm')await go(3.2,S[2]+.3);for(const w of {oak:[[1.6,1.8],[1.55,.2],[.6,-1.2]],ash:[[3.4,3],[3.6,-1],[1.2,-3.4]],salt:[[1.4,1.8],[1.2,-2.4]],cairn:[[-5.4,1.1],[-2.2,1.2],[-1.2,-1.2]],kiln:[[1.6,2.4],[1.8,.7],[1,-1.2]],lamp:[[1.7,1.5],[1.6,-.6]],white:[],tarn:[[-1.6,-1.6]]}[id]||[])await go(...w);await go(...near,{near:.4});await at(S[0],S[1]+.2,S[2]);await want(/big chair/i);await press();await wait(2300);console.log('chair →',await said());if((await said()).length<12)fail('no remark');await v.snap('chair');await v.key('KeyE',90);await wait(900);const p=(await see()).travel;if(Math.abs(p.y-l.y)>3.4)fail('stood up somewhere odd')}
 if(v.errors.length)fail(v.errors[0]);console.log(id,'ok');process.exit(0)
}catch(e){await v.snap('failed').catch(()=>{});const p=(await see().catch(()=>({}))).travel,k=p&&d.local(p.x,p.z);console.log('FAILED',id,e.message.slice(0,90),k&&[k.x-l.x,k.z-l.z].map(n=>+n.toFixed(2)).join(),v.errors.slice(0,3));process.exit(1)}
