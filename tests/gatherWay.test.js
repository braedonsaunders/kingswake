import test from 'node:test'
import assert from 'node:assert/strict'
import {ports} from '../shared/harbors.js'
import {hulls,specs,drive,vessel} from '../shared/navy.js'

test('every ship is well under way in seconds, and the heavy ones take longer',()=>{
 const time={}
 for(const hull of Object.keys(hulls)){
  const s=Object.assign(vessel(1,ports[0],hull),{x:0,z:0,yaw:0,sail:3,anchor:false,oars:0,crew:hulls[hull].hands,morale:75})
  const h=specs(s),flow={steam:h.steam,wind:{speed:9},rel:2,crew:1,top:h.speed}
  let i=0
  for(;i<2400&&s.speed<h.speed*.9;i++)drive(s,h,flow,0,1/30)
  time[hull]=i/30
  assert.ok(time[hull]<27,hull+' needs '+time[hull]+' s')
 }
 assert.ok(time.crown>time.schooner&&time.schooner>time.skiff)
 assert.ok(time.liner<time.frigate,'steam pulls from a standstill')
})
