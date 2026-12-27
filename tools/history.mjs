// Writes docs/history.md: every true story in the other lake, where it lies and
// where it was read.   node tools/history.mjs entries.json
import {readFileSync,writeFileSync} from 'node:fs'
import {echoes,eras,awake} from '../shared/echoes.js'
const research=process.argv[2]?new Map(JSON.parse(readFileSync(process.argv[2])).map(e=>[e.id,e])):new Map()
const kept={dokis:'Told in the Lake Book only. On Dokis First Nation land.',nipissing:'Told in the Lake Book only. On Nipissing First Nation land.',quiet:'Told in the Lake Book only. People were lost or hurt.',far:'Told in the Lake Book only. Off the chart.',told:'Told in the Lake Book only. The Manitou Islands in the game are made up around it.'}
const more={
 brule:['https://en.wikipedia.org/wiki/%C3%89tienne_Br%C3%BBl%C3%A9','https://en.wikipedia.org/wiki/French_River,_Ontario'],
 'cosby-boats':['https://www.frenchriver.ca/community-murals'],
 amateewakea:['https://explore-mag.com/the-happy-camper-paddling-lake-nippissings-west-bay/'],
 'west-bay-camps':['https://www.memquisitlodge.net/Lake-Nipissing','https://www.destinationontario.com/en-ca/articles/great-drive-fishing-lodges-ontario'],
 'hay-narrows-post':['https://en.wikipedia.org/wiki/French_River,_Ontario']
}
const plan='https://www.ontario.ca/page/manitou-islands-provincial-park-management-plan',mackey='https://www.pastforward.ca/perspectives/'
Object.assign(more,{
 'manitou-hotel':[mackey+'may_212004.htm','https://northernontario.travel/northeastern-ontario/manitou-islands-lake-nipissing'],
 'manitou-hazel-b':[mackey+'June_182004.htm'],
 'manitou-lots':[plan],
 'manitou-shaft':['https://www.geologyontario.mndm.gov.on.ca/mndmfiles/mdi/data/records/MDI31L05SE00009.html',plan,mackey+'June_252004.htm'],
 'manitou-herons':[plan,mackey+'June_182004.htm'],
 'manitou-voices':['https://northernontario.travel/northeastern-ontario/manitou-islands-lake-nipissing'],
 'manitou-refuge':['https://northernontario.travel/northeastern-ontario/manitou-islands-lake-nipissing','https://www.thecanadianencyclopedia.ca/en/article/nipissing-nbisiing-first-nation','https://en.wikipedia.org/wiki/Nipissing_First_Nation'],
 'manitou-something':['https://nfn.ca/wp-content/uploads/2021/08/John-Fisher-O.pdf']
})
const doubts={
 'manitou-hotel':'The sources give no year for the hotel, and only one of them says that it burned.',
 'manitou-refuge':'Written sources only. What Nipissing First Nation itself tells about the islands should come first.',
 'manitou-shaft':'“Collapsed” is how it is told locally. The records found so far speak of flooding and sealing, and of fallen buildings.'
}
const out=['# The history in the other lake','',`Kingswake is set on the real Lake Nipissing. ${echoes.length} true stories about it are in the game: ${awake.length} can be found and watched where they happened, and ${echoes.length-awake.length} are only told in the Lake Book. This page lists each one with its sources. The words in the game are in \`shared/echoes.js\`; run \`node tools/history.mjs\` after changing them.`,'',
'## Rules','',
'- A story is only shown where it happened, or on the nearest free shore or water.',
'- Nothing is acted out, built or hidden on the land of Nipissing First Nation or Dokis First Nation, or at a burial place or a rock painting.',
'- Where people were lost, the story is told in words only, or shown without the people.',
'- Indigenous names and histories come from published sources, most of them from the communities themselves. **Nipissing First Nation and Dokis First Nation should read their stories before a public release.** Those are marked with ◆.','']
for(const [k,era]of Object.entries(eras)){
 out.push('## '+era.name,'')
 for(const e of echoes.filter(e=>e.era===k)){
  const r=research.get(e.id),from=r?.sources||more[e.id]||e.from
  out.push(`### ${e.name}${r?.care||e.care?' ◆':''}`,'',`*${e.year}. ${e.kept?kept[e.kept]:`${(e.sx/1000).toFixed(1)}, ${(e.sz/1000).toFixed(1)} km on the chart.`}*`,'',e.text+(e.more?' '+e.more:''),'')
  const doubt=r?.caution||doubts[e.id];if(doubt)out.push('Uncertain: '+doubt,'')
  out.push(from.map(u=>'- '+(/^http/.test(u)?'<'+u+'>':u)).join('\n'),'')
 }
}
writeFileSync(new URL('../docs/history.md',import.meta.url),out.join('\n'))
console.log(echoes.length,'stories,',echoes.filter(e=>!research.has(e.id)&&!more[e.id]).map(e=>e.id).join()||'all with full sources')
