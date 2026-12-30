import {story} from './clapper.js'
// The counters on each quay, west to east. These lines are captions.
const quay=[
 [23,2,'hotel','Au Bon Repos','Dors tranquille. You can sleep through the bells here. We made very sure of it.'],
 [23,4,'press','La Rive','On imprime les deux versions. We print both sides of the story. One on each bank.'],
 [23,6,'store','Les Trois Sœurs','On est quatre maintenant. There are four sisters now. Paint costs money.'],
 [23,8,'bank','Caisse du Quai','On prête aux deux rives. We lend to both banks. The river still owes us a bridge.'],
 [24,2,'baker','La Mie Dorée','Il reste un pain. One loaf left. That fellow in the window is yesterday’s.'],
 [24,4,'books','Le Signet','Laisse le livre ouvert. Leave the book open. The cat is still reading.'],
 [24,6,'tailor','Le Fil en Aiguille','Pas de poches ? No pockets? You must be from Thornweir.'],
 [24,8,'fish','Chez la Perche','Ça mord ? Any luck? I buy my fish from the worst liars on the lake.'],
 [24,10,'clock','À la Bonne Heure','Tu veux quelle heure ? What time would you like? The ferry runs on the red clock.'],
 [25,0,'inn','Le Vieux Fort','À la santé de Thornweir ! To Thornweir! They built a fort. We built somewhere to eat.'],
 [25,2,'chandler','Au Petit Mât','Serre le nœud. Pull that knot tight. I charge by the length.'],
 [25,4,'smith','La Clef Bleue','On fait des doubles. We cut spare keys. You can lose two at once.'],
 [36,3,'school','La Petite École','On a deux classes. We have two classes. One for children and one for the council.'],
 [36,7,'bath','Les Bains','L’eau est chaude. The water’s hot. Whoever left a boot in the tub can have it back.'],
 [36,11,'cooper','Au Cercle de Fer','On répare les fuites. We fix leaks. The newspaper sends us its reporters.'],
 [37,1,'brewer','Le Fond du Fût','Pas de mousse ? No head on that one? You’re holding the wrong end of the glass.'],
 [37,3,'lamp','La Veilleuse','Garde ta lampe. Keep your lamp. We sell the oil by the night.'],
 [37,5,'sail','La Grande Voile','On coupe dans le vent. We cut sails to the wind. We can’t take it in at the waist.'],
 [37,7,'post','Bureau de poste','Pas d’adresse. No address, just “To the brightest person on the south bank.”'],
 [38,3,'flowers','Les Lilas','Ça sent le printemps. Smells like spring. The duck sent lilacs to every voter.']
]
const offers={
 store:['Buy a roll of cloth',5,'cloth'],baker:['Buy a loaf',2,'food'],
 fish:['Buy a perch',3,'fish'],smith:['Buy tools',6,'tools'],
 lamp:['Buy beacon oil',6,'oil'],sail:['Buy a length of sailcloth',4,'cloth'],
 brewer:['Buy a bowl of barley stew',3,'stew'],cooper:['Buy a splitting wedge',5,'wedge']
}
export function counter(city,b){
 if(city.id!=='deux')return
 const row=quay.find(([street,k])=>street===b.street&&k===b.k)
 if(!row)return
 const [,,kind,name,text]=row
 b.use=kind
 const choices=[]
 if(kind==='hotel'||kind==='inn')choices.push({say:'A room until morning',bed:true,cost:{gold:3}})
 if(offers[kind]){
  const [say,gold,item]=offers[kind]
  choices.push({say,cost:{gold},give:{[item]:1}})
 }
 const nodes={first:{text,choices}}
 story(kind,nodes)
 if(kind==='bath'){
  const boot={say:'Fish the boot out of the tub',flag:'deux-boot',need:{not:'deux-boot'},to:'boot'}
  choices.push({say:'Take a hot bath',cost:{gold:2},heal:25,to:'steam'},boot)
  nodes.steam={text:'Ça fait du bien ! You feel better. The tub squeaks when you move your toes.',choices:[boot]}
  nodes.boot={text:'Au Cercle de Fer. The cooper’s stamp is on the heel. Try two doors east.'}
  nodes.found={opens:true,need:{flag:'deux-boot'},text:'Plus de bottes dans le bain ! No boots in the bath! The cooper gets his own hook now.',choices}
 }else if(kind==='cooper'){
  const need={flag:'deux-boot',not:'deux-shod'}
  const fit={say:'Tap the hoop down evenly',need,once:true,flag:'deux-shod',give:{gold:4},to:'dry'}
  choices.push({say:'Return the boot',need,to:'hoop'})
  nodes.hoop={text:'Ma botte ! My boot! Help me fix this leaky tub for four crowns. One side of the hoop sits high.',choices:[
   {say:'Hit the low side',need,to:'wet'},fit]}
  nodes.wet={text:'Un autre trou ! Another leak. Even the boot’s full now.',choices:[fit]}
  nodes.dry={text:'Ça tient ! It holds water. So does the boot. Here’s your pay.'}
 }
 if(kind==='post'){
  choices.push({say:'Take the letter to the school',flag:'deux-letter',to:'carry',need:{not:'deux-letter'}},
   {say:'Return the signed envelope',give:{gold:6},once:true,to:'paid',need:{flag:'deux-delivered'}})
  nodes.carry={text:'Try La Petite École, west along this bank. Ask the teacher.'}
  nodes.paid={text:'Signed in lampblack. I should have guessed.'}
 }else if(kind==='school'){
  choices.push({say:'Show the unaddressed letter',flag:'deux-school',to:'explain',need:{flag:'deux-letter',not:'deux-delivered'}})
  nodes.explain={text:'“Brightest”? The lamp seller. Her shop is La Veilleuse, right beside the brewery.'}
 }else if(kind==='lamp'){
  choices.push({say:'Deliver the letter',flag:'deux-delivered',to:'thanks',need:{flag:'deux-school',not:'deux-delivered'}})
  nodes.thanks={text:'Une facture ! A bill for all the street lamps! Take this signed envelope back to the post office.'}
 }else if(kind==='flowers'){
  choices.push({say:'Read the card',to:'card'})
  nodes.card={text:'“Merci pour votre vote ! Thank you for your vote. Please return the ribbon. I need it for my hat.”'}
 }
 return {name,title:city.name,nodes}
}
