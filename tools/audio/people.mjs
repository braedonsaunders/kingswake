// Everybody who came after the first recording: the great halls, the stocks, the
// farms, the quay rooms, the steamers, the raiders and the Manitou Islands.
// Each has a voice of their own, borrowed from the cast by what they look like.
import {dealerById,dealerSays,saysOf} from '../../shared/dealers.js'
import {company,touches} from '../../shared/greatFolk.js'
import {halls as great} from '../../shared/greatHalls.js'
import {culprits,wet,thanks} from '../../shared/pillory.js'
import {farmLines,farmVoices,jobs,supper,knocks} from '../../shared/farmFolk.js'
import {halls as rooms,riddles,howTo} from '../../shared/quayRooms.js'
import {small,purses,panic,dry,thinks,aunts,yarns,cries,aboard,clueLines} from '../../shared/steamLife.js'
import {spokenPages,said,aloud} from '../../shared/raids.js'
import {sites} from '../../shared/sites.js'
import {strays} from '../../shared/treasure.js'
import {room12} from '../../shared/manitou.js'
import {neighbours} from './neighbours.mjs'

const n='narrator'
const pool={
 sailor:['Hollis Row','bosun','captain-1','Ansel','Moss Pellar'],merchant:['Lew Hart','Odo Penn','Sim Senn','Ames Drake','Arthur Loam'],
 clerk:['Giles Fir','Will Tern','Hart Oxley','clerk'],docker:['Colm Rust','Bram Tilt','Per','Dar Willet','folk-2'],
 smith:['Bryn','Old Kitto','watch-north'],elder:['Pike Summer','Orrin Chime','Rufus Clay','Old teller'],
 guard:['watch-fort','watch-pine','watch-quay','watch-north'],cook:['folk-3','Tom Little'],lord:['Lord Alder','Lord Thorn'],rover:['Jon Brack','Bay Red'],brute:['bandit-1'],
 deckhand:['folk-5','gunner','Pip Cole','Rue Moss'],maid:['folk-4','Ren Ash','Win Reed','Dot Kett','Lark Cotton'],goodwife:['Nan Plumb','Nell Hake','Adel March','Silke Haw','Dory Pell','Tamsin Gill'],
 crone:['Joy Bell','glassblower','Bess Flint','Hester Wick','Old teller’s wife'],captain:['Edra Flint','Mag Crowle'],abbess:['Clemency Vale','Jan Sedge'],lad:['young-1','young-2']
}
// Who sits in the big chair, or stands beside it, when somebody tries it.
const beside={west:'Hester Wick',oak:'Joy Bell',veil:'Win Reed',thorn:'watch-quay',cairn:'clerk',elm:'Orrin Chime',lamp:'Sola Vir',saint:'Nan Plumb',salt:'Vanna Tin',kiln:'Mag Crowle',rook:'Lady Vey',white:'Orrin Chime',crown:'Clemency Vale',bell:'Ames Drake',pine:'Hart Oxley',tarn:'Pike Summer',drift:'Lew Hart',ash:'Edra Flint'}
export const steamVoices={captain:['Edra Flint','Mag Crowle'],m:'Ames Drake',f:'Silke Haw'}

// Keep each voice with the person even when the order of stops changes.
const landVoices={
 'Della Pan':'Nell Hake','Bertie Pike':'Moss Pellar','Ivy Holt':'Joy Bell','Lo Bell':'baker',
 'Sol Crisp':'Rufus Clay','Fern Cobb':'Old teller’s wife','Bess Ring':'Dory Pell','Ernie Sawtell':'Will Tern',
 'Vi Sands':'Clemency Vale','Toby Flint':'Bryn','Alma Snow':'Adel March','Clara Jess':'Ulla Greyfen',
 'Molly Beam':'Iris Quill','Nora Fish':'Ren Ash','Rob Hay':'Ansel','Kit Round':'Sim Senn',
 'Ned Fallow':'Arthur Loam','Louis Peak':'Hollis Row','Dot Print':'Lark Cotton','Polly Wick':'Els Catlow',
 'Cliff Yates':'Lew Hart','Andy Gale':'Tom Little','Ida Rind':'Silke Haw','Luc March':'Zotique',
 'Stan Quire':'Ames Drake','Otis Scale':'Bram Tilt','Ollie Sparks':'Old Kitto','Alice Shaw':'Mother Linnet',
 'Owen Potts':'folk-3','Dr Finch':'Lord Alder','Winnie Ford':'Kit Gannet','Hal North':'watch-north',
 'May Plank':'Mag Crowle','Cora Day':'glassblower','Elly Bell':'Sola Vir','Lou Gant':'Odo Penn',
 'Tom Vale':'clerk','Flo Rice':'cook','Jane Grey':'Bess Flint','Mick Rye':'folk-1',
 'Dinah Sharp':'Edra Flint','Joel Fine':'Bay Red','Miss Rowe':'watch-abbey','Percy Cobb':'Per',
 'Ruth Haws':'Vanna Tin','Jack Rusk':'Colm Rust','Bea Foil':'Dot Kett','Jenny Bale':'Jan Sedge',
 'Felix High':'Orrin Chime','Clem Last':'Jon Brack','Addie Keel':'Maud Lye','Lettie Bayliss':'Pip Cole',
 'Eda Branch':'folk-4','Emile Long':'Télesphore Cobb','Adèle Park':'Philomène','Gus Finch':'Hart Oxley',
 'Edie Broom':'Win Reed','Alf Key':'Pike Summer','Mina Reed':'Ursel','Romy Case':'Hester Wick','Nell Blue':'Rain Crow'
}

const yards={
 'Tamsin Rudd':'Nan Plumb','Corporal Jessop':'watch-fort','Nell Petrie':'Pip Cole','Adelaide Crewe':'Lady Vey','Silas Dunnock':'Old Kitto',
 'Ingrid Halloran':'Adel March','Nan Firth':'Mag Crowle','Percival Stroud':'Odo Penn','Cordelia Vane':'May Dove',
 'Philomena Arless':'Bess Flint','Eli Mossop':'Rufus Clay','Gaspard Roy':'Zotique'
}

export function people(cast,add,tell,spoken){
 const turn={},from=as=>{const l=pool[as]||pool.docker;return l[(turn[as]=(turn[as]??-1)+1)%l.length]}
 // A new name in the cast with somebody's voice.
 const lend=(name,voice)=>{if(!cast[voice])throw Error('Nobody is called '+voice);cast[name]=[cast[voice][0],cast[voice][1],'as '+voice,...cast[voice].slice(3)];return name}
 const told=(id,text,who,voice='')=>tell(id,text,text.includes('“')?{quote:who}:n,voice)

 for(const s of sites)if(s.land)for(const m of s.marks)if(m.talk?.voice){
  const who=lend(m.talk.voice,landVoices[m.talk.voice])
  for(const [node,page] of Object.entries(m.talk.nodes))if(page.line)add('place.'+s.id+'.'+m.id+'.'+node,page.line,who,who)
 }

 // Whoever sells horses, motors and the flying boat, and the three who have one to get rid of.
 for(const s of sites)if(s.way&&!s.land&&!s.settle)for(const m of s.marks)if(m.talk){
  const name=m.talk.name.split(',')[0],who=yards[name]&&lend(name,yards[name])
  if(!who)continue
  for(const [node,page] of Object.entries(m.talk.nodes))if(page.text.includes('“'))told('place.'+s.id+'.'+m.id+'.'+node,page.text,who)
 }
 neighbours((id,text,who,voice,file,how='')=>add('near.'+id,text,who,voice,undefined,how,file),lend)
 for(const d of dealerById.values())if(yards[d.who])for(const k of saysOf(d.kind))add('dealer.'+d.id.replace('.','-')+'.'+k,dealerSays[k],d.who,d.who)

 for(const [town,l] of Object.entries(company)){
  const used=new Set()
  for(const [id,,as,,,,,,,lines] of l){
   let v=from(as);for(let i=0;i<4&&used.has(v);i++)v=from(as);used.add(v)
   const who=lend('hall-'+town+'-'+id,v);lines.forEach((t,i)=>told('great.'+town+'.'+id+'-'+(i+1),t,who))
  }
  if(great[town]?.sit)told('great.'+town+'.sit',great[town].sit,lend('chair-'+town,beside[town]))
  // Only what somebody answers. What a thing does when it is touched can be seen.
  touches[town]?.forEach((o,k)=>o.lines?.forEach((t,i)=>{if(t.includes('“'))told('great.'+town+'.touch'+(k+1)+'-'+(i+1),t,'chair-'+town)}))
 }
 for(const c of Object.values(culprits)){
  const who=lend('stocks-'+c.id,from(c.as))
  for(const k of ['hello','why','pear','sore'])if(c[k])told('stocks.'+c.id+'.'+k,c[k],who)
  // What they say about their nose comes in one breath with the thanks.
  told('stocks.'+c.id+'.nose',c.nose+' '+(c.tip||thanks),who);
  told('stocks.'+c.id+'.wet',wet[c.name.length%wet.length].replaceAll('NAME',c.name),who)
 }
 // --- the farms on the plain
 for(const [k,voices] of Object.entries(farmVoices))for(const v of voices){
  farmLines[k].forEach((t,i)=>told('farm.'+k+'-'+v+'.'+(i+1),t,v,v))
  const job=jobs[k==='man'?'sheaves':'hens'];for(const set of ['ask','put','done'])[job[set]].flat().filter(Boolean).forEach((t,i)=>told('farm.'+k+'-'+v+'.'+set+'-'+(i+1),t,v,v))
  if(k==='wife')supper.forEach((t,i)=>told('farm.'+k+'-'+v+'.supper-'+(i+1),t,v,v))
 }
 farmLines.elder.forEach((t,i)=>told('farm.elder.'+(i+1),t,'Orrin Chime'));farmLines.kid.forEach((t,i)=>told('farm.kid.'+(i+1),t,i%2?'young-1':'young-3'))
 knocks.forEach((t,i)=>told('farm.knock-'+(i+1),t,'Hester Wick'))
 // --- the rooms on the quays
 for(const h of Object.values(rooms)){
  const who=lend('room-'+h.id,from(h.as));for(const k of ['hello','again','house'])told('room.'+h.id+'.'+k,h[k],who)
  told('room.'+h.id+'.how',howTo[h.kind],who,'room-'+h.id)
  for(const [k,t] of Object.entries({well:'“Well?”',none:'“Where?” You think about it. “No, you <i>told</i> me about those.”',...(h.kind==='finds'?{ask:'“I was told three things about this. Two of them were lies. Go on. Which one do <i>you</i> like?”',no:'“No. That is what the last one said, too. <i>I</i> made that one up.”'}:{})}))told('room.'+h.id+'.'+k,t,who,'room-'+h.id)
 }
 riddles.forEach(r=>told('room.riddle-'+r.id,r.true,n))
 // --- the Thripp Line
 for(const v of ['folk-2','folk-5'])for(const [k,l] of Object.entries({small,purses}))l.forEach((t,i)=>told('steam.'+v+'.'+k+'-'+(i+1),t,v,v))
 for(const v of ['folk-2','folk-5'])for(const [k,l] of Object.entries(panic))l.forEach((t,i)=>told('steam.'+v+'.'+k+'-'+(i+1),t,v,v))
 for(const v of ['folk-2','folk-5'])told('steam.'+v+'.dry',dry,v,v)
 told('steam.off',cries.off,'bosun');tell('steam.off-hand',cries.off,'bosun','folk-5')
 for(const v of steamVoices.captain){yarns.forEach((t,i)=>told('steam.'+v+'.yarn-'+(i+1),'“'+t+'”',v,v));for(const [k,t] of Object.entries(aboard.captain))told('steam.'+v+'.'+k,t,v,v)}
 for(const v of [steamVoices.m,steamVoices.f]){thinks.forEach((t,i)=>told('steam.'+v+'.box-'+(i+1),t,v,v));for(const [k,t] of Object.entries(aboard.purser))told('steam.'+v+'.'+k,t,v,v)}
 for(const [who,voice] of [['steward','Nell Hake'],['fiddler','Bay Red'],['gambler','Lew Hart'],['aunt','Joy Bell'],['player','Rue Moss'],['hand','folk-6']])for(const [k,t] of Object.entries(aboard[who]||{}))told('steam.'+who+'.'+k,t,lend('steam-'+who,voice))
 for(const [k,t] of Object.entries(aunts))told('steam.aunt.'+k,'“'+t+'”','steam-aunt')
 for(const [id,who,t] of clueLines())told('steam.clue.'+id,t,'steam-'+who)
 // --- Grubb & Company
 const grubb=lend('Captain Grubb','captain-1')
 for(const [k,t] of Object.entries(spokenPages))told('raid.'+k,t,grubb)
 for(const [k,t] of Object.entries(said))told('raid.said-'+k,t,grubb)
 for(const [k,t] of Object.entries(aloud))add('raid.aloud-'+k,t,grubb)
 // --- what is told in the inns about every place on the lake, by whoever leans over
 const leaning=['folk-2','folk-6','Per','Silke Haw']
 sites.forEach((s,i)=>{if(s.rumour)tell('rumour.'+s.id,s.rumour,leaning[i%4])})
 strays.forEach(([t],i)=>told('stray-'+(i+1),t,['folk-5','folk-3','folk-4','folk-2','gunner','folk-1'][i%6]))
 room12.forEach((t,i)=>told('room12-'+(i+1),t,'stuck'))
}
