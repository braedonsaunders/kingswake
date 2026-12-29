// Dokis stories are read in the book. The two structures are distinct.
// PSPC, https://www.canada.ca/en/public-services-procurement/services/infrastructure-buildings/bridges-docks-dams/french-river/about.html
// M. Marlatt, Researching the Dam, pp. 10–11 (DPW designs and clear spans)
// https://aols-2019.gd2staging.aumbry.com/site_files/content/pages/about/media/expert-insights/michael_marlatt_researching-the-dam-final--august-1_-2025.pdf
export const dams=[
 {name:'Little Chaudière',year:1913,count:5,width:17,logs:true,caption:'Crews stacked timbers in slots between the piers. Lifting out one log let the water rise over the next.'},
 {name:'Big Chaudière',year:1916,count:3,width:40,logs:false,caption:'Across the other channel, steel gates lifted straight up. Water rushed out underneath.'}
]
export function damPlate({name,year,count,width,logs,caption}){
 const span=300/count,bay=span-9
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const gate=logs?repeat(6,i=>`<rect x="9" y="${38+i*6}" width="${bay}" height="6" fill="${i%2?'#aa7744':'#815534'}"/>`):
  `<path fill="#54676a" d="M9 26h${bay}v39H9z"/><path fill="none" stroke="#d7ceb0" d="M10 27l${bay-2} 37m0 -37L10 64M17 26V8m${bay-16} 0v18M4 25V7h${span}v18"/>`
 return `<small>${name} · ${year} · ${count} openings of ${width} ft</small>
 <svg role="img" aria-label="${name}, ${logs?'stacked stop logs':'raised steel gates'}" viewBox="0 0 316 93" style="display:block;width:100%;margin:5px 0">
 <rect width="316" height="93" fill="#e2d5af"/><path fill="#638f88" d="M0 42H316V93H0z"/>
 <g stroke="#45372a" stroke-width="1">${repeat(count,i=>`<g transform="translate(${i*span+3},0)">${gate}</g>`)}
 ${repeat(count+1,i=>`<path fill="#b6aa8a" d="M${i*span+3} 22h9v42l3 13h-15l3-13z"/>`)}
 <path fill="#988263" d="M1 22H315V27H1z"/></g>
 <g stroke="#f6edd6" fill="none">${repeat(42,i=>`<path d="M${i*47%307} ${78+i*17%14}l5 -1 3 1"/>`)}
 ${repeat(count,i=>`<path d="M${i*span+16} 75q7 -9 15 0t16 0"/>`)}</g></svg><em>${caption}</em>`
}
export const frenchDams=()=>dams.map(damPlate).join('')
