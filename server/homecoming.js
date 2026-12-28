// A lake that goes on by itself, and what somebody hears when they come back.
//
// Nobody should be afraid of being away. While there is nobody on the water the
// town works, builds, trades and takes people in, and everything that could go
// wrong waits for somebody to be there: no raids, no bear, no quarrels, nobody
// goes hungry, nobody leaves, and nobody eats into what was put by.
import {plans} from '../shared/rules.js'
import {standDown} from './raids.js'
const {floor,round}=Math
const waits=['raidAt','callAt','matterAt','wedAt']

// Once every five seconds for each town, for as long as nobody is about.
export function hush(world,c,secs=5){
 const {d}=c
 if(c.call)c.call.k==='raid'?standDown(world,c):(c.call=null,c.pans=false)
 for(const k of waits)if(d[k]!==undefined)d[k]=round(d[k]+secs)
 for(const o of [d.matter,d.court])if(o)o.at=round(o.at+secs)
 d.hungry=d.cold=0
}
// What was in the store when the last of them left is still there when the next
// one comes, unless it has been built with.
export function keeping(world){
 const {w}=world
 if(!world.alone)delete w.kept
 else w.kept??={food:w.stock.food,wood:w.stock.wood}
}
export const spare=(world,k)=>!world.alone||world.w.stock[k]>(world.w.kept?.[k]??0)

const count=world=>(world.w.province.holds||[]).reduce((n,h)=>n+(world.w.province.hearths?.[h.id]?.folk?.length||0),0)
export function farewell(world,p){
 const {w}=world;p.left={t:round(w.time),at:Date.now(),serial:w.serial,stock:Object.fromEntries(Object.entries(w.stock).map(([k,n])=>[k,floor(n)])),folk:count(world)}
}
// Worth a page: which of them it was, and what there is now that there was not.
const told=new Set(['came','grade','up','barge','wish','gift','flag','ask','court','wed','feast'])
export function homecoming(world,p,now=Date.now()){
 const {w}=world,l=p.left;if(!l||now-l.at<6e5)return null
 const v=w.province,name=id=>Object.values(world.people).find(q=>q.id===id)?.name
 const others=Object.values(world.people).filter(q=>q!==p&&(world.active.has(q.id)||q.left?.at>l.at)).map(q=>q.name)
 const works=new Map();for(const b of v.builds)if(b.done&&b.id>l.serial&&plans[b.kind]){const by=b.owner===p.id?'':name(b.owner)||'',k=by+'|'+plans[b.kind].name;works.set(k,(works.get(k)||0)+1)}
 const built=[...works].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>{const [by,what]=k.split('|');return {by,what,n}})
 const stock={};for(const k in w.stock){const n=floor(w.stock[k])-(l.stock[k]||0);if(n)stock[k]=n}
 const lines=(v.holds||[]).flatMap(h=>(v.hearths?.[h.id]?.log||[]).filter(o=>o[0]>l.t&&told.has(o[2])).map(o=>({t:o[0],at:h.name,text:o[1]}))).sort((a,b)=>b.t-a.t).slice(0,4).reverse().map(({at,text})=>({at,text}))
 const folk=count(world)-l.folk
 if(!others.length&&!built.length&&!lines.length&&!folk&&!Object.keys(stock).length)return null
 return {hours:round((now-l.at)/36e5),days:floor((w.time-l.t)/2400),others:others.slice(0,5),built,stock,folk,lines}
}
