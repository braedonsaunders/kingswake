// One priority queue for every streamed asset after (and during) the first view.
// Yields immediately to cold voice clips and urgent player-proximity fetches so
// HTTP/1.1 connections never stall speech or the square underfoot.
import {atTitle,nextTask} from './landing.js'
export const PRI={URGENT:0,FIRST:1,NEAR:2,TOWN:3,BG:4}

const queue=[]
const byKey=new Map()
let curtain=false
let urgentBusy=0
let inFlight=0
let seq=0
let nearDoneAt=0
let allDoneAt=0
let curtainLiftedAt=0
let startedNear=0,finishedNear=0,startedAll=0,finishedAll=0
const listeners=new Set()

const limit=()=>curtain?6:4
// A warm cache can finish a whole chain of detail upgrades between
// pictures. Leave room for the next draw, with a little progress even
// on slow devices. Never hold up a voice or the ground underfoot.
let allowance=Infinity,slow=0,loadingDetail=0
export function finishStreamFrame(ms,gap=0){
 if(curtain||!curtainLiftedAt)return
 // A short callback can still miss a frame while the GPU is busy.
 slow=ms>=15||gap>25?(slow+1)%4:0
 allowance=slow?0:ms<10?2:1
 if(queue.length)pump()
}
export const delayDetail=()=>!curtain&&slow!==0
// Tracking controls the progress display. Even untracked guns and
// animal meshes cost a decode and several uploads on a cache hit.
const detail=t=>t.afterCurtain&&t.priority>PRI.FIRST

function notify(){
 if(!curtain&&!nearDoneAt&&startedNear>0&&finishedNear>=startedNear&&!hasPending(PRI.NEAR)){
  nearDoneAt=performance.now()
 }
 if(!curtain&&!allDoneAt&&startedAll>0&&finishedAll>=startedAll&&queue.length===0&&inFlight===0){
  allDoneAt=performance.now()
 }
 for(const fn of listeners)try{fn()}catch{}
}

function hasPending(maxPri){
 for(const t of queue)if(t.priority<=maxPri&&(!curtain||!t.afterCurtain))return true
 return false
}

function pickNext(){
 let best=-1
 for(let i=0;i<queue.length;i++){
  const t=queue[i]
  if(curtain&&t.afterCurtain)continue
  if(detail(t)&&(!allowance||loadingDetail>=(t.priority===PRI.BG?1:2)))continue
  if(urgentBusy>0&&t.priority>PRI.URGENT)continue
  if(best<0||t.priority<queue[best].priority||(t.priority===queue[best].priority&&t.order<queue[best].order))best=i
 }
 return best
}

function pump(){
 while(inFlight<limit()){
  const idx=pickNext()
  if(idx<0)break
  const task=queue.splice(idx,1)[0]
  const background=detail(task)
  if(background){allowance--;loadingDetail++}
  if(task.key)byKey.delete(task.key)
  inFlight++
  if(task.track){
   startedAll++
   if(task.priority<=PRI.NEAR)startedNear++
  }
  const start=atTitle()?nextTask():Promise.resolve()
  start.then(task.run).then(
   v=>task.resolve(v),
   e=>task.reject(e)
  ).finally(()=>{
   inFlight--
   if(background)loadingDetail--
   if(task.track){
    finishedAll++
    if(task.priority<=PRI.NEAR)finishedNear++
   }
   notify()
   pump()
  })
 }
 if(queue.length===0&&inFlight===0)notify()
}

export function enqueue({key=null,priority=PRI.TOWN,afterCurtain=false,track=false,run}){
 if(key&&byKey.has(key)){
  const existing=byKey.get(key)
  if(priority<existing.priority)existing.priority=priority
  if(!afterCurtain)existing.afterCurtain=false
  pump()
  return existing.promise
 }
 let resolve,reject
 const promise=new Promise((res,rej)=>{resolve=res;reject=rej})
 const task={key,priority,afterCurtain,track,run,resolve,reject,order:++seq,promise}
 queue.push(task)
 if(key)byKey.set(key,task)
 if(track&&!curtain){
  if(priority<=PRI.NEAR&&nearDoneAt&&finishedNear<startedNear)nearDoneAt=0
  allDoneAt=0
 }
 pump()
 return promise
}

export function bump(key,priority=PRI.URGENT,allowDuringCurtain=true){
 const task=byKey.get(key)
 if(!task)return false
 if(priority<task.priority)task.priority=priority
 if(allowDuringCurtain)task.afterCurtain=false
 pump()
 return true
}

export function setCurtain(down){
 const next=!!down
 if(curtain===next)return
 curtain=next
 slow=0
 allowance=curtain?Infinity:1
 if(!curtain){
  curtainLiftedAt=performance.now()
  nearDoneAt=0;allDoneAt=0
 }
 pump()
 notify()
}

export const isCurtain=()=>curtain

export function beginUrgent(){
 urgentBusy++
}

export function endUrgent(){
 urgentBusy=Math.max(0,urgentBusy-1)
 if(urgentBusy===0)pump()
}

export function withUrgent(fn){
 beginUrgent()
 return Promise.resolve().then(fn).finally(endUrgent)
}

export function onStreamChange(fn){
 listeners.add(fn)
 return ()=>listeners.delete(fn)
}

export function streamStats(){
 let pendingNear=0,pendingTown=0,pendingBg=0
 for(const t of queue){
  if(t.priority<=PRI.NEAR)pendingNear++
  else if(t.priority===PRI.TOWN)pendingTown++
  else pendingBg++
 }
 return {
  curtain,urgentBusy,inFlight,queued:queue.length,
  pendingNear,pendingTown,pendingBg,
  startedNear,finishedNear,startedAll,finishedAll,
  curtainLiftedAt,
  nearbyFullMs:curtainLiftedAt&&nearDoneAt?Math.round(nearDoneAt-curtainLiftedAt):null,
  allFullMs:curtainLiftedAt&&allDoneAt?Math.round(allDoneAt-curtainLiftedAt):null
 }
}

if(typeof window!=='undefined')window.__kwStream=streamStats
