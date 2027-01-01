// One piece of news that cannot be shown must not cost anybody the line.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const v=await voyage('bad-news',({w,p})=>{w.time=700;p.shipless=false},{width:960,height:540,quality:'low'})
try{
 const {page}=v,sent=[];let closed=0
 await page.evaluate(()=>{window.kwLines=[];const S=WebSocket.prototype.send;WebSocket.prototype.send=function(t){window.kwLine=this;if(String(t).includes('"broke"'))window.kwLines.push(t);return S.call(this,t)}})
 await v.until(s=>s.mode==='play');await wait(800)
 await page.evaluate(()=>{kwLine.addEventListener('close',()=>window.kwGone=true);kwLine.onmessage({data:JSON.stringify({type:'barter',nonsense:1,get:null})});kw.barter.event=()=>{throw Error('cannot show this')};for(let i=0;i<5;i++)kwLine.onmessage({data:JSON.stringify({type:'barter'})})})
 await wait(1500)
 const r=await page.evaluate(()=>({gone:!!window.kwGone,lines:window.kwLines,open:kwLine.readyState,mode:kw.mode}))
 console.log(JSON.stringify(r).slice(0,700))
 assert.equal(r.gone,false);assert.equal(r.open,1);assert.equal(r.lines.length,1);assert.match(r.lines[0],/barter/);assert.equal(r.mode,'play')
 console.log('ok bad news')
}finally{await v.close()}
