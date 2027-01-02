import {storyAt,worried,evening as messHour,tableMood} from './handStories.js'
import {armedTool} from './arms.js'
import {armour} from './armour.js'
import {greet,called,voiceOf,readings,ownLine,warmSpeech} from './strangers.js'
import {officerVoice} from './officerTalk.js'
import {story} from './officers.js'
import {crewCast,muster,watchWords} from './crewCalls.js'
import {ambientVoice,QC_CAST,isFrenchPerson,isFemale} from './voiceBase.js'

// The number in each section is the recording number. Append new takes.
const replies={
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
 if(readings[voice])return ownLine(voice,key,said)
 const heap=(voice.startsWith('qc-')?'fr-':'')+key
 if(!bystanders.includes(voice)||!Object.hasOwn(remarks,heap))return
 return remarks[heap].find(text=>!said.has(text))
}
const watch={
 read:'chart',study:'chart',tally:'chart',net:'fish',weigh:'rig',brace:'rig',relay:'fire',chef:'cook',galley:'cook',
 rudder:'helm',steer:'helm',lookout:'watch',gaze:'watch',clap:'victory',cheer:'victory',reel:'hurt',
 canvas:'sewing',bite:'supper',wound:'hurt',smother:'fire',hammer:'damage',lash:'rig',deal:'cards',run:'guns',aim:'guns',
 pump:'flood',douse:'fire',blaze:'fire',bandage:'damage',repair:'damage',caulk:'damage',patch:'damage',carpenter:'damage',
 sponge:'guns',load:'guns',runout:'guns',powder:'guns',gun:'guns',gunner:'guns',
 trim:'rig',coil:'rig',climb:'rig',haul:'rig',splice:'rig',mend:'rig',reef:'rig',
 cook:'cook',meal:'cook',stoke:'stove',eat:'supper',cards:'cards',patience:'cards',
 nap:'sleep',doze:'sleep',sleep:'sleep',wash:'deck',scrub:'deck',swab:'deck',stone:'deck',paint:'deck',
 sound:'sound',lead:'sound',fish:'fish',angle:'fish',wheel:'helm',piano:'song',tune:'song',chart:'chart'
}
export function introduction(p){
 const as=p.kind,child=!!(p.child||p.kid||as==='lad'||as==='lass'||as==='cub'||p.age!=null&&p.age<16)
 const o={as,child,job:p.role,scene:p.scene,clip:p.doing,loaded:p.busy,old:as==='elder'||as==='crone',town:p.place||''}
 if(p.officer)return {...o,name:p.officer.name,voice:officerVoice(p.officer)}
 // Named performances keep their cues. Generated villagers carry the old
 // folk/watch reader in p.voice just like the numeric readers on the quay.
 const slot=p.deck!=null&&muster(p.people)?muster(p.people)[p.index%9]:
  (!p.voice||p.generated)&&ambientVoice(p)
 if(slot){
  o.slot=slot
  warmSpeech(p.people)
  if(readings[slot])return {...o,name:p.name||called(o),voice:slot,old:slot.endsWith('-old')}
 }
 // A French speaker answers in French wherever they live.
 if(p.role!=='crew'&&p.deck==null&&isFrenchPerson({place:p.place,name:p.name,voice:p.voice}))return local(p,o)
 const name=p.name||(p.deck!=null?({cook:'The cook',guns:'A gunner',song:'The musician',chart:'The navigator',damage:'A carpenter'})[watch[p.doing]]||'A deckhand':p.role==='police'?'A constable':['lute','accordion','fiddle'].includes(p.doing)?'The musician':called(o))
 return {...o,name,voice:p.voice||voiceOf(o,p.seed||0)}
}
// The deck cast has its own English takes, including the bilingual hands.
// A personal aside goes beneath the spoken greeting until it has a take.
const watchTakes={low:replies.ashore[0],weary:replies.sleep[1],fair:replies.wages[0],
 steady:replies.crew[0],high:replies.crew[1],eager:replies.song[0]}
export function reply(p,c,heard){
 if(p.officer){
  const i=c.times%3,text=story(p.officer)[i]
  const line=p.officer.from&&story({...p.officer,from:null})[i]
  return {heap:'crew',text,line:line!==text?line:undefined}
 }
 // Leave officers their story, and let warnings cut across ordinary talk.
 const ship=c.ship
 let tail
 if(p.deck!=null&&ship?.morale!=null&&!ship.escort&&!c.news&&!c.french&&!ship.board&&!ship.fire&&!ship.flood&&
  !(ship.hitAt>c.time-15||ship.hp<ship.rating*.85||ship.rig<75)&&!(c.times%3)){
  const uneasy=worried(ship)
  const warning=uneasy&&uneasy.name===ship.signed[p.index]&&watchWords[uneasy.trust?'mutter':'ashore']
  if(warning&&!heard.has(warning))tail=warning
  const supper=messHour(c.time)&&watchWords[tableMood(ship)]
  if(supper&&!heard.has(supper))tail??=supper
  const tale=storyAt(ship,p.index)
  if(tale&&!heard.has(tale))tail??=tale
  const mood=ship.morale<40?['low','weary']:ship.morale>=85?['high','eager']:['fair','steady']
  if(p.index%2)mood.reverse()
  for(const key of mood){
   const text=watchTakes[key]
   if(heard.has(text))continue
   tail??=watchWords[key]
   if(crewCast.includes(c.voice))return {heap:'crew',text,tail}
   break
  }
 }
 if(p.population?.at?.answer)return {text:p.population.at.answer}
 if(c.french)return frenchReply(p,c,heard)
 if(readings[c.voice]){
  const s=c.ship
  if(p.deck!=null){
   const emergency=s?.fire?'fire':s?.flood?'flood':s?.board?'board':s?.hp<s?.rating*.85||s?.rig<75?'damage':null
   let station=watch[p.doing]||p.doing
   if(station==='cook'&&c.luck<.5)station='stove'
   if(p.index===0&&s?.wheel===-1&&Math.abs(s.speed)>1&&!s.anchor&&c.luck<.35)station='helm'
   return {...greet({...c,deck:true,emergency,station},c.luck,heard),tail}
  }
  return greet(c,c.luck,heard)
 }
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
 yield* frenchScript()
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
const frenchLines={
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
  'Oyez! Des nouvelles des deux bords du lac!',
  'Deux sous! Pis je vous dis comment ça finit!',
  'Le maire répond! On avait oublié la question!',
  'La nouvelle est toute chaude!',
  'Les résultats du vote! Avec les vrais chiffres cette fois!',
  'Attention à l’encre. Ça part pas au lavage.',
  'Un sou de plus pis je vous le lis.',
  'Regardez la gravure. C’est mon bras dans le coin.',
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
 'fr-vendor':['Le prix est marqué en dessous. Pas de chicane.','Deux pour trente sous. Trois si vous souriez.','Je vous en garde un jusqu’à midi?','Regardez donc la belle marchandise!','C’est frais du matin. Demandez à mon voisin.','Je vous emballe ça pour le bateau?'],
 'fr-music':['Tape donc des mains. Un peu moins vite.','Celle-là, je la sais par cœur.','On reprend au refrain!','La prochaine, c’est pour les amoureux.'],
 'fr-rain':['Il mouille à boire debout.','J’ai de l’eau jusque dans les manches.','Mets-toi donc à l’abri.','J’ai laissé le linge sur la corde!'],
 'fr-night':['Chut, les petits dorment.','C’est beau, les lumières sur l’eau.','Il se fait tard, hein?','Je devrais être au lit depuis une heure.'],
 'fr-dawn':['Debout de bonne heure, hein?','Ça sent le café d’ici.','Le boulanger vient d’ouvrir.','J’ai devancé le soleil.'],
 'fr-again':['Encore toi?','T’as oublié quelque chose?','Je t’écoute.','On disait quoi, déjà?','Ben oui, je suis encore ici.','Ça me fait plaisir de te revoir.'],
 'fr-tired':['Là, faut que j’y aille.','On va s’en garder pour demain.','Ben là, t’as de la jasette!','Ça fait trois fois, capitaine.','Laisse-moi donc travailler un peu.','On a fait le tour, je pense.']
}
const frenchNames=[
 ['Lucien','Clovis','Gédéon','Wilfrid','Honoré','Baptiste','Rémi','Hector','Éloi','Armand','Octave','Germain','Félix','Émile','Eusèbe','Léon'],
 ['Albina','Rose','Élodie','Aurore','Henriette','Léonie','Adèle','Blanche','Célina','Delphine','Thérèse','Jeanne','Alma','Lucie','Éva','Yvonne']
]
const workOf={
 dock:'docker',unload:'docker',winch:'docker',stack:'docker',signal:'docker',rope:'docker',net:'docker',wheel:'docker',lift:'docker',bear:'docker',
 shop:'shopper',buy:'shopper',queue:'shopper',browse:'shopper',sell:'vendor',fish:'vendor',ledger:'vendor',tally:'vendor',clerk:'vendor',baker:'vendor',
 patrol:'police',watch:'police',court:'couple',woo:'couple',sweethearts:'couple',delivery:'porter',argument:'drunk',
 fiddler:'music',fiddle:'music',lute:'music',accordion:'music',dance:'music'
}
function frenchWork(p,child){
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
 const seed=Math.floor(Math.abs(Number(p.seed)||0))
 const fem=isFemale({kind:p.kind,name:p.name}),side=fem==null?seed%2:+fem
 return {...o,name:p.name||frenchNames[side][seed%16],voice:p.voice||QC_CAST[side][seed%2],french:true,work:frenchWork(p,o.child)}
}
// Keep the recording numbers fixed. A couple out at noon haven't
// been walking since supper, and a shop won't hold goods till noon at dusk.
const evening=new Set([frenchLines['fr-drunk'][1],frenchLines['fr-drunk'][7],
 frenchLines['fr-couple'][2],frenchLines['fr-couple'][9]])
function timely(text,c){
 if(evening.has(text))return c.part==='dusk'||c.part==='night'
 if(text===frenchLines['fr-vendor'][2])return c.hour>=0&&c.hour<600
 if(text===frenchLines['fr-theatre'][0])return Math.abs(c.hour-1650)<25
 return true
}
function frenchReply(p,c,heard){
 const key=k=>'fr-'+k,seed=Math.floor(Math.abs(Number(p.seed)||0))
 const special=c.sky==='rain'||c.sky==='storm'?'rain':c.part
 const pools=[key(c.work),'fr-shopper','fr-docker','fr-vendor',key(special),key('again'),key('tired')]
 // Each line is recorded by one voice of the pair: take the ones in theirs.
 const own=Math.max(...QC_CAST.map(pair=>pair.indexOf(c.voice))),take=own<0?seed%2:own
 if(seed%5===0)pools.unshift(key(special))
 if(c.times)pools.unshift(key(c.times===1?'again':'tired'))
 let oldest=-1,spare
 const past=[...heard]
 for(const heap of pools){
  if(!Object.hasOwn(frenchLines,heap))continue
  const list=frenchLines[heap]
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
function* frenchScript(){
 for(const [heap,lines] of Object.entries(frenchLines)){
  for(const [i,text] of lines.entries())for(const voices of QC_CAST)
   yield {id:'city-'+heap+'-'+(i+1),role:heap,voice:voices[i%2],text}
 }
}
