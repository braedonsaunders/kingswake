import {ledgerBook} from '../../shared/wonders.js'

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const row=(left,right)=>`<div style="display:flex;justify-content:space-between;gap:16px;align-items:baseline;text-align:left;padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.12)"><b style="flex-shrink:0;white-space:nowrap">${left}</b><span style="text-align:right">${right}</span></div>`

// Shared seasonal ledgers: Charron Boil-Book (days 26-33), Pike Rapids Smelt
// Board (days 46-53), McLennan Cider Keg Tally (days 98-105), and Goose Island
// Wharf Tally (days 112-119). Never free text; smelt and cider are earned
// strictly by dipping the river net or heaving the cider press.
export function openLedger(g,site,mark,api,chosen){
 const kind=mark.doing?.book,book=ledgerBook(kind,g.w)
 if(!book)return
 const {spec,open}=book
 let count=chosen??book.entries.find(e=>e.id===g.p?.id)?.count??spec.start??50
 let keepFocus=''
 function draw(){
  const cur=ledgerBook(kind,g.w)
  const list=cur.entries.length?cur.entries:cur.prevEntries
  let rows=''
  if(kind==='ice'){
    const sorted=[...list].sort((a,b)=>(b.bestLb||0)-(a.bestLb||0))
    const totalLb=sorted.reduce((sum,e)=>sum+(e.totalLb||e.bestLb||0),0)
    if(sorted.length){
     rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${e.bestLb} lb cake (${e.totalLb||e.bestLb} lb cut)`)).join('')
    }else{
     rows=row(esc(spec.fallback.name),`${spec.fallback.bestLb} lb cake (${spec.fallback.totalLb} lb cut)`)
    }
    const lead=open
     ?`Winter Ice-Harvest. Walk out on the Portage Landing jetty, watch the sawn canal for thick clear heart-ice cakes, and heave the iron tongs. Packed into the icehouse so far: ${(totalLb/2000).toFixed(2)} tons.`
     :'The Trout Lake ice canal is long melted and the sawdust loft is sealed for summer. Last winter’s heaviest cakes stay chalked on the tally board.'
    const winLine=!open&&cur.lastWinner?`<p><i>Last winter’s harvest: ${(cur.lastWinner.totalLb/2000).toFixed(2)} tons cut, topped by <b>${esc(cur.lastWinner.name)}</b> (${cur.lastWinner.bestLb} lb cake).</i></p>`:''
    api.dialog('ledger')
    api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div><div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`,site.name,true)
   }else if(kind==='berry'){
    const sorted=[...list].sort((a,b)=>(b.bestQt||0)-(a.bestQt||0))
    const totalQt=Math.round(sorted.reduce((sum,e)=>sum+(e.totalQt||e.bestQt||0),0)*10)/10
    if(sorted.length){
     rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${Number(e.bestQt).toFixed(1)} qt pail (${Number(e.totalQt||e.bestQt).toFixed(1)} qt total)`)).join('')
    }else{
     rows=row(esc(spec.fallback.name),`${spec.fallback.bestQt.toFixed(1)} qt pail (${spec.fallback.totalQt.toFixed(1)} qt total)`)
    }
    const lead=open
     ?`August Blueberry Picnic. Scout the four granite ledges around the knob, pick where the dusty-blue clusters hang heaviest (up to 4 picks per pail), then weigh in on the rangers’ brass steelyard. Summit kettle total: ${totalQt.toFixed(1)} qt.`
     :'The picnic blanket is folded and the lowbush twigs are stripped bare by migrating birds. Last August’s heaviest lard pails stay chalked on the summit board.'
    const winLine=!open&&cur.lastWinner?`<p><i>Last August’s picnic: ${Number(cur.lastWinner.totalQt).toFixed(1)} qt tipped into the kettle, led by <b>${esc(cur.lastWinner.name)}</b> (${Number(cur.lastWinner.bestQt).toFixed(1)} qt pail).</i></p>`:''
    api.dialog('ledger')
    api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div><div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`,site.name,true)
   }else if(kind==='boil'){
   const sorted=[...list].sort((a,b)=>b.score-a.score)
   if(sorted.length){
    rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,esc(spec.boasts[e.pick]?.text||''))).join('')
   }else{
    rows=row(esc(spec.fallback.name),esc(spec.fallback.text))
   }
   const lead=open
    ?'March Sugar-Boil. Pick your yield claim for the shared ledger. Every visitor on the lake sees what you enter.'
    :'The evaporator is cold and stacked in the rafters. Last March’s boil-book still hangs by the post.'
   const winLine=!open&&cur.lastWinner?`<p><i>Last spring’s crown: <b>${esc(cur.lastWinner.name)}</b> with “${esc(cur.lastWinner.text)}”.</i></p>`:''
   const mine=cur.entries.find(e=>e.id===g.p?.id)
   const picks=open?`<div class="replies" style="gap:5px">${spec.boasts.map((b,i)=>`<button class="secondary${mine?.pick===i?' step':''}" style="padding:7px 11px" data-pick="${i}"><span>${esc(b.text)}</span></button>`).join('')}<button class="secondary leave" style="padding:7px 11px" data-close="1">Close the book</button></div>`
    :`<div class="replies"><button class="secondary leave" data-close="1">Close the book</button></div>`
   api.dialog('ledger')
   api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div>${picks}`,site.name,true)
  }else if(kind==='smelt'){
   const sorted=[...list].sort((a,b)=>b.count-a.count)
   if(sorted.length){
    rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${e.count} smelt (best dip)`)).join('')
   }else{
    rows=row(esc(spec.fallback.name),`${spec.fallback.count} smelt (one heave)`)
   }
   const lead=open
    ?'April Smelt Run. Walk out to the lantern poles on the river jetty, watch the golden pool for the silver flash, and dip the willow net. Your biggest single haul goes straight onto this board.'
    :'Only charred lantern stakes remain by the jetty head. Last April’s biggest dip-net hauls are still chalked on the plank.'
   const winLine=!open&&cur.lastWinner?`<p><i>Last April’s top dip: <b>${esc(cur.lastWinner.name)}</b> with ${cur.lastWinner.count} smelt in one hoop.</i></p>`:''
   api.dialog('ledger')
   api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div><div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`,site.name,true)
  }else if(kind==='cider'){
   const sorted=[...list].sort((a,b)=>(b.jugs||0)-(a.jugs||0))
   const total=sorted.reduce((sum,e)=>sum+(e.jugs||0),0)
   if(sorted.length){
    rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${e.jugs} ${e.jugs===1?'jug':'jugs'} pressed`)).join('')
   }else{
    rows=row(esc(spec.fallback.name),`${spec.fallback.jugs} jugs pressed`)
   }
   const lead=open
    ?`September Cider Pressing. Step up to the oak screw-press in the yard and heave the capstan bar (four turns fill one jug). Clearing total so far: ${total} ${total===1?'jug':'jugs'}.`
    :'The oak press is scrubbed and stowed in the cedar barn. Last September’s cider keg tally still hangs by the yard post.'
   const winLine=!open&&cur.lastWinner?`<p><i>Last autumn’s pressing: ${cur.lastWinner.totalJugs} jugs in all, led by <b>${esc(cur.lastWinner.name)}</b> (${cur.lastWinner.jugs}).</i></p>`:''
   api.dialog('ledger')
   api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div><div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`,site.name,true)
  }else if(kind==='social'){
    const sorted=[...list].sort((a,b)=>(b.bestLb||0)-(a.bestLb||0))
    const totalLb=Math.round(sorted.reduce((sum,e)=>sum+(e.totalLb||e.bestLb||0),0)*10)/10
    const totalWon=sorted.reduce((sum,e)=>sum+(e.won||1),0)
    if(sorted.length){
     rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${Number(e.bestLb).toFixed(1)} lb hamper (${e.won||1} won)`)).join('')
    }else{
     rows=row(esc(spec.fallback.name),`${spec.fallback.bestLb.toFixed(1)} lb hamper (${spec.fallback.won} won)`)
    }
    const lead=open
     ?`June Parish Box Social. Watch each ribbon-tied hamper hang from the brass spring-balance under the bunting arch, heft it to feel for honest pie or Barnabe’s hay decoy, then raise your hand to bid before the gavel falls. Parish tally: ${totalWon} ${totalWon===1?'hamper':'hampers'} (${totalLb.toFixed(1)} lb).`
     :'The bunting ribbons are folded into the vestry chest and the sawhorse table is back in the horse shed. Last June’s heaviest supper hampers stay chalked on the parish board.'
    const winLine=!open&&cur.lastWinner?`<p><i>Last June’s box social: ${cur.lastWinner.totalWon} hampers (${Number(cur.lastWinner.totalLb).toFixed(1)} lb), led by <b>${esc(cur.lastWinner.name)}</b> (${Number(cur.lastWinner.bestLb).toFixed(1)} lb).</i></p>`:''
    api.dialog('ledger')
    api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div><div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`,site.name,true)
   }else if(kind==='lantern'){
    const sorted=[...list].sort((a,b)=>(b.bestScore||0)-(a.bestScore||0)||(b.rounds||0)-(a.rounds||0))
    const totalRounds=sorted.reduce((sum,e)=>sum+(e.rounds||1),0)
    if(sorted.length){
     rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${e.bestScore}/15 resonance (${e.rounds||1} ${(e.rounds||1)===1?'round':'rounds'})`)).join('')
    }else{
     rows=row(esc(spec.fallback.name),`${spec.fallback.bestScore}/15 resonance (${spec.fallback.rounds} rounds)`)
    }
    const lead=open
     ?`December First-Ice Lantern Promenade. Follow the spruce boughs along the Harrow Cove shore and light all five frozen-shell lanterns. Pause when the black ice booms; catch the golden singing hum for full resonance. Completed cove circuits: ${totalRounds}.`
     :'The frozen lantern shells melted back into Harrow Cove in April. Last December’s quietest walks stay inked on the Lantern Roll.'
    const winLine=!open&&cur.lastWinner?`<p><i>Last winter’s promenade: ${cur.lastWinner.totalRounds} cove circuits, led by <b>${esc(cur.lastWinner.name)}</b> (${cur.lastWinner.bestScore}/15 resonance).</i></p>`:''
    api.dialog('ledger')
    api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div><div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`,site.name,true)
   }else{
   const sorted=[...list].sort((a,b)=>b.count-a.count)
   const tobias=row('Tobias Lindholm','47 (crossed out) 62 (crossed out) 58?')
   rows=sorted.map((e,i)=>row(`${i+1}. ${esc(e.name)}`,`${e.count} geese`)).join('')+tobias
   const lead=open
    ?'October Goose Watch. Start the watch at the spyglass, count all five skeins overhead, and chalk your total on the wharf board. Closest wins; ties go to whoever chalked first.'
    :'The autumn skeins have gone south. Last October’s wharf tally is still chalked under the eaves.'
   const winLine=!open&&cur.lastWinner?`<p><i>Last October’s winning tally: <b>${esc(cur.lastWinner.name)}</b> (${cur.lastWinner.count} geese; true flight ${cur.lastWinner.target}).</i></p>`:''
   const pill='style="width:auto;min-width:56px;flex:0 0 auto;padding:7px 13px;text-align:center"'
   const controls=open
    ?`<div class="replies" style="gap:8px">
      <div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin:2px 0">
       <button class="secondary" ${pill} data-step="-10">-10</button>
       <button class="secondary" ${pill} data-step="-1">-1</button>
       <strong style="min-width:116px;text-align:center;font-size:19px" aria-live="polite">${count} geese</strong>
       <button class="secondary" ${pill} data-step="1">+1</button>
       <button class="secondary" ${pill} data-step="10">+10</button>
      </div>
      <button class="action" data-submit="1">Chalk ${count} geese on the board</button>
      <button class="secondary leave" data-close="1">Step back</button>
     </div>`
    :`<div class="replies"><button class="secondary leave" data-close="1">Step back</button></div>`
   api.dialog('ledger')
   api.modal(spec.title,`<div class="letter"><p>${lead}</p><div class="slate" style="padding:8px 14px">${rows}</div>${winLine}</div>${controls}`,site.name,true)
  }
  const dlg=document.getElementById('dialog'),panel=dlg?.querySelector('.replies')
  if(!panel)return
  if(keepFocus){
   const el=dlg.querySelector(keepFocus)
   if(el)el.focus({preventScroll:true})
   keepFocus=''
  }
  const stepBy=(delta,sel='')=>{
   count=Math.max(spec.min,Math.min(spec.max,count+delta))
   keepFocus=sel
   g.sound?.play('page',.3)
   draw()
  }
  dlg.onkeydown=kind==='goose'&&open?e=>{
   if(!dlg.contains(panel)){dlg.onkeydown=null;return}
   if(e.key==='ArrowLeft'){e.preventDefault();stepBy(e.shiftKey?-10:-1)}
   else if(e.key==='ArrowRight'){e.preventDefault();stepBy(e.shiftKey?10:1)}
   else if(e.key==='ArrowDown'){e.preventDefault();stepBy(-10)}
   else if(e.key==='ArrowUp'){e.preventDefault();stepBy(10)}
  }:null
  panel.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.close){dlg.onkeydown=null;api.resume();return}
   if(b.dataset.pick!=null){
    const pick=+b.dataset.pick
    api.send('site',{site:site.id,mark:mark.id,pick})
    g.sound?.play('page',.6)
    setTimeout(()=>{if(g.mode==='dialog'&&dlg.contains(b))draw()},260)
    return
   }
   if(b.dataset.step!=null){
    stepBy(Number(b.dataset.step),`button[data-step="${b.dataset.step}"]`)
    return
   }
   if(b.dataset.submit){
    api.send('site',{site:site.id,mark:mark.id,count})
    g.sound?.play('goose',.6)
    setTimeout(()=>{if(g.mode==='dialog'&&dlg.contains(b))draw()},260)
   }
  }
 }
 g.sound?.play('page',.5)
 draw()
}
