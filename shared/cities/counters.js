import {story} from './clapper.js'
// The counters on the north quay, west to east. These lines are captions.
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
 [25,4,'smith','La Clef Bleue','On fait des doubles. We cut spare keys. You can lose two at once.']
]
const offers={
 store:['Buy a roll of cloth',5,'cloth'],baker:['Buy a loaf',2,'food'],
 fish:['Buy a perch',3,'fish'],smith:['Buy tools',6,'tools']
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
 return {name,title:city.name,nodes}
}
