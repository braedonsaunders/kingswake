// Cut-paper night scenes. Seeded by story so the same page always has the
// same coastline, boats and sky, even after a reload or on another machine.
import {seeded} from '../shared/rules.js'

const palette={
 Mystery:['#30596a','#d5a569','#ffedb7'],
 Survival:['#275a51','#cb9454','#ffe0ad'],
 Expedition:['#44577a','#bd7160','#ffdda3'],
 Intrigue:['#564361','#e08e66','#ffe8b6'],
 Encounter:['#276475','#67a097','#fdf3c6']
}
const trees='M0 0L-1 -12 -9 -10 -4 -17 -8 -16 -3 -23 -6 -22 -1 -30 -3 -29 0 -38 4 -28 2 -29 7 -21 4 -22 9 -14 4 -16 10 -9 1 -12 1 0Z'
const boat='<path d="M-36 -9Q-12 -5 34 -12L25 -3 -26 -2Z M-6 -8V-53H-4V-8 M-3 -51Q22 -39 25 -14L-3 -10Z M-9 -45L-10 -10 -26 -12Z"/><path d="M-5 -53L11 -51 -5 -48Z" fill="#e4975e"/>'
const keep='<path d="M0 0V-24H9V-40L17 -56 25 -40V-16H31V-50H34V-47H38V-50H42V-47H46V-50H49V-31H57V-66L64 -84 71 -66V-28H75V-34L83 -46 91 -34V-20H108V1Z"/><path d="M60 -60h2v5h-2zM66 -60h2v5h-2zM14 -31h3v7h-3zM34 -40h2v7h-2zM79 -32h3v5h-3z" fill="#fdd396"/>'
const houses='<path d="M0 0V-18L11 -29H25V-35H30V-28L36 -18V-25L45 -36H62L70 -24V-12L81 -23H92L103 -13V0Z"/><path d="M8 -16h4v6H8zM21 -16h3v6h-3zM43 -24h4v4h-4zM58 -20h3v6h-3zM83 -14h3v6h-3z" fill="#f6bc70"/>'
const lantern='<path d="M0 0L6 -38H4V-41H8V-50H5L16 -61 27 -50H24V-41H28V-38H26L32 0Z"/><path d="M11 -49H21V-42H11Z" fill="#ffeca1"/><path d="M16 -46L-120 -70V-38Z" fill="#fff2ae" opacity=".17"/>'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export function panorama(id,kind){
 const rng=seeded(Array.from(id).reduce((n,c)=>n*31+c.charCodeAt(0)|0,53))
 const [sky,land,moon]=palette[kind],x=455+Math.floor(rng()*40)
 const shore=(start,offset,amp)=>'M0 152V'+start+repeat(50,i=>'L'+(i*15)+' '+Math.round(start-amp*(Math.sin(i*.29+offset)+rng()*.4)))+'V152Z'
 const grove=(x,y,n,spread,h)=>repeat(n,()=>'<path transform="translate('+Math.round(x+rng()*spread)+' '+y+') scale('+(h*(rng()+.4)).toFixed(2)+')" d="'+trees+'"/>')
 const village=kind==='Intrigue'?keep:kind==='Survival'?houses:lantern+('<g transform="translate(33 6) scale(.66)">'+houses+'</g>')
 return `<svg viewBox="0 0 720 160" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="q-dusk" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".66" stop-color="${land}"/><stop offset="1" stop-color="#0f2830"/></linearGradient>
 <radialGradient id="q-glow"><stop stop-color="${moon}" stop-opacity=".72"/><stop offset="1" stop-color="${moon}" stop-opacity="0"/></radialGradient>
 </defs>
 <path fill="url(#q-dusk)" d="M0 0H720V160H0Z"/>
 <circle cx="${x}" cy="67" r="100" fill="url(#q-glow)"/>
 <circle cx="${x}" cy="67" r="34" fill="${moon}"/>
 <g fill="${moon}">${repeat(52,()=>`<circle cx="${Math.floor(rng()*720)}" cy="${Math.floor(rng()*56)}" r="${rng()>.82?1:.5}"/>`)}</g>
 <path fill="#374953" opacity=".6" d="${shore(85,4,12)}"/>
 <path fill="#29434a" d="${shore(96,1,11)}"/>
 <path fill="url(#q-dusk)" d="M0 109H720V160H0Z"/>
 <g fill="#193338">${grove(510,110,68,210,.62)}${grove(0,111,110,420,.88)}</g>
 <g fill="#11262b"><g transform="translate(565 107)">${village}</g>${grove(656,118,16,66,1.65)}
 <path d="M485 116L546 106 588 101 666 106 720 93V127L660 119Z M0 91L288 97 415 115 0 129Z"/></g>
 <g fill="${moon}">${repeat(70,i=>`<rect opacity="${(.1+rng()*.58).toFixed(2)}" x="${Math.round(x-48+rng()*80)}" y="${109+Math.round(i*.7)}" width="${Math.round(3+rng()*26)}" height=".9"/>`)}</g>
 <g fill="#0b1e24" transform="translate(${x+11} 138) scale(.8)">${boat}</g>
 <path fill="#0b1e24" d="M475 161L595 143 627 130 673 124 721 112V161Z"/>
 <g fill="#091c20">${grove(651,135,9,72,2.7)}${grove(590,149,6,60,1.14)}</g>
 <path stroke="#14282d" stroke-width="1.6" fill="none" d="M395 39q7 -1 10 4 3 -7 10 -8M418 45q5 -1 8 3 3 -5 8 -6M387 51q5 0 7 4 2 -5 8 -5"/>
 </svg>`
}
