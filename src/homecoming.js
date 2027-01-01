import {crowns} from '../shared/purse.js'
import {goods} from '../shared/rules.js'
// What there is to say to somebody who has been away. Only good news and plain
// facts: nothing here is anything to be sorry for.
const list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]||''
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
const span=({hours:h})=>h<1?'less than an hour':h<2?'an hour':h<36?h+' hours':Math.round(h/24)+' days'
export function whileAway(n){
 const out=[`<p>You were away for ${span(n)}. On the lake it was ${n.days<1?'less than a day':n.days===1?'a day':n.days+' days'}.</p>`]
 if(n.others.length)out.push(`<p><b>${list(n.others)}</b> ${n.others.length>1?'have':'has'} been here.</p>`)
 for(const m of n.said||[])out.push(`<p class="said"><b>${esc(m.name)}:</b> ${esc(m.text)}</p>`)
 if(n.built.length)out.push(`<p>New since you left: ${list(n.built.map(b=>(b.n>1?b.n+' × ':'')+b.what+(b.by?' by '+b.by:'')))}.</p>`)
 if(n.folk>0)out.push(`<p>${n.folk===1?'One more person lives':n.folk+' more people live'} on your shores.</p>`)
 for(const l of n.lines)out.push(`<p><i>${l.at}.</i> ${l.text}</p>`)
 const more=Object.entries(n.stock).filter(([k,v])=>v>0&&goods[k]).map(([k,v])=>k==='gold'?'<b>+'+crowns(v)+'</b>':`<b>+${v}</b> ${goods[k].toLowerCase()}`)
 const less=Object.entries(n.stock).filter(([k,v])=>v<0&&goods[k]).map(([k,v])=>k==='gold'?crowns(-v):`${-v} ${goods[k].toLowerCase()}`)
 if(more.length)out.push(`<p>In the store: ${list(more)}.</p>`)
 // Only ever because somebody was here, or something of ours was built.
 if(less.length)out.push(`<p>Used: ${list(less)}.</p>`)
 for(const o of n.stores||[])out.push(`<p><i>${esc(o.name)}.</i> ${o.food} ${o.food===1?'ration':'rations'} for ${o.people===1?'one person':o.people+' people'}.</p>`)
 return out.join('')
}
