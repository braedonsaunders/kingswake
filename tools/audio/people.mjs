// Everybody who came after the first recording: the great halls, the stocks, the
// farms, the quay rooms, the galleys, the raiders and the Manitou Islands.
// Each has a voice of their own, borrowed from the cast by what they look like.
import {company,touches} from '../../shared/greatFolk.js'
import {halls as great} from '../../shared/greatHalls.js'
import {culprits,wet,thanks} from '../../shared/pillory.js'
import {farmLines,farmVoices,jobs,supper,knocks} from '../../shared/farmFolk.js'
import {halls as rooms,riddles,howTo} from '../../shared/quayRooms.js'
import {small,purses,panic,dry,thinks,aunts,yarns,cries,aboard,clueLines} from '../../shared/galleyLife.js'
import {spokenPages,said,aloud} from '../../shared/raids.js'
import {sites} from '../../shared/sites.js'
import {strays} from '../../shared/treasure.js'
import {neighbours} from './neighbours.mjs'

const n='narrator'
const pool={
 sailor:['Hollis Row','bosun','captain-1','Ansel','Moss Pellar'],merchant:['Lew Hart','Odo Penn','Sim Senn','Ames Drake','Dura Mudlark'],
 clerk:['Giles Fir','Will Tern','Hart Oxley','clerk'],docker:['Lorn Rust','Bram Tilt','Per','Rissek','folk-2'],
 smith:['Bryn','Old Kitto','watch-north'],elder:['Pike Summer','Uruul','Rufus Clay','Old teller'],
 guard:['watch-fort','watch-pine','watch-quay','watch-north'],cook:['folk-3','Tom Little'],lord:['Lord Alder','Lord Thorn'],rover:['Jon Brack','Skeesh'],brute:['bandit-1'],
 deckhand:['folk-5','gunner','Ulgan Nineteeth','Rue Moss'],maid:['folk-4','Ren Ash','Lissk','Myrtle Sael','Lark Hobnail'],goodwife:['Nan Plumb','Nell Hake','Adel March','Silke Redhand','Sorrel Dellane','Ussha'],
 crone:['Joy Bell','glassblower','Tessik','Tansy Wenlow','Old teller’s wife'],captain:['Edra Flint','Mogra'],abbess:['Clemency Vale','Jan Sedge'],lad:['young-1','young-2']
}
// Who sits in the big chair, or stands beside it, when somebody tries it.
const beside={west:'Tansy Wenlow',oak:'Joy Bell',veil:'Lissk',thorn:'watch-quay',cairn:'clerk',elm:'Uruul',lamp:'Sola Vir',saint:'Nan Plumb',salt:'Vanna Tin',kiln:'Mogra',rook:'Lady Vey',white:'Uruul',crown:'Clemency Vale',bell:'Ames Drake',pine:'Hart Oxley',tarn:'Pike Summer',drift:'Lew Hart',ash:'Edra Flint',powder:'clerk'}
const galleyVoices={master:['Edra Flint','Mogra'],m:'Ames Drake',f:'Silke Redhand'}

// Keep each voice with the person even when the order of stops changes.
const landVoices={
 'Della Pan':'Nell Hake','Bertie Pike':'Moss Pellar','Ivy Holt':'Joy Bell','Lo Bell':'baker',
 'Sol Crisp':'Rufus Clay','Fern Cobb':'Old teller’s wife','Bess Ring':'Sorrel Dellane','Ernie Sawtell':'Will Tern',
 'Vi Sands':'Clemency Vale','Toby Flint':'Bryn','Alma Snow':'Adel March','Clara Jess':'Mother Sesska',
 'Molly Beam':'Iris Quill','Nora Fish':'Ren Ash','Rob Hay':'Ansel','Kit Round':'Sim Senn',
 'Ned Fallow':'Dura Mudlark','Louis Peak':'Hollis Row','Dot Print':'Lark Hobnail','Polly Wick':'Els Catlow',
 'Cliff Yates':'Lew Hart','Andy Gale':'Tom Little','Ida Rind':'Silke Redhand','Luc March':'Zotique',
 'Stan Quire':'Ames Drake','Otis Scale':'Bram Tilt','Ollie Sparks':'Old Kitto','Alice Shaw':'Mother Linnet',
 'Owen Potts':'folk-3','Dr Finch':'Lord Alder','Winnie Ford':'Kit Gannet','Hal North':'watch-north',
 'May Plank':'Mogra','Cora Day':'glassblower','Elly Bell':'Sola Vir','Lou Gant':'Odo Penn',
 'Tom Vale':'clerk','Flo Rice':'cook','Jane Grey':'Tessik','Mick Rye':'folk-1',
 'Dinah Sharp':'Edra Flint','Joel Fine':'Skeesh','Miss Rowe':'watch-abbey','Percy Cobb':'Per',
 'Ruth Haws':'Vanna Tin','Jack Rusk':'Lorn Rust','Bea Foil':'Myrtle Sael','Jenny Bale':'Jan Sedge',
 'Felix High':'Uruul','Clem Last':'Jon Brack','Addie Keel':'Maud Lye','Lettie Bayliss':'Ulgan Nineteeth',
 'Eda Branch':'folk-4','Emile Long':'Télesphore Cobb','Adèle Park':'Philomène','Gus Finch':'Hart Oxley',
 'Edie Broom':'Lissk','Alf Key':'Pike Summer','Mina Reed':'Ursel','Romy Case':'Tansy Wenlow','Nell Blue':'Hroom'
}

const yards={
 'Tamsin Rudd':'Nan Plumb','Corporal Jessop':'watch-fort','Nell Petrie':'Ulgan Nineteeth','Adelaide Crewe':'Lady Vey','Silas Dunnock':'Old Kitto',
 'Ingrid Halloran':'Adel March','Nan Firth':'Mogra','Percival Stroud':'Odo Penn','Cordelia Vane':'Glaum',
 'Philomena Arless':'Tessik','Eli Mossop':'Rufus Clay','Gaspard Roy':'Zotique'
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
 farmLines.elder.forEach((t,i)=>told('farm.elder.'+(i+1),t,'Uruul'));farmLines.kid.forEach((t,i)=>told('farm.kid.'+(i+1),t,i%2?'young-1':'young-3'))
 knocks.forEach((t,i)=>told('farm.knock-'+(i+1),t,'Tansy Wenlow'))
 // --- the rooms on the quays
 for(const h of Object.values(rooms)){
  const who=lend('room-'+h.id,from(h.as));for(const k of ['hello','again','house'])told('room.'+h.id+'.'+k,h[k],who)
  told('room.'+h.id+'.how',howTo[h.kind],who,'room-'+h.id)
  for(const [k,t] of Object.entries({well:'“Well?”',none:'“Where?” You think about it. “No, you <i>told</i> me about those.”',...(h.kind==='finds'?{ask:'“I was told three things about this. Two of them were lies. Go on. Which one do <i>you</i> like?”',no:'“No. That is what the last one said, too. <i>I</i> made that one up.”'}:{})}))told('room.'+h.id+'.'+k,t,who,'room-'+h.id)
 }
 riddles.forEach(r=>told('room.riddle-'+r.id,r.true,n))
 // --- the Thripp Line
 for(const v of ['folk-2','folk-5'])for(const [k,l] of Object.entries({small,purses}))l.forEach((t,i)=>told('galley.'+v+'.'+k+'-'+(i+1),t,v,v))
 for(const v of ['folk-2','folk-5'])for(const [k,l] of Object.entries(panic))l.forEach((t,i)=>told('galley.'+v+'.'+k+'-'+(i+1),t,v,v))
 for(const v of ['folk-2','folk-5'])told('galley.'+v+'.dry',dry,v,v)
 told('galley.off',cries.off,'bosun');tell('galley.off-hand',cries.off,'bosun','folk-5')
 for(const v of galleyVoices.master){yarns.forEach((t,i)=>told('galley.'+v+'.yarn-'+(i+1),'“'+t+'”',v,v));for(const [k,t] of Object.entries(aboard.master))told('galley.'+v+'.'+k,t,v,v)}
 for(const v of [galleyVoices.m,galleyVoices.f]){thinks.forEach((t,i)=>told('galley.'+v+'.box-'+(i+1),t,v,v));for(const [k,t] of Object.entries(aboard.purser))told('galley.'+v+'.'+k,t,v,v)}
 for(const [who,voice] of [['steward','Nell Hake'],['fiddler','Skeesh'],['gambler','Lew Hart'],['aunt','Joy Bell'],['player','Rue Moss'],['hand','folk-6'],['drover','folk-6']])for(const [k,t] of Object.entries(aboard[who]||{}))told('galley.'+who+'.'+k,t,lend('galley-'+who,voice))
 for(const [k,t] of Object.entries(aunts))told('galley.aunt.'+k,'“'+t+'”','galley-aunt')
 for(const [id,who,t] of clueLines())told('galley.clue.'+id,t,'galley-'+who)
 // --- Grubb & Company
 const grubb=lend('Captain Grubb','captain-1')
 for(const [k,t] of Object.entries(spokenPages))told('raid.'+k,t,grubb)
 for(const [k,t] of Object.entries(said))told('raid.said-'+k,t,grubb)
 for(const [k,t] of Object.entries(aloud))add('raid.aloud-'+k,t,grubb)
 // --- what is told in the inns about every place on the lake, by whoever leans over
 // Reinstated tales keep the storyteller heard on the original quay,
 // independent of insertion order in the area registry.
 const teller={westair:'folk-2',roundair:'folk-6',eastair:'Per',fleche:'folk-6',nightglass:'folk-2',gullrock:'folk-6',wisps:'folk-6',lots:'folk-6',
  mine:'Per',brigade:'Silke Haw',duchesnay:'Per',wasi:'Silke Haw',sisters:'folk-2',sturgeon:'Per',gold:'Silke Haw',fraser:'folk-2',voices:'Silke Haw',crater:'folk-2'}
 const leaning=['folk-2','folk-6','Per','folk-6']
 sites.forEach((s,i)=>{if(s.rumour)tell('rumour.'+s.id,s.rumour,teller[s.id]||leaning[i%4])})
 strays.forEach(([t],i)=>told('stray-'+(i+1),t,['folk-5','folk-3','folk-4','folk-2','gunner','folk-1'][i%6]))
}
