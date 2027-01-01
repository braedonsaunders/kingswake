import {amounts,testingItems} from '../shared/testing.js'
import {BEST,grades} from '../shared/armour.js'
import {icon} from './icons.js'
const vehicles={
 wagon:'M3 19V10H18V15H21V9H33V4H31V2H37V4H36V10H39V19H3M8 10V15M13 10V15M13 22a5 5 0 1 1-10 0a5 5 0 1 1 10 0M38 22a5 5 0 1 1-10 0a5 5 0 1 1 10 0M8 17V27M3 22H13M33 17V27M28 22H38',
 horse:'M9 26L11 16L8 9L12 12L19 5H29L32 2L33 8L39 13L36 16L29 13L26 17L29 26M25 26L21 18H16L13 26M11 13Q1 10 3 22L7 16',
 buggy:'M2 23H12L18 15H34L36 21H30M17 15L15 7H19L23 15M31 7H13L16 3H30ZM26 15L29 7M30 22a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
 carriage:'M3 19V7L6 3H28L31 7V14H38V20H36M7 22a4 4 0 1 1 8 0a4 4 0 1 1-8 0M27 22a4 4 0 1 1 8 0a4 4 0 1 1-8 0M15 21H27M8 8H15V14H8ZM19 8H26V14H19Z'
}
const art=k=>vehicles[k]?'<svg viewBox="0 0 42 30" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6" fill="none"><path d="'+vehicles[k]+'"/></svg>':['hp','whole','ship','compass'].includes(k)?icon(k):k
export function openTesting(g,send){
 if(!g.p?.god)return
 let recent=[],grade=1,wear=true
 try{recent=JSON.parse(localStorage.kwTesting||'[]').filter(id=>testingItems.has(id)).slice(0,8)}catch{}
 const groups=new Map()
 for(const o of testingItems.values()){
  if(!groups.has(o.group))groups.set(o.group,[])
  groups.get(o.group).push({id:o.id,name:o.name,text:o.hint,art:art(o.art),limit:o.stack?100:1,actions:{buy:o.op==='go'?'Go there':'Choose'}})
 }
 const sections=Array.from(groups,([name,items])=>({name,items,searchOnly:name==='Travel'}))
 function give({id},n){
  const o=testingItems.get(id)
  if(o.op==='vehicle')import('./rides.js').then(m=>m.requestRide(o.key))
  send('testing',{id,n:o.stack?n:1,grade:o.graded?grade:1,wear:!!o.pieces&&wear})
  recent=[id,...recent.filter(k=>k!==id)].slice(0,8)
  try{localStorage.kwTesting=JSON.stringify(recent)}catch{}
  if(o.op==='go')g.counter.close()
 }
 function change(item,step){
  if(testingItems.get(item?.id)?.stack)step(1,true)
  else grade=grade%BEST+1
 }
 const controls=[
  {key:'X',run:change},
  {key:'L3',run:()=>wear=!wear},
  {key:'R3',label:'Undo last',run:()=>send('testing',{id:'undo'})},
  {key:'Menu',label:'Clear placements',run:()=>send('testing',{id:'clear'})}
 ]
 // Hold the order steady while choosing several items. The next visit
 // brings the last eight choices to the front.
 const spec={page:'testing',title:'Testing',keeper:'God mode',line:'Search by item or place name',sections,controls,
  search:true,recent,amounts,limit:80,on:{buy:give}}
 g.counter.open(()=>{
  const quality=grades[grade].trim()||'Standard'
  controls[0].label='Amount / '+quality
  controls[1].label=wear?'Wear armour':'Pack armour'
  spec.revision=grade+' '+wear
  return spec
 })
}
