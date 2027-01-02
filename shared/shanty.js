import {leads} from './cuts.js'
// Lake time runs in seconds. Everybody sees the same departure, even
// when they reconnect partway through it.
export const raidSeconds=54
export const mornings=['shanty.line','shanty.canoe','shanty.watch']
export const atShanty=p=>mornings.some(id=>p.jobs?.open?.[id])
export const fishingMark={x:-36162,z:6239}

// The fishers' winter lane follows the same soundings as the guide.
export const cutWay=[
 // Clear the boards before turning the bow north.
 [leads[0].x,leads[0].z],[-36239.64,6287.13],...leads.slice(1).map(({x,z})=>[x,z]),
 [-35648,4892],[-35600,4865],[-35552,4854.5],[-35525,4869],[-35510,4878.7],
 [-35499,4884.65],[-35483,4892.35],[-35475,4896],[-35454,4908],[-35406,4918]
]

export const atHome=w=>w?.shanty?.phase==='before'||w?.shanty?.phase==='raid'&&w.time-w.shanty.at<28
