// The hall at the head of every square, and the room behind its doors. The
// townsfolk, the walls and whoever draws them all read the same plan. Metres
// from the middle of the hall, +z towards the doors.
const doorway=3.9
// w, d and h are the hall as it stands in the square. X is half the width of
// the room inside, because towers and vaults take their share of the rest, and
// pane is how much of the day comes in at the windows.
const shells={
 haven:{w:14,d:14,h:8,rise:5,X:6.3,open:true,pane:.12},wood:{w:14,d:14,h:8,rise:5,X:6.3,open:true,pane:.1},marsh:{w:14,d:14,h:8,rise:5,X:6.3,open:true,pane:.24},
 glass:{w:13,d:14,h:13,rise:5.5,X:4.9,H:12,pane:.36},forge:{w:13,d:14,h:8.5,rise:5.5,X:5,open:true,pane:.12},
 market:{w:17,d:14,h:14,rise:7,X:7.6,H:12.6,pane:.3},abbey:{w:17,d:19,h:16,rise:7,X:7,H:14.8,pane:.32},
 fort:{w:25,d:21,h:19,rise:8,X:7.2,H:12.4,pane:.24},capital:{w:32,d:32,h:32,rise:10,X:8.3,H:25,pane:.36}
}
const box=(x,z,w,d)=>({x,z,w,d}),drum=(x,z,r)=>({x,z,w:r*2,d:r*2,round:true}),pair=f=>[-1,1].flatMap(f)
// A floor above the floor. The highest comes first.
const dais=(Z,w,d=3.4,n=2,k=.17)=>Array.from({length:n},(_,i)=>{const o=i*.34,deep=d+o;return {x:0,z:-Z+deep/2,w:w+2*o,d:deep,y:(n-i)*k}})
const plans={
 west:({Z})=>({f:-1,steps:dais(Z,6),solid:pair(f=>[box(f*4.15,1.1,2.3,4.7)]),post:[1.35,-Z+2.45],warm:[-4.7,-3.7]}),
 powder:({Z})=>({f:1,steps:dais(Z,5.6,3.3,3),solid:pair(f=>[box(f*4.35,.35,1.6,5.4),...[-3.6,.1,3.8].map(z=>drum(f*5.1,z,.36))]),post:[1.6,-Z+2.45],warm:[-2,-Z+2.6]}),
 drift:({Z})=>({f:1,steps:dais(Z,5.4),solid:[box(-4.3,1.4,2.3,3.4),box(4.5,-2.2,2,2.2),drum(4.4,3.2,1.05)],post:[-1.35,-Z+2.45],warm:[-4.6,-3.9]}),
 oak:({Z})=>({f:1,steps:dais(Z,5),solid:[...pair(f=>[drum(f*3.7,2.9,.52),drum(f*3.7,-2.3,.52)]),drum(0,.7,1.15),...[-2.35,-1.45,1.45,2.35].map(a=>drum(2.35*Math.sin(a),.7+2.35*Math.cos(a),.3))],post:[1.3,-Z+2.4],warm:[-1.5,-.6]}),
 pine:({Z})=>({f:-1,steps:dais(Z,5),solid:[...pair(f=>[-3.4,.2,3.8].map(z=>drum(f*5.1,z,.36))),box(-3.1,.4,1.1,7.2),box(3.2,1.3,1.3,2.5)],post:[1.3,-Z+2.4],warm:[4,-4.6]}),
 veil:({Z})=>({f:-1,steps:[{x:0,z:-Z+1.1,w:9,d:2.2,y:.17}],solid:[box(0,-.55,4.7,6.1)],post:[1.5,-Z+1.25],warm:[-3.9,-4.4],seat:[0,.62,-2.35]}),
 tarn:({Z})=>({f:1,steps:[...dais(Z,4.4),...pair(f=>[{x:f*5.35,z:.6,w:1.9,d:7,y:.62},{x:f*4.45,z:.6,w:1.9,d:7,y:.31}])],solid:[...pair(f=>[box(f*5.2,.6,.5,6.8),box(f*4.05,.6,.5,6.8)]),box(0,-1.6,1.5,.9)],post:[-1.4,-Z+2.4],warm:[4.4,-4.5]}),
 thorn:({Z})=>({f:1,steps:dais(Z,7,3.8,3),solid:[...pair(f=>[-3.2,1.2,5.6].map(z=>drum(f*3.4,z,.4)))],post:[1.6,-Z+2.9],warm:[3.4,-4.6]}),
 elm:({Z})=>({f:-1,steps:dais(Z,8.4,3.6,3),solid:[box(0,-Z+2.55,4.6,.95),...pair(f=>[0,1.7,3.4,5.1].map(z=>box(f*4.1,z,4.3,.62))),box(4.6,-3.7,2,1.6)],post:[2.9,-Z+2.6],warm:[-4.6,-4.2],seat:[0,.98,-Z+1.1]}),
 rook:({Z})=>({f:-1,steps:dais(Z,6.2,3.8,4),solid:[box(-4.3,.4,2,4),...pair(f=>[drum(f*3.6,-4.2,.42)])],post:[1.6,-Z+2.9],warm:[3.6,-5.3]}),
 cairn:({Z})=>({f:-1,steps:dais(Z,6),solid:[...pair(f=>[-3.6,.1,3.8].map(z=>drum(f*4.7,z,.36))),drum(-2.55,-1.4,.95),drum(2.55,-1.4,.95),box(0,-1.75,.7,.7)],post:[1.6,-Z+2.45],warm:[-5.9,-4.6]}),
 salt:({Z})=>({f:1,steps:dais(Z,6),solid:[...pair(f=>[-3.6,.1,3.8].map(z=>drum(f*4.7,z,.36))),...pair(f=>[drum(f*3,-1.6,1.1)]),box(-6.3,1.9,1.1,3.2),box(6.3,1.9,1.1,3.2)],post:[-1.6,-Z+2.45],warm:[5.9,-4.6]}),
 lamp:({Z})=>({f:1,steps:[...dais(Z,5)],solid:[drum(0,.2,1.12)],post:[1.35,-Z+2.4],warm:[-1.5,1.4]}),
 bell:({Z})=>({f:-1,steps:dais(Z,5),solid:[...pair(f=>[box(f*4.2,.9,1,5.6)])],post:[-1.35,-Z+2.4],warm:[-3.4,-4.6]}),
 saint:({Z})=>({f:1,steps:dais(Z,7,3.8,3),solid:[...pair(f=>[-4.6,-1,2.6,6.2].map(z=>drum(f*4.1,z,.42))),...pair(f=>[-2.8,.8,4.4].map(z=>box(f*5.75,z,2.1,1.25)))],post:[1.5,-Z+2.9],warm:[-3.1,-4.2]}),
 white:({Z})=>({f:1,steps:[{x:0,z:-Z+1.75,w:7.4,d:3.5,y:3.06},{x:0,z:-Z+3.5+3.4,w:4.6,d:6.8,y:0,end:3.06}],solid:[...pair(f=>[box(f*3,-Z+3.5+3.4,1.4,6.8),drum(f*4.6,6,.42),drum(f*4.6,2.6,.42)]),...pair(f=>[box(f*5.4,-Z+1.75,3.3,3.6)])],post:[1.5,-Z+2.45],warm:[-1.5,-Z+2.45]}),
 kiln:({Z})=>({f:1,steps:dais(Z,4.6),solid:[...[-2.25,-1.35,1.35,2.25].map(a=>drum(3.05*Math.sin(a),.7+3.05*Math.cos(a),.42)),drum(0,.7,.95),box(-3.9,-5.1,2.1,2.1),box(3.9,-5.1,2.1,2.1)],post:[1.35,-Z+2.45],warm:[-1.35,-Z+3.1]}),
 ash:({Z})=>({f:-1,steps:dais(Z,4.6),solid:[drum(0,.5,1.75),...[.55,1.57,2.6].flatMap(a=>[a,-a]).map(a=>drum(2.75*Math.sin(a),.5+2.75*Math.cos(a),.33)),box(-3.6,-5.1,2.4,2.2)],post:[1.35,-Z+2.45],warm:[-2.1,-3.4]}),
 crown:({Z})=>({f:1,steps:[...dais(Z,6.4,5.2,7)],solid:[...pair(f=>[-7.6,-3.8,0,3.8,7.6,11.4].map(z=>drum(f*5.6,z,.62))),...pair(f=>[box(f*7.6,-11.2,2.8,8.2),box(f*8,12,1.2,6.6)])],post:[2.1,-Z+4.35],warm:[-2.3,-6.4]})
}
// Which side of the terrace the hall stands on: the towers have the other.
const aside=(id,kind,landmark)=>['capital','fort','abbey'].includes(kind)?0:['glass','forge'].includes(kind)?(id==='bell'||id==='ash'?4:-4):['mill','steps','shipwright','weir'].includes(landmark)?3:-3
// Round towers and kilns beside it: x and z on the terrace, and how thick.
const beside=(id,kind,f)=>kind==='capital'?[-1,1].flatMap(k=>[[k*31,8,5.3],[k*30,-12,5.7],[k*14,14,5.5]]):
 kind==='fort'?[-1,1].flatMap(k=>[[k*13,7,5],[k*14,-7,5.2]]):kind==='abbey'?[-1,1].map(k=>[k*12,5,4.32]):
 kind==='glass'?[[f*7,-2,5.4],[f*12.6,3,3.3],[-f*14.1,-.5,4.5]]:kind==='forge'?[[f*7,-2,5.4],[f*12.6,3,3.3],id==='kiln'?[-13.4,-1,4.31]:[13,-1,3.34]]:
 [[-f*(kind==='market'?9.7:9),1,4.36],...id==='salt'?[[14.5,-2,3.31]]:id==='pine'?[[-12.8,-2,3]]:[]]
export function greatHall(id,kind,landmark){
 const s=shells[kind]||shells.haven,x=aside(id,kind,landmark),t=.7,Z=s.d/2-t,p=(plans[id]||plans.west)({Z,X:s.X}),f=kind==='glass'||kind==='forge'?-Math.sign(x):Math.sign(x)
 const h=id==='elm'?16:id==='rook'?24:s.h,rise=id==='white'?12:s.rise
 return {id,kind,...s,h,rise,H:s.H||h-.5,x,Z,t,door:doorway,ceiling:h-.35,seat:[0,p.steps[0].y+.5,-Z+(id==='white'?1.3:1.2)],...p,towers:beside(id,kind,f),...halls[id]}
}
// What is written over it, what it is like, and what is said to whoever sits
// down in the big chair.
export const halls={
 west:{name:'The Oar Court',line:'Upside down, it was the best hull on the lake. It still does not leak.',sit:'“That seat has gone down twice. Mind the left side.”'},
 oak:{name:'The Coppice',line:'The posts were here before the hall was. Somebody put a roof on them, so as not to hurt their feelings.',sit:'“You are sitting on two hundred and eleven years. Go on. He liked company.”'},
 veil:{name:'The Floating Chapter',line:'Nothing in here is nailed down, and in a wet spring the chair drifts.',sit:'“It floats a good deal better with somebody in it.”'},
 thorn:{name:'The Barbed Gate',line:'Every briar on these arches was beaten out by hand. You are meant to count them while you wait.',sit:'“Everybody sits in it once. The thorns are on the inside.”'},
 cairn:{name:'The Bench of Stones',line:'The great scales are never wrong. People have come a long way to be told so.',sit:'“Eleven stone four,” without looking up. “And there is a fish in your left pocket.”'},
 elm:{name:'The Elm Assize',line:'Sit at the back if you have come to listen, and at the front if you have come to argue.',sit:'“That is the bench. From up there, you will find that the case against you is excellent.”'},
 lamp:{name:'The Long Wick',line:'It is all one candle. It was lit before anybody in the room was born, and nobody wants to be the one.',sit:'“If you sit there, you have to stay until it goes out. It has been a hundred and six years.”'},
 saint:{name:'The Lakeside Hospice',line:'The beds are by the windows. The longest prayer in here is for clean sheets.',sit:'“Good. You look as if you have been standing since the spring.”'},
 salt:{name:'The Brine Lease',line:'Everything in here is counted twice. You have been counted once already.',sit:'“There is a charge for that.” A long pause. “It is quite a small charge.”'},
 kiln:{name:'The Brick Moot',line:'Everybody gets a brick, and everybody gets a say. The brick is generally put better.',sit:'“Warm, isn’t it? That is why nobody has ever got me out of it.”'},
 rook:{name:'The Black Perch',line:'They are only iron. You will look up anyway.',sit:'“Comfortable? No,” she says. “It was made by somebody who had met my uncle.”'},
 white:{name:'The House of the Climb',line:'There is nothing at the top of it except the top. People come a long way for that.',sit:'“Everybody who climbs up here sits down. That is how I know who has arrived.”'},
 crown:{name:'The Hall of Keys',line:'Keys hang in rows from the beams. The smallest are for the biggest doors.',sit:'“Mind the cushion. I left a key in there somewhere.”'},
 bell:{name:'The Echo Chamber',line:'Whatever is said in here is said again, a little later, by nobody.',sit:'“Say something. Go on. It says it back, only better.”'},
 pine:{name:'The Mast Yard',line:'There is a ship standing in this room. She has not been put together yet.',sit:'“That chair is forty feet shorter than I drew it.”'},
 tarn:{name:'The Rush Parliament',line:'Those for it, on the left. Those against it, on the right. The eels are in the middle.',sit:'“You have to be elected to sit there. Hold on. Anybody? No? Right, you’re elected.”'},
 powder:{name:'The Hall of Measures',line:'They keep the length of a foot here, in brass. The last one shrank in the wash.',sit:'“Sit very still. We measure a yard from the end of that arm.”'},
 drift:{name:'The House of Strays',line:'Everything in here has been lost once. Some of it is still looking.',sit:'“That chair is off three ships and a barber’s. So far, nobody has claimed it.”'},
 ash:{name:'The Cinder Table',line:'Nobody at this table has ever had cold hands, or long sleeves.',sit:'“That one is cold. I would not try the others.”'}
}
