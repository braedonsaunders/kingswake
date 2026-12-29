// Only these seven kinds on the wildlife survey take part in a hunt.
// Body dimensions in metres (half width, half length and back height).
// Antlers, tails and the gap under a belly don't take a shot.
export const quarry={
 bear:   {hp:166,body:[.35,.66,1.04],head:[.61,.9,.23],warn:12,stand:6,run:6.7,meat:10,skin:['bearskin',2]},
 moose:  {hp:135,body:[.43,.98,1.88],head:[1.08,1.83,.32],warn:10,stand:5,run:7.3,meat:14,skin:['moosehide',2]},
 wolf:   {hp:52,body:[.23,.46,.78],head:[.45,.77,.19],warn:18,stand:15,run:7.6,meat:1,pelt:2},
 deer:   {hp:40,body:[.28,.59,1.14],head:[.53,1.32,.21],run:8.2,meat:7,hide:1},
 fox:    {hp:22,body:[.15,.3,.43],head:[.29,.42,.13],run:6.2,furs:2},
 hare:   {hp:13,body:[.15,.22,.3],head:[.14,.31,.11],run:5.6,meat:2,furs:1},
 raccoon:{hp:19,body:[.16,.3,.39],head:[.27,.38,.13],run:4.4,meat:1,furs:1}
}
export const beastScale=(h,k)=>(h.kind==='bear'?1.18:h.kind==='wolf'?1.1:h.kind==='skunk'?1.15:k&&h.kind==='moose'?.86:1)*(.94+.12*((h.seed*37+k*.31)%1))
export const attacks={
 swipe: {wind:.83,lock:.35,reach:2.45,damage:21,rest:1.1,label:'Swipe',sound:'huff'},
 maul:  {wind:1.36,lock:.53,reach:2.72,damage:39,rest:1.72,label:'Slam',sound:'bear',heavy:true},
 leap:  {wind:.88,lock:.41,reach:1.52,damage:15,rest:1.45,label:'Pounce',sound:'huff',speed:8},
 rush:  {wind:1.15,lock:.52,reach:1.92,damage:29,rest:1.5,label:'Rush',sound:'bear',speed:8.6,heavy:true},
 charge:{wind:1.32,lock:.58,reach:2.1,damage:34,rest:1.95,label:'Charge',sound:'moose',speed:10,heavy:true}
}
export const bodyHeight=e=>e.beast?quarry[e.kind].body[2]*e.scale:1.9
export const threats=v=>Object.values(v?.tracks||{}).filter(e=>e.hp>0&&e.target)

export function butcher(kind,knife=false){
 const {meat,hide,pelt,furs,skin:own}=quarry[kind],goods={}
 if(meat)goods.meat=meat
 const [skin,n]=own||(hide?['hide',hide]:pelt?['pelt',pelt]:['furs',furs])
 goods[skin]=n+(knife?1:0)
 return goods
}
