import book from '../shared/folkBook.js'
// The kinds of people there are, as somebody who has seen them would tell it:
// how they are built, how old they are, and what they have in the chest at the
// foot of the bed. The tailor makes them (tailor.js); a player has the whole
// lake's wardrobe to choose from (shared/looks.js).
// shape: from -1 to 1, see tools/people/build.py. ages: 1 young, 2 middle, 3 old.
// styles: what is worn, any of them. hats: how many in ten, and which.
export const kinds={
 sailor:{sex:'m',shape:{weight:.08,muscle:.2,age:.55},ages:[2,3],styles:['tunic trousers boots','shirt breeches furboots','smock trousers boots']},
 merchant:{sex:'m',shape:{weight:.34,muscle:-.1,age:.3,belly:.3},ages:[2,3],styles:['robe boots','tunic hood breeches riding']},
 rover:{sex:'m',shape:{muscle:.18},ages:[1,2],styles:['shirt breeches riding','smock breeches furboots','hide trousers riding','tunic hood breeches boots']},
 docker:{sex:'m',shape:{weight:.1,muscle:.42,shoulders:.25},ages:[1,2],styles:['shirt trousers boots','tunic breeches furboots','smock trousers boots']},
 smith:{sex:'m',shape:{weight:.14,muscle:.6,shoulders:.4,age:.25},ages:[1,2],styles:['shirt apron trousers boots','mail apron breeches riding'],dyes:{second:[0x5a3d28,0x4b3527,0x6a4a30]}},
 clerk:{sex:'m',shape:{weight:-.12,muscle:-.25},ages:[1,2,3],styles:['tunic hood trousers boots','robe boots']},
 cook:{sex:'m',shape:{weight:.5,belly:.35},ages:[1,2,3],styles:['shirt apron trousers boots','smock apron trousers boots']},
 cutthroat:{sex:'m',shape:{weight:-.05,muscle:.3},ages:[1,2],styles:['hide breeches furboots','gambeson trousers boots','smock breeches riding']},
 lord:{sex:'m',shape:{weight:.12,age:.35},ages:[2,3],styles:['robe boots','tunic cloak breeches riding']},
 elder:{sex:'m',shape:{weight:-.05,muscle:-.3,age:.9},ages:[3],styles:['robe boots','tunic hood trousers boots','smock trousers boots']},
 priest:{sex:'m',shape:{weight:.12,muscle:-.2,age:.4},ages:[2,3],styles:['robe boots'],dyes:{top:[0x2f2c2b,0x38332e,0x4a3c2e]}},
 guard:{sex:'m',shape:{muscle:.42,shoulders:.3},ages:[1,2],styles:['mail breeches riding'],hat:'kettle',dyes:{top:[0x7a2c26],bottom:[0x3c3a38]}},
 raider:{sex:'m',shape:{muscle:.38,shoulders:.2},ages:[1,2],styles:['hide breeches furboots','gambeson breeches furboots'],hat:'nasal',dyes:{top:[0x2e2c2a,0x3c2f26,0x33302e],bottom:[0x2b2a2c,0x3a3026]}},
 archer:{sex:'m',shape:{weight:-.1,muscle:.22},ages:[1,2],styles:['smock breeches riding','tunic breeches riding'],hat:'felt',dyes:{top:[0x4c5a34,0x5a5636,0x3e4c34],bottom:[0x4a3a2a,0x3c3a30]}},
 brute:{sex:'m',shape:{weight:.45,muscle:.95,shoulders:.7},ages:[1,2],styles:['gambeson breeches furboots'],dyes:{top:[0x34302c],bottom:[0x2f2a28]}},
 captain:{sex:'w',shape:{muscle:.2,bust:-.1},ages:[1,2],styles:['hide breeches riding','tunic hood breeches riding','gambeson breeches riding']},
 goodwife:{sex:'w',shape:{weight:.3,bust:.25,hips:.2},ages:[1,2,3],styles:['shirt skirt apron boots','gown boots','gown apron boots']},
 crone:{sex:'w',shape:{weight:-.12,muscle:-.3,age:.9,bust:-.2},ages:[3],styles:['shirt skirt hood boots','gown boots','gown apron boots']},
 deckhand:{sex:'w',shape:{muscle:.25,bust:-.15},ages:[1],styles:['shirt trousers boots','smock breeches furboots','tunic trousers boots']},
 maid:{sex:'w',shape:{weight:-.06},ages:[1],styles:['shirt apron skirt boots','gown boots','gown hood boots','shirt skirt boots']},
 abbess:{sex:'w',shape:{age:.6,weight:.05},ages:[2,3],styles:['robe boots'],dyes:{top:[0x3a3230]}},
 lad:{sex:'c',shape:{},ages:[0],heads:['c02','c03','c06'],styles:['shirt trousers boots','smock breeches boots','tunic trousers boots']},
 cub:{sex:'c',shape:{weight:.12},ages:[0],heads:['c03','c06','c02'],styles:['tunic trousers boots','shirt breeches boots']},
 lass:{sex:'c',shape:{weight:-.05},ages:[0],heads:['c01','c04','c05'],styles:['shirt skirt boots','gown boots']}
}
export const figured=kind=>Object.hasOwn(kinds,kind)
export const cells=book.cells,heads=book.heads,garments=book.wear
const number=new Map(heads.map((h,i)=>[h.id,i]))
export const headNo=id=>number.get(id)??-1
const pools=new Map()
// Who may be cast as this. One of them has soot on his face, and it does not come off.
const grimy=new Set(['smith','docker','cutthroat'])
export function facesFor(kind,people='human'){
 const key=people+'/'+kind
 if(pools.has(key))return pools.get(key)
 const k=kinds[kind],all=heads.filter(h=>h.sex===k.sex&&(h.people||'human')===people)
 const aged=all.filter(h=>k.ages.includes(h.age)&&(h.id!=='m06'||grimy.has(kind)))
 const pool=people==='human'&&k.heads||((aged.length?aged:all).map(h=>h.id))
 pools.set(key,pool)
 return pool
}
export const choices=(sex,people='human')=>heads.filter(h=>h.sex===sex&&(h.people||'human')===people).map(h=>h.id)
const first={rover:'m23',captain:'w14',clerk:'m07',docker:'m12',maid:'w04',deckhand:'w08',goodwife:'w10',sailor:'m10'}
// A face, by its own name; or, for whoever is only said to be fair or dark, one that is.
export function faceOf(kind,look){
 const k=kinds[kind],id=look?.face,people=look?.people||'human',known=id&&number.has(id)&&(heads[number.get(id)].people||'human')===people&&heads[number.get(id)].sex===(look?.sex||k.sex)
 if(look?.skin==null)return known?id:people==='human'&&first[kind]||facesFor(kind,people)[0]
 const want=[0,1,2,3,4,4][look.skin],off=f=>Math.abs(heads[number.get(f)].tone-want),all=facesFor(kind,people),best=Math.min(...all.map(off)),fit=all.filter(f=>off(f)===best);return known&&off(id)===best?id:fit[(number.get(id)||0)%fit.length]
}
// From the skin outwards.
// Trousers go into tall boots and over low ones.
export const tall=new Set(['riding','furboots'])
const rank={feet:1,legs:2,top:3,gown:3,over:5,wrap:7}
export const order=n=>n==='skirt'?4:tall.has(n)?2.2:rank[garments[n].kind]
export const wide=new Set(['skirt','gown','robe','apron'])
export const dress=list=>list.filter(n=>garments[n]).sort((a,b)=>order(a)-order(b))
export const styleOf=(kind,look)=>{const s=kinds[kind].styles;return s[(look?.style||0)%s.length].split(' ')}
// Eight small numbers that tell two sisters apart.
const small=['jaw','chin','cheeks','bones','nose','noseLength','brow','hump']
export const drawn=shape=>shape?Object.fromEntries(shape.map((v,i)=>[small[i],Math.round(v*55)/100])):null
// The same sliders for every cut. Keep some of the build even at
// the far end of a slider or a slight smith looks just like a heavy one.
const builds={
 vesk:{weight:-.52,muscle:.26,neck:.36,shoulders:-.34},gral:{weight:.61,muscle:.87,neck:1,shoulders:.74},krell:{weight:-.63,muscle:.24,neck:.26,shoulders:-.13},
 elf:{weight:-.22,shoulders:-.25,neck:-.25},dwarf:{weight:.33,muscle:.36,shoulders:.31,neck:.4},orc:{muscle:.53,shoulders:.43,neck:.62}}
function buildOf(body,people){
 const base=builds[people]
 if(!base)return body
 const out={...body}
 for(const [k,v] of Object.entries(base))out[k]=v+(body[k]||0)*(1-Math.abs(v))
 return out
}
// Everything the tailor has to know, out of a kind and whatever else is said of somebody.
export function measure(kind,look){
 const k=kinds[kind],sex=look?.sex||k.sex,body=look?.body||{...k.shape,...drawn(look?.shape),...(look?.girth?{weight:Math.max(-1,Math.min(1,(k.shape.weight||0)+look.girth))}:{})},head=faceOf(kind,look)
 const hairStyle=look?.hairStyle&&look.hairStyle!==head?look.hairStyle:null,beard=look?.people!=='elf'&&sex==='m'&&look?.beard?look.beard:null
 return {sex,people:look?.people,shape:buildOf(body,look?.people),wear:dress(look?.wear||styleOf(kind,look)),head,hairStyle,beard}
}
// One of a crowd: a body without a head, cut the same for everybody of a kind.
export const together=(kind,style,people)=>({people,sex:kinds[kind].sex,shape:buildOf(kinds[kind].shape,people),wear:dress(styleOf(kind,{style})),head:null,crowd:true})
