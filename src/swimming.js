// Both shores use the same stroke, fatigue and buoyancy. Depth is the
// distance below a surface swimmer's resting pose, in metres.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const approach=(x,target,rate,dt)=>target+(x-target)*Math.exp(-rate*dt)
const resting=()=>({active:false,pace:0,phase:0,air:20,energy:1,depth:0,vertical:0,submerged:false})
export function swimSpeed(g,q,input,dt){
 const s=g.swimmer??=resting()
 if(!s.active){
  Object.assign(s,resting(),{active:true,entered:g.clock,depth:q.depth||0})
  g.sound?.play('splash',.88)
  g.aim=g.p.guard=g.dodgeKey=false;g.swing=0
 }
 const moving=Math.min(1,Math.hypot(input.right,input.fwd))
 if(s.energy<.015)s.tired=true
 if(s.energy>.38)s.tired=false
 s.sprint=!!(moving&&input.run&&!s.tired&&!s.recover)
 s.energy=clamp(s.energy+dt*(s.sprint?-.125:.135),0,1)
 s.pace=approach(s.pace,moving,5,dt)
 s.forward=input.fwd;s.strafe=input.right
 const phase=s.phase
 s.phase=(phase+dt*(.45+s.pace*(s.sprint?.85:.47)))%1
 if(s.pace>.28&&!s.submerged){
  if(phase<.27&&s.phase>=.27)g.sound?.play('splash',s.sprint?.4:.26,-.26)
  if(s.sprint&&phase<.77&&s.phase>=.77)g.sound?.play('splash',.33,.26)
 }
 const kick=Math.cos(Math.PI*2*(s.phase-.13)*(s.sprint?2:1))
 return (s.sprint?3.94:2.48)*(1+.18*kick)*(input.fwd<0?.72:1)*(g.p.perks?.sailor?1.45:1)
}
export function swimDepth(g,q,input,dt,floor){
 const s=g.swimmer
 if(!s?.active)return
 // Pond water is brown and shallow. Nobody dives in it.
 const level=q.pool||0,max=level?0:Math.max(0,Math.min(10,-.59-floor))
 s.floor=max
 const reserve=1+s.depth/2.65
 if(s.submerged&&s.air<reserve)s.recover=true
 if(!s.submerged&&s.air>6)s.recover=false
 s.diving=!!(input.dive&&!input.jump&&!s.recover)
 s.rising=!!(input.jump||s.recover)
 const speed=s.rising?-3.55:s.diving?2.48:s.depth<.61?-.91:-.09
 s.vertical=approach(s.vertical,speed,6.5,dt)
 s.depth=q.depth=clamp(s.depth+s.vertical*dt,0,max)
 q.y=level-.59-s.depth;s.pond=!!level
 if(s.depth===0||s.depth===max)s.vertical=0
 const was=s.submerged
 const wave=Math.sin(2*Math.PI*s.phase)
 const bob=(.042+.032*s.pace)*wave*Math.max(0,1-s.depth*4)
 s.eye=.42+bob-s.depth
 s.roll=Math.sin(s.phase*Math.PI*2)*s.pace*(s.sprint?.035:.014)
 s.submerged=s.eye<0
 if(was!==s.submerged)g.sound?.play(was?'splash':'plop',.67)
 s.air=clamp(s.air+dt*(s.submerged?(s.sprint?-1.47:-1):5),0,20)
 if(s.air<5&&s.submerged&&g.clock>(s.warn||0)){
  s.warn=g.clock+1.4;g.sound?.play('plop',.58)
 }
}
export function leaveWater(g,q){
 const s=g.swimmer
 if(s?.active){
  if(g.clock-s.entered>.4)g.sound?.play('splash',.42)
  Object.assign(s,resting(),{tired:false,recover:false})
 }
 if(q){q.depth=q.pool=0;q.swim=false}
 g.swim=false
}
export function swimPrompt(g){
 const s=g.swimmer
 if(!s?.active)return ''
 const site=g.diveFind?.()
 if(site)return '<kbd>E</kbd> '+site.label
 if(s.recover)return s.submerged?'Out of breath  ·  Surfacing':'Catch your breath'
 if(s.pond)return s.sprint?'':'<kbd>Shift</kbd> Swim faster'
 if(s.diving&&s.floor<.55)return 'Shallows  ·  Swim farther out to dive'
 if(s.submerged)return '<kbd>Space</kbd> Surface &nbsp; · &nbsp; <kbd>X</kbd> Dive'
 return '<kbd>X</kbd> Hold to dive &nbsp; · &nbsp; <kbd>Shift</kbd> Swim faster'+(!g.walker?' &nbsp; · &nbsp; <kbd>E</kbd> Skiff':'')
}
export function waterHUD(g){
 const s=g.swimmer,el=document.getElementById('swimming')
 el.hidden=!s?.active
 if(el.hidden)return
 const air=s.submerged||s.recover||s.air<19
 el.classList.toggle('low',air&&s.air<6)
 el.classList.toggle('submerged',s.submerged)
 el.style.setProperty('--level',Math.round((air?s.air/20:s.energy)*100)+'%')
 const label=air?'Breath  ·  '+Math.ceil(s.air)+' s':s.tired?'Resting':s.sprint?'Fast swim':'Swimming'
 const value=s.submerged?(s.depth-.42).toFixed(1)+' m':label
 const text=air?label+(s.submerged?'   /   '+value:''):value
 if(el.firstChild.textContent!==text)el.firstChild.textContent=text
}
