import {ours} from '../shared/clans.js'
import {driverOf,spare} from '../shared/transport.js'

// The owner can still ride beside a clan driver. A single saddle or
// cockpit is only occupied until the driver gets off.
export function rideOffer(g,v,name,send){
 const shared=ours(v.owner,g.p)
 const go=op=>()=>send('transport',{op,id:v.id})
 if(shared&&!driverOf(v,g.players))return {vehicle:true,text:(v.kind==='plane'?'Pilot · ':'Ride · ')+name,go:go('take')}
 if(spare(v,g.players))return {vehicle:true,text:'Ride along · '+name,go:go('passenger')}
 return {still:true,text:name+(shared?' · In use':' · Privately owned'),go:()=>{}}
}

const {abs,max,min,sign}=Math
const curve=x=>sign(x)*(.35*abs(x)+.65*x*x)
// The left trigger, or the left stick pulled back, does what S does: slows the
// vehicle, then backs it up. A stick held to one side is only steering, and so
// is one that slips back while there is a foot on the throttle.
export function rideInput(kind,input,held,pad){
 const plane=kind==='plane',car=kind==='car',horse=kind==='horse',keys=held('KeyW')-held('KeyS')
 const gas=pad.on?pad.value(7):0,{x=0,y=0}=pad.on?pad.L:{},lever=pad.on?pad.value(6):0
 const back=max(lever>.05?lever:0,gas<.05&&y>.45&&y>abs(x)*1.3?min(1,(y-.3)/.6):0)
 const turn=max(-1,min(1,held('KeyD')-held('KeyA')+curve(x)))
 const up=held('Space')||Number(pad.on&&pad.down('jump')),down=Number(pad.on&&pad.down('dodge'))
 const go=keys||(back?-back:gas)
 if(plane)return {go,turn,climb:up-(held('KeyX')||down),brake:go<0}
 const slow=horse&&(keys?!!(held('AltLeft')||held('AltRight')||held('ControlLeft')):pad.on&&gas>.05&&gas<.48&&!input.run)
 const fast=horse?(keys?!!input.run&&!slow:!!input.run||gas>.86):car||!!(pad.on&&!keys)||!!input.run,brake=0
 return {go,turn,fast,slow,brake:!car&&!horse&&up?1:brake,hand:car&&!!up,jump:horse&&!!up}
}
