// Face to face: walks up to people, talks, and looks at them the way the game does.
//  WHO=west:local,west:court,west:market CLOCK=800 node tests/parley.mjs
import {voyage,wait} from './harness.mjs'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {siteById,markAt} from '../shared/sites.js'
const atlas=loadAtlas(),list=(process.env.WHO||'west:local').split(','),[port,role]=list[+process.env.N||0].split(':')
const place=port==='site'&&siteById.get(role.split('.')[0]),mark=place&&place.marks.find(m=>m.id===role.split('.')[1])
const d=place?{blocked:()=>false}:district(atlas,atlas.ports.find(p=>p.id===port)),n=place?markAt(place,mark):d.npc.find(q=>q.role===role)
let at=process.env.AT&&(([a,r])=>({x:n.x+Math.sin(a)*r,z:n.z+Math.cos(a)*r,yaw:Math.atan2(-Math.sin(a),Math.cos(a))}))(process.env.AT.split(',').map(Number));for(let r=1.7;!at&&r<3;r+=.3)for(let k=0;k<16&&!at;k++){const a=k*Math.PI/8,x=n.x+Math.sin(a)*r,z=n.z+Math.cos(a)*r;if(!d.blocked(x,z)&&(place||Math.abs(d.ground(x,z)-n.y)<.4))at={x,z,yaw:Math.atan2(n.x-x,z-n.z)}}
const v=await voyage('parley-'+port+'-'+role,({p,w,ashore})=>{w.time=+process.env.CLOCK||800;ashore(at.x,at.z,place?n.y:d.ground(at.x,at.z),at.yaw);if(!place)p.district=port;p.tool='hands';process.env.SET&&new Function('p','w',process.env.SET)(p,w)},{quality:process.env.QUALITY||'balanced',dpr:+process.env.DPR||1.5,width:1512,height:860})
const {page}=v
try{
 await wait(3000);await v.look?.(at.yaw);await wait(300);await v.snap('0-before')
 await page.keyboard.press('KeyE');await wait(450);await v.snap('1-going');await wait(1500);await v.snap('2-there')
 const text=()=>page.evaluate(()=>[document.querySelector('.pl-who')?.innerText,document.querySelector('.pl-line')?.innerText,...[...document.querySelectorAll('.pl-answers button')].map(b=>'› '+b.innerText)].join('\n').replace(/\n+/g,'\n'))
 console.log(await text(),JSON.stringify(await page.evaluate(()=>document.querySelector('.pl-answers')?.scrollHeight-document.querySelector('.pl-answers')?.clientHeight)))
 for(const [i,k] of (process.env.KEYS||'').split(',').filter(Boolean).entries()){await page.keyboard.press(k);await wait(1700);await v.snap(3+i+'-'+k);console.log('----',k);console.log(await text())}
 await page.keyboard.press('Escape');await wait(900);await v.snap('9-after');console.log((await v.state()).mode)
}finally{await v.close()}
