// The buttons and the engraving share the same stations. The trunk rejoins
// above each fork because neither choice bars the next rank.
const xs=[500,417,500,578,425,500,580,500]
export function stations(t){
 return t.perks.map(({rank,options},i)=>options.map((o,j)=>({
  ...o,rank,i,j,y:750-i*100,
  x:options.length===3?65+330*j:options.length===2?340+320*j:xs[i],
  side:options.length===3?'third':options.length===2?(j?'right':'left'):xs[i]>500||i===0?'left':'right'
 })))
}
const path=d=>'<path d="'+d+'"/>'
// Hand cut sprigs along either margin, as on the head of a painted chart.
const spray=`<g id="sk-spray">
 <path d="M0 0Q62 -8 131 -67Q155 -89 186 -93M41 -13Q95 -21 136 -12M86 -33Q108 -54 107 -92M124 -61Q151 -65 167 -57"/>
 <g fill="currentColor" stroke="none">
 <path d="M19 -5Q31 -26 58 -25Q34 -7 19 -5M47 -14Q66 -7 77 11Q54 8 47 -14M75 -16Q89 -34 117 -25Q99 -21 75 -16M119 -15Q150 -26 169 -1Q140 -13 119 -15M87 -32Q129 -47 144 -34Q121 -32 87 -32M101 -56Q83 -76 99 -99Q96 -80 101 -56M106 -68Q113 -99 127 -108Q123 -82 106 -68M122 -60Q133 -96 156 -109Q151 -83 122 -60M152 -82Q195 -77 218 -106Q187 -91 152 -82M174 -90Q207 -103 208 -128Q186 -114 174 -90M148 -62Q196 -73 218 -44Q185 -58 148 -62M42 -13Q49 -55 81 -67Q73 -39 42 -13"/>
 </g></g>`
export function engraving(rows){
 const wood=[],veins=[],buds=[]
 for(const sign of [1,-1]){
  const edge=[]
  edge.push(path('M0 0C130 -12 95 -157 201 -210S370 -361 419 -659M86 -71Q111 -157 79 -263M161 -186C215 -227 300 -207 356 -331M286 -273Q326 -363 298 -486M339 -372Q481 -536 456 -762M386 -512Q376 -578 317 -688'))
  for(const [x,y,a,s] of [[14,-6,7,1],[70,-50,-38,.9],[80,-240,-80,.88],[103,-135,-13,.85],[172,-191,25,.9],[229,-220,-6,.79],[262,-251,-57,.76],[279,-258,8,.8],[301,-415,-83,.8],[334,-355,-24,.88],[380,-496,-66,.81],[392,-520,-10,.73],[419,-656,-25,.7],[450,-701,-11,.6]])
   edge.push(`<use href="#sk-spray" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`)
  wood.push(`<g transform="translate(500 815) scale(${sign} 1)">${edge.join('')}</g>`)
 }
 for(const row of rows){
  for(const p of row){
   for(const q of rows[p.i-1]||[{x:500,y:811}]){
    const mid=(p.y+q.y)/2,s=p.x>q.x?1:-1
    const d=`M${q.x} ${q.y} C${q.x} ${mid-8} ${p.x} ${mid+8} ${p.x} ${p.y}`
    const detail=`M${q.x} ${q.y} C${q.x+36*s} ${mid-36} ${p.x-51*s} ${mid+30} ${p.x} ${p.y}`
    veins.push(`<g class="sk-branch ${p.lit&&q.lit!==false?'lit':''}">${path(d)}${path(detail)}</g>`)
   }
   if(row.length===1)buds.push(`<use href="#sk-spray" transform="translate(${p.x} ${p.y}) scale(${p.side==='right'?-.78:.78} .49) rotate(15)"/>`)
  }
 }
 return `<svg viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
 <defs>${spray}</defs>
 <g class="sk-boughs">${wood.join('')}</g><g class="sk-buds">${buds.join('')}</g>${veins.join('')}</svg>`
}
