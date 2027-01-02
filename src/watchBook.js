import {rankOf} from '../shared/orders.js'
import {isNight} from '../shared/talk.js'
import {atOffice,sentence,bribePrice,sealed,watches,territory} from '../shared/justice.js'
import {shores} from '../shared/harbors.js'
import {crowns} from '../shared/purse.js'

export const watchColour=id=>'#'+(watches[id]?.colour??0x99784b).toString(16).padStart(6,'0')
export const stars=n=>n?'<i aria-label="Wanted level '+n+' of 6">'+'★'.repeat(n)+'☆'.repeat(6-n)+'</i>':''
export function wantedTitle(j,label,now){
 if(!(now-j.offenseAt<8)||j.grab)return label
 return j.level===6?'Wanted · Every watch will hunt you':'Wanted · More stars bring more guards'
}
export const shortOfFine=(p,fine)=>'You need '+crowns(fine-p.gold)+' more to pay'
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
   if(atOffice(g.walker,g.townAt?.()))add('Harbour office','office')
   if(six){
    add('Give myself up','surrender')
    if(!sealed(t))add('Take a copy at another watch','copy')
    else add('Burn the original','burn')
   }else{
    add('Pay '+crowns(t.fine),'pay')
    add('Give myself up','surrender')
    add('Bribe · '+crowns(bribePrice(j)),'bribe')
    if(t.word)add('Claim a pardon','deed')
    add('Burn the page by night','burn')
   }
   if(!sealed(t)&&(rankOf(g.p,'redwake')||rankOf(g.p,'shoalwalkers')))add('Take a false name','alias')
   if(j.desk){
    const q=g.walker,d=Math.round(Math.hypot(q.x-j.desk.x,q.z-j.desk.z))
    const dir=['N','NE','E','SE','S','SW','W','NW'][Math.round(Math.atan2(j.desk.x-q.x,q.z-j.desk.z)*4/Math.PI+8)%8]
    advice+=' · Watch post '+d+' m '+dir
   }
  }else add('Pay '+crowns(t.fine),'pay')
 }
 return '<section class="writ"><ul>'+entries+'</ul><p>'+advice+'</p><div>'+actions.join('')+'</div>'+
 '<small>Give quarter to a watch captain or rescue a crew for a pardon. The Shoalwalkers and Redwake enter false names by night. Redwake can also take a warrant to Hem on the Drifting House.</small></section>'
}
// A name on the receipt binds the choice to the page the player read.
// The other hand can still pay a fine while this player weighs the offer.
export function receipt(j,port=j?.port){
 const t=j?.towns?.[port]
 if(t?.fine)return {port,fine:t.fine,level:t.level,last:t.last}
}
export function hearing(g,btn,slip,step){
 const {level,fine,port}=slip,t=g.p.justice.towns[port],six=level===6
 const seal=shores[port]?.name||watches[port]?.name||shores[t.region]?.name
 const cost=bribePrice(slip),seconds=sentence(level)
 const act=(label,op)=>btn(label,'stamp-'+op,'action')
 const choose=(label,op)=>btn(label,'hear-'+op)
 const back=step!=='office'&&step!=='shroud'&&atOffice(g.walker,g.townAt?.())
 const leave=back?choose('Read the docket','office'):btn('Take my papers back','resume','secondary')
 let title,story,choices
 const night=isNight(g.w.time)
 if(step==='office'){
  title='The harbour office'
  story='The docket is still wet. A lead weight holds it down. One corner bears a brown ring the size of the clerk’s cup.'
  if(six)story='Six holes in the margin. Five scraps of red cord. The last cord runs through the seal on the original.'
  choices=(six?'':choose('Slide coins under the cup','bribe')+act('Pay '+crowns(fine),'pay'))+
   choose('Give myself up','surrender')+choose('Call a witness','deed')+
   (rankOf(g.p,'redwake')&&!sealed(t)?choose('Look for the red thread','alias'):'')
 }else if(step==='bribe'){
  title='Under the cup'
  story='The watchman tips the dregs onto the stones. The cup comes down upside down, just short of your hand. There is room underneath for '+crowns(cost)+'. The clerk has turned to the window.'
  choices=act('Hide '+crowns(cost),'bribe')+act('Pay the full '+crowns(fine),'pay')
 }else if(step==='surrender'){
  title='The loose pin'
  story='A watchman shows you how to rest your chin on the lower board. He leaves the iron pin standing proud. A friend could lift it with two fingers.'
  story+=' You keep your gear. '+(six?'The six copies will still be out when you get up.':'When you get up, the debt is paid.')
  choices=act('Take the stocks · '+seconds+' s','surrender')
 }else if(step==='deed'){
  title='A hand in the margin'
  story=t.word?(t.witness==='crew'?'The rescued hands have signed in a column. The last has left a thumbprint. It goes clean through the paper.':'The captain you spared has drawn a line through the charge and signed across both ends. The clerk tries to rub it out. The ink holds.'):
   'The clerk leaves room beneath your name. A captain you spared can sign here. So can a crew you pulled from a wreck.'
  if(six&&t.word){
   story+=' That gets you past the seal. Burn the original at the '+(shores[t.region]?.name||seal)+' watch post after dark.'
   const q=g.walker,d=g.p.justice.desk
   const here=q&&d&&Math.hypot(q.x-d.x,q.z-d.z)<=5&&Math.abs(q.y-d.y)<=3&&territory(q).id===t.region
   choices=night&&here?act('Burn the original','burn'):''
  }else choices=t.word?act('File the pardon','deed'):choose('Serve time instead','surrender')
 }else{
  const hem=step==='shroud'
  title=hem?'A box your length':'Red thread'
  story=hem?'Hem runs the tape from your heel to the crown of your head. She adds two inches for boots. On the lid of an empty box she writes the name from the warrant.':
   'Someone has sewn a red thread into the spine. Pull it and a narrow strip comes loose, with room enough for a different name.'
  if(six)story+=' The other five will believe it. You still have to burn the original at '+seal+' by night.'
  if(!hem&&!night)story+=' The false clerk takes the night watch.'
  choices=hem?act('Let Hem bury my name','shroud'):night?act('Sign a false name','alias'):''
 }
 return {title,html:'<section class="writ hearing"><ul><li style="--dye:'+watchColour(port)+'"><b>'+seal+'</b>'+stars(level)+'<span>'+crowns(fine)+'</span></li></ul><p>'+story+'</p><div>'+choices+leave+'</div></section>'}
}
