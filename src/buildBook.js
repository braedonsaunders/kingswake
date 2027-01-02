// Everything that can be built, in one place. Three pages, each with a row of
// categories, and one of them always lit. In a category are the things themselves,
// and for most of them what they are made of. Both views, the mouse and the
// controller all turn the same pages.
import {trades,tradeNames,icons,finishes,storeyed,footings,tints} from './joinery.js'
import {panels,materials,paints} from '../shared/joinery.js'
import {plans} from '../shared/rules.js'
import {supportsStilts} from '../shared/foundation.js'
import {furniture,learned} from '../shared/workshop.js'
import {ways} from './roomBuild.js'

const pages=[['parts','Pieces'],['plans','Buildings'],['rooms','Furniture']]
const svg=d=>`<svg aria-hidden="true" viewBox="0 0 33 24"><path d="${d}"/></svg>`
const signs={
 found:'M16.500 2C19 7 24 9 23 15A6.500 6 0 0 1 10 15C9.500 11 13 10 13 6 15 8 16 8 16.500 2ZM5 22L28 18M5 18L28 22',
 home:'M4 12L16.500 2 29 12M7 10V22H26V10M13.500 22V15H19.500V22M24 7.500V3H21V5',
 work:'M3 9H12V3H16V9H21M16 5H26L29 8 26 11H21V9M10 13L14 22M4 22H29M18.500 11V22',
 comfort:'M6 8H23V16Q23 20 18 20H11Q6 20 6 16ZM23 10H27V15H23M4 22H25M10 5V2M15 5V2M20 5V2',
 guard:'M9 22L11 9H22L24 22M8 9V4H11V6H15V4H18V6H22V4H25V9ZM15 22V16H18V22',
 wood:'M5 22V6M28 22V6M3 6H30V3H3ZM5 11L10 6M28 11L23 6M3 22H8M25 22H30',
 Stations:'M3 10H30V13H3ZM6 13V22M27 13V22M6 18H27M9 10V6H14V10M22 10V4M19 4H25',
 Living:'M10 2V22M10 13H23V22M10 3H14V13M10 17H23',
 Rest:'M3 5V21M30 12V21M3 17H30M3 12H30M5 12V9H12V12',
 Storage:'M4 10Q4 4 10 4H23Q29 4 29 10V20H4ZM4 11H29M14 9H19V14H14Z',
 Lighting:'M12 8H21L23 18H10ZM13 8V5H20V8M16.500 5V2M9 21H24V18H9ZM16.500 11Q19 14 16.500 16 14 14 16.500 11',
 Decor:'M12 13H21L19.500 22H13.500ZM16.500 13V5M16.500 8Q10 8 10 3 16 3 16.500 8M16.500 10Q23 10 23 5 17 5 16.500 10'
}
const parts=trades.map((list,i)=>({id:'parts'+i,page:'parts',name:tradeNames[i],sign:svg(icons[list[0]]),
 items:i?list.map(k=>({key:'join-tool-'+k,kind:k,name:panels[k][0],sign:svg(icons[k])})):[{key:'join-tool-deck',kind:'deck',name:'Foundation',sign:svg(icons.deck)}]}))
const groups=[...new Set(Object.values(furniture).map(f=>f.group))]
// Built again when something could have changed, and not for every frame.
let kept=null,since=-1e9,whose=null
export function book(g){
 const now=performance.now();if(kept&&whose===g.w&&now-since<450)return kept
 since=now;whose=g.w
 const rooms=groups.map(k=>({id:k,page:'rooms',name:k,sign:svg(signs[k]),items:Object.values(furniture).filter(f=>f.group===k&&(!f.trophy||g.p.stores?.[f.id]>0||g.survey?.room?.kind===f.id)).map(f=>({key:'room-'+f.id,kind:f.id,name:f.name,room:true,n:g.p.stores?.[f.id]||0,lock:learned(g.w.workshop||{known:{}},f.need)?'':'Needs research'}))}))
 const town=(g.town.shelves?.()||[]).map(q=>({id:q.id,page:'plans',name:q.name,sign:svg(signs[q.id]||signs.home),items:q.items.map(o=>({key:'choose-'+o.kind,kind:o.kind,name:plans[o.kind].name,img:'/art/plans/'+o.kind+'.webp',...o}))}))
 return kept=[...parts,...town,...rooms]
}
const held=s=>s.room?'room-'+s.room.kind:s.house?'join-tool-'+s.house.kind:'choose-'+s.kind
const same=(key,o)=>o.key===key||footings[key.slice(10)]&&o.kind==='deck'&&o.key==='join-tool-deck'
// Which page, which category and which thing is in hand. There is always one.
const last={},open={}
export function spot(g){
 const key=held(g.survey),all=book(g)
 let shelf=all.find(q=>q.items.some(o=>same(key,o)))
 // A plan that is no longer offered here still belongs with the buildings.
 if(!shelf)shelf=all.find(q=>q.page===(g.survey.room?'rooms':g.survey.house?'parts':'plans')&&q.items.length)||all[0]
 const item=shelf.items.find(o=>same(key,o))||shelf.items[0]
 last[shelf.id]=key;open[shelf.page]=shelf.id
 return {all,shelf,item,page:shelf.page,row:all.filter(q=>q.page===shelf.page&&q.items.length)}
}
const lead=q=>q.items.find(o=>last[q.id]&&same(last[q.id],o))&&last[q.id]||(q.items.find(o=>!o.lock)||q.items[0]).key
const step=(list,i,d)=>list[(i+d+list.length)%list.length]
export const toShelf=(g,q,trigger)=>trigger(lead(q))
export function turnShelf(g,d,trigger){const {row,shelf}=spot(g);if(row.length>1)trigger(lead(step(row,row.indexOf(shelf),d)))}
export function turnItem(g,d,trigger){const {shelf,item}=spot(g),l=shelf.items;if(l.length>1)trigger(step(l,l.indexOf(item),d).key);else turnStuff(g,d,trigger)}
export function toPage(g,page,trigger){const row=book(g).filter(q=>q.page===page&&q.items.length);if(row.length)trigger(lead(row.find(q=>q.id===open[page])||row[0]))}
// In a ship's cabin there is nothing to build but what goes in it.
export const pagesOf=g=>g.survey.sea||g.walker?.aboard?pages.slice(2):pages
export function turnPage(g,d,trigger){const list=pagesOf(g),i=list.findIndex(p=>p[0]===spot(g).page);if(list.length>1)toPage(g,step(list,i,d)[0],trigger)}
// What it is made of, what colour it is, or where it comes from.
export function stuff(g){
 const s=g.survey,h=s.house
 if(s.room){
  if(s.room.from==='move')return null
  // The last copy can leave stores while the fitting is still in hand.
  const sources=g.rooms.sources(s.room.kind)
  if(!sources.length)return null
  return {name:'From',at:g.rooms.source(s.room),list:sources.map(k=>({id:k,key:'room-from-'+k,name:ways[k]}))}
 }
 if(!h)return null
 if(h.base)return {name:'Material',at:h.kind,list:Object.entries(footings).map(([id,[name,tint]])=>({id,key:'join-tool-'+id,name,tint}))}
 const what=h.kind==='ladder'||h.kind==='steps'?null:({edge:'wall',roof:'roof',trim:'paint'})[panels[h.kind][1]]
 if(!what)return null
 return {name:what==='paint'?'Colour':'Material',at:h[what],list:finishes[what].map(id=>({id,key:'join-'+what+'-'+id,name:(what==='paint'?paints:materials)[id][0],tint:what==='paint'?paints[id][1]:tints[id]}))}
}
export function turnStuff(g,d,trigger){const o=stuff(g);if(!o||o.list.length<2)return false;trigger(step(o.list,o.list.findIndex(q=>q.id===o.at),d).key);return true}
// How high it goes, in words, or nothing where there is no choice about it.
export function height(g){
 const s=g.survey,h=s.house,metres=n=>(n>0?'+':n<0?'−':'')+Math.abs(n*.5).toFixed(1)+' m'
 if(s.room){const o=s.room,b=o.base?.load;return [o.hung?'Hang on wall':o.rise?Math.round(o.rise*100)+' cm':'',b?b.count+'/'+b.limit+' pieces · '+b.weight+'/'+b.kg+' kg · '+o.base.weigh(o.kind)+' kg each':''].filter(Boolean).join(' · ')}
 if(!h)return s.ghost?.on||!supportsStilts(s.kind)?'':s.trestle?'On posts'+(s.rise?' '+metres(s.rise):''):'On the ground'
 if(h.base)return s.site?.tied?s.rise?metres(s.rise)+' from the next floor':'Level with the next floor':s.rise>0?metres(s.rise):'On the ground'
 const type=panels[h.kind][1]
 if(type==='roof')return h.raise>0?'One storey higher':h.raise<0?'One storey lower':'Set by the walls'
 return storeyed(h)?s.first?h.up?'Storey above':'This storey':['Ground floor','Second storey','Third storey','Fourth storey'][h.level]:''
}
