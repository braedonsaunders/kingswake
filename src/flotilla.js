import {ours,berthSize,controlsPier,recallBlock} from '../shared/flotilla.js'
import {boatless,noShip} from '../shared/start.js'
import {specs,range} from '../shared/navy.js'
import {gangway,canBoard} from '../shared/gangway.js'
import {harbour,harbours} from '../shared/harbours.js'
import './flotilla.css'

export function fleetMenu(g,{modal,resume,note,send,escaped,btn,embark}){
 const all=()=>[g.p.ship,...ours(g.w.province,g.p)]
 const dock=s=>gangway(g.shore,g.w.province,s)
 const accessible=s=>!s.active&&canBoard(dock(s),g.walker,s)
 const request=(op,s)=>send('fleet',{op,uid:s.uid})
 function offer(q){
  if(g.p.mate||boatless(g.p))return
  for(const s of ours(g.w.province,g.p)){
   if(s.eta||range(s,q)>68||!accessible(s))continue
   const d=dock(s),at=d.foot||d.distant
   if(at&&!q.swim&&!q.row&&range(at,q)>4)continue
   return {text:'Take out '+s.name,go:()=>request('take',s)}
  }
 }
 const yard=()=>{
  const s=g.p.ship,q=g.walker
  return q&&!q.swim&&!q.row&&!q.deck&&!s.active&&!s.eta&&!s.waiting&&range(q,s)<280
 }
 function open(){
  if(boatless(g.p))return note(noShip)
  if(!g.walker||g.p.mate||g.walker.deck||g.soar.on||g.walker.aboard||g.walker.gang)return note('Go ashore or into the water to send for a ship.')
  const v=g.w.province,ships=all(),here=g.walker
  const list=ships.map(s=>{
   const h=specs(s),port=g.shore.ports.find(o=>o.id===s.port)||harbour(v,s.port),d=range(here,s)
   const distance=d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
   const damage=v.damageAtSea?.['m'+s.id]
   const sunk=s.hp<=0||damage?.sunk!=null
   const location=s.eta?'Arriving in '+Math.ceil(Math.max(0,s.eta-g.w.time))+' s':s.rented?'Rented berth · '+port?.name:s.waiting?'Ladder down':s.active?'At sea':port?.name
   const name=escaped(s.name),act=(label,k)=>btn(label,'fleet-'+k+'-'+s.uid,'secondary small')
   const why=!sunk&&!s.eta&&!accessible(s)?recallBlock(g.w,g.p,s,g.w.time,{at:here}):''
   const actions=sunk?(s.hp<=0?'Raised at '+escaped(port?.name)+' for up to 8 crowns.':'Free salvage here within two minutes.'):s.eta?'':accessible(s)?act('Take out '+name,'take'):act('Send for '+name,'send')
   return '<article><div><strong>'+name+'</strong><small>'+h.type+' · '+berthSize(h)+' · Hull '+Math.round(s.hp/h.hp*100)+'%</small><small>'+escaped(location)+' · '+distance+'</small>'+(why?'<small class="warn">'+escaped(why)+'</small>':'')+'</div><div>'+actions+act('Mark on map','mark')+'</div></article>'
  }).join('')
  const piers=harbours(v).filter(o=>controlsPier(v,g.p,o.own)&&range(o,here)<215)
  const berth=piers.length?piers.map(o=>{const ship=[...ships,...v.berths||[],...g.players.map(p=>p.ship)].find(s=>s.destination===o.id||(!s.active&&!s.waiting&&!s.eta&&s.port===o.id));return berthSize({L:o.own.span||40})+' berth · '+(ship?escaped(ship.name):'Available')}).join('<br>'):'Build a ship pier in your town for each ship. Harbour rent is included with the hull.'
  modal('Your ships','<div class="shiplist">'+list+'</div><p class="desc">'+berth+'</p>'+(yard()?btn('Open shipyard','fleet-yard','action'):'')+btn('Close','resume'),'Fleet',true)
 }
 function choose(k){
  if(k==='fleet-yard')return embark()
  const [,op,id]=k.split('-'),s=all().find(o=>o.uid===+id)
  resume()
  if(!s)return
  if(op==='mark')return send('waypoint',{op:'set',x:s.x,z:s.z,name:s.name})
  request(op,s)
 }
 return {open,choose,offer,yard}
}
