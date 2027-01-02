import {range,nearest,boardable,offset} from './navy.js'
import {roverById} from './rovers.js'
import {factions} from './factions.js'

// The first captain of each column carries the papers. The boats in tow
// are company freight, never an entry from a player's shipyard.
export const quarrels=[
 {name:'Two receipts for one boat',x:19400,z:-6500,columns:[['tongs'],['gate']],goods:'cloth',boat:'Little Hem',
  news:'Bell charged Grubb twice at the Strongbox. Grubb sent the toll back nailed to a plank.',
  calls:[
   [0,0,'Count them! That’s two hulls! Two tolls!'],
   [24,1,'Give me back my cloth boat, Bell. You can keep the nails.'],
   [60,1,'Across the rope, Lock! Mind the cloth!'],
   [110,0,'Pincer! Round the back of him!'],
   [126,1,'Bar! Chain up high! Take the yards off her!'],
   [162,1,'Hold those receipts up. Both of them. What’s she called?'],
   [170,0,'Little Hem. Four crowns. And… Little Hem. Four crowns.'],
   [179,1,'Same boat! Look at that second stamp. Why’s it upside down?'],
   [188,0,'Well, she was under the first one. I had to lean right out.'],
   [196,1,'You took four crowns off my reflection!'],
   [205,0,'She drew as much water as you did!']]},
 {name:'The wedding wake',x:24100,z:1450,columns:[['press','needle','snip'],['ox','gate']],goods:'food',boat:'Bride’s Pudding',
  news:'The Forge-Breaker stove in Kit’s wedding boat. The groom went aboard the Forge-Breaker.',
  calls:[[0,0,'Ox! We want the man who ran down that wedding boat!'],
   [32,1,'Take the cake. He won’t come out of the forepeak.'],
   [90,0,'All that good icing. Look at it. Feeding the perch.'],
   [163,1,'Show her the helm book. Read out who was steering.'],
   [176,0,'That’s the groom’s hand!'],
   [190,1,'Aye. He thought it was bad luck to see her. Shut both eyes.']]},
 {name:'Ransom by the dozen',x:12350,z:-3690,columns:[['press','needle','snip'],['tongs','bellows']],goods:'tools',boat:'Day Wage',
  news:'Bell paid Kit to free twelve hands from the Press Gang. All twelve were seen at her oars by morning.',
  calls:[[0,1,'Squall! Where are the twelve I bought out of service?'],
   [26,0,'Ask them. They’re all along this side.'],
   [84,1,'Put your backs into it, lads! We’ll have you home by supper!'],
   [164,0,'My book says I set them free at dawn. There’s twelve crosses.'],
   [175,1,'What’s that other page?'],
   [186,0,'Twelve new hands, signed on a minute after dawn.'],
   [198,1,'In the same ink! You didn’t even let them stand up!']]}
]
// In winter the boats are laid up. Their crews bring the same account
// out on runners, and remember the occasion differently.
export const iceCalls=[
 [[0,0,'Two tolls outstanding! The cloth stays on my sledge.'],
  [24,1,'You’ve kept that cloth since the first frost, Bell!'],
  [60,0,'They’re coming for the rope. Pincer, go wide!'],
  [108,1,'Footing’s good in their tracks. Follow me!'],
  [162,1,'Read those two receipts on the sledge. What did I pay for?'],
  [170,0,'Little Hem. Four crowns in July. Little Hem again, four crowns.'],
  [179,1,'On the same day. Why’s that second boat upside down?'],
  [188,0,'That’s how she passed me. Underneath the first.'],
  [196,1,'You charged me for my reflection!'],
  [205,0,'And if you’d come by today I’d have let you through for half.']],
 [[0,0,'Give us the groom! The runners go no further!'],
  [30,1,'We saved your wedding cake. Mind you, it’s hard as a dock post.'],
  [90,0,'Cut the traces! There’s a helm book under that cake.'],
  [162,1,'Read the last entry there. Who steered the Forge-Breaker into the wedding boat?'],
  [175,0,'He signed it with a little heart! That’s the groom!'],
  [190,1,'He shut his eyes. Bad luck to see the bride.']],
 [[0,1,'Kit! I paid the ransom in full before the freeze!'],
  [32,0,'Aye, and I turned them loose. Ask any man on this rope.'],
  [84,1,'Twelve of them hauling her sledge. The very twelve I paid for.'],
  [162,0,'There’s the roll on the sledge. Twelve crosses for twelve free men.'],
  [178,1,'And twelve more on the other sheet, joining the Press Gang!'],
  [193,0,'It was a cold morning. I was the only one with mittens.']]]
export const replies={
 blade:'Watch that blade. Take the long way round!',
 runners:'Here! Walk in our tracks. Mind the blue ice!',
 fire:'Mark that one! Bring her under the guns!',
 hail:'Come up on our quarter! Keep your head down!',
 thief:'Thief! They’ve got our line!',
 clear:'We’ll take her from here!'
}
export const sides=q=>q.columns.map(([id])=>roverById.get(id).faction)
export const musterPoint=(b,r,t)=>{
 const gather=b.closeAt==null?0:Math.min(1,Math.max(0,(t-b.closeAt)/20))
 const sign=r.side?-1:1,scale=b.ice?.15:1-.34*gather*gather*(3-2*gather)
 // Ease off the closing course and round into the wind. Pincer makes
 // a wide hook behind the other column, clear of its last gunboat.
 const u=r.slot===1&&!r.side?Math.min(1,Math.max(0,(t-93)/62)):0
 const sweep=u*u*(3-2*u),rate=6*u*(1-u)/62
 const turn=Math.min(1,Math.max(0,(102-t)/20)),close=t<82?92-t:10*turn*turn
 const x=sign*(84+close*1.8+14*r.slot)-sweep*230
 const z=(r.slot%2?1:-1)*Math.ceil(r.slot/2)*68+sign*(t-118)*.83+sweep*95
 const dx=-1.8*turn*sign-rate*230,dz=sign*.83+rate*95
 return {x:b.x+scale*x,z:b.z+scale*z,yaw:Math.atan2(dx,-dz),speed:scale*Math.hypot(dx,dz)}
}
export function freight(at,ice){
 return {...offset(at,0,ice?3:29),yaw:at.yaw}
}
export const sideName=(b,i)=>factions[b.sides[i]].name
export function battleOffer(f,p,foot=[]){
 const b=f?.battle,s=b?.ice?p.travel:p.ship
 if(!b||!s||!b.visible||b.result||range(b,s)>420)return
 if(!b.ice&&(p.travel||!s.active||s.board||s.hp<=0||s.pilotage||s.lift||s.ballast))return
 const offer=(id,text)=>({id:b.start+'/'+id,op:'war',text})
 const hand=b.hands[p.id]
 if(hand?.papers)return offer('peace','Read both sheets aloud and call a truce')
 if(s.hawser||s.tow)return
 if(hand?.rope)return offer('drop','Cast off · tow past the fighting to get clear')
 const close=range(s,b.boat)<(b.ice?3.5:27)
 if(b.ice&&b.open&&close&&!b.thief&&!b.taken&&range(s,b.boat)<2)return offer('peace','Read the papers pinned to the sledge')
 if(!b.taken&&!b.thief&&close)return offer('steal',b.ice?'Cut the freight sledge loose':'Cut the prize tow and make fast')
 const ships=f.enemies.filter(e=>e.battle&&e.hp>0&&!e.lock)
 const cripple=!b.ice&&nearest(s,ships.filter(e=>e.battle.slot&&boardable(e)&&!e.battle.tug&&!e.battle.saved))
 if(cripple&&range(s,cripple)<43)return offer('tow/'+cripple.id,'Pass a line to '+cripple.name)
 if(hand?.side!=null||hand?.wanted)return
 const q=b.ice?foot.filter(e=>e.battle&&e.hp>0):ships
 const at=nearest(s,q)
 if(!at||range(at,s)>(b.ice?16:195))return
 const side=at.battle.side
 return offer('hail/'+side,'Answer '+sideName(b,side)+' · raise their colours')
}
