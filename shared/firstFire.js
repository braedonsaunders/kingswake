// The first page beyond the lamps belongs to the grove chapter. Keep the
// old step numbers, including the speaker an older save left mid-sentence.
import {daylightSpan,seasonAt,lakeDay} from './season.js'
import {warren} from './sluice.js'

export const grove='oak.stone'
export const fireSite={x:-29750,z:2534}
export const inWestBay=q=>q&&q.x>warren.x&&q.x< -15000&&q.z>=-6500&&q.z<=6500
export const firstFire=p=>p?.jobs?.open?.[grove]?.fire
export const waitForNight='Wait by the tent until nightfall'
export const firstTitle='A Light of Our Own'
export const fireVisit={place:'bonfire',line:'I saw your light from the far bank. Wren used to leave a candle in the window for me. Even in July.',aside:'He turns his hands over the coals.',last:'There’s a man in Sylhaven who saw her last. Moss Pellar. Ask him what he did with the water.'}

// Wait until the light can be seen across the bay, even on a long July day.
export function tillDark(w){
 const half=daylightSpan(seasonAt(w).cold)/2
 const t=((w.time-680+half)%lakeDay+lakeDay)%lakeDay
 return Math.max(0,2*half-t)
}
export function guestSpot(f){
 // Inside the log ring, clear of the tent, facing the flames.
 const a=(f.r||0)*Math.PI/2,x=f.x-1.55*Math.cos(a)-.4*Math.sin(a),z=f.z+1.55*Math.sin(a)-.4*Math.cos(a)
 return {x,z,a:Math.atan2(f.x-x,f.z-z)}
}
export function fireTarget(f){
 const guest=f.guest&&guestSpot(f)
 return {...(guest||f.id&&f||fireSite),r:guest?3:7,kind:'settle',name:guest?'Eben Rook':f.id?'Our bonfire':'Suggested camp',area:'West Bay'}
}
export function fireTask(f,p,w){
 if(f.guest)return 'Talk to Eben Rook by the fire'
 if(f.id)return w&&tillDark(w)?'Face the tent to wait for nightfall':'Gather by the bonfire'
 if(p?.goods?.wood<2)return 'Fell a tree for two timber'
 return 'Build a bonfire on free ground anywhere in West Bay'
}
