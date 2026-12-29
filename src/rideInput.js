const {abs,max,min,sign}=Math
const curve=x=>sign(x)*(.35*abs(x)+.65*x*x)
// Brake pressure never becomes reverse thrust when the vehicle stops.
export function rideInput(kind,input,held,pad){
 const plane=kind==='plane',car=kind==='car',keys=held('KeyW')-held('KeyS')
 const brake=pad.on&&!keys?pad.value(6):0,gas=pad.on?pad.value(7):0
 const stick=pad.on?curve(pad.L.x):0,turn=max(-1,min(1,held('KeyD')-held('KeyA')+stick))
 const up=held('Space')||Number(pad.on&&pad.down('jump')),down=Number(pad.on&&pad.down('dodge'))
 if(plane){
  const go=keys||(brake>.05?-brake:gas)
  return {go,turn,climb:up-(held('KeyX')||down),brake:go<0}
 }
 const go=keys||(brake?0:down?-1:gas),fast=car||!!(pad.on&&!keys)||!!input.run
 return {go,turn,fast,brake:!car&&kind!=='horse'&&up?1:brake,hand:car&&!!up,jump:kind==='horse'&&!!up}
}
