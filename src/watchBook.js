import {bribePrice,sealed,watches} from '../shared/justice.js'
import {shores} from '../shared/harbors.js'
import {crowns} from '../shared/purse.js'

export const watchColour=id=>'#'+(watches[id]?.colour??0x99784b).toString(16).padStart(6,'0')
export const stars=n=>n?'<i aria-label="Wanted level '+n+' of 6">'+'★'.repeat(n)+'☆'.repeat(6-n)+'</i>':''
export const hasFines=p=>Object.values(p.justice?.towns||{}).some(t=>t.fine)
export function wayOut(j){
 const t=j.towns?.[j.port]
 if(j.level===6)return sealed(t)?'Burn the book at '+shores[t.region]?.name+' by night':'Take a seal at another watch by night'
 if(t?.word)return 'Ask the watch for a pardon'
 return 'Lie low · '+Math.ceil((t?.cool??480)/60)+' min to lose a star'
}
export function watchPage(g,btn){
 const j=g.p.justice,t=j?.towns?.[j.port],six=j?.level===6
 const actions=[],add=(name,key)=>actions.push(btn(name,'writ-'+key))
 if(!g.walker&&!g.p.mate&&(t?.level||g.p.ship?.shutters))add(g.p.ship.unlit?'Show lights':'Douse lights','dark')
 const entries=Object.entries(j?.towns||{}).filter(([,o])=>o.fine).map(([id,o])=>{
  const name=shores[id]?.name||watches[id]?.name||shores[o.region]?.name
  return '<li style="--dye:'+watchColour(id)+'"><b>'+name+'</b>'+stars(o.level)+'<span>'+crowns(o.fine)+'</span></li>'
 }).join('')
 let advice='Go ashore in the waters marked on the chart.'
 if(t?.fine){
  advice=j.level?wayOut(j):'Old fine · The watch is not looking for you.'
  if(!g.walker)advice+=' · Go ashore to answer the watch.'
  else if(j.level){
   if(six){
    if(!sealed(t))add('Take a copy at another watch','copy')
    else add('Burn the original','burn')
   }else{
    add('Pay '+crowns(t.fine),'pay')
    add('Serve time','surrender')
    add('Bribe a watchman · '+crowns(bribePrice(j)),'bribe')
    if(t.word)add('Claim a pardon','deed')
    add('Burn the page by night','burn')
   }
   if(!sealed(t))add('Take a false name','alias')
   if(j.desk){
    const q=g.walker,d=Math.round(Math.hypot(q.x-j.desk.x,q.z-j.desk.z))
    const dir=['N','NE','E','SE','S','SW','W','NW'][Math.round(Math.atan2(j.desk.x-q.x,q.z-j.desk.z)*4/Math.PI+8)%8]
    advice+=' · Watch post '+d+' m '+dir
   }
  }else add('Pay '+crowns(t.fine),'pay')
 }
 return '<section class="writ"><ul>'+entries+'</ul><p>'+advice+'</p><div>'+actions.join('')+'</div>'+
 '<small>Give quarter to a watch captain or rescue a crew for a pardon. The Shoalwalkers and Redwake enter false names at night.</small></section>'
}
