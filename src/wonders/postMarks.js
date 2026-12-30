import {sign} from '../backwoods.js'
import {brass,iron} from '../portsMason.js'
import {wonderHeight} from '../../shared/wonders.js'
import {inlandDays,letterConsequence} from '../../shared/wildLetters.js'

const {max,PI}=Math

// Small per-lake visible consequences left behind by the nine letters.
// Driven by w.province.sites.state and w.province.jobs.changes so every player
// sees the same world change and every mark survives a server restart.
export function postMarks(kit){
 const {site:s,ground}=kit,id=s.id
 const part=kit.moving||kit.part

 if(id==='after-you'){
  const span=s.settle.props?.find(p=>p.id==='bridge')
  const by=span?._y??(max(ground(0,8),ground(0,32))+.15)
  const mark=part(b=>{
   // Cedar wheel-chock wedged behind Walter Finch's north wagon wheel.
   const cy=ground(.72,3.45)
   b.box('oak',0xb9824a,.72,cy+.06,3.45,.24,.14,.32)
   b.box('plain',iron,.72,cy+.13,3.45,.26,.02,.18)
   // Shared brass-and-iron tea kettle plus two tin mugs on the sixth plank.
   b.round('plain',0x2c3036,0,by+.15,20,.17,.22,.14,12)
   b.round('brass',brass,0,by+.27,20,.11,.05,.09,10)
   b.beam('plain',iron,[.14,by+.16,20],[.28,by+.25,20],.028)
   b.beam('plain',iron,[-.14,by+.26,20],[.14,by+.26,20],.022)
   for(const [mx,mz] of [[-.32,19.72],[.3,20.28]]){
    b.round('plain',0xdcd5c6,mx,by+.07,mz,.058,.13,.052,10)
    b.box('plain',0x3d6678,mx,by+.13,mz,.118,.018,.118)
   }
  })
  mark.visible=false
  return {update:({g})=>{mark.visible=!!letterConsequence('after-you',g.w)}}
 }

 if(id==='mr-amory'){
  // Waxed brown parcel + folded cream grocery note on the aft thwart of the green skiff.
  const mark=part(b=>{
   b.box('plain',0x9a6d3e,.28,.47,-1.6,.36,.15,.26)
   b.box('plain',0xe8dec3,.28,.47,-1.6,.38,.025,.03)
   b.box('plain',0xe8dec3,.28,.47,-1.6,.03,.025,.28)
   b.box('plain',0xf6eed6,-.18,.41,-1.6,.22,.025,.16)
   b.box('plain',0x543e36,-.18,.425,-1.6,.14,.006,.02)
   b.box('plain',0x543e36,-.18,.425,-1.56,.12,.006,.016)
  },0,-s.y,0)
  mark.visible=false
  return {update:({g})=>{mark.visible=!!letterConsequence('mr-amory',g.w)}}
 }

 if(id==='inland-light'){
  const yBase=ground(2,-.2),ty=wonderHeight(s,s.settle.props.find(p=>p.id==='tower')||{x:0,z:-4})
  const post=part(b=>{
   // Cedar easel post for the daily tally board.
   b.round('oak',0x5b422d,2,yBase-.1,-.2,.08,2.1,.07,8)
   b.box('oak',0x463222,2,yBase+1.55,-.2,1.62,.96,.09)
   // Second warm brass lantern hanging on the left of the lighthouse door.
   b.beam('plain',iron,[-.85,ty+2.58,-.85],[-1.28,ty+2.58,-.42],.045)
   b.round('plain',iron,-1.28,ty+2.42,-.42,.15,.08,.18,10)
   b.round('lit',0xffca6b,-1.28,ty+2.18,-.42,.13,.24,.13,10)
   b.round('brass',brass,-1.28,ty+2.08,-.42,.16,.07,.16,10)
  })
  post.visible=false
  let board=null,shownDays=-1
  const drop=()=>{
   if(!board)return
   kit.root.remove(board)
   board.traverse(o=>{if(o.release)return void o.release();o.geometry?.dispose()})
   board=null
  }
  const rebuild=days=>{
   drop()
   const label=`${days.toLocaleString('en-US')} DAYS\nNO WRECKS`
   board=sign(kit,label,{x:2,y:yBase+1.55,z:-.12,a:.22,w:1.5,h:.84,ink:'#f5efda',wood:['#262b2d','#1a1e20'],font:'700 {}px Georgia, serif',size:.48,border:true})
   shownDays=days
  }
  return {
   update({g}){
    const on=!!letterConsequence('inland-light',g.w)
    post.visible=on
    if(on){
     const d=inlandDays(g.w)
     if(d!==shownDays)rebuild(d)
     if(board)board.visible=true
    }else if(board)board.visible=false
   },
   dispose(){drop()}
  }
 }

 if(id==='miss-pells-school'){
  const y=ground(1.55,-1.32)
  const frame=part(b=>{
   b.box('oak',0x7a4f2d,1.55,y+1.58,-1.32,.88,.96,.08)
  })
  // Framed practice slate with one proud, slightly crooked chalk Q.
  const slate=sign(kit,'',{
   x:1.55,y:y+1.58,z:-1.27,a:0,w:.74,h:.82,
   wood:['#25292c','#191c1f'],border:true,
   draw(ctx,W,H){
    ctx.save()
    ctx.translate(W*.52,H*.49)
    ctx.rotate(-.13)
    ctx.strokeStyle='#f4f0df'
    ctx.lineWidth=14
    ctx.lineCap='round'
    ctx.beginPath()
    ctx.ellipse(0,0,W*.26,H*.29,0,0,PI*2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(W*.07,H*.12)
    ctx.quadraticCurveTo(W*.22,H*.26,W*.31,H*.33)
    ctx.stroke()
    ctx.restore()
   }
  })
  frame.visible=slate.visible=false
  return {
   update({g}){
    const on=!!letterConsequence('miss-pells-school',g.w)
    frame.visible=slate.visible=on
   }
  }
 }

 if(id==='the-hermits'){
  const y=ground(0,4.5)
  const mark=part(b=>{
   // Bright red flannel shirt pinned at midpoint of the shared clothesline (sag y ~ 1.87).
   b.box('plain',0xb82e24,0,y+1.46,4.58,.66,.74,.07)
   b.box('plain',0x8a1e18,0,y+1.46,4.62,.06,.74,.02)
   b.box('plain',0xb82e24,-.44,y+1.66,4.58,.28,.22,.07)
   b.box('plain',0xb82e24,.44,y+1.66,4.58,.28,.22,.07)
   b.box('plain',0x262626,0,y+1.52,4.62,.64,.04,.02)
   b.box('plain',0x262626,0,y+1.3,4.62,.64,.04,.02)
   // Two wooden clothes pegs + tiny gleaming brass bell beside the collar.
   b.box('oak',0xcfa770,-.24,y+1.87,4.58,.04,.1,.04)
   b.box('oak',0xcfa770,.24,y+1.87,4.58,.04,.1,.04)
   b.round('brass',brass,.52,y+1.79,4.56,.09,.15,.04,10)
  })
  mark.visible=false
  return {update:({g})=>{mark.visible=!!letterConsequence('the-hermits',g.w)}}
 }

 if(id==='grand-nipissing'){
  const stair=s.settle.props?.find(p=>p.id==='stair')||{x:0,z:3.5}
  const y=wonderHeight(s,stair)+12
  // Strapped leather valise + brass stand on the open-air fifth suite landing.
  const valise=part(b=>{
   b.box('plain',0x6c3d22,1.65,y+.22,7.3,.74,.44,.32)
   b.box('plain',0x3d2314,1.42,y+.22,7.3,.06,.46,.34)
   b.box('plain',0x3d2314,1.88,y+.22,7.3,.06,.46,.34)
   b.box('brass',brass,1.65,y+.46,7.3,.18,.08,.05)
   b.box('oak',0x583322,1.65,y+.76,6.85,.92,.36,.07)
  })
  const plate=sign(kit,'RESERVED',{x:1.65,y:y+.76,z:6.8,a:PI,w:.84,h:.28,ink:'#241508',wood:['#ecc26b','#c6933c'],font:'700 {}px Cinzel, serif',size:.55,border:true})
  valise.visible=plate.visible=false
  return {
   update({g}){
    const on=!!letterConsequence('grand-nipissing',g.w)
    valise.visible=plate.visible=on
   }
  }
 }

 if(id==='hatch-and-dispatch'){
  const y=ground(0,4.55)
  const post=part(b=>{
   b.round('oak',0x4d3726,0,y-.1,4.55,.075,1.72,.07,8)
   b.box('plain',0x284d6c,-.14,y+1.44,4.55,.28,.34,.08)
   b.box('plain',0x242428,.14,y+1.44,4.55,.28,.34,.08)
   // Third gleaming brass bell-pull squarely between the blue and black doors.
   b.round('brass',brass,0,y+1.16,4.66,.08,.11,.08,10)
   b.beam('plain',iron,[0,y+1.16,4.56],[0,y+1.16,4.66],.025)
  })
  const plaque=sign(kit,'BOTH',{x:0,y:y+1.44,z:4.61,a:0,w:.52,h:.28,ink:'#f6ecd0',wood:['#2a4a63','#202026'],font:'700 {}px Cinzel, serif',size:.62,border:true})
  post.visible=plaque.visible=false
  return {
   update({g}){
    const on=!!letterConsequence('hatch-and-dispatch',g.w)
    post.visible=plaque.visible=on
   }
  }
 }

 if(id==='standing-argument'){
  const y=ground(0,0)
  const mark=part(b=>{
   // Second fresh white chalk string staked diagonally across the disputed cedar stump.
   for(const [sx,sz] of [[-1.15,-1.15],[1.15,1.15]]){
    const gy=ground(sx,sz)
    b.round('oak',0x9a6d3c,sx,gy-.08,sz,.045,.88,.04,6)
   }
   b.beam('plain',0xf7f4ea,[-1.15,y+.62,-1.15],[1.15,y+.62,1.15],.022)
   // Tin RECOUNT flag pole staked beside the stump.
   b.round('plain',iron,.92,ground(.92,.92)-.05,.92,.025,1.65,.025,6)
  })
  const flag=sign(kit,'RECOUNT',{x:1.3,y:ground(.92,.92)+1.4,z:.92,a:.35,w:.76,h:.34,ink:'#2a160c',wood:['#e5be5c','#c49635'],font:'700 {}px Cinzel, serif',size:.56,border:true})
  mark.visible=flag.visible=false
  return {
   update({g}){
    const on=!!letterConsequence('standing-argument',g.w)
    mark.visible=flag.visible=on
   }
  }
 }

 if(id==='half-bridge'){
  const span=s.settle.props?.find(p=>p.id==='span')
  const by=span?._y??(max(ground(0,6),ground(0,21))+.15),w=span?.w||2.2
  // Old plank #40 (middle of bridge at z = 14.1) hides once 4+ players have donated,
  // opening a real gap straight down to the river so the bridge stays unfinished for ever.
  const oldPlank=part(b=>{
   b.box('oak',0x776c5d,0,by-.05,14.1,w,.05,.188)
  })
  // At most 3 fresh pale-pine planks extending off the far river end (1 per player who gives).
  const newPlanks=[0,1,2].map(i=>part(b=>{
   const z=21.12+i*.22
   for(const f of [-1,1])b.beam('oak',0x8a6d4b,[f*(w/2-.15),by-.14,z-.12],[f*(w/2-.15),by-.14,z+.12],.12,.17)
   b.box('oak',0xe4c287,0,by-.05,z,w+.02,.055,.19)
  }))
  // Brass receipt box beside the bridge lantern once Lottie's receipt #412 has been read.
  const ly=ground(1.45,5.6)
  const receiptBox=part(b=>{
   b.round('oak',0x5c422a,1.45,ly-.08,5.6,.07,1.02,.06,8)
   b.box('brass',brass,1.45,ly+1.04,5.6,.34,.22,.24)
   b.box('plain',iron,1.45,ly+1.16,5.6,.18,.025,.04)
  })
  receiptBox.visible=false;for(const p of newPlanks)p.visible=false
  return {
   update({g}){
    const {box,added,missingOld}=letterConsequence('half-bridge',g.w)
    oldPlank.visible=!missingOld
    for(let i=0;i<3;i++)newPlanks[i].visible=i<added
    receiptBox.visible=!!box
   }
  }
 }

 return null
}
