import {laneAt,laidUp} from './traffic.js'
// A family of thieves with three ships. They keep to the lanes, like honest
// people, and to a timetable, unlike them. Where they are follows from the clock,
// so nobody has to be told, and whoever goes to look finds them there.
const w=(id,port,name,text,thanks)=>({id,port,name,text,thanks})
export const stolen=[
 w('scales','cairn','The Hammer Point Scales','They have been weighing everything they took, so that nobody in the family could feel cheated.','Bram Tilt puts one crown in each pan and watches it settle for a good long minute. “Honest,” says Bram Tilt. “I had started to forget what it looked like.”'),
 w('cake','bell','Somebody’s Wedding Cake','Three tiers. They ate round the edges and then tidied it up with a knife, so that nobody would notice.','The wedding was on Tuesday. They have it again, all of it, so that there can be cake. You are asked to dance twice.'),
 w('rope','saint','A Bell Rope, Forty Feet','Still knotted where Albi Lamb holds on. What anybody wants with a bell rope and no bell is between them and their conscience.','The bell of Sturgeon’s Gate rings once, just to see. A goose falls off the wall.'),
 w('step','white','One Marble Step','Four of them must have carried it. Somewhere on Drowned Reach there is a gap, and a bruise.','It goes in with a sound like a full stop. May Dove has you walk up it first.'),
 w('hat','west','Osric’s Second-Best Hat','There is a price on it. The price has been crossed out and made higher.','Osric Grey puts it on, looks at you from under it, and tries to sell it to you.'),
 w('door','drift','The Front Door of the Inn','With the bell still on it. It has been a draughty week in Lungehold.','They hang it before they thank you. Then they shut it, with everybody inside, and there is a cheer.'),
 w('cat','tarn','The Silt-Fang Cat','She was not stolen. She got in.','She walks off the ship as if she had been to see about something. Nobody in Silt-Fang had noticed she was gone. She had noticed.'),
 w('boots','pine','Eleven Left Boots','Lifted off one doorstep in one night. The right ones are all still there.','Eleven people hop down to the pier. You will remember it for the rest of your life.'),
 w('bath','rook','The Royal Bathtub','Copper, with feet like a lion’s. Two of the Magpies were asleep in it.','Lady Vey has it carried through the middle of town with the lid off, so that everybody can see that it is empty.'),
 w('dog','kiln','The Kiln Dog','Clay, life-size, a hundred years old. They thought it was a real one, and then they were too embarrassed to stop.','It goes back beside the big door. The real dog sniffs it, and sits down where it always sat.'),
 w('eggs','salt','The Oldest Egg in Crown Shore','Pickled before the bridge was built. There is a label. The label says DO NOT.','Adel March holds the jar up to the light, and counts, and there is one egg in it, and Adel March has to sit down.'),
 w('fiddle','oak','A Bass Fiddle, No Strings','They took it for a boat.','By evening Sylhaven has strung it with fishing line. It sounds like a very large, very kind bee.')
]
export const stolenById=Object.fromEntries(stolen.map(q=>[q.id,q]))
// Ten flights and round again. Each is one lane, one way.
export const flights=[['oak','veil'],['crown','white'],['elm','kiln'],['white','tarn'],['veil','oak'],['ash','white'],['salt','kiln'],['crown','pine'],['thorn','elm'],['white','rook']]
export const period=1500,away=1330
const pace=5.3
export const sight=1500
const lead=1100
// Where they are at this moment, or when they will next put to sea.
export function flightAt(chart,time){
 const laid=laidUp(chart,time),k=Math.floor(time/period),t=time-k*period,[from,to]=flights[k%flights.length]
 const q=laneAt(chart,from,to,lead+pace*t),on=t<away&&lead+pace*t<q.L-lead&&!laid
 return {k,from,to,on,laid,x:q.x,z:q.z,yaw:q.yaw,left:Math.max(0,Math.min(away-t,(q.L-2*lead)/pace-t)),next:(k+1)*period-time}
}
// The next thing in the hold that somebody has not carried home already.
export const cargo=p=>stolen.find(q=>!p.hauled?.includes(q.id))||null
