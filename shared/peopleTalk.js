import {greet,called,voiceOf} from './strangers.js'
import {crewCast} from './crewCalls.js'

// The number in each section is the recording number. Append new takes.
export const replies={
 fire:['Get that bucket here. Leave the handle on it.','Watch the wind. Those sparks are crossing the deck.'],
 flood:['If you want a word, take the other pump.','I can hear it coming in faster than we’re talking.'],
 damage:['I’ve marked the bad planks. Mind the chalk.','She’ll get us home. I’d like to be there when she does.'],
 guns:['Stand clear of the wheel. She jumps when she fires.','I count the shot. I try not to count theirs.'],
 rig:['Take the slack when I nod. That was a sneeze.','There’s a twist in that line. See it up there?'],
 cook:['Lift the lid again and you’re peeling tomorrow.','The brown bits are onions. Most of them.'],
 cards:['You haven’t seen my hand, have you? Good. Neither have I.','I’m playing patience. Try it sometime.'],
 sleep:['If that’s the bell, I didn’t hear it.','Five minutes. You can have the hammock after.'],
 deck:['I’ve just washed that bit. Lovely prints.','I’m down to the wood now. What colour was it?'],
 sound:['I’ll call the bottom before we feel it.','Sand on the lead. We’re still over the bank.'],
 fish:['Shh. I’ve nearly convinced him.','If I catch him twice he counts as supper.'],
 helm:['She pulls a little to port. So do I.','Give me a mark on shore. A tree that stands out.'],
 song:['You take the high part. I’ve had a cold since May.'],
 chart:['Put your finger where you think we are. I won’t laugh.'],
 storm:['If you need both hands, sit down first.','Keep your feet apart. Here comes another.'],
 rain:['I’ve got one dry match. What’s it worth?','That’s the end of the dry socks.'],
 night:['I can tell who’s on watch by the cough.','See that light? It’s moved since the last bell.'],
 dawn:['The kettle’s on. Don’t wake the whole ship.'],
 cargo:['Those cases knock together every time we turn.','I’d like a word with whoever packed the bottom layer.'],
 hungry:['I’ve had nothing but tea since we cast off. Can we put in?'],
 ashore:['I’d like half an hour on a floor that stays put.'],
 wages:['Next time we get paid, I’m buying boots that match.'],
 company:['I make it one more for supper. Is that right?'],
 crew:['All well here, Captain.','I’ve got it, Captain. You get some rest.','I can see you’ve been walking my deck again.'],
 again:['Yes? I thought you’d gone.','One more thing, was it?','I’m listening. I can do both.'],
 tired:['I’m going to have to start charging by the word.','I was just getting back to it.','Could you save the next bit till supper?','I’ve only got the two ears.']
}
const gear={musket:'Shall I put wheels on it?',hat:'I shall have to go to church twice.',rusty:'The handle is as good as ever.'}
export const gearReply=key=>gear[key]
const watch={
 pump:'flood',douse:'fire',blaze:'fire',bandage:'damage',repair:'damage',caulk:'damage',patch:'damage',carpenter:'damage',
 sponge:'guns',load:'guns',runout:'guns',powder:'guns',gun:'guns',gunner:'guns',
 trim:'rig',coil:'rig',climb:'rig',haul:'rig',splice:'rig',mend:'rig',reef:'rig',
 cook:'cook',meal:'cook',stoke:'cook',eat:'cook',cards:'cards',patience:'cards',
 nap:'sleep',doze:'sleep',sleep:'sleep',wash:'deck',scrub:'deck',swab:'deck',stone:'deck',paint:'deck',
 sound:'sound',lead:'sound',fish:'fish',angle:'fish',wheel:'helm',piano:'song',tune:'song',chart:'chart',study:'chart'
}
export function introduction(p){
 const as=p.kind,child=as==='lad'||as==='lass'||as==='cub'
 const o={as,child,job:p.role,scene:p.scene,clip:p.doing,loaded:p.busy,old:as==='elder'||as==='crone',town:p.place||''}
 const name=p.name||(p.deck!=null?({cook:'The cook',guns:'A gunner',song:'The musician',chart:'The navigator',damage:'A carpenter'})[watch[p.doing]]||'A deckhand':p.role==='police'?'A constable':['lute','accordion','fiddle'].includes(p.doing)?'The musician':called(o))
 return {...o,name,voice:p.voice||voiceOf(o,p.seed||0)}
}
export function reply(p,c,heard){
 const order=[]
 if(p.deck!=null||/^folk-/.test(c.voice)){
  if(c.times>=2)order.push('tired')
  else if(c.times)order.push('again')
 }
 const s=c.ship
 if(p.deck!=null&&s){
  if(s.fire>0)order.push('fire')
  if(s.flood>0)order.push('flood')
  if(s.board||s.order==='gun'&&s.hitAt>c.time-15)order.push('guns')
  if(s.hp<s.rating*.85||s.rig<75)order.push('damage')
  if(watch[p.doing])order.push(watch[p.doing])
  if(c.sky)order.push(c.sky)
  if(c.part!=='day')order.push(c.part)
  if(c.company)order.push('company')
  if(s.bill?.cargo||Object.values(s.goods||{}).some(n=>n>0))order.push('cargo')
  if(c.atSea>1200&&!s.goods?.food&&!s.goods?.fish)order.push('hungry')
  if(c.atSea>2400)order.push('ashore','wages')
  order.push('crew','again','tired')
 }else{
  if(p.place==='deux')order.push('bonjour')
 }
 for(const heap of order){
  const group=replies[heap]
  if(!group)continue
  for(let i=0;i<group.length;i++){
   const text=group[(i+(p.seed||0)+c.times)%group.length]
   if(!heard.has(text))return {heap,text}
  }
 }
 if(p.deck!=null)return {heap:'crew',text:replies.crew[c.times%replies.crew.length]}
 return greet(c,c.luck,heard)
}
export function* peopleScript(){
 for(const [key,text] of Object.entries(gear))for(const voice of [...crewCast,'folk-1','folk-3','folk-5','folk-6'])
  yield {id:'gear-'+key,text,voice,role:'crew or settler'}
 for(const [heap,lines] of Object.entries(replies))for(const [i,text] of lines.entries())
  for(const voice of heap==='again'||heap==='tired'?[...crewCast,'folk-1','folk-2','folk-3','folk-4','folk-5','folk-6']:crewCast)yield {id:heap+'-'+(i+1),text,voice,role:'crew'}
}
