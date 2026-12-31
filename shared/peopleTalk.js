import {armedTool} from './arms.js'
import {armour} from './armour.js'
import {greet,called,voiceOf} from './strangers.js'
import {crewCast} from './crewCalls.js'
import {EN_CAST,QC_CAST,isFrenchPerson,isFemale} from './voiceBase.js'

// The number in each section is the recording number. Append new takes.
export const replies={
 sewing:['Hold that edge flat. Mind the needle.','Another inch and I can tie it off.'],
 supper:['Sit down. There’s enough for two.','I’m saving the last bit of bread for the gravy.'],
 hurt:['A clean strip of linen would help.','I’ll manage. Give me a minute.'],
 stove:['Keep clear. I’m opening the firebox.','You can have the shovel any time.'],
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
const fittings={
 quilt:'I could sleep standing up.',
 hide:'It squeaks when I breathe.',
 fur:'Now bring on February.',
 mail:'Hear that? That’s me nodding.',
 lakeguard:'I’ll need a proper salute.',
 stove:'Where does the coal go?',
 storm:'I’ll take the wet watch.',
 warden:'Let the lake freeze.',
 sturgeon:'Mind the doorway.',
 ranger:'Quiet as pine needles.',
 diver:'Say that again — louder.',
 beacon:'I can see to trim my nails.',
 parade:'Don’t let anybody near me with mud.',
 moose:'Which way is the door again?',
 crease:'Go on, take a shot.',
 dairy:'Wait till you hear me run.',
 other:'A little snug. I’ll manage.'
}
export const tryOnReply=make=>Object.hasOwn(fittings,make)?fittings[make]:fittings.other
// Only things in plain sight count. A trophy in the pack, a sheathed
// sword and a dog waiting at the other end of town tell a passer nothing.
export function noticed(p,wet,dog){
 const w=p.worn||{}
 if(p.ills?.bleeding>0)return 'blood'
 if(w.head==='mooseHead')return 'moose'
 if(wet)return 'wet'
 if(armedTool(p.tool)&&!p.gear?.sheathed&&(w.shield||new Set(p.belt?.filter(armedTool)).size>=3))return 'arms'
 const make=armour[w.body]?.make
 if(w.head&&['mail','lakeguard','storm','warden','sturgeon','parade'].includes(make)&&armour[w.head]?.make===make)return 'finery'
 if(dog)return 'dog'
}

const remarks={
 blood:['You’re leaving drops. Here, press on it.','That’s through your shirt. Sit down a minute.','Hold still. Is that your blood?'],
 moose:['Mind the lintel. Both sides.','For a second there I nearly whistled for the dogs.','Do you shed those in the spring?'],
 wet:['Fall in, or did you walk across?','I can hear the lake in your boots.','Wring out your cuffs. You’re making a creek.'],
 arms:['Going hunting, or expecting a siege?','Leave a little room for lunch.','How do you sit down in all that?'],
 finery:['Hold still. I can see to shave.','I’d hate to be the one who polishes that.','Have I missed a parade?'],
 dog:['He knows which pocket the biscuits are in.','I see you brought the sensible one.','Who’s taking whom for a walk?'],
 'fr-blood':['Ça saigne encore. Appuie fort, là.','Du sang sur ta manche. Ça va?','Ben voyons, assieds-toi avant de tomber.'],
 'fr-moose':['Un orignal! Ah, c’est toi.','Baisse la tête en passant la porte!','T’as gardé le panache, toi!'],
 'fr-wet':['T’es trempe à lavette!','Y a un petit lac dans chaque botte.','T’as oublié de prendre le bateau?'],
 'fr-arms':['Tu pars en guerre tout seul?','T’as laissé des fusils au magasin?','Coudonc, ça pèse combien, tout ça?'],
 'fr-finery':['Ça brille en tabarnac!','Bouge pas, je me vois dedans.','On reçoit le roi ce soir?'],
 'fr-dog':['Salut, mon beau! Je parle au chien.','C’est lui qui te promène?','Il a senti mon sandwich, le petit maudit.']
}
const bystanders=[...new Set([...crewCast,'folk-1','folk-2','folk-3','folk-4','folk-5','folk-6','qc-maude'])]
export function remark(key,voice,said){
 const heap=(voice.startsWith('qc-')?'fr-':'')+key
 if(!bystanders.includes(voice)||!Object.hasOwn(remarks,heap))return
 return remarks[heap].find(text=>!said.has(text))
}
const watch={
 canvas:'sewing',bite:'supper',wound:'hurt',smother:'fire',hammer:'damage',lash:'rig',deal:'cards',run:'guns',aim:'guns',
 pump:'flood',douse:'fire',blaze:'fire',bandage:'damage',repair:'damage',caulk:'damage',patch:'damage',carpenter:'damage',
 sponge:'guns',load:'guns',runout:'guns',powder:'guns',gun:'guns',gunner:'guns',
 trim:'rig',coil:'rig',climb:'rig',haul:'rig',splice:'rig',mend:'rig',reef:'rig',
 cook:'cook',meal:'cook',stoke:'stove',eat:'supper',cards:'cards',patience:'cards',
 nap:'sleep',doze:'sleep',sleep:'sleep',wash:'deck',scrub:'deck',swab:'deck',stone:'deck',paint:'deck',
 sound:'sound',lead:'sound',fish:'fish',angle:'fish',wheel:'helm',piano:'song',tune:'song',chart:'chart',study:'chart'
}
export function introduction(p){
 const as=p.kind,child=as==='lad'||as==='lass'||as==='cub'
 const o={as,child,job:p.role,scene:p.scene,clip:p.doing,loaded:p.busy,old:as==='elder'||as==='crone',town:p.place||''}
 // A French speaker answers in French wherever they live.
 if(p.role!=='crew'&&p.deck==null&&(cities.has(p.place)||isFrenchPerson({place:p.place,name:p.name,voice:p.voice})))return local(p,o)
 const name=p.name||(p.deck!=null?({cook:'The cook',guns:'A gunner',song:'The musician',chart:'The navigator',damage:'A carpenter'})[watch[p.doing]]||'A deckhand':p.role==='police'?'A constable':['lute','accordion','fiddle'].includes(p.doing)?'The musician':called(o))
 return {...o,name,voice:p.voice||voiceOf(o,p.seed||0)}
}
export function reply(p,c,heard){
 if(c.city||c.french)return cityReply(p,c,heard)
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
 }
 for(const heap of order){
  const group=replies[heap]
  if(!group)continue
  for(let i=0;i<group.length;i++){
   const text=group[(i+(p.seed||0)+c.times)%group.length]
   if(!heard.has(text))return {heap,text}
  }
 }
 if(p.deck!=null){
  const deckHeaps=['ashore','wages','cargo','cards','rig','deck','helm','crew','again','tired']
  for(const heap of deckHeaps){
   const group=replies[heap]
   for(let i=0;i<group.length;i++){
    const text=group[(i+Math.floor(Math.abs(Number(p.seed)||0))+c.times)%group.length]
    if(!heard.has(text))return {heap,text}
   }
  }
  const past=[...heard]
  let oldest=Infinity,spare
  for(const heap of [...order,...deckHeaps])for(const text of replies[heap]||[]){
   const at=past.indexOf(text)
   if(at<oldest){oldest=at;spare={heap,text}}
  }
  return spare||{heap:'crew',text:replies.crew[c.times%replies.crew.length]}
 }
 return greet(c,c.luck,heard)
}
export function* peopleScript(){
 yield* cityScript()
 for(const [heap,list] of Object.entries(remarks))for(const voice of bystanders){
  if(voice.startsWith('qc-')!==heap.startsWith('fr-'))continue
  for(const [i,text] of list.entries())yield {id:'notice-'+heap+'-'+(i+1),text,voice,role:'passer'}
 }
 for(const [key,text] of Object.entries(fittings))for(const voice of [...crewCast,'folk-1','folk-2','folk-3','folk-4','folk-5','folk-6','qc-maude'])
  yield {id:'fit-'+key,text,voice,role:'fitting'}
 for(const [key,text] of Object.entries(gear))for(const voice of [...crewCast,'folk-1','folk-3','folk-5','folk-6'])
  yield {id:'gear-'+key,text,voice,role:'crew or settler'}
 for(const [heap,lines] of Object.entries(replies))for(const [i,text] of lines.entries())
  for(const voice of heap==='again'||heap==='tired'?[...crewCast,'folk-1','folk-2','folk-3','folk-4','folk-5','folk-6']:crewCast)yield {id:heap+'-'+(i+1),text,voice,role:'crew'}
}

// Each pair of takes belongs to one voice of each kind. A walker keeps
// the same voice through a change of job and the whole conversation.
const cityLines={
 deux:[
  'Bonjour. Vous cherchez le quai ou le quai d’en face?',
  'C’est ici, Deux-Rives. Vous avez déjà trouvé la moitié.',
  'Ben là, on a voté hier. Le maire demande une revanche.',
  'Je traverse pour le pain. J’habite au-dessus du boulanger.',
  'La cloche? Elle avance. Sauf aux enterrements.',
  'Ma tante vend des billets pour voir son balcon. Belle vue.',
  'On a deux rives et un seul monsieur qui sait nager.',
  'Le curé joue aux cartes. Il remet ses gains dans le tronc.',
  'Le marché ferme quand il reste juste du chou.',
  'Au théâtre, prenez le balcon. Le canard vole bas.',
  'Mon frère se présente à la mairie. Je déménage.',
  'La fanfare répète le dimanche. Moi, je vais à la pêche.',
  'La poste est barrée. Le facteur attend une lettre.',
  'Vous êtes ici pour la noce? Moi non plus. Entrez.',
  'Le pont, c’est par là. Mon beau-frère a fait la rampe.',
  'Les fleurs sont moins chères si vous avez déjà un vase.',
  'Le barbier chante. Gardez la bouche fermée.',
  'Ma mère dit que tout a changé. Elle parle des rideaux.',
  'J’ai deux adresses. Ça dépend de qui me cherche.',
  'Mon billet est bon pour les deux rives. Je reste assis.',
  'Ça sent la soupe jusque chez le juge. Il a raccourci l’audience.',
  'Ben oui, on pêche ici. Même le notaire a son trou.',
  'La première rue à gauche. Si vous voyez le lac, revenez.',
  'Le maire a promis un autre quai. On attend le bois.',
  'Pas si vite! Le traversier attend sa femme.'
 ],
 government:[
  'Freight to the scales. Complaints to the scales as well.',
  'They weighed my coat with me in it. Dear crossing.',
  'That whistle means make way. The other one means it too.',
  'The post comes by water. My boots came by mistake.',
  'Third bollard from the end. That’s where the pickerel are.',
  'A government rope has a receipt tied to each end.',
  'That shed holds flour. Don’t lean on it in a black coat.',
  'My uncle built the steps. He had much longer legs.',
  'The steamer waits for the mail. The mail waits for breakfast.',
  'We keep the good planks for the bit the minister walks on.',
  'Look under the scale. That’s where they keep the heavy weights.',
  'I came to see the boat in. I’m still here from Tuesday.',
  'Best seat on the dock is a sack of oats.',
  'They stamped my ticket twice. I may have to come back.',
  'The gull on the freight roof knows the dinner bell.',
  'That launch takes six. Five if the doctor brings his bag.',
  'We had a parade here. Single file.',
  'Listen for the chains. You can hear a boat before you see her.',
  'The clerk says there’s a form for that. I haven’t asked yet.',
  'Keep your fare in your hand. The wind knows all the tricks.',
  'The dock’s longer than the road I grew up on.',
  'Three crates of china. You should hear them now.',
  'The express takes parcels. I’ve a mind to send myself.',
  'There’s my trunk. I’d know that dent anywhere.',
  'If they ask, I was here before the inspector.'
 ],
 glasshouse:[
  'The big clock is railway time. My watch is dinner time.',
  'You want the platform with the most disappointed faces.',
  'The hotel bell wakes everybody but the porter.',
  'I’ve met the train twice. My sister’s on the next one.',
  'That tram rings at the corner even if nobody’s there.',
  'Stand clear of the cinders. Especially in a straw hat.',
  'We put a penny on the rail once. Still looking for it.',
  'The glass is washed on Mondays. The engine comes on Tuesdays.',
  'The paper says the express is early. That’s yesterday’s paper.',
  'The station cat travels first class in a basket.',
  'I had my name on the trunk. It came back with a new name.',
  'Hear that hiss? The kettle in the café does it better.',
  'Get a window seat. You’ll see the lake twice.',
  'The flowers by the platform come in on the milk train.',
  'They found my glove in the lost property. Both left hands.',
  'Pay for the coffee first. When the bell goes, run.',
  'The conductor’s my cousin. I pay full fare.',
  'I booked a room facing the lake. The engine faces me.',
  'There’s a man who meets every train in his wedding suit.',
  'The crossing arm has a better sense of time than I do.',
  'The sleepers came from up the line. They went back under it.',
  'At the station they call it a delay. At home I call it peace.',
  'I know that engine by the little squeak after the whistle.',
  'My boy waves to the driver. The driver takes off his cap.',
  'The timetable fits my pocket. The trains don’t fit the timetable.'
 ],
 bellows:[
  'At the Fork you can follow the noise or follow the smell.',
  'Those hammers ring in my ears all the way home.',
  'They sell a good apron here. I’m on my fourth.',
  'The auctioneer sold a chair with a man still in it.',
  'There’s a shower of sparks when they open the door.',
  'I came down to Bellows for nails. Bought a stove.',
  'The market roof keeps the heat in very nicely in July.',
  'My first job was sweeping up the iron filings. With a magnet.',
  'We know it’s Sunday when we hear the birds.',
  'That’s the shift coming off. Save yourself a place for tea.',
  'Every road out of the Fork goes past somebody I owe.',
  'The works whistle frightens every horse but the old grey.',
  'We sell shovels here. The snow comes free.',
  'I can tell which hammer’s my father’s. Two quick, one slow.',
  'The clerk has the softest hands in the whole works.',
  'Ask about the little stove in the back. It draws beautifully.',
  'I’ve had three offers for this coat since I got to market.',
  'That market bell was cast here. It took two goes.',
  'They pay out on Friday. You can hear it in the till.',
  'Look at the colour of that smoke. They’re starting another heat.',
  'The handles come in by wagon. We make the dangerous end.',
  'The café serves a pie you could forge a horseshoe on.',
  'I save my clean shirt for the far side of the Fork.',
  'Don’t bid against the woman with the basket. She’s the owner.',
  'The first fellow up lights the fire. I sleep in.'
 ],
 docker:[
  'Mind your toes. That end weighs more than it looks.',
  'I work by the tide. Easy living on a lake.',
  'We unloaded this lot yesterday. Somebody changed their mind.',
  'Keep a hand free for the rail.',
  'If you hear me whistle, duck.',
  'A good knot comes undone when you ask it.',
  'I count them going out. Somebody else counts them coming back.',
  'This is the dry end of the rope. Take the other one.',
  'You can tell the flour sacks by the footprints.',
  'I took a splinter home. The yard wants it back.',
  'We get paid by the load. I favour feathers.',
  'How about lending a hand? You’ve got a spare.'
 ],
 shopper:[
  'I’ve only come for a look. Hold this, will you?',
  'If I go round again they’ll think I want it.',
  'I brought the exact money. They put it up.',
  'How much would you give for this? Be kind.',
  'I’m getting something for supper. So far, buttons.',
  'That’s the second best price I’ve heard today.',
  'If I wait until closing I can afford the good ones.',
  'I sent the boy to find a basket. He’s gone to sea.',
  'It was cheaper yesterday. I told them so yesterday too.',
  'I can get two for a crown. I only need half of one.',
  'I’ve lost my list. I remember the biscuits.',
  'I walked here to save the fare. Now I can get the red one.'
 ],
 drunk:[
  'Have I said good evening yet? Good evening.',
  'I’m waiting for this street to come round again.',
  'I know the way. I’m giving my feet a moment.',
  'Tell me straight. Which hat am I wearing?',
  'I promised one glass. That fellow kept filling it.',
  'Kindly point me towards my own front door.',
  'I can walk a line. Draw me a wide one.',
  'I’d take my hat off, but it’s keeping me warm inside.',
  'I took a chair outside for air. Where’s the chair?',
  'What a lovely pair of captains.',
  'I have a speech prepared. It begins with sorry.',
  'Steady there. I’ve got you.'
 ],
 couple:[
  'You haven’t seen us. Especially if you know her mother.',
  'We’re walking the long way. It was my idea.',
  'I’ve been carrying this ring since Tuesday.',
  'We met in a queue. I let three boats go.',
  'We both hate dancing. We go every week.',
  'I said I’d be home by ten. I didn’t say whose home.',
  'The flowers are a surprise. Stand in front of them.',
  'We’re seeing how far we get before we run out of things to say.',
  'We were just discussing the weather. Very quietly.',
  'We’ve passed this corner four times. Lovely corner.',
  'I was about to ask something rather important.',
  'I’ve got two tickets and a good deal of courage.'
 ],
 theatre:[
  'I paid for a tragedy. The seats delivered.',
  'The fellow behind me knows every word. So do I now.',
  'I clapped at the wrong funeral.',
  'Do you think that was meant to be the end?',
  'The scenery moved me. It came right off the stage.',
  'That’s my cousin in the second act. The tree.',
  'I’ve heard the song once and I can’t get rid of it.',
  'The villain took a bow with the knife still in him.',
  'We came out for air and they locked the door.',
  'I bought the programme for the picture of the leading lady.',
  'The orchestra started before the fight was over.',
  'They’ve put us behind a pillar with its own ticket.'
 ],
 police:[
  'Move along, please. I have to do it too.',
  'If you find a bicycle, I know the owner.',
  'Keep the crossing clear. That includes the dog.',
  'My notebook’s full. Try to behave until Monday.',
  'I saw that. I’m deciding what it was.',
  'I’ve been told to keep an eye on this corner.',
  'No running. I’ve only just polished these.',
  'The lost umbrella is at the office. There are thirty.',
  'If you hear a whistle, look round before you run.',
  'My beat ends at that lamp. Trouble knows it.',
  'You can stand there. A little farther there.',
  'The mayor wants quiet. I wish he’d stop asking for it.'
 ],
 news:[
  'Late edition! The early one was wrong.',
  'Big doings at the council! Small print on the back.',
  'One penny. You can read it to a friend for nothing.',
  'All the shipping news, including the ones that didn’t come.',
  'There’s a picture of the fire. Mostly smoke.',
  'The score’s on the back. Don’t tell me.',
  'Extra! They found the missing page!',
  'The editor says it’s true this time.',
  'Buy two. One for the news and one for the fish.',
  'That’s my name down there. I won the race.',
  'I can tell you the headline. The rest costs money.',
  'Fresh ink! Mind your cuffs.'
 ],
 porter:[
  'Which of these is yours? Please say the little one.',
  'I get a penny a bag. Two for a piano.',
  'I can manage. Open the door with your elbow.',
  'Who packs a trunk full of books?',
  'My tip’s in the other coat. It always is.',
  'First rule of luggage. Read the label twice.',
  'Keep clear of the corners. They find your knees.',
  'I’ve carried this farther than it travelled.',
  'It rattles. I’m hoping it’s supposed to.',
  'Put your name on it. Half the bags here are brown.',
  'One more trip and I’m taking my boots off.',
  'The handle’s coming loose. Walk beside me.'
 ],
 child:[
  'If you see my brother, I went the other way.',
  'Can you whistle through your teeth? Show me.',
  'I can run all the way there without breathing.',
  'I’ve got a frog. You can hear him if you hold still.',
  'Are you allowed to stay up as late as you like?',
  'I know a shortcut. It takes a little longer.',
  'You’re standing on home base.',
  'I didn’t touch it. Ask anybody except him.',
  'Is that your real hat?',
  'I’m saving up for a pony. I’ve got four cents.',
  'If you go to the lake, can I come?',
  'I can spell my whole name backwards.'
 ],
 'fr-docker':[
  'Tasse-toi un brin. Ça pèse une tonne.',
  'Le câble est raide. Passe donc de l’autre bord.',
  'On débarque du sucre. Y a des guêpes jusqu’au mât.',
  'Tiens ça deux secondes. Les deux secondes les plus longues de ta vie.',
  'C’est fragile, paraît-il. Ils l’ont écrit en dessous.',
  'Heille, la belle chemise! Tu viens nous aider?',
  'Je charge à la pièce. J’aime mieux les barils vides.',
  'On a perdu une caisse. Elle flotte encore.',
  'Le contremaître compte les sacs. Moi, je compte les heures.',
  'Avec ce vent-là, on va souper à l’autre quai.',
  'J’ai les mains pleines d’échardes. Serre-moi le coude.',
  'Tabarnac, qui a fait ce nœud-là?'
 ],
 'fr-shopper':[
  'J’ai fait trois fois le tour. Les prix ont pas bougé.',
  'C’est pour ma sœur. Elle fait à peu près ma taille.',
  'Je voulais du beurre. Regarde-moi ce panier.',
  'Ça vaut-tu vraiment deux piastres?',
  'J’attends que ça baisse. La dame aussi.',
  'Il me reste dix sous. Je vais les faire durer.',
  'Ils donnent un oignon avec. Ça change tout.',
  'Mon panier est plein. Je regarde avec les yeux.',
  'Je cherche un cadeau pour quelqu’un qui a déjà tout.',
  'Tâte donc ça. C’est mûr ou c’est mou?',
  'C’est moins cher par douze. On serait deux à se partager ça?',
  'Ben voyons, le prix du poisson! Il venait à pied?'
 ],
 'fr-drunk':[
  'Je marche droit. C’est le trottoir qui tourne.',
  'Bonsoir, capitaine. On s’est-tu déjà dit bonsoir?',
  'Mon chapeau est encore au comptoir. Garde ma place.',
  'Me semble que j’habite par là. Attends un peu.',
  'Une petite dernière. Je sais, je l’ai dit tantôt.',
  'Si tu vois ma femme, dis-lui que j’arrive. Tranquillement.',
  'Je tiens le poteau. Il branle.',
  'Il y a deux lunes à soir. Une belle pis une autre belle.',
  'Parle moins fort. J’ai mal à demain matin.',
  'J’ai perdu le fil. C’était une histoire de pêche.',
  'Mon verre était vide chaque fois que je regardais.',
  'Donne-moi le bras jusqu’à l’autre bras.'
 ],
 'fr-couple':[
  'On prend le chemin le plus long. On a le temps.',
  'Dis rien à ma mère. Elle le sait déjà.',
  'Ça fait trois fois qu’on se dit bonne nuit.',
  'J’ai une bague dans ma poche. J’ai les mains moites.',
  'On va danser. On sait pas comment, mais on y va.',
  'Tu nous as pas vus, hein?',
  'C’est notre banc. On attend qu’ils se lèvent.',
  'J’ai dit oui avant la fin de la question.',
  'Les fleurs sont belles, hein? Je les ai choisies une par une.',
  'On marche depuis le souper. On a fait une rue.',
  'Chut. J’étais sur le bord de me décider.',
  'Je te présenterais bien, mais on vient de se connaître.'
 ],
 'fr-theatre':[
  'Ben voyons donc, it’s half past ten. The duck is still on stage.',
  'C’est ma cousine qui fait la reine. Elle a gardé la couronne.',
  'J’ai ri tout le long. C’était un drame, paraît-il.',
  'Le canard a eu deux rappels. Le maire, aucun.',
  'J’ai tout vu sauf la scène. Quel chapeau!',
  'À l’entracte, le mort est sorti fumer.',
  'Le rideau a levé. Le souffleur était encore à table.',
  'Le monsieur derrière moi chantait les deux parties.',
  'J’ai payé pour le balcon. J’ai eu le poteau.',
  'Le piano était faux. Le canard aussi.',
  'C’était-tu la fin ou juste une panne de lumière?',
  'Je retourne demain. Je veux savoir si ça finit pareil.'
 ],
 'fr-police':[
  'Circulez donc un peu. Moi aussi, faut que je marche.',
  'Le chien, c’est à vous? Il me doit une saucisse.',
  'Y a rien à voir. Je viens de vérifier.',
  'Gardez le passage libre, s’il vous plaît.',
  'J’ai perdu mon sifflet. Si vous l’entendez, appelez-moi.',
  'Je surveille les deux bords. Un à la fois.',
  'On court pas sur le quai. Surtout pas devant moi.',
  'J’ai reçu une plainte pour du bruit. Parlez plus bas.',
  'Le premier qui commence, je lui demande son nom.',
  'C’est tranquille. J’aurais pas dû dire ça.',
  'Le maire veut de l’ordre. Il pourrait faire la file.',
  'Si on vous demande, vous m’avez vu faire ma ronde.'
 ],
 'fr-news':[
  'Le journal! Toutes les nouvelles des deux rives!',
  'Deux sous! La suite de l’affaire est en page trois!',
  'Le maire répond! On avait oublié la question!',
  'Dernière édition! Encore chaude!',
  'Les résultats du vote! Avec les vrais chiffres cette fois!',
  'Attention à l’encre. Ça part pas au lavage.',
  'Un sou de plus pis je vous le lis.',
  'Regardez la photo. C’est mon bras dans le coin.',
  'Des nouvelles du large! Pis du quai aussi!',
  'Le bateau est en retard! C’est écrit ici!',
  'Achetez-en deux. Votre voisin va garder le premier.',
  'La chronique des mariages fait deux pages!'
 ],
 'fr-porter':[
  'C’est laquelle, votre valise? La petite, j’espère.',
  'Tiens la porte. Avec le pied, si tu peux.',
  'T’as mis des briques là-dedans?',
  'Y a un bout qui dépasse. Recule un peu.',
  'La poignée va lâcher avant moi.',
  'Je le monte une fois. Choisissez bien votre étage.',
  'J’ai fait plus de chemin que la malle.',
  'Écrivez votre nom dessus. Elles sont toutes brunes.',
  'Ça cogne à l’intérieur. C’est normal?',
  'Le pourboire est dans l’autre poche, hein?',
  'Un voyage encore pis j’enlève mes bottes.',
  'J’ai deux bras. Le patron pense que j’en ai quatre.'
 ],
 'fr-child':[
  'Si tu vois mon frère, je suis pas là.',
  'Regarde! Je sais siffler sans les doigts.',
  'Je peux venir sur ton bateau? Juste jusqu’à demain?',
  'C’est moi qui compte. Va te cacher!',
  'J’ai une grenouille dans ma poche. Elle dort.',
  'T’as quel âge? Pour vrai?',
  'On joue à la police. On est tous des voleurs.',
  'Je connais un raccourci par la cour à ma tante.',
  'C’est pas moi! C’est le chien!',
  'Tu marches sur le but. Pousse-toi un peu.',
  'J’ai quatre sous. Il me manque juste le reste.',
  'Tu veux voir une dent qui bouge?'
 ],
 vendor:['I’ll wrap that twice for the crossing.','I made the sign myself. You can read it from a boat.','No credit till my pencil turns up.','The price is on the other side. Sit down first.','Have a look. The small ones keep better.','I can put one aside until the bell.'],
 'fr-vendor':['Le prix est marqué en dessous. Pas de chicane.','Deux pour trente sous. Trois si vous souriez.','Je vous en garde un jusqu’à midi?','Regardez donc la belle marchandise!','C’est frais du matin. Demandez à mon voisin.','Je vous emballe ça pour le bateau?'],
 music:['Wait for the turn. That’s where I usually lose them.','I know the next one by heart.','You can clap. A little slower would help.','The fellow by the wall has been asking for a waltz.'],
 'fr-music':['Tape donc des mains. Un peu moins vite.','Celle-là, je la sais par cœur.','On reprend au refrain!','La prochaine, c’est pour les amoureux.'],
 rain:['I picked a fine day for suede.','I can hear the water in my boots.','Here comes another sheet of it.','Can we talk under the eaves?'],
 'fr-rain':['Il mouille à boire debout.','J’ai de l’eau jusque dans les manches.','Mets-toi donc à l’abri.','J’ai laissé le linge sur la corde!'],
 night:['Keep your voice down. Those windows are open.','I thought I’d be the only one out.','I know these streets by the lamps.','I ought to have been home an hour ago.'],
 'fr-night':['Chut, les petits dorment.','C’est beau, les lumières sur l’eau.','Il se fait tard, hein?','Je devrais être au lit depuis une heure.'],
 dawn:['I was up before the baker.','You’re about early.','It smells of coffee all the way down here.','Have you seen the sun yet?'],
 'fr-dawn':['Debout de bonne heure, hein?','Ça sent le café d’ici.','Le boulanger vient d’ouvrir.','J’ai devancé le soleil.'],
 again:['I was hoping you’d come back.','Did you forget something?','I’m still here.','Where were we?','What else did you want to know?','Go on, then.'],
 'fr-again':['Encore toi?','T’as oublié quelque chose?','Je t’écoute.','On disait quoi, déjà?','Ben oui, je suis encore ici.','Ça me fait plaisir de te revoir.'],
 tired:['I’m going to pretend I didn’t hear that.','I really must get on.','We’ve quite worn out good morning.','Save a little for tomorrow.','One more word and you’ll have to come to supper.','My ears need a rest.'],
 'fr-tired':['Là, faut que j’y aille.','On va s’en garder pour demain.','Ben là, t’as de la jasette!','Ça fait trois fois, capitaine.','Laisse-moi donc travailler un peu.','On a fait le tour, je pense.']
}
const cities=new Set(['deux','bellows','glasshouse','government'])
const frenchNames=[
 ['Lucien','Clovis','Gédéon','Wilfrid','Honoré','Baptiste','Rémi','Hector','Éloi','Armand','Octave','Germain','Félix','Émile','Eusèbe','Léon'],
 ['Albina','Rose','Élodie','Aurore','Henriette','Léonie','Adèle','Blanche','Célina','Delphine','Thérèse','Jeanne','Alma','Lucie','Éva','Yvonne']
]
const cityCast=EN_CAST,qcCast=QC_CAST
const workOf={
 dock:'docker',unload:'docker',winch:'docker',stack:'docker',signal:'docker',rope:'docker',net:'docker',wheel:'docker',lift:'docker',bear:'docker',
 shop:'shopper',buy:'shopper',queue:'shopper',browse:'shopper',sell:'vendor',fish:'vendor',ledger:'vendor',tally:'vendor',clerk:'vendor',baker:'vendor',
 patrol:'police',watch:'police',court:'couple',woo:'couple',sweethearts:'couple',delivery:'porter',argument:'drunk',
 fiddler:'music',fiddle:'music',lute:'music',accordion:'music',dance:'music'
}
function cityWork(p,child){
 if(p.role==='news'||p.prop==='books'&&(p.doing==='wave'||p.doing==='browse'))return 'news'
 if(child)return 'child'
 if(p.kind==='guard')return 'police'
 // A publican and a drinker hold the same tankard. A clerk with a
 // basket still works this side of the counter.
 if(p.role==='vendor'||p.role==='cafe')return 'vendor'
 if(workOf[p.role])return workOf[p.role]
 if(p.prop==='tankard')return 'drunk'
 if(p.prop==='sack'||p.prop==='crate')return p.kind==='docker'?'docker':'porter'
 if(p.prop==='basket'||p.prop==='handbasket')return 'shopper'
 return p.role
}
function local(p,o){
 const french=isFrenchPerson({place:p.place,name:p.name,voice:p.voice}),seed=Math.floor(Math.abs(Number(p.seed)||0))
 const fem=isFemale({kind:p.kind,name:p.name}),side=fem==null?seed%2:+fem
 const voice=p.voice||(french?qcCast:cityCast)[side][seed%2]
 const name=p.name||(french?frenchNames[side][seed%16]:called(o))
 return {...o,name,voice,french,city:cities.has(p.place)?p.place:'',work:cityWork(p,o.child)}
}
// Keep the recording numbers fixed. A couple out at noon haven't
// been walking since supper, and a shop won't hold goods till noon at dusk.
const evening=new Set([cityLines.drunk[0],cityLines['fr-drunk'][1],cityLines['fr-drunk'][7],
 cityLines['fr-couple'][2],cityLines['fr-couple'][9]])
function timely(text,c){
 if(evening.has(text))return c.part==='dusk'||c.part==='night'
 if(text===cityLines['fr-vendor'][2]||text===cityLines.tired[2])return c.hour>=0&&c.hour<600
 if(text===cityLines['fr-theatre'][0])return Math.abs(c.hour-1650)<25
 return true
}
function cityReply(p,c,heard){
 const fr=!!c.french||c.city==='deux',key=k=>fr?'fr-'+k:k,seed=Math.floor(Math.abs(Number(p.seed)||0))
 const special=c.sky==='rain'||c.sky==='storm'?'rain':c.part
 const pools=[key(c.work),...(c.city?[c.city]:fr?['fr-shopper','fr-docker','fr-vendor']:[]),key(special),key('again'),key('tired')]
 // Each line is recorded by one voice of the pair: take the ones in theirs.
 const own=Math.max(...(fr?qcCast:cityCast).map(pair=>pair.indexOf(c.voice))),take=own<0?seed%2:own
 if(seed%5===0)pools.unshift(key(special))
 else if(seed%4===0)pools.unshift(c.city)
 if(c.times)pools.unshift(key(c.times===1?'again':'tired'))
 let oldest=-1,spare
 const past=[...heard]
 for(const heap of pools){
  if(!Object.hasOwn(cityLines,heap))continue
  const list=cityLines[heap]
  for(let i=0;i<list.length;i++){
   const j=(seed+c.times+i)%list.length,text=list[j]
   if(j%2!==take||!timely(text,c))continue
   if(!heard.has(text))return {heap,text}
   const at=past.indexOf(text)
   if(!spare||at<oldest){oldest=at;spare={heap,text}}
  }
 }
 return spare
}
function* cityScript(){
 for(const [heap,lines] of Object.entries(cityLines)){
  const french=heap==='deux'||heap.startsWith('fr-')
  for(const [i,text] of lines.entries())for(const voices of french?qcCast:cityCast)
   yield {id:'city-'+heap+'-'+(i+1),role:heap,voice:voices[i%2],text}
 }
}
