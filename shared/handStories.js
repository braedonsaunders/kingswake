// A berth belongs to the ship. These are ordinary hands, including people
// who signed at the fire, and keep their names when a refit puts them ashore.
export const handStories={
 bell:{
  title:'Three knocks',port:'cairn',names:['Pip Mercer','Nell Flint','Kit Shaw','Robin Pike'],
  ask:'My brother cast a bell at Hammer Point. They say it cracked on the first stroke. I’d like to hear it once.',
  bound:'Count three knocks on the rail. That was how he called me home.',
  back:'He cut the crack out and made two little bells. One for his bench, one for me. Shall we tell the whole lake?',
  task:'Drop anchor. Choose how to ring the bell.',ready:s=>s.anchor,
  choices:[['Ring out across the water','Hear that echo? There’s our count for the guns. Even the far side comes in together.'],
   ['Three quiet knocks for him','Three taps on brass. Pass it down the line. We can load in the dark now.']],
  effect:'Guns reload in 90% of the time'
 },
 kite:{
  title:'The red tail',port:'bell',names:['Ash Bell','Ren Finch','Jo Lark','Ari Lake'],
  ask:'I let go of my little girl’s kite. Red tail, long as this deck. Someone saw it in the trees at Lothalen.',
  bound:'If it’s up high, I’ll go. You just hold the ladder.',
  back:'Six children met me with six red kites. She’d been teaching them. Look how she cuts the corners. Let me try that on our sheets.',
  task:'Get moving at full sail or full steam.',ready:s=>!s.anchor&&s.sail===3&&s.speed>1,
  choices:[['Give the watch the new cut','There! Feel her take hold? My girl could teach us all a thing or two.']],
  effect:'Sails and engines respond 15% faster'
 },
 seam:{
  title:'A crooked seam',port:'oak',names:['Sam Reed','Lou Vane','Hal March','Fran Sedge'],
  ask:'I owe a boatbuilder in Sylhaven an apology. First hull I ever patched, I drove the nails clean through.',
  bound:'I’ve carried a handful of those nails for eleven years.',
  back:'She kept the plank. Bent every point back into the grain. It’s held eleven winters. Fetch the carpenters and I’ll show you.',
  task:'In Orders, put the crew on Carpenters.',ready:s=>s.order==='pump',
  choices:[['Turn the nails back together','Two taps to turn it. One to drive it home. Mind your thumb.']],
  effect:'Repairs go 20% faster'
 }
}
export const onWatch=(s,hand)=>!!hand&&s.signed?.includes(hand.name)
export const trained=(s,key)=>s.handStories?.[key]?.step==='done'&&!s.escort&&onWatch(s,s.handStories[key])
export function handLine(hand,story){
 return hand.step==='done'?story.choices[hand.choice][1]:story[hand.step]
}
export function berthStory(s,index){
 const name=s.signed?.[index]
 if(name)return Object.keys(s.handStories||{}).find(key=>s.handStories[key].name===name)
}
export function storyAt(s,index){
 const key=berthStory(s,index)
 if(key)return handLine(s.handStories[key],handStories[key])
}

export function canListen(p){
 const s=p.ship
 return s&&p.id===s.id&&!p.mate&&!p.shipless&&!p.down&&p.hp>0&&s.hp>0&&!p.flight&&!s.board&&!s.fire&&!s.flood&&!s.pilotage&&!s.escort&&
  (p.travel?p.travel.aboard===true:s.active||p.atYard)
}

export const trustWords=['Wants shore','Uneasy','Steady','Loyal']
export const evening=time=>time%2400>=1180&&time%2400<1480
export const messDay=time=>Math.floor(time/2400)
export const tableMood=s=>s.morale<40?'quiet':s.morale>=85?'lively':'cards'
export const tableNames={quiet:'A quiet supper',cards:'A hand of cards',lively:'A toast on deck'}
export function worried(s){
 return Object.values(s.handStories||{}).find(h=>onWatch(s,h)&&h.trust<2)
}
export function atBar(p,port){
 const s=p.ship
 if(!s||s.id!==p.id||p.mate||p.shipless||p.down||s.hp<=0||s.active||s.board||s.eta||s.waiting||s.escort||s.port!==port||s.crew<2)return
 const h=worried(s)
 if(h?.trust===0)return h
}
