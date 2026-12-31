import {seasonAt} from './season.js'
import {weatherAt} from './skies.js'
import {betterOf} from './materials.js'
// What stands between a person and the world: five places to wear something,
// and a shield.  Steel keeps a blade
// out and lets the cold in, fur does it the other way about, and nothing is
// best at everything. A player owns a piece for good (p.gear), wears it or
// does not (p.worn), and can have it bettered twice.
export const places={head:'Head',body:'Body',hands:'Hands',legs:'Legs',feet:'Feet',shield:'Shield'}
// For all five pieces together: how much of a blow and of a shot they stop, in
// percent, how warm they are out of 100, and what they weigh.
export const makes={
 quilt:{name:'Quilted',guard:24,shot:14,warm:60,weight:10,bonus:'Dodging takes a third less breath.'},
 hide:{name:'Leather',guard:36,shot:24,warm:35,weight:17,bonus:'Animals let you come twice as close.'},
 fur:{name:'Fur',guard:22,shot:12,warm:100,weight:20,bonus:'You get hungry half as fast.'},
 mail:{name:'Steel',guard:62,shot:46,warm:10,weight:48,bonus:'Nobody can shove you off balance.'},
 lakeguard:{issued:true,name:'Lake Guard',guard:57,shot:42,warm:26,weight:41,bonus:'Parry an arrow to ready a riposte.',source:'The outfitter at Thornweir sells the full uniform.',port:'thorn',price:26},
 stove:{name:'Stovepipe Knight',guard:47,shot:31,warm:48,weight:46,bonus:'A hot meal keeps the fire lit against the cold on land.',source:'Make the rest at a weapons bench.',port:'kiln',price:17},
 storm:{name:'Storm Captain',guard:51,shot:39,warm:43,weight:39,bonus:'Your silver gorget rings before a squall arrives.',source:'Dive for lost port relics or visit the royal outfitter in the capital.',port:'crown',price:46,issued:true,coat:true},
 warden:{name:'Winter Warden',guard:44,shot:30,warm:88,weight:38,bonus:'The hood keeps out winter chill on dry land.',source:'Work the set from fur and steel at a weapons bench, or visit the Rookhaven outfitter.',fur:true,port:'rook',price:36,coat:true},
 sturgeon:{name:'River Sovereign',guard:54,shot:43,warm:37,weight:40,bonus:'The scales keep you warm while swimming.',source:'Find the other scales at the Deux-Rives outfitter.',port:'deux',price:43,issued:true},
 ranger:{name:'Night Ranger',guard:38,shot:26,warm:31,weight:22,bonus:'Crouch still in darkness to hide from distant camp lookouts.',source:'Win pieces from defeated outlaw camp chests or visit the Pinefast outfitter.',port:'pine',price:31,issued:true,coat:true}
}
// How much of a make each place is, and which garment or hat shows it.
const part={head:.2,body:.45,hands:.15,legs:.1,feet:.1}
const piece=(at,make,name,desc,cost,bench,need,show)=>({at,make,name,desc,cost,bench,need,show})
export const armour={
 quiltCap:piece('head','quilt','Lined tuque','Red wool outside, and three layers of linen where it matters.',{cloth:1},'loom','fibre',{hat:'tuque',tint:0xa3382a}),
 quiltJack:piece('body','quilt','Quilted jack','Thirty layers of linen, stitched until they stand up by themselves.',{cloth:4},'loom','fibre',{wear:'jack',dye:0x9c8a66}),
 quiltMitts:piece('hands','quilt','Stitched gloves','A padded back, and the palm left thin enough to hold a rope.',{cloth:1},'loom','fibre',{glove:0x85754f}),
 quiltBoots:piece('feet','quilt','Felt boots','Two pairs of socks that grew up.',{cloth:2},'loom','fibre',{wear:'anklets',dye:0x7d6d4e}),
 hideCap:piece('head','hide','Leather hat','Boiled in wax, and shaped over the head of somebody very patient.',{leather:1},'tanner','hides',{hat:'felt',tint:0x5b3d26}),
 jerkin:piece('body','hide','Leather jerkin','Hard at the front, laced at the side. It creaks when you bow.',{leather:4,peg:1},'tanner','hides',{wear:'tunic',dye:0x6a4629}),
 hideGloves:piece('hands','hide','Leather gauntlets','Cuffs to the elbow. Good for rope, brambles and bad dogs.',{leather:1},'tanner','hides',{glove:0x54371f}),
 hideBoots:piece('feet','hide','Riding boots','They keep the lake on the outside.',{leather:2},'tanner','hides',{wear:'riding',dye:null}),
 furHat:piece('head','fur','Fur hat','The ears come down. So does the noise of the wind.',{furs:1,leather:1},'tanner','hides',{hat:'fur'}),
 furCoat:piece('body','fur','Fur coat','Fur on the inside, where it does some good.',{furs:4,leather:2},'tanner','hides',{wear:'furcoat',dye:0x6b5138}),
 furMitts:piece('hands','fur','Fur mittens','You can still hold a sword in them. A teacup, no.',{furs:1,leather:1},'tanner','hides',{glove:0x6d5439}),
 furBoots:piece('feet','fur','Fur boots','Laced to the knee over a good deal of beaver.',{furs:2,leather:1},'tanner','hides',{wear:'furboots',dye:null}),
 helm:piece('head','mail','Kettle helm','A steel hat with a brim. It keeps off rain, arrows and conversation.',{bar:2,leather:1},'bench','arms',{hat:'kettle'}),
 coat:piece('body','mail','Riveted coat','Four thousand rings, each one closed by hand.',{bar:4,cloth:1},'bench','arms',{wear:'mail',dye:0x8b9197}),
 plates:piece('hands','mail','Steel gauntlets','Eleven plates to a hand.',{bar:2,leather:1},'bench','arms',{glove:0x7f868c,steel:true}),
 greaves:piece('feet','mail','Steel-shod boots','Good leather with a plate over the shin and another over the toes.',{bar:2,leather:1},'bench','arms',{wear:'riding',dye:0x33363a,steel:true}),
 quiltLegs:piece('legs','quilt','Lined breeches','Wool between linen. Sew the set at a loom.',{cloth:2},'loom','fibre',{wear:'breeches',dye:0x97835f}),
 hideLegs:piece('legs','hide','Buckskin trousers','Double seams for a long ride. Cut the set at a tanner’s frame.',{leather:2},'tanner','hides',{wear:'trousers',dye:0x70462a}),
 furLegs:piece('legs','fur','Trapper’s trousers','The fur faces in. Make the set at a tanner’s frame.',{furs:2,leather:1},'tanner','hides',{wear:'workpants',dye:0x68523b}),
 mailLegs:piece('legs','mail','Steel cuisses','Jointed thigh plates. Forge the set at a weapons bench.',{bar:2,leather:1},'bench','arms',{wear:'breeches',dye:0x44464a}),
 // A shield counts only when it is up. breath: how much of the usual breath a block takes.
 buckler:{at:'shield',name:'Round shield',desc:'Everybody on the lake has one behind the door. You can use it from fighting rank 2.',breath:1,wide:.12,weight:0,free:true},
 targe:{at:'shield',name:'Leather targe',desc:'Hide over oak, with a boss in the middle. Light on the arm, and blocks take a quarter less breath.',cost:{wood:2,leather:2,peg:1},bench:'tanner',need:'hides',breath:.75,wide:.12,weight:5},
 heater:{at:'shield',name:'Steel shield',desc:'Faced and rimmed with steel. Blocks take half the breath, and it covers more of your side.',cost:{wood:2,bar:3,leather:1},bench:'bench',need:'arms',breath:.5,wide:-.12,weight:11}
}
// The cloth next to the skin is cut by the tailor. The smith fits the shell over it.
function suit(make,names,cloth,legs,glove,boots){
 const m=makes[make]
 for(const [i,at] of Object.keys(part).entries()){
  const [name,detail]=names[i],show=[{hat:'kettle'},{wear:'gansey',dye:cloth},{glove},{wear:'breeches',dye:legs},{wear:'riding',dye:boots}][i]
  const cost=at==='body'?{bar:5,leather:2,cloth:1}:{bar:2,leather:1}
  if(m.fur)cost.furs=at==='body'?3:1
  armour[make+at[0].toUpperCase()+at.slice(1)]=piece(at,make,name,detail+' '+m.source,cost,'bench','arms',{...show,shell:true})
 }
}
suit('lakeguard',[
 ['Crested sallet','The crest points astern. It saves the admiral asking.'],
 ['Lake Guard cuirass','A compass rose beaten into blued steel.'],
 ['Watch gauntlets','Brass scales over dark kid.'],
 ['Watch breeches','Split skirts of plate over red wool.'],
 ['Quay sabatons','Hinged toes for the ladder up from the water.']
],0x702332,0x752536,0x362327,0x352227)
suit('stove',[
 ['Chimney pot','Includes a rain cap. The sweep charges by the foot.'],
 ['Parlour stove','A fire door with an adjustable draught.'],
 ['Oven gloves','Copper cuffs lined with hide.'],
 ['Bellows trousers','A row of gussets at each knee.'],
 ['Ash boots','The ash pan slides out at the heel.']
],0x9d5726,0x474043,0x864123,0x4f3023)
suit('storm',[
 ['Gale bicorne','Pinned with the last feather of a very fast bird.'],
 ['Blackwater greatcoat','Oilskin over blackened plate, with a sounding bell of silver.'],
 ['Helm gauntlets','Long cuffs turn spray away from the wrist.'],
 ['Squall breeches','Reinforced at the thigh for a wet rope.'],
 ['Boarding boots','A turned cuff and a broad heel to catch a rung.']
],0x262f38,0x232330,0x3a251f,0x211714)
suit('warden',[
 ['Rime hood','Cut deep enough to keep out the wind and most advice.'],
 ['Northwind mantle','A silver snow star pins a fall of winter fur to frosted plate.'],
 ['Icebound mitts','Shearling wraps the wrists beneath the iron.'],
 ['Snowfield skirts','Divided wool skirts and chased knee cups.'],
 ['Snowline boots','Turned fur and leather over heavy soles.']
],0x314153,0x2e3645,0x45362b,0x352a24)
suit('sturgeon',[
 ['Scute helm','A high bronze fin. Give low doorways a wide berth.'],
 ['Sovereign scales','Five courses of river-green scutes, each with its own keel.'],
 ['Fin bracers','Ridged bronze over supple green leather.'],
 ['Shingle tassets','Overlapping skirts part on the saddle.'],
 ['Shoal greaves','Bronze shins flare at the ankle.']
],0x193831,0x16382e,0x382821,0x29332c)
suit('ranger',[
 ['Nightfall mask','The brim conceals the eyes. The bill conceals the price.'],
 ['Thornwood cloak','A short green cloak over waxed leather, with arrows at the back.'],
 ['Fletcher’s cuffs','The draw hand is left supple.'],
 ['Briar breeches','Woven straps hold the knee guards in place.'],
 ['Quiet boots','Soft heels for a gravel path.']
],0x273129,0x22231e,0x38261e,0x392821)
export const armourKeys=Object.keys(armour),bodyPlaces=Object.keys(part)
export const isArmour=k=>typeof k==='string'&&Object.hasOwn(armour,k)
export const hasArmour=(p,k)=>isArmour(k)&&(armour[k].free||!!p.gear?.[k])
// 1 as it was made, 2 well made, 3 the best there is.
export const BEST=3,grades=['','','Fine ','Masterwork ']
export const gradeOf=(p,k)=>hasArmour(p,k)?Math.min(BEST,+p.gear?.[k]||1):0
export const titleOf=(p,k)=>{const n=armour[k].name,g=grades[gradeOf(p,k)]||'';return g?g+n[0].toLowerCase()+n.slice(1):n}
// A better one takes something that is harder to come by, and some of the same stuff again.
export const betterCost=(k,grade)=>betterOf(armour[k].cost,grade,armour[k].make||k,armour[k].at==='body')
export const wornOf=(p,at)=>{const k=p.worn?.[at];return isArmour(k)&&armour[k].at===at&&hasArmour(p,k)?k:at==='shield'?'buckler':null}
const share=(p,k)=>1+.12*(gradeOf(p,k)-1)
// One piece by itself, as its label has it.
export function piecePower(k,grade=1){
 const a=armour[k];if(a.at==='shield')return {breath:a.breath*(1-.08*(grade-1)),wide:a.wide,weight:a.weight}
 const m=makes[a.make],f=part[a.at],up=1+.12*(grade-1),r=v=>Math.round(v*10)/10
 return {guard:r(m.guard*f*up),shot:r(m.shot*f*up),warm:r(m.warm*f),weight:r(m.weight*f)}
}
export function wearing(p){
 const o={guard:0,shot:0,warm:0,weight:0,set:null},seen=new Set()
 for(const at of bodyPlaces){
  const k=wornOf(p,at);if(!k){seen.add('');continue}
  const a=armour[k],m=makes[a.make],f=part[at];seen.add(a.make)
  o.guard+=m.guard*f*share(p,k);o.shot+=m.shot*f*share(p,k);o.warm+=m.warm*f;o.weight+=m.weight*f
 }
 if(p.lining&&p.look?.wear?.includes('jacket')&&!wornOf(p,'body'))o.warm+=24
 if(seen.size===1&&!seen.has(''))o.set=[...seen][0]
 o.weight+=armour[wornOf(p,'shield')].weight
 for(const k of ['guard','shot','warm','weight'])o[k]=Math.round(o[k]*10)/10
 return o
}
export const setOf=p=>wearing(p).set
const flying=new Set(['arrow','shot','pierce'])
// What is left of a blow by the time it arrives. A shove is a matter of weight, and teeth are a blow.
export function soak(p,kind='cut'){
 const o=wearing(p);return 1-Math.min(.75,(flying.has(kind)?o.shot:o.guard)/100)
}
// How quickly breath comes back under all that, and what a move costs.
export const breathing=p=>Math.max(.7,1-Math.max(0,wearing(p).weight-14)/190)*(chilled(p)?.75:1)*(p.guards?.energy>0?1.35:1)
export const dodgeShare=p=>setOf(p)==='quilt'?.67:1
export const blockShare=p=>!shieldOut(p)?1:piecePower(wornOf(p,'shield'),gradeOf(p,wornOf(p,'shield'))).breath
export const blockWidth=p=>shieldOut(p)?armour[wornOf(p,'shield')].wide:.12
// Whoever has made a shield uses it; the round one takes a second rank in fighting to be any use.
export const shieldOut=p=>wornOf(p,'shield')!=='buckler'||p.skills?.fighting>=2
export const steady=p=>setOf(p)==='mail'
export const hunger=p=>setOf(p)==='fur'?.5:1
export const quiet=p=>setOf(p)==='hide'?.5:1
// From 0 to 100. It only slows a person down: wounds close at half the pace and
// breath comes back later. Nobody dies of it, and any fire or roof puts it right.
// ---- Making it ----------------------------------------------------------------
// One line at a bench does for the first one and for both better ones after it.
export const recipes=Object.fromEntries(armourKeys.filter(k=>!armour[k].free).map(k=>[k,[armour[k].bench,armour[k].name,armour[k].need,armour[k].cost,k,1,armour[k].desc]]))
export const nextCost=(p,k)=>gradeOf(p,k)?betterCost(k,gradeOf(p,k)):armour[k].cost
// ---- Cold --------------------------------------------------------------------
export const COLD=60
export const chilled=p=>(p.chill||0)>=COLD
// How cold it is where somebody stands, from 0, a summer's day, to 100.
export function bite(time,q){
 const s=time%2400,night=s>1500?Math.min(1,(s-1500)/200):s<240?1-s/240:0,W=weatherAt(time,q.x,q.z)
 return Math.min(100,(q.swim?70:(q.wade||0)>.45?38:0)+night*42+W.rain*34+W.storm*14)
}
// Where it settles, for somebody with these clothes on.
export function coldFor(time,q,p,w,sheltered=false){
 if(sheltered)return 0
 const suit=wearing(p)
 if(q.swim?suit.set==='sturgeon':suit.set==='warden'||p.fed>time&&suit.set==='stove')return 0
 const winter=w?.yearStart!=null?seasonAt(w).cold:0
 return Math.max(0,Math.min(100,(bite(time,q)+winter*29)*(q.swim?1:1.25-suit.warm/80)))
}
