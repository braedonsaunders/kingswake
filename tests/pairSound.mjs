// Capture the real scheduled sources and the position, attenuation and peak
// 40 ms level before the master compressor on each player's AudioContext.
import {known,pulse,voyage} from './harness.mjs'
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const options={quality:'high',chosenFor:'benchmark',volume:80,mute:false}

function listen(){
 const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start
 const gains=new WeakMap(),cuts=new WeakMap()
 AudioNode.prototype.connect=function(to,...args){
  if(this instanceof AudioBufferSourceNode&&to instanceof GainNode)gains.set(this,to)
  return connect.call(this,to,...args)
 }
 AudioBufferSourceNode.prototype.start=function(...args){cuts.set(this,args);return start.apply(this,args)}
 const peak=(buf,offset=0,len=buf.duration)=>{
  const a=buf.getChannelData(0),n=Math.floor(buf.sampleRate*.04),end=Math.min(a.length,(offset+len)*buf.sampleRate)
  let best=0
  for(let i=Math.floor(offset*buf.sampleRate);i<end;i+=n){
   let sum=0
   for(let j=i;j<i+n&&j<end;j++)sum+=a[j]*a[j]
   best=Math.max(best,Math.sqrt(sum/n))
  }
  return best
 }
 const s=kw.sound,emit=s.emit
 window.eventsHeard=[]
 window.checkBeds=()=>Object.entries(s.loops).flatMap(([k,l])=>{
  if(!l.spot||!l.sources.length||!l.v)return []
  const src=l.sources[0],b=src.buffer,a=b.getChannelData(0)
  const x=Math.round(b.sampleRate*src.loopStart),y=Math.round(b.sampleRate*src.loopEnd)
  const jump=Math.abs(a[x]-a[y-1])
  return [{k,jump,db:Math.round(20*Math.log10(peak(b)*l.v*l.spot.gain)),x:l.spot.at.x,z:l.spot.at.z,n:l.sources.length}]
 })
 s.emit=async function(k,o={}){
  const src=await emit.call(this,k,o)
  if(!o.at)return src
  const q=[...this.live].find(q=>q.at===o.at),{x,y,z}=o.at
  const [,offset,length]=cuts.get(src)||[]
  const level=src?.buffer&&peak(src.buffer,offset,length)*gains.get(src)?.gain.value*q?.gain
  eventsHeard.push({k,t:kw.w.time,x,y,z,r:o.r,db:level?Math.round(20*Math.log10(level)):null})
  return src
 }
}
export async function pair(name,setup,run){
 const v=await voyage(name,setup,{quality:'high',width:1152,height:720,options,preload:new URL('./fightFixture.mjs',import.meta.url).href})
 const a=v.page
 try{
  const b=await a.context().browser().newPage({viewport:{width:1152,height:720}})
  b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))v.errors.push(e.message)})
  await b.addInitScript(pulse)
  await b.addInitScript(o=>{localStorage.kwOptions=JSON.stringify(o)},options)
  await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
  const both=fn=>Promise.all([a,b].map(fn))
  await both(async p=>{
   await p.waitForFunction(()=>window.kw?.mode==='play'&&kw.walker&&kw.sound?.ctx?.state==='running'&&kw.players.length===2&&kw.sound.fxList,null,{timeout:60000})
   await p.keyboard.press('Shift')
   assert.ok(await p.evaluate(()=>kw.options.quality==='high'&&!kw.options.mute&&kw.sound.master.gain.value>0))
   await p.evaluate(listen)
  })
  await run({v,a,b,both})
  assert.deepEqual(v.errors,[])
 }finally{await v.close()}
}
