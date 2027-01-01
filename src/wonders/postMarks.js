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
   b.box('oak',0xc68e50,.72,cy+.01,3.45,.28,.16,.36)
   b.box('plain',iron,.72,cy+.17,3.45,.3,.025,.2)
   // Wooden tea tray, squat iron-and-brass kettle, and two enamel mugs on the sixth plank.
   b.box('oak',0x724929,0,by+.005,20,.78,.035,.54)
   b.box('oak',0x58361c,0,by+.04,19.75,.78,.025,.04)
   b.box('oak',0x58361c,0,by+.04,20.25,.78,.025,.04)
   b.box('oak',0x58361c,-.37,by+.04,20,.04,.025,.54)
   b.box('oak',0x58361c,.37,by+.04,20,.04,.025,.54)
   // Kettle body seated cleanly on tray (by + 0.04).
   b.round('plain',0x252a30,0,by+.04,20,.18,.16,.12,14)
   b.round('brass',brass,0,by+.2,20,.115,.035,.09,12)
   b.round('brass',brass,0,by+.235,20,.038,.038,.038,8)
   // Angled pouring spout and arched overhead bail handle.
   b.beam('plain',iron,[.12,by+.1,20],[.29,by+.21,20],.034)
   b.beam('plain',iron,[-.14,by+.18,20],[-.12,by+.31,20],.022)
   b.beam('plain',iron,[.14,by+.18,20],[.12,by+.31,20],.022)
   b.beam('plain',iron,[-.12,by+.31,20],[.12,by+.31,20],.024)
   // Two cream ceramic mugs with blue bands seated on the tray.
   for(const [mx,mz] of [[-.25,19.86],[.25,20.14]]){
    b.round('plain',0xf4efe2,mx,by+.04,mz,.062,.12,.058,10)
    b.round('plain',0x2d5e7a,mx,by+.14,mz,.063,.02,.063,10)
   }
  })
  mark.visible=false
  return {update:({g})=>{mark.visible=!!letterConsequence('after-you',g.w)}}
 }

 if(id==='mr-amory'){
  // Waxed brown parcel tied with white twine + red wax seal + folded grocery note on the aft thwart.
  const mark=part(b=>{
   // Aft thwart top is at y = 0.393.
   b.box('plain',0xb48048,.28,.393,-1.6,.42,.16,.3)
   // White twine wrapping top and vertical sides.
   b.box('plain',0xf7f2e2,.28,.553,-1.6,.43,.014,.032)
   b.box('plain',0xf7f2e2,.28,.553,-1.6,.032,.014,.31)
   b.box('plain',0xf7f2e2,.28,.393,-1.6,.435,.168,.026)
   b.box('plain',0xf7f2e2,.28,.393,-1.6,.026,.168,.315)
   // Red wax seal squarely on top of the twine crossing.
   b.round('plain',0xc42822,.28,.567,-1.6,.048,.016,.048,10)
   // Folded cream grocery note with three dark ink lines beside the parcel.
   b.box('plain',0xfcf5e2,-.24,.395,-1.6,.32,.016,.24)
   b.box('plain',0x3d2c26,-.24,.412,-1.65,.22,.007,.018)
   b.box('plain',0x3d2c26,-.24,.412,-1.6,.19,.007,.018)
   b.box('plain',0x3d2c26,-.24,.412,-1.55,.21,.007,.018)
  },0,-s.y,0)
  mark.visible=false
  return {update:({g})=>{mark.visible=!!letterConsequence('mr-amory',g.w)}}
 }

 if(id==='inland-light'){
  const yBase=ground(1.9,-.1),ty=wonderHeight(s,s.settle.props.find(p=>p.id==='tower')||{x:0,z:-4})
  const post=part(b=>{
   // Cedar post rising cleanly into the bottom of the daily tally board (board bottom at yBase + 1.12).
   b.round('oak',0x5b422d,1.9,yBase-.1,-.1,.085,1.28,.075,8)
   // Second warm brass lantern hanging on the left of the lighthouse door.
   b.beam('plain',iron,[-.82,ty+2.58,-.82],[-1.32,ty+2.58,-.35],.05)
   b.round('plain',iron,-1.32,ty+2.42,-.35,.18,.09,.2,10)
   b.round('lit',0xffcf72,-1.32,ty+2.15,-.35,.16,.28,.16,10)
   b.round('brass',brass,-1.32,ty+2.02,-.35,.19,.08,.19,10)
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
   board=sign(kit,label,{x:1.9,y:yBase+1.55,z:-.05,a:-.14,w:1.54,h:.86,ink:'#f7f1dc',wood:['#23282b','#171b1d'],font:'700 {}px Georgia, serif',size:.48,border:true})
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
  const y=ground(1.32,.62)
  const frame=part(b=>{
   // Cedar easel post stopping cleanly under Anselme's framed practice slate (slate bottom at y + 0.80).
   b.round('oak',0x5c3e26,1.32,y-.08,.62,.075,.94,.065,8)
  })
  // Framed practice slate with one proud, slightly crooked chalk Q.
  const slate=sign(kit,'',{
   x:1.32,y:y+1.26,z:.64,a:-.12,w:.82,h:.92,
   wood:['#23282b','#171a1d'],border:true,
   draw(ctx,W,H){
    ctx.save()
    ctx.translate(W*.5,H*.48)
    ctx.rotate(-.14)
    ctx.strokeStyle='#f7f3e4'
    ctx.lineWidth=16
    ctx.lineCap='round'
    ctx.beginPath()
    ctx.ellipse(0,0,W*.27,H*.3,0,0,PI*2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(W*.07,H*.11)
    ctx.quadraticCurveTo(W*.24,H*.27,W*.33,H*.35)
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
   // Bright crimson flannel shirt hanging DOWN from the clothesline midpoint (rope at y + 1.87).
   b.box('plain',0xc9261c,0,y+1.03,4.66,.74,.82,.07)
   // Vertical dark-red placket and tiny cream buttons.
   b.box('plain',0x7a140f,0,y+1.03,4.7,.07,.82,.02)
   for(const by of [1.22,1.42,1.62])b.box('plain',0xf4eee0,0,y+by,4.715,.035,.035,.012)
   // Dark charcoal horizontal plaid bands squarely across the torso.
   b.box('plain',0x1c1c1e,0,y+1.56,4.7,.74,.055,.018)
   b.box('plain',0x1c1c1e,0,y+1.26,4.7,.74,.055,.018)
   // Open cream collar at the top neckline.
   b.box('plain',0xe8dec8,0,y+1.79,4.69,.24,.07,.04)
   // Outstretched flannel sleeves sloping cleanly down from the shoulders.
   b.beam('plain',0xc9261c,[-.34,y+1.74,4.66],[-.68,y+1.44,4.66],.21,.07)
   b.beam('plain',0xc9261c,[.34,y+1.74,4.66],[.68,y+1.44,4.66],.21,.07)
   // Two pale wooden clothes pegs pinching the shoulders onto the rope.
   b.box('oak',0xe2bc84,-.26,y+1.82,4.66,.05,.13,.055)
   b.box('oak',0xe2bc84,.26,y+1.82,4.66,.05,.13,.055)
   // Tiny gleaming brass bell hanging on a white cord beside the right collar.
   b.beam('plain',0xf4eee0,[.46,y+1.87,4.66],[.46,y+1.74,4.66],.018)
   b.round('brass',brass,.46,y+1.56,4.66,.12,.18,.045,10)
  })
  mark.visible=false
  return {update:({g})=>{mark.visible=!!letterConsequence('the-hermits',g.w)}}
 }

 if(id==='grand-nipissing'){
  const stair=s.settle.props?.find(p=>p.id==='stair')||{x:0,z:3.5}
  const y=wonderHeight(s,stair)+12
  // Strapped leather valise resting directly on the red carpet (y + 0.01) + brass stand beside the bench.
  const valise=part(b=>{
   b.box('plain',0x6c3d22,1.5,y+.01,7.55,.86,.46,.38)
   b.box('plain',0x361d0f,1.22,y+.01,7.55,.07,.48,.4)
   b.box('plain',0x361d0f,1.78,y+.01,7.55,.07,.48,.4)
   b.box('brass',brass,1.5,y+.47,7.55,.24,.09,.06)
   b.round('brass',brass,1.5,y+.01,7.02,.045,.66,.045,8)
  })
  const plate=sign(kit,'RESERVED',{x:1.5,y:y+.82,z:7.02,a:PI,w:.9,h:.32,ink:'#241508',wood:['#f0c970','#c8963c'],font:'700 {}px Cinzel, serif',size:.55,border:true})
  valise.visible=plate.visible=false
  return {
   update({g}){
    const on=!!letterConsequence('grand-nipissing',g.w)
    valise.visible=plate.visible=on
   }
  }
 }

 if(id==='hatch-and-dispatch'){
  const y=ground(-1.45,3.75)
  const post=part(b=>{
   // Split blue/black bell-pull post standing cleanly beside the porch steps (clear of the door).
   b.round('oak',0x4d3726,-1.45,y-.1,3.75,.085,1.44,.08,8)
   // Blue and black painted backing tabs flanking the BOTH plaque cleanly at plaque height (y + 1.32..1.72).
   b.box('plain',0x25537a,-1.76,y+1.32,3.75,.22,.4,.07)
   b.box('plain',0x1c1d21,-1.14,y+1.32,3.75,.22,.4,.07)
   // Gleaming third brass bell-pull knob mounted cleanly below the BOTH plaque.
   b.round('brass',brass,-1.45,y+1.12,3.92,.09,.12,.09,10)
   b.beam('plain',iron,[-1.45,y+1.18,3.76],[-1.45,y+1.18,3.92],.03)
  })
  const plaque=sign(kit,'BOTH',{x:-1.45,y:y+1.52,z:3.8,a:0,w:.72,h:.36,ink:'#f8f0d8',wood:['#255074','#1e2026'],font:'700 {}px Cinzel, serif',size:.62,border:true})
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
   for(const [sx,sz] of [[-1.25,-1.25],[1.25,1.25]]){
    const gy=ground(sx,sz)
    b.round('oak',0xb37f45,sx,gy-.08,sz,.055,.94,.05,6)
   }
   b.beam('plain',0xfbf8ef,[-1.25,y+.66,-1.25],[1.25,y+.66,1.25],.034)
   // Tall iron pole for the copper RECOUNT flag staked beside the stump.
   b.round('plain',iron,.95,ground(.95,.95)-.05,.95,.03,1.82,.03,6)
  })
  const flag=sign(kit,'RECOUNT',{x:1.38,y:ground(.95,.95)+1.52,z:.95,a:.28,w:.88,h:.38,ink:'#241208',wood:['#eec664','#c89936'],font:'700 {}px Cinzel, serif',size:.56,border:true})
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
  // Old plank #40 (middle of bridge at z = 14.1) matches peeled cedar before, and hides once 4+
  // players donate, opening a real gap straight down to the river so the bridge stays unfinished.
  const oldPlank=part(b=>{
   b.box('oak',0xa88255,0,by-.05,14.1,w,.05,.188)
  })
  // At most 3 fresh blonde-pine planks extending off the far river end (1 per player who gives).
  const newPlanks=[0,1,2].map(i=>part(b=>{
   const z=21.12+i*.22
   for(const f of [-1,1])b.beam('oak',0xc29e65,[f*(w/2-.15),by-.14,z-.12],[f*(w/2-.15),by-.14,z+.12],.12,.17)
   b.box('oak',0xf8e3aa,0,by-.05,z,w+.04,.06,.19)
  }))
  // Brass receipt box beside the bridge lantern once Lottie's receipt #412 has been read.
  const ly=ground(1.55,6.2)
  const receiptBox=part(b=>{
   b.round('oak',0x5c422a,1.55,ly-.08,6.2,.08,1.12,.07,8)
   b.box('brass',brass,1.55,ly+1.04,6.2,.44,.28,.32)
   b.box('plain',iron,1.55,ly+1.32,6.2,.24,.03,.05)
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
