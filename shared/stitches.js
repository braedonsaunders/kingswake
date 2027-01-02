import {ironBank} from './stillPool.js'
import {hasGear} from './equipment.js'
import {rankOf} from './orders.js'

export const blade=p=>['sword','shortsword','longsword','greatsword','knife','boardingaxe','waraxe'].includes(p.tool)?p.tool==='sword'&&p.gear.steel?'steel':p.tool:null
const bindings={
 bite:{name:'Garnet Bite',item:'garnet',price:'1 garnet',hint:'Cuts draw Will'},
 lining:{name:'Winter Lining',item:'moosehide',price:'1 moose hide',hint:'Thaw on dry ground'},
 tide:{name:'Silver Tears',item:'silverOre',price:'1 silver ore',hint:'Quench fire every 90s'}
}
const atBench=p=>rankOf(p,'tidecallers')>=2&&p.travel&&!p.travel.swim&&!p.travel.row&&!p.travel.ride&&Math.hypot(p.travel.x-ironBank.x,p.travel.z-ironBank.z)<6
// Wheel and server derive the same short list. The client can send an
// action and the expected item, never a price, a tier or a target player.
export function stitches(p,t){
 const out=[],add=(id,name,hint,key='',cost=0)=>out.push({id,name,hint,key,cost})
 if(p.relief)add('release','Release Relief','Open your hand')
 else if(p.awakened)add('consent',p.offerHand>t?'Withdraw hand':'Offer hand',p.offerHand>t?'End the offer':'Accept Relief · 20s')
 const k=blade(p),coat=p.worn?.body,shield=p.worn?.shield
 if(atBench(p)){
  const bind=(id,key,picture=key)=>out.push({id,key,picture,...bindings[id]})
  if(k&&hasGear(p,k)&&!p.stitches?.[k])bind('bite',k)
  if(coat&&hasGear(p,coat)&&!p.stitches?.[coat])bind('lining',coat)
  if(p.ship&&!p.shipless){
   if(!p.ship.tideKnot)bind('tide','figurehead','silverOre')
   else out.push({id:'untie',key:'figurehead',picture:'silverOre',name:'Unpick Silver Tears',hint:'Remove binding free'})
  }
  for(const [key,job,type,n,c] of [[shield,'mould','gutter','Rain Gutter',38],['cloak','wash','sleeve','Spare Sleeve',24],[k,'catch','cold','Cold Side',30],[coat,'yards','watch','Short Watch',36]]){
   if(!key||!hasGear(p,key))continue
   if(p.stitches?.[key])add('remove','Unpick '+(bindings[p.stitches[key]]?.name||n),'Remove stitch free',key)
   else if(p.jobs?.done?.['tide.'+job])add(type,'Sew '+n,key==='cloak'?'Hide your light':key===shield?'Shed wet lightning':key===coat?'Brace your coat':'Cool the edge',key,c)
  }
 }
 if(p.worn?.cloak==='cloak'&&p.gear.cloak&&p.stitches?.cloak==='sleeve'&&p.wisp?.until>t){
  if(p.wisp.tucked>t)add('show','Spare Sleeve','Show your light','cloak')
  else add('hide','Spare Sleeve','Hide your light','cloak',9)
 }
 if(shield&&hasGear(p,shield)&&p.stitches?.[shield]==='gutter'&&!(p.gutter?.until>t))add('rim','Rain Gutter','Shed wet lightning',shield,16)
 if(coat&&hasGear(p,coat)&&p.stitches?.[coat]==='watch'&&!(p.braced?.until>t))add('brace','Short Watch','Resist one stagger',coat,18)
 if(k&&hasGear(p,k)&&p.stitches?.[k]==='cold'&&!(p.cold?.until>t))add('cool','Cold Side','Quench next cut',k,12)
 return out
}

export function willingPace(p,now,slow){
 return p.relief?.until>now?p.relief.carry?.5:0:slow
}
