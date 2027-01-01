import {crowns} from './purse.js'
// What the papers make of you. Everything in here happened, more or less.
import {inDays,ledgerBook,SEASONAL_BOOKS} from './wonders.js'
import {dayOfYear,yearDays} from './season.js'
const {floor,max,min}=Math,DAY=2400
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const count=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][n]||String(n)
const Up=s=>s.charAt(0).toUpperCase()+s.slice(1)
export const papers={
 cairn:{title:'The Morning Chronicle',motto:'Weighed before printing',price:crowns(1)+', or a fish of the same size'},
 saint:{title:'The Abbey Messenger',motto:'All of it true, except for one word',price:'Free to sinners. Others by arrangement'},
 rook:{title:'The King’s Gazette',motto:'By appointment to whoever it is by now',price:crowns(2)+'. Cheaper if you agree with it'}
}
// key, how much of a story it is, picture, headline, the lake under it, the rest.
const stories=[
 ['wanted',(p)=>p.justice?.level>0?90+p.justice.level:0,'flies',p=>'Still at large',p=>'The watch has a description. It is of somebody else.',(p,o)=>`The watch would like a word with <b>${o.me}</b>. The fine stands at ${crowns(p.justice.fine||0)}. “We know exactly where they are,” said a sergeant, looking the wrong way. If you are standing next to a printing press and reading this, the watch asks you to stay there.`],
 ['beacon',p=>p.jobs?.done?.['town-beacon']?88:0,'sloop',()=>'Lights seen inland',()=>'Three of them. In a row. On purpose.',(p,o)=>`Boats that have come in by guesswork for years came in on Tuesday by <i>looking.</i> Asked who had lit the three lamps, the pilots all pointed at the same person. <b>${Up(o.me)}</b> is said to have been embarrassed.`],
 ['town',(p,w,o)=>o.hold?80:0,'cribs',(p,w,o)=>'There is a town there now',(p,w,o)=>`${o.hold} appears on chart. Chart has to be done again.`,(p,o)=>`A year ago there was nothing on that shore but a heron, and the heron has written in. <b>${o.hold}</b> has a street, a smell of bread and an opinion about its neighbours, which this paper understands to be the definition of a town. “We only stopped for the night,” said a resident, who has been there since spring.`],
 ['sturgeon',p=>(p.hauled?.length||0)?74+p.hauled.length:0,'sturgeon',()=>'Something came up',()=>'It had been down there longer than anybody here has been up here.',(p,o)=>`<b>${Up(o.me)}</b> has been bringing things up off the bottom of the lake: ${count(p.hauled.length)} of them, at the last count. The lake has not asked for them back. “It’s the look they give you,” said a bystander, “when the light gets to them.”`],
 ['magpie',p=>(p.returned?.length||0)?72+p.returned.length:0,'thief',()=>'Stolen goods walk home',()=>'Magpies said to be “hurt”.',(p,o)=>`${Up(count(p.returned.length))} stolen ${p.returned.length>1?'things have':'thing has'} turned up on the right doorsteps, wiped, and in one case mended. The Magpies are blaming each other. This paper is blaming <b>${o.me}</b>, and would like to shake their hand.`],
 ['echo',p=>(p.echoes?.length||0)>2?66+min(12,p.echoes.length/4):0,'canoe',()=>'Lake remembers more than it lets on',(p)=>`${Up(count(p.echoes.length))} true stories found, under stones.`,(p,o)=>`There is a kind of split stone on this shore that will tell you what happened there, if you stand still. <b>${Up(o.me)}</b> has now stood still ${count(p.echoes.length)} times, which is a record for the parish. The older people read the list and nodded at nearly all of it.`],
 ['beat',p=>(p.beat?.length||0)?60+p.beat.length*2:0,'who-west',()=>'Somebody has finally lost at cards',p=>p.beat.length>1?`${Up(count(p.beat.length))} regulars said to be “taking a break”.`:'He is taking it well. He is not taking visitors.',(p,o)=>`Three Waters is a game of patience, judgement and never sitting down with <b>${o.me}</b>, who has now beaten ${count(p.beat.length)} of the regular players on this lake. “It was the way they put the card down,” said one. “So <i>gently.</i>”`],
 ['boat',(p,w,o)=>o.boats?63+o.boats:0,'sloop',(p,w,o)=>'She floats',()=>'Launched before breakfast. Builder went in with her. Builder also floats.',(p,o)=>`A new boat, the <i>${o.boat}</i>, went down the slip this week with the paint still wet. Every plank in her was planed by hand, and some of the hands belonged to <b>${o.me}</b>. The band played. It was a small band. It was a man with a whistle.`],
 ['odd',p=>(p.odd?.length||0)>1?50+p.odd.length/2:0,'wind',()=>'Visitor swings on rope',p=>`Also seen on a log, in a bush, and losing at chess.`,(p,o)=>`Readers have written in to say that <b>${o.me}</b> has been observed enjoying themselves at ${count(p.odd.length)} different places along the shore, none of which is a tavern. “They just <i>sat</i> there,” writes one, “looking at the water. I was so worried, I went and sat next to them.”`],
 ['marbles',p=>(p.marbles?.length||0)?47+p.marbles.length:0,'scout',()=>'Child loses marbles',()=>'Demands rematch. Demands it again.',(p,o)=>`There were scenes on the quay after <b>${o.me}</b>, who is a grown adult with a ship, ran a race against a child and <i>won.</i> The child says that the other foot was the fast one. There is talk of an inquiry. There is talk of a longer course.`],
 ['floats',(p,w,o)=>o.floats>1?46+o.floats/3:0,'balloon',()=>'Visitor full of hot air',(p,w,o)=>`${Up(count(o.floats))} glass floats prove it.`,(p,o)=>`The glassblowers report that <b>${o.me}</b> has the lungs of an ox. They have ${count(o.floats)} floats on the shelf to show for it, and a burn on the ceiling. “The ox was also quite good,” they added.`],
 ['rich',(p,w)=>(p.gold||0)>400?44:0,'toll',()=>'Price of everything goes up when you come in',()=>'Merchants deny it. Merchants are seen running.',(p,o)=>`It is estimated that <b>${o.me}</b> is at present walking about with more crowns than the harbour has rope. The bakers’ guild has asked us to print the following, in full: “<i>Hello.</i>”`],
 ['friend',(p,w,o)=>o.friend?58:0,'friend',(p,w,o)=>'Two of them, now',(p,w,o)=>`Town had only just got used to one.`,(p,o)=>`<b>${Up(o.me)}</b> has been joined by <b>${o.friend}</b>, and the pair of them have been seen up and down the quay, pointing at things. “One of them does the thinking,” said a docker. “They take turns. I don’t think they know who has got it.”`],
 ['tale',(p,w,o)=>o.tale?55+min(20,o.tales):0,'amery',(p,w,o)=>'It is settled, then',(p,w,o)=>`“${o.tale}”: how it ended.`,(p,o)=>`The matter that everybody has been calling <i>${o.tale}</i> is over. It took somebody from outside to finish it, as these things do, and <b>${o.me}</b> did not stay to be thanked. That makes ${count(o.tales)} so far. There are people on this lake who sleep better and do not know why.`],
 ['quiet',()=>1,'pilot',()=>'Stranger seen',()=>'Has a boat. Has not said what for.',(p,o)=>`A person calling themselves <b>${o.me}</b> has come in off the lake, looked at the prices, and gone out again. Nobody has anything to say against them. This paper finds that very suspicious, and will be watching.`],
 ['goat',()=>2,'goose',()=>'Goose elected',()=>'Turnout “surprising”.',()=>`After a recount, the seat on the harbour board that has stood empty since April has gone to a goose. The goose has made no promises. It is thought that this is what did it.`],
 ['bridge',()=>2,'fog',()=>'Fog stolen',()=>'“It was here when I went to bed.”',()=>`The fog that has been lying off Reed-Hold since the ninth was gone on Friday morning. In its place there was a perfectly good island that nobody could remember having. It has been given to the harbour master, to look after.`]
]
const weather=['Fog, then the reason for it.','Clear. Do not get used to it.','Wind from the west, bringing back everything you threw in.','Rain, for those who were hoping.','A flat calm. Everybody will say that it is <i>too</i> quiet. Ignore them.','Thunder about supper time. The dog already knows.']
const adverts=['<b>Lost:</b> one oar. <b>Found:</b> how to go in a circle. Ask for Ned.','<b>For sale:</b> boat. Dry on most days. Buyer must bring own bucket.','<b>Wanted:</b> somebody to hold a ladder. Must not be easily bored. Previous holder still up it.','<b>Piano</b>, one careful owner, one not. Must be collected. Is in a tree.','<b>Lessons</b> in whistling. Louder than you would like.','<b>Free</b> to a good home: rooster. Free to a bad home: rooster. Please.','<b>To the person</b> who took my hat in the fog: it suits you. I saw.','<b>Reward</b> for the return of a small brown hen. She knows what she did.',
 '<b>Au Bon Repos</b> · Dors tranquille. You can sleep through the bells here. We made very sure of it.',
 '<b>La Rive</b> · On imprime les deux versions. We print both sides of the story. One on each bank.',
 '<b>Les Trois Sœurs</b> · On est quatre maintenant. There are four sisters now. Paint costs money.',
 '<b>Caisse du Quai</b> · On prête sur chaque rive. We lend to both banks. The river still owes us a bridge.',
 '<b>La Mie Dorée</b> · Il reste un pain. One loaf left. That fellow in the window is yesterday’s.',
 '<b>Le Signet</b> · Laisse le livre ouvert. Leave the book open. The cat is still reading.',
 '<b>Le Fil en Aiguille</b> · Pas de poches ? No pockets? You must be from Tusk Water.',
 '<b>Chez la Perche</b> · Ça mord ? Any luck? I buy my fish from the worst liars on the lake.',
 '<b>À la Bonne Heure</b> · Tu veux quelle heure ? What time would you like? The ferry runs on the red clock.',
 '<b>Le Vieux Fort</b> · À la santé de Tusk Water ! To Tusk Water! They built a fort. We built somewhere to eat.',
 '<b>Au Petit Mât</b> · Serre le nœud. Pull that knot tight. I charge by the length.',
 '<b>La Clef Bleue</b> · On fait des doubles. We cut spare keys. You can lose two at once.',
 '<b>La Petite École</b> · On a deux classes. We have two classes. One for children and one for the council.',
 '<b>Les Bains</b> · L’eau est chaude. The water’s hot. Whoever left a boot in the tub can have it back.',
 '<b>Au Cercle de Fer</b> · On répare les fuites. We fix leaks. The newspaper sends us its reporters.',
 '<b>Le Fond du Fût</b> · Pas de mousse ? No head on that one? You’re holding the wrong end of the glass.',
 '<b>La Veilleuse</b> · Garde ta lampe. Keep your lamp. We sell the oil by the night.',
 '<b>La Grande Voile</b> · On coupe dans le vent. We cut sails to the wind. We can’t take it in at the waist.',
 '<b>Bureau de poste</b> · Pas d’adresse. No address, just “To the brightest person on the south bank.”',
 '<b>Les Lilas</b> · Ça sent le printemps. Smells like spring. The duck sent lilacs to every voter.',
 '<b>Brass fittings</b> · A lock for every purse. The key costs extra.',
 '<b>Round pies</b> · Three corners to the market. I bake round pies to keep the peace.',
 '<b>Thread & tape</b> · Take my advice. Measure the child before you cut the cloth.',
 '<b>Lantern oil</b> · You get a better light if you take the price tag off.',
 '<b>Dinner bell</b> · A cup for the road? You can bring the road back tomorrow.'
]
const letters=['Sir: Your paper said that the bridge was “perfectly safe”. I am writing to you from under it.','Sir: It was <i>not</i> a pike. I should know. I was holding it.','Sir: My neighbour’s bell rings at five every morning. I have now bought a bell.','Sir: I read that the lake is four hundred million years old. Then why is it still so cold?','Sir: You print a puzzle every week, and never the answer. My husband has not been out of the shed since March.','Sir: The court at Drowned Reach adjourned early on Tuesday after a bailiff ate the exhibit. I shall appeal with better bread.','Sir: The weather observer north of High-Anchor posted yesterday’s rain to the exact minute, and would not say a word about Thursday. I have never trusted a man more.','Sir: If you row past the dairy island at six sharp, keep your oars in. Daisy has right of way.','Sir: I waited an hour in the ferry shed, and the agent still punched my ticket. Best service on the lake.']
const wrong=['Yesterday we said that Mr. Amery had been “hanged”. He had been <i>changed.</i> We are sorry, and so is he.','The recipe on Monday should have said “a pinch”. It did not say “a pint”. We hope that everybody is feeling better.','Last week’s obituary was early. He came in about it.','The picture we called “The Mayor” was the prize marrow. The mayor has been very decent.']
function gooseResult(book){
 const target=book.target,list=book.entries.length?book.entries:book.prevEntries
 if(!list.length){
  const fb=SEASONAL_BOOKS.goose.fallback,off=Math.abs(fb.count-target)
  return '<b>Goose Watch Result:</b> The true flight off Goose Island was '+target+' geese. '+fb.name+' chalked '+fb.count+' ('+(off?'off by '+off:'spot on')+') while Tobias and Petrus Lindholm are still arguing over the second skein.'
 }
 const ranked=list.map((e,i)=>({...e,i,gap:Math.abs(e.count-target)})).sort((a,b)=>a.gap-b.gap||a.i-b.i)
 const note=(e,idx)=>{
  const base=e.gap===0?'spot on':'off by '+e.gap
  return idx>0&&ranked[idx-1].gap===e.gap?base+', chalked later':base
 }
 const win=ranked[0]
 if(ranked.length===1){
  return '<b>Goose Watch Result:</b> The true flight off Goose Island was '+target+' geese. <b>'+esc(win.name)+'</b> took the wharf tally at '+win.count+' ('+note(win,0)+'; Tobias Lindholm lost count at forty-seven).'
 }
 const rest=ranked.slice(1,7).map((e,i)=>esc(e.name)+' ('+note(e,i+1)+')')
 const tail=rest.length>1?rest.slice(0,-1).join(', ')+' and '+rest.at(-1):rest[0]
 return '<b>Goose Watch Result:</b> The true flight off Goose Island was '+target+' geese. <b>'+esc(win.name)+'</b> took the wharf tally at '+win.count+' ('+note(win,0)+'), ahead of '+tail+'.'
}
export function gazette(id,p,w,{friend='',tales={}}={}){
 const paper=papers[id]||papers.cairn,day=floor((w.time||0)/DAY)+1,me=esc(p.name||'a stranger'),mine=p.halls||{}
 const done=Object.keys(p.jobs?.done||{}).filter(k=>tales[k]&&k!=='town-beacon'),yards=Object.values(w.province?.halls||{}).filter(h=>h?.boats)
 const o={me,friend:friend&&esc(friend),hold:esc(w.province?.holds?.at(-1)?.name||''),tale:done.length?tales[done[(day+done.length)%done.length]]:'',tales:done.length,floats:mine.floats?.length||0,boats:yards.reduce((n,h)=>n+h.boats,0),boat:esc(yards.at(-1)?.last||'')}
 // The same big story is not the front page two days running.
 const list=stories.map(([key,big,pic,head,sub,body])=>({key,n:big(p,w,o),pic,head,sub,body})).filter(s=>s.n>0).sort((a,b)=>b.n-a.n)
 const lead=list.filter(s=>s.n>40),turn=(day+(mine[id]?.n||0)+id.length)%max(1,min(4,lead.length)),first=lead[turn]||list.find(s=>s.key==='quiet'),rest=list.filter(s=>s!==first&&s.key!=='quiet'||s!==first&&list.length<4)
 const show=s=>({key:s.key,pic:s.pic,head:s.head(p,w,o),sub:s.sub(p,w,o),body:s.body(p,o)})
 const k=day+(mine[id]?.n||0)+({saint:8,rook:27}[id]||0)
 const yrDay=floor(dayOfYear(w)),wrapD=n=>((n%yearDays)+yearDays)%yearDays
 const notes=[adverts[k%adverts.length],adverts[(k+3)%adverts.length]]
 const seasonal=[]
 // Announce each yearly happening two days before, note while active, and print one winner line afterwards.
 const events=[
  ['ice',SEASONAL_BOOKS.ice.days,
   '<b>Notice:</b> Portage Landing opens the Trout Lake ice canal in two days. Baptiste Hamelin is sharpening the crosscut saws and Oskar Salo is walking over from Deep Copper Camp.',
   '<b>Notice:</b> The winter ice-harvest is cutting clear blue blocks off Portage Landing. Step onto the jetty, watch the canal, and heave the iron tongs.',
   book=>{const win=book.winner;return win?'<b>Ice-Harvest Result:</b> Portage Landing hauled '+(win.totalLb/2000).toFixed(2)+' tons into the sawdust loft, topped by <b>'+esc(win.name)+'</b> with a '+win.bestLb+' lb heart-ice cake.':'<b>Ice-Harvest Result:</b> '+SEASONAL_BOOKS.ice.fallback.name+' swung a '+SEASONAL_BOOKS.ice.fallback.bestLb+' lb block onto the skid before the frost bit through his mitts.'}],
  ['boil',SEASONAL_BOOKS.boil.days,
   '<b>Notice:</b> Charron’s Sugar-Boil opens in two days at the Sugar-Bush Camp. Bring a dry spoon and a straight face.',
   '<b>Notice:</b> Charron’s Sugar-Boil is firing at the Sugar-Bush Camp. The boil-book is open to all comers.',
   book=>{const win=book.winner;return win?'<b>Sugar-Boil Result:</b> <b>'+esc(win.name)+'</b> took the Charron boil-book with “'+esc(win.text)+'”. Nobody checked the barrels.':'<b>Sugar-Boil Result:</b> '+SEASONAL_BOOKS.boil.fallback.name+' took his own boil-book with thirty-eight gallons, sworn on a wet shingle.'}],
  ['smelt',SEASONAL_BOOKS.smelt.days,
   '<b>Notice:</b> The spring smelt run reaches Pike Rapids Mill in two days. Lanterns are going up on the river jetty and Marta Lind is greasing the frypan.',
   '<b>Notice:</b> Silver smelt are running under the lanterns at Pike Rapids Mill. Bring a quick hand for the willow dip-net.',
   book=>{const win=book.winner;return win?'<b>Smelt Dip Result:</b> <b>'+esc(win.name)+'</b> topped the Pike Rapids board with '+win.count+' smelt in a single dip. Nobody left the mill bank hungry.':'<b>Smelt Dip Result:</b> '+SEASONAL_BOOKS.smelt.fallback.name+' topped the Pike Rapids board with '+SEASONAL_BOOKS.smelt.fallback.count+' smelt in one heave, and swore three more jumped back out.'}],
  ['social',SEASONAL_BOOKS.social.days,
   '<b>Notice:</b> St. Roch’s Clearing strings the bunting in two days for the June Parish Box Social. Marta McBride is baking tourtiere and Barnabe Ouellet is grinning suspiciously near the hayloft.',
   '<b>Notice:</b> The Parish Box Social is under way at St. Roch’s Clearing. Watch the brass spring-balance sag under the ribbon hampers, heft before you bid, and beware Barnabe’s hay decoys.',
   book=>{const win=book.winner;return win?'<b>Box Social Result:</b> St. Roch’s Clearing raised roof timber from '+win.totalWon+' supper '+(win.totalWon===1?'hamper':'hampers')+' ('+win.totalLb.toFixed(1)+' lb in all), topped by <b>'+esc(win.name)+'</b> with a '+win.bestLb.toFixed(1)+' lb ribbon basket.':'<b>Box Social Result:</b> '+SEASONAL_BOOKS.social.fallback.name+' carried off the heaviest ribbon hamper at St. Roch’s ('+SEASONAL_BOOKS.social.fallback.bestLb.toFixed(1)+' lb) while Barnabe’s hay decoy sold for two coppers.'}],
  ['berry',SEASONAL_BOOKS.berry.days,
   '<b>Notice:</b> The lowbush blueberries are turning indigo on Fire-Rangers’ Granite Knob in two days. Bring a wooden pail and your climbing boots.',
   '<b>Notice:</b> The Blueberry Fire-Tower Picnic is on at Fire-Rangers’ Granite Knob. Scout the four sunlit ledges and hang your pail on the brass steelyard.',
   book=>{const win=book.winner;return win?'<b>Summit Picnic Result:</b> Pickers tipped '+win.totalQt.toFixed(1)+' quarts into the Granite Knob jam kettle, led by <b>'+esc(win.name)+'</b> with a '+win.bestQt.toFixed(1)+' qt pail.':'<b>Summit Picnic Result:</b> '+SEASONAL_BOOKS.berry.fallback.name+' weighed a '+SEASONAL_BOOKS.berry.fallback.bestQt.toFixed(1)+' qt pail on the rangers’ brass steelyard while Aldo Marchetti played reels.'}],
  ['cider',SEASONAL_BOOKS.cider.days,
   '<b>Notice:</b> The McLennans are rigging their oak cider press in two days south of Harrow Cove. Caleb Braddock is already hauling Fameuse baskets up the track.',
   '<b>Notice:</b> The big cider press is turning at McLennan’s Clearing. Step up to the oak bar, take a fresh mug, and watch for wasps.',
   book=>{const win=book.winner;return win?'<b>Cider Pressing Result:</b> McLennan’s Clearing pressed '+win.totalJugs+' '+(win.totalJugs===1?'jug':'jugs')+' of sweet autumn cider, with <b>'+esc(win.name)+'</b> pulling the heaviest share ('+win.jugs+').':'<b>Cider Pressing Result:</b> '+SEASONAL_BOOKS.cider.fallback.name+' pressed '+SEASONAL_BOOKS.cider.fallback.jugs+' jugs at McLennan’s Clearing while the wasps took first taste.'}],
  ['goose',SEASONAL_BOOKS.goose.days,
   '<b>Notice:</b> The autumn Goose Watch begins in two days off Goose Island Landing. Tobias Lindholm is sharpening his pencil; somebody had better keep the real count.',
   '<b>Notice:</b> The Goose Watch is on at Goose Island Landing. Skeins are crossing the point and the wharf tally board is open.',
   gooseResult],
  ['lantern',SEASONAL_BOOKS.lantern.days,
   '<b>Notice:</b> Harrow Cove is freezing bucket-shells for the First-Ice Lantern Promenade in two days. Simeon Galt is already testing the black ice along the cove rim.',
   '<b>Notice:</b> The First-Ice Lantern Promenade is lit along Harrow Cove. Keep to the spruce boughs, pause when the black ice booms, and light all five stations in one clear round.',
   book=>{const win=book.winner;return win?'<b>Lantern Promenade Result:</b> Walkers completed '+win.totalRounds+' glowing '+(win.totalRounds===1?'circuit':'circuits')+' across Harrow Cove, led by <b>'+esc(win.name)+'</b> at '+win.bestScore+'/15 resonance ('+win.rounds+(win.rounds===1?' round':' rounds')+').':'<b>Lantern Promenade Result:</b> '+SEASONAL_BOOKS.lantern.fallback.name+' led the First-Ice Promenade at Harrow Cove ('+SEASONAL_BOOKS.lantern.fallback.bestScore+'/15 resonance) before the December drifts closed the cove.'}]
 ]
 for(const [kind,[a,b],before,during,after] of events){
  if(inDays([wrapD(a-2),wrapD(a-1)],w))seasonal.push(before)
  else if(inDays([a,b],w))seasonal.push(during)
  else if(inDays([wrapD(b+1),wrapD(b+6)],w))seasonal.push(after(ledgerBook(kind,w)))
 }
 const shownAdverts=seasonal.length?[...seasonal,notes[0]].slice(0,2):notes
 return {...paper,day,yrDay,first:show(first),second:show(rest[k%min(3,rest.length)]),weather:weather[k%weather.length],adverts:shownAdverts,letter:letters[k%letters.length],wrong:wrong[(k>>1)%wrong.length]}
}
