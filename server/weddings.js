import {lakeDay,monthDays,yearStartFor} from '../shared/season.js'

// Captions in the chronicle. Keep the names out of the draw so two
// different couples cannot have the same evening in one town.
const court=[
 'have been seen walking the long way round.',
 'have taken to meeting the morning boat. Neither expects a parcel.',
 'have been mending the same net since Tuesday.',
 'came back with one good mitten each.',
 'have offered to do the washing up. They have asked for more plates.',
 'are teaching one another to dance. Both insist on leading.',
 'went to see about the moon. It was still there.',
 'are sitting one place nearer than yesterday.',
 'have been seen sharing a coat.',
 'have written their names in the flour on the board.',
 'went out to cut kindling. They came back with a very small stick.',
 'have taken to getting up before the kettle boils.',
 'have found a place on the shore where voices carry. They ought to be told.',
 'have been practising a waltz without the fiddle.',
 'took the same book out of the library. They turn the pages together.',
 'are learning to whistle the same tune.',
 'came in together. They left a very careful minute apart.'
]
const wedding=[
 'Somebody cried. Everybody has agreed to say it was the smoke.',
 'There was dancing. Nobody was good at it, and nobody stopped.',
 'The speeches were short. The one long one was about a boat.',
 'They had forgotten to invite the cook. The cook had invited everybody.',
 'The ring fitted. It had been tried on in secret for a fortnight.',
 'A little rain fell. Somebody held a plate over the cake.',
 'They stood quite still for a photograph. Nobody had a camera.',
 'The cake went round twice. The second time it was a very thin cake.',
 'A passing boat dipped her flag.',
 'The best speech was five words. Three of them were names.',
 'There was a place kept for the night watch. The pie was kept under guard.',
 'The flowers came tied up with a bootlace. Somebody danced very carefully.',
 'They made their promises so quietly that everybody leaned in.',
 'Halfway through the vows a loon answered. They took it as a witness.',
 'They carried the good chairs down to the water and watched the stars come out.',
 'They went home by the long way. The whole town went too.',
 'The last dance was just the two of them.'
]
const memories={
 neighbour:'The borrowed pan came home at last. There was a cake in it.',
 table:'There are two names cut into the long table now.',
 bell:'They rang the little flat bell until it sounded quite right.'
}
export function occasion(w,d,kind,A,B){
 // March starts the first season. December and January share a winter.
 const spring=(w.yearStart??yearStartFor(0))+2*monthDays*lakeDay,length=3*monthDays*lakeDay,season=Math.floor((w.time-spring)/length)
 if(d.occasions?.season!==season){
  d.occasions={season,court:[],wed:[]}
  // The old three endings may already be in a saved chronicle.
  for(const [at,text,k] of d.log||[])if(at>=spring+season*length&&(k==='wed'||k==='court')){
   const i=(k==='wed'?wedding:court).findIndex(line=>text.endsWith(line))
   if(i>=0)d.occasions[k].push(i)
  }
 }
 const used=d.occasions[kind],wed=kind==='wed',lines=wed?wedding:court
 const wish=wed&&[A,B].find(q=>q.g&&memories[q.w]&&!used.includes(q.w))
 const left=lines.map((_,i)=>i).filter(i=>!used.includes(i))
 const pick=wish?wish.w:left[Math.floor(Math.random()*left.length)]
 if(pick===undefined)return wed?'':'are keeping company.'
 used.push(pick)
 return wish?memories[pick]:lines[pick]
}
