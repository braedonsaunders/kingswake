import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {WebSocket} from 'ws'
export async function lake(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-server-'))
 const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',KINGSWAKE_DATA:dir,KINGSWAKE_PUBLIC:'0',KINGSWAKE_ORIGIN:'',KINGSWAKE_PASSWORD:''},stdio:['ignore','pipe','inherit']})
 const closed=once(server,'close'),clients=[]
 t.after(async()=>{for(const ws of clients)ws.terminate();server.kill();await closed;rmSync(dir,{recursive:true,force:true})})
 const next=(o,event)=>once(o,event,{signal:AbortSignal.timeout(30000)})
 let line=''
 while(!line.match(/listening on (\d+)/))line+=(await next(server.stdout,'data'))[0]
 const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]
 async function enter({name}){
  const r=await fetch(url+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password:'red canoe'})})
  const Cookie=r.headers.get('set-cookie').split(';')[0]
  const games=async a=>(await fetch(url+'/games',{method:a?'POST':'GET',headers:{Cookie,'Content-Type':'application/json'},body:JSON.stringify(a)})).json()
  const last=async()=>(await (await fetch(url+'/me',{headers:{Cookie}})).json()).game.id
  async function back(game){
   const ws=new WebSocket(url.replace('http','ws')+'/lake',{headers:{Cookie}})
   clients.push(ws)
   await next(ws,'open')
   const send=a=>ws.send(JSON.stringify(a))
   async function wait(type){
    for(;;){
     const m=JSON.parse((await next(ws,'message'))[0])
     if(m.type===type)return m
    }
   }
   send({type:'join',v:5,game})
   const welcome=JSON.parse((await next(ws,'message'))[0])
   return {ws,send,wait,welcome,leave:async()=>{ws.close();await next(ws,'close')}}
  }
  return {back,games,last}
 }
 const metrics=async()=>(await (await fetch(url+'/metrics')).json()).games
 const playing=async()=>+(await fetch(url+'/health')).headers.get('X-Kingswake-Playing')
 return {dir,enter,metrics,playing}
}
