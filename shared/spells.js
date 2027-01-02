import {poolPoint} from './stillPool.js'
// Seconds from first entering the narrows. All seats use the lake clock.
export const firstLight=18,awakening=24
export const wakeAge=(p,t)=>p?.waking==null?-1:t-p.waking
export const stillness=(p,t)=>{
 const age=wakeAge(p,t)
 return Math.max(0,Math.min(1,age/3,(awakening-age)/5))
}
// Distances along the surveyed cut and across it. This is a sight line,
// never a fairway or a change to the bed.
const length=Math.hypot(73,33),c=73/length,s=33/length
export const cutPoint=(u,v)=>({x:-35503+c*u-s*v,z:4879+s*u+c*v})
export function throughCut(q){
 const x=q.x+35503,z=q.z-4879,u=x*c+z*s
 return u>3&&u<73&&Math.abs(z*c-x*s-2)<6
}

import {cloakPower,focusPower} from './ladder.js'
const spell=(name,cost,wind,speed,range,force,colour,sign)=>({name,tier:1,cost,wind,speed,range,force,colour,sign})
export const spells={
 fire:spell('Fire Ball',24,.7,21,39,34,0xff8431,'M12 2 Q18 9 18 15 A6 6 0 1 1 6 15 L7 10 10 13 Z M12 13 L10 18 13 21 15 17 Z'),
 frost:spell('Frost Ball',21,.9,17,33,22,0x85dcff,'M12 2 V22 M3 7 L21 17 M3 17 L21 7 M9 4 L12 7 15 4 M9 20 L12 17 15 20'),
 bolt:spell('Lightning Ball',30,1.1,35,46,41,0x91cdff,'M16 2 L4 14 H11 L8 22 20 9 H13 Z'),
 light:spell('Weak Light',9,.5,11,16,0,0xffdd8f,'M12 1 L14 10 22 12 14 14 12 23 10 14 2 12 10 10 Z M5 5 L6 6 M18 18 L19 19 M5 19 L6 18 M18 6 L19 5'),
 mend:spell('Weak Restoration',26,1.6,8,10,27,0xffb568,'M12 21 V10 M12 16 Q2 15 3 7 Q10 7 12 16 M12 11 Q12 3 21 3 Q21 12 12 11')
}
export const practised=p=>(p.skills?.magic||0)>=75
export function casting(p,key,focus=p.focus){
 const a=spellBook[key],f=focusPower(focus?{tool:focus,gear:p.gear}:p)
 return {focus:f.kind,tier:f.tier,cost:Math.ceil(a.cost*f.thrift),force:Math.round(a.force*f.power*(key==='mend'||a.base==='mend'?1:1+forceGrade(p.skills?.magic)/100)*(1+cloakPower(p).power))}
}
export function flight(f,time){
 const age=Math.min(f.life,Math.max(0,time-f.start)),{pos,v}=f
 return {x:pos.x+age*v.x,y:pos.y+age*v.y,z:pos.z+age*v.z}
}

// These are existing watch positions, not extra spawns.
const teachers={
 'den-cedar':{index:2,key:'bolt',people:'gral'},
 'den-birch':{index:3,key:'frost',people:'elf'},
 'den-crag':{index:1,key:'bolt',people:'elf'},
 'den-ashpit':{index:2,key:'fire',people:'human'}
}
const walker={key:'frost'}
export function casterOf(e){
 if(e.den==='icewight')return walker
 const c=teachers[e.group]
 if(c&&c.index===e.index)return c
}

// The first five remain the Cut's whole gift. A teacher lends just the
// current movement, at the practice ledge, until the lesson is finished.
// A finished lesson leaves a second use for one of the five old gestures.
// Neither a borrowed gesture nor a higher focus buys the teacher's lesson.
function further(base,tier,lesson,name,hint,cost,wind,range,force,sign){
 return {...spell(name,cost,wind,0,range,force,spells[base].colour,sign),tier,base,job:'tide.'+lesson,hint}
}
export const later={
 fork:further('fire',2,'catch','Forked Wick','Throw fire to either side of your aim',34,.8,32,24,'M12 22 V15 L4 8 7 2 9 8 12 10 16 7 18 2 21 9 12 15'),
 road:further('frost',2,'thumb','Rime Road','Aim at calm water to lay stepping stones',38,1,18,0,'M2 20 L8 16 15 19 9 22 Z M9 13 L15 9 22 12 16 15 Z M6 6 L11 2 17 5 12 8 Z'),
 clap:further('bolt',2,'nail','Thunderclap','Interrupt foes all around you',35,.45,6,0,'M3 7 L8 11 3 16 M21 7 L16 11 21 16 M14 2 L10 12 H14 L10 22'),
 trail:further('light',2,'wick','Candlewake','Leave a trail of lamps for friends',22,.6,30,0,'M6 22 Q24 15 12 12 Q1 7 12 2 M3 18 H9 M6 15 V21 M15 6 H21 M18 3 V9'),
 wash:further('mend',2,'stop','Clean Water','Clear poison, bleeding and chill',36,1.2,10,0,'M12 2 Q0 16 12 19 Q24 16 12 2 M2 20 Q9 16 13 20 T22 19'),
 kiln:further('fire',3,'press','Kiln Door','Leave a coal to ambush a pursuer',42,.85,5,44,'M3 21 V10 A9 9 0 0 1 21 10 V21 Z M12 18 Q4 15 11 9 L13 13 15 10 Q19 16 12 18'),
 cuff:further('frost',3,'walkers','White Cuff','Douse fires and slow a fan of foes',39,.66,12,0,'M2 9 L12 21 22 9 M12 3 V17 M5 6 L12 12 19 6 M8 3 L12 7 16 3'),
 rod:further('bolt',3,'mould','Lightning Rod','Catch one hostile spell as Will for 8s',26,.4,0,0,'M4 4 L12 8 20 4 M12 2 V21 M5 21 H19 M6 9 L12 13 18 9'),
 glint:further('light',3,'other','Prospector’s Light','Point towards the nearest gold or silver seam',24,.7,12,0,'M2 12 L10 4 22 12 10 20 Z M10 4 L14 12 10 20 M2 12 H22'),
 share:further('mend',3,'stair','Bread Between','Divide healing among the injured nearby',48,1.4,9,70,'M10 3 Q-4 13 10 21 L8 14 12 9 Z M15 3 Q28 13 14 21 L12 14 16 9 Z')
}
export const forms={
 borrow:{...spell('Borrowed Light',16,.6,0,22,0,0xffda81,'M4 19 V9 A8 8 0 0 1 20 9 V19 Z M9 15 L12 7 15 15 Z'),tier:2,job:'tide.wash',step:0,...poolPoint(-2,4)},
 sound:{...spell('Sounding',12,.5,0,26,0,0x72ecff,'M3 7 Q12 12 21 7 M3 13 Q12 18 21 13 M12 2 V22 M8 18 L12 22 16 18'),job:'tide.wick',step:2,x:-16249,z:-2032},
 ember:{...spell('Banked Ember',18,.52,0,21,0,0xff9854,'M5 17 Q2 12 11 3 Q9 8 14 10 L17 6 Q23 18 13 21 L12 14 9 20 Z'),tier:2,job:'tide.press',step:0,x:-13896,z:-8636},
 hold:{...spell('Holdfast',28,.66,0,21,0,0x91eeff,'M3 15 H21 L16 19 M8 3 V13 M4 7 L12 11 M4 11 L12 7'),tier:2,job:'tide.shoe',step:2,x:-16893,z:-5479},
 hush:{...spell('Hush',23,.53,0,10,0,0xc6b4ef,'M2 15 Q12 -6 22 15 M5 17 Q12 3 19 17 M8 19 H16'),job:'tide.here',step:0,x:-27249,z:2320},
 pin:{...spell('Earth Pin',25,.74,0,22,0,0x9991ff,'M9 2 H15 L12 20 Z M3 20 H21 M6 16 H18'),tier:2,job:'tide.nail',step:2,x:-20511,z:-7411},
 breakwater:{...spell('Breakwater',43,.66,0,14,0,0x95edff,'M2 18 L4 8 8 14 12 3 16 14 20 8 22 18 Q12 22 2 18 Z'),tier:3,job:'tide.walkers',step:2,x:1480,z:5616},
 run:{...spell('Running Stitch',42,.61,0,19,0,0xcaafff,'M2 4 V20 M22 4 V20 M2 12 H8 L11 7 13 17 16 12 H22'),tier:3,job:'tide.reed',step:1,...poolPoint(9,-7)},
 watch:{...spell('Standing Watch',48,.71,0,12,0,0xc9ffdf,'M12 2 V16 M5 9 H19 M3 15 Q12 27 21 15'),tier:3,job:'tide.stair',step:3,x:24204,z:-3290},
 shore:{...spell('Second Shore',32,.76,0,24,0,0xffedbe,'M3 12 H21 M7 9 Q12 -2 17 9 M7 15 Q12 26 17 15'),tier:3,job:'tide.other',step:3,x:-7901,z:10077},
 homeward:{...spell('Homeward',38,.69,0,24,0,0xffb976,'M2 12 L8 6 V10 H16 A5 5 0 1 1 11 15 H8 V18 Z'),tier:3,job:'tide.coat',step:3,x:2639,z:1492},
 unclasp:{...spell('Unclasp',36,.56,0,11,0,0xfbd2a7,'M10 5 H6 Q-1 12 6 19 H10 M14 5 H18 Q25 12 18 19 H14 M14 7 L10 17'),job:'tide.tender',step:3,x:-13600,z:-2404},
 relief:{...spell('Relief',34,1,0,9,0,0xafeccd,'M11 4 A8 8 0 1 0 11 20 M13 4 A8 8 0 1 1 13 20 M6 12 H18'),tier:2,job:'tide.stop',step:2,...poolPoint(0,-3)},
 ...later
}
export const spellBook={...spells,...forms}
export function learned(p,key){
 if(Object.hasOwn(spells,key))return true
 if(!Object.hasOwn(forms,key))return false
 const a=forms[key],q=p.travel,s=p.jobs?.open?.[a.job]?.s
 return !!p.jobs?.done?.[a.job]||!!(!a.base&&q&&(s===a.step||s===a.step+1&&['relief','pin','hush','run'].includes(key))&&Math.hypot(q.x-a.x,q.z-a.z)<9)
}
export const purpose={
 fire:'Aim at a foe or pitch pot. Keep clear of bystanders.',
 frost:'Slow a foe or freeze calm water clear of boats.',
 bolt:'Aim at wet foes or water to chain the bolt.',
 light:'Aim to set a lamp. Look down to carry it.',
 mend:'Aim at a friend to heal them, or look down to heal yourself.',
 borrow:'Aim at a wall or the ground to keep its shadow.',
 sound:'Aim down at water or ice to find a shallow ledge.',
 relief:'Aim at an open grip or a friend using Offer hand.',
 ember:'Aim at dry ground to leave a hot coal.',
 hold:'Aim at fresh ice near a low bank to secure it.',
 hush:'Aim at the ground. Step inside to quiet your feet.',
 pin:'Set a pin on stone to catch Lightning Ball.',
 breakwater:'Aim at water or ice to block one shot.',
 run:'Set Earth Pin first. Aim 1–16 m away to string a tripwire.',
 watch:'Mend yourself first. Aim at dry ground to leave healing.',
 shore:'Take Borrowed Light first. Aim at water from the bank.',
 homeward:'Aim at your Banked Ember to recall it.',
 unclasp:'Aim at a binding or your own tripwire.',
 fork:'Fire either side of your aim. Keep both paths clear of people.',
 kiln:'Stand on dry ground to leave a coal for a pursuer.',
 road:'Aim down at calm water, clear of boats, to lay a path.',
 cuff:'Face a fire or a group of foes to douse or slow them.',
 clap:'Interrupt foes within 6 m, even behind you.',
 rod:'Catch one enemy spell as Will in the next 8 seconds.',
 trail:'Walk to leave up to ten lamps behind you.',
 glint:'Follow the lamps towards the nearest gold or silver seam.',
 wash:'Aim at a friend or look down. Clear bleeding, poison and chill.',
 share:'Divide healing among injured people within 9 m.'
}
// The same pages serve the hand, wand and staff. Never bury a form
// behind another complete copy of the book.
export function spellPages(p){
 const pages=[],taught=Object.keys(forms).filter(k=>!forms[k].base&&learned(p,k))
 pages.push(['Spells I',Object.keys(spells)])
 for(const tier of [2,3]){
  const keys=Object.keys(later).filter(k=>later[k].tier===tier&&learned(p,k))
  if(keys.length)pages.push([tier===2?'Spells II':'Spells III',keys])
 }
 for(let i=0;i<taught.length;i+=7)pages.push(['Tidecallers '+(1+i/7),taught.slice(i,i+7)])
 return pages
}
// Checked on the client before predicting a gesture and again on the lake.
export function castBlock(p,t,fields){
 if(!p.spell)return 'Hold R or LB to choose a spell.'
 if(p.cast?.release>t)return 'Finish casting '+spellBook[p.cast.key].name+' first.'
 if(!learned(p,p.spell))return 'Return to the lesson or choose a spell you know.'
 if(p.nextCast>t)return 'Let your hand settle · '+(p.nextCast-t).toFixed(1)+' s'
 if(p.stagger>t)return 'Get your balance back before casting.'
 if(p.reload)return 'Finish reloading first.'
 if(p.doing)return 'Finish your work before casting.'
 if(p.resting)return 'Stand up before casting.'
 if(p.travel?.swim)return 'Find your footing before casting.'
 if(p.travel?.rung)return 'Come off the ladder to cast.'
 if(p.guard&&p.focus==='staff'&&p.gear?.staff&&!practised(p))return 'Lower your shield to take the staff.'
 // Missing ingredients are knowable before aiming. Do not spend Will
 // on a gesture which cannot work, even if a wall also blocks the ray.
 if(p.spell==='run'&&!(p.earthPin?.until>t))return 'Set an Earth Pin nearby first.'
 if(p.spell==='watch'&&!p.heal?.left&&!(p.surplus?.until>t&&p.surplus.left))return 'Cast Weak Restoration on yourself first.'
 if(p.spell==='shore'&&!(p.outline?.until>t&&p.outline.trace?.length))return 'Take a shadow with Borrowed Light first.'
 if(p.spell==='homeward'&&fields&&!fields.some(f=>f.by===p.id&&f.spell==='ember'&&f.until>t))return 'Bank an ember there first.'
 if(p.spell==='relief'&&p.relief)return 'Release Relief on the wheel before taking another hand.'
}
export const grades=[25,75,150]
const forceGrade=n=>grades.filter(x=>n>=x).length*10
export function forceLine(n){
 const next=grades.find(x=>x>n)
 return '+'+forceGrade(n)+'% force'+(next?' · Next '+next:'')
}
