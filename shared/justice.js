import {ports} from './harbors.js'
import {crowns} from './purse.js'
import {bowLike} from './weapons.js'
import {isGun} from './arms.js'
// Use the public landings, never a harbour built by a player.
export function territory(q){
 let best=Infinity,port
 for(const o of ports){
  const d=(q.x-o.x)**2+(q.z-o.z)**2
  if(d<best){best=d;port=o}
 }
 return port
}
export const pastChain=p=>!!(p.chainSail||p.jobs?.done?.['elm.chain'])
// A town's watch has its own badge, call and patience.
function watch(name,colour,patience,warning,alarm){
 return {name,colour,patience,warning,alarm}
}
export const watches={
 west:watch('Oar Watch',0x167482,11,'Stow that. These planks pitch when a ferry comes in.','Clear the landing! Get the wounded aboard!'),
 oak:watch('Stump Reeves',0x507344,12,'Easy. Leave the cutting to the sawyers.','Bar the mill! Take the little ones up the bank!'),
 veil:watch('Rush Wardens',0x457566,12,'Quiet hands here. You’ll scare off the pilots.','Down in the reeds! Send for Bess!'),
 thorn:watch('Chain Guard',0xb13e39,8,'Weapons away before you cross my chain.','Drummer! Sound the gate alarm!'),
 cairn:watch('Stone Bench',0x9a6041,10,'Put it away. You’re costing these folk their trade.','Under the tables! Guard the scales!'),
 elm:watch('Elm Bailiffs',0x56613a,8,'I write the road warrants. Shall I fetch my pen?','Close the assize! Seal the road!'),
 lamp:watch('Wick Watch',0x9c6526,10,'We’re standing over a hold of lamp oil. Stow that.','Cap the oil! Out with the lamps!'),
 saint:watch('Hospitallers',0x388379,13,'Peace, friend. Let the sick sleep.','Stretchers to the quay! Clear a path!'),
 salt:watch('Salt Scales',0x4277a0,9,'Hands clear. I’ve had tax men try less.','Drop the sacks! Get behind the pans!'),
 kiln:watch('Cinder Patrol',0xab4a2d,9,'Mind the powder carts. Put that away.','Shut the powder shed! Make room!'),
 rook:watch('Black Spurs',0x503257,8,'Only sworn riders bear arms inside the fort.','To the walls! Hold the stair!'),
 white:watch('Cloister Guard',0x637389,13,'Lay down your arms in the cloister.','Into the cloister! Close the screens!'),
 crown:watch('Crown Ward',0x713671,8,'Steel sleeps in the palace. That goes for you too.','Shut the palace gates! Guard both ends of the bridge!'),
 bell:watch('Bell Ringers',0x32778c,10,'See those windows? I’d hate to send you the bill.','Ring three! Clear the glassworks!'),
 pine:watch('Pine Rangers',0x276246,12,'Keep that for the wolf track. Empty hands here.','Fall back to the lodge! I’ll cover you!'),
 tarn:watch('Net Keepers',0x346074,12,'Nobody wants another hole in the nets. Stow it.','Cut the lines! Push the boats off!'),
 drift:watch('Raft Ward',0x987138,11,'You’ll have the ferrymen over the side. Put it away.','Get below! Cast off the raft!'),
 powder:watch('Felt Watch',0xaf3a22,8,'Empty hands past the line. Even the cook hands over his spoon.','Ring twice! Clear the mills!'),
 ash:watch('Iron Tongs',0x933c26,9,'You can test an edge at the forge. Put it away here.','Shut the foundry! Fetch the burn cloths!')
}
// A watchman is trained and padded: a good fight by himself, a serious danger
// in company. Forts and capitals keep the hardest.
export const watchHp=hard=>hard?220:170
export const armed=p=>isGun(p.tool)&&!!p.gear?.[p.tool]||p.tool==='sword'||bowLike(p.tool)&&!!p.gear?.[p.tool]
export const decisionTime=9
export const arrestMoveTime=2.2
export const waterSearchLines=[
 'They went into the water. Watch the shoreline.',
 'Lost them past the pier. Keep an eye on the bank.',
 'Nothing on the surface. Sweep the docks.',
 'Wait for them to come ashore.'
]
export function justicePhase(j,now=0){
 if(!j?.level)return null
 if(j.grab?.until>now)return {phase:'arrest',tone:'arrest',label:'Arresting  ·  '+Math.max(0,Math.ceil(j.grab.until-now))+'s',short:'Arresting'}
 if(j.pursuit&&j.searching)return {phase:'searching',tone:'search',label:'Searching  ·  Watch lost you',short:'Searching'}
 if(j.pursuit)return {phase:'chased',tone:'chased',label:'Chased  ·  '+(charges[j.charge]||'Wanted'),short:'Chased'}
 return {phase:'fine',tone:'fine',label:'Unpaid fine  ·  '+crowns(j.fine||0),short:'Fine  ·  '+crowns(j.fine||0,true)}
}
export const sentence=level=>8+level*2
export const charges={smuggling:'Smuggling',robbery:'Armed robbery',piracy:'Attacking a vessel',sinking:'Sinking a vessel',killing:'Killing a civilian',vandalism:'Property damage',burglary:'Breaking in',brandish:'Brandishing',threat:'Armed threat',assault:'Assault',resist:'Striking the watch',galley:'Trouble aboard a galley'}
export const reach={relief:13,wary:11,afraid:17,panic:26}
const weight={relief:1,wary:2,afraid:3,panic:4}

// Pick the most urgent visible disturbance, then the nearer offender.
// Returning the original alert keeps the crowd pass allocation-free.
export function reaction(province,portId,x,z,now){
 const alerts=province?.justice?.alerts
 if(!alerts)return null
 let best=null,score=0
 for(const a of alerts){
  if(a.port!==portId||a.end<=now)continue
  const r=reach[a.state],d=(a.x-x)**2+(a.z-z)**2
  if(d>r*r)continue
  const value=weight[a.state]-d/(r*r)
  if(value>score){best=a;score=value}
 }
 return best
}

// One cue per breath. The recording sheet uses these exact words.
export const watchCalls={
 weapon:[
  'Mind where you point that.','That belongs on your belt.','Are we expecting wolves?','I’ve a fine view of your weapon from here.',
  'There are children underfoot.','Easy with that, friend.','Will you put that by?','That’s a poor way to say good morning.',
  'I’d sooner see two empty hands.','Save it for the road.','You can walk in here unarmed.','There’s a time and a place for that.'
 ],
 warn:[
  'I’ve asked you civilly once.','Put it away while it costs you nothing.','Do you want the whole watch over here?','Last word. Stow it.',
  'One more step like that and I ring the bell.','Hands off it. Now.','I’ll take it off you myself.','You heard the order.',
  'Easy! There’s a soul behind you.','I’m running short of patience.','Think what a night in the stocks feels like.','Do as you’re told and we’ll say no more.'
 ],
 start:[
  'Halt! By order of the watch!','After that one!','Take the far side. Go!','Stop there! You’re wanted!',
  'Clear a lane for the watch!','There goes our warrant!','You two, with me!','Give chase! I’ll take the lead.',
  'Make way! Let me through!','Off your heels, lads!','I’ll have you back in irons!','Quick now, before we lose them!'
 ],
 chase:[
  'Keep up! I can see them!','Wide on the left!','Run on ahead and turn them back!','Save your breath for the climb!',
  'Keep a little distance!','I’ve got this side!','Stay on those heels!','Don’t bunch up behind me!',
  'Mind your footing!','They’ll tire before we do!','We’re gaining!','Cut across! I’ll follow straight on.',
  'Give it up! You’ll break your neck!','Take the short way round!','Keep them in the open!','I can hear you breathing!'
 ],
 lost:[
  'Where did they go?','I’ve lost them!','Did you see which way?','Hold up. I can’t see a thing.',
  'Gone from under my nose.','Have you got eyes on them?','Slow down. We’ve overshot.','I saw them just here.',
  'Quiet! I’ve lost the footfalls.','They’ve slipped round us.','No sign on my side.','They were right in front of me!'
 ],
 search:[
  'Come out where I can see you.','Listen for a step.','Look low. They may be lying down.','Who’s been through here?',
  'Two abreast. Walk it slowly.','Watch for something stirring.','Go round and meet me here.','Look behind you as well.',
  'That way’s yours. I’ll double back.','Hold still. Let them move first.','Nothing here. Try farther along.','Mind the ground for tracks.'
 ],
 found:[
  'There! Moving again!','I’ve found our runner!','Out you come!','There’s that face again!',
  'This way! I see them!','You nearly had me fooled.','Aye, that’s the one!','They doubled back on us!',
  'There you are, my beauty!','Look sharp! We’ve got them again!','I knew I heard something.','Here! Come to my voice!'
 ],
 shoot:[
  'Stand clear of my shot!','Keep down! I’m firing!','Out of the way of the ball!','Cover your ears!',
  'Steady hand now.','Clear in front!','Give me room to fire!','Duck, you fool!',
  'Mind the flash!','Hold still, damn you!','Ball away!','Keep out of my sights!'
 ],
 hit:[
  'Ah! That one got through!','I’m bleeding!','Lord, that stings!','Give me a moment!',
  'That’ll leave a mark.','I felt that one!','Still on my feet!','Ah, my poor old bones!',
  'I’ll need a stitch in that.','I’m hit! Take my place!','It’s through the cloth!','I can fight yet!'
 ],
 fallen:[
  'One of ours is down!','Get a hand under that head!','Quick, a surgeon!','Stay with me, old friend.',
  'Who’s got a clean rag?','Make room for the fallen!','Carry them out of reach!','Oh no, we’ve lost another.',
  'Take that belt off. Bind it tight!','Somebody get a blanket!','Keep them off our wounded!','Call to the infirmary!'
 ],
 help:[
  'Watch! To me!','Get another pair of hands here!','Send for the sergeant!','Ring them out of their beds!',
  'Where’s the rest of the watch?','I could use a sword here!','To arms! Double quick!','Fetch the next relief!',
  'Give us a hand, for pity’s sake!','Bring the men off the gate!','Sound the muster!','All hands to the watch!'
 ],
 abandon:[
  'Enough. Back to town.','We’ve lost the trail.','Leave it for the next patrol.','Save your boots. Turn about.',
  'We’ll have them another day.','Let the road watch know.','Too far from our post. Come on.','I’ll put the word out at the ferry.',
  'We’ve worn this ground bare.','That’s it. Count your men.','Catch your breath and come back in.','Call them in. We’re done here.'
 ],
 post:[
  'Back on the beat.','I’ll take my old corner.','Will somebody spell me for a minute?','My feet are fit for the pot.',
  'Is there any tea left?','I’ve brought half the road back on my boots.','What did I miss?','Back again. Who has the book?',
  'I’ll stand a while, if it’s all one to you.','Next time I’m taking a horse.','Good to see these stones again.','Tell the corporal we’re in.'
 ],
 arrest:[
  'You’re in my custody now.','Come along quietly.','That’s the end of your run.','This way to the stocks.',
  'Mind your head on the board.','You’ll answer to the bench.','Easy. Nobody else need get hurt.','Give me your hands. Gently now.',
  'You’re taken under warrant.','A little time to cool your heels.','Take charge of this one.','We’ll see you safe to the square.'
 ]
}
export const streetCalls={
 men:[
  'Watch! Come quick!','Get off the street!','Run for the inn!','Down behind the cart!',
  'Take my hand, lad!','Leave the money! Run!','They’re killing us out here!','Get the little ones inside!',
  'You there, ring the bell!','Get away from the windows!','Bar that door!','For mercy’s sake, stop!'
 ],
 women:[
  'Run, darling! Run!','Is anybody hurt?','Mind the baby!','Come in here, quick!',
  'Oh, somebody help us!','Leave it where it fell!','Fetch a watchman!','Under the table, both of you!',
  'Keep your head down!','Don’t go out there!','Where’s my boy?','Take the back way home!'
 ],
 whispersMen:[
  'I thought I’d seen my last day.','Go softly. They’re still shaking.','Did you see which way they went?','I’ll go for the priest.',
  'It went quiet all at once.','There’s a shoe lying there.','Best leave the shutters up.','I can’t get my hands steady.',
  'We ought to walk them home.','You can come out now, son.','I’ll sit here a little longer.','I heard it clear across the square.'
 ],
 whispersWomen:[
  'You’re safe, love. Breathe.','Does the family know?','I’ll put the kettle on.','I can still hear it.',
  'There, there. Have a good cry.','I daren’t look.','Will you stay till the watch comes?','We’ll go home together.',
  'I never saw folk run so fast.','You’ve torn your sleeve. Let me see.','I thought it was thunder at first.','Oh, that poor mother.'
 ],
 memory:[
  'Keep away. I remember who you killed.','That’s the one who took a life here.','I saw what you did. Don’t come closer.',
  'We buried somebody on your account.','You can pay a fine. You can’t bring them back.','I know that face. Murderer.'
 ]
}

// The book lies under cover at the first lookout. Smaller watches keep
// it where they take names at the stocks.
export function watchDesk(d){
 // In the capital the upper lookouts are beyond the street watch.
 const post=d?.port.kind!=='capital'&&d?.watches?.[0]
 return post?{...d.world(post.x,post.z),y:post.y}:d?.boards
}
// Petitions go to the town officer or the bench where the watch keeps the book.
export function atOffice(q,d){
 if(!q||!d||q.deck||q.row||q.ride||q.swim)return false
 const near=at=>at&&Math.abs(q.y-at.y)<2.6&&Math.hypot(q.x-at.x,q.z-at.z)<=4.2
 return !!(near(watchDesk(d))||near(d.npc?.find(n=>n.role==='court')))
}
export const bribePrice=j=>Math.ceil(j.fine*.7)
export const sealed=t=>!!(t?.word||t?.alias||t?.copy)
