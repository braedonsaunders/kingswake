import {partOf} from './voiceParts.js'
// One shared voice base for every person on the lake: accent, matching-sex
// default voice, spare-clip ranking and accent safety. Every city, town, shop,
// counter, settlement, camp, landmark and ship inherits these defaults unless
// a speaker explicitly overrides `voice`.
import {isFrenchName} from './quebec.js'
import {women} from './citizens.js'
import {isPeople} from './peoples.js'

const EN_CAST=[['folk-1','folk-2'],['folk-4','folk-6']]
export const QC_CAST=[['qc-pierre','qc-don'],['qc-maude','qc-kasandra']]
export const isQcVoice=v=>typeof v==='string'&&v.startsWith('qc-')
export const isFrenchFile=f=>typeof f==='string'&&/\/(?:city-deux-|city-fr-|notice-fr-)/.test(f)
const FR_STRONG=/(?:^|[\s'’«(])(?:bonjour|bonsoir|bienvenue|tabarnac|coudonc|heille|voyons|merci|pardon|salut|circulez|regardez|achetez|attends|tasse|tiens|garde|passe|laisse|chut|oui|ça|ben\s+(?:là|oui|voyons))(?=$|[\s.,!?;:’'»)\-])/i
const FR_ELISION=/(?:^|[\s«(])[cdjlmnst]['’][a-zàâçéèêëîïôùûüœ]|qu['’]/i
const FR_WORD=/(?:^|[\s'’«(])(?:le|la|les|un|une|des|du|de|au|aux|à|ce|il|elle|je|tu|nous|vous|mon|ton|mes|tes|ses|votre|notre|donc|encore|chez|pas|sur|tout|fait|faut|qui|que|quoi|hein|mais|avec|dans|pour|sauf|deux|moi|toi|ici|là|sont|avez|suis|vais|reprend|est|ont|vient|cette|tous|toutes|rien|peu|plus|trop|bien|très|déjà|jamais|toujours|soir|heure|bonne|dernière|édition|y\s+a)(?=$|[\s.,!?;:’'»)\-])/gi
export function looksFrench(t){
 if(!t)return false
 // Strip capitalized French proper-noun place names ("La Vase", "Le Breton") inside English prose.
 const clean=t.replace(/\b(?:La|Le|Les|Des|Du)\s+[A-ZÀ-Ý][a-zà-ÿ-]+/g,'')
 if(FR_STRONG.test(clean)||FR_ELISION.test(clean))return true
 const m=clean.match(FR_WORD)
 return !!(m&&m.length>=2)
}
const EN_CAST_VOICE=/^(?:folk-|watch-|young-|bosun|gunner|topman|Old teller)/
const FEMALE_TITLE=/^(?:madame|mme|sister|sœur|soeur|mère|mere|lady|mrs|miss|ms)\b/i
const MALE_TITLE=/^(?:monsieur|m\.|mr|captain|capt|father|père|pere|abbé|abbe|brother|frère|frere|sir|doctor|dr)\b/i

export function isFrenchPerson({place='',name='',text='',voice=''}={}){
 if(isQcVoice(voice))return true
 if(voice&&EN_CAST_VOICE.test(voice))return false
 return place==='vieux'||isFrenchName(name)||looksFrench(text)
}

export const isAmbientVoice=v=>typeof v==='string'&&/-(?:[mfx][1-6]|old|young[23]?|lead\d+)$/.test(v)&&isPeople(v.split('-')[0])
export const sameAccent=(voice,who,french)=>isAmbientVoice(voice)||isAmbientVoice(who)
 ?voice===who:!voice||!who||(isQcVoice(voice)||french===true)===isQcVoice(who)

export function isFemale({sex='',kind='',as='',name=''}={}){
 if(sex)return /^w|^f/i.test(sex)
 const k=kind||as
 if(k)return k==='lass'||women.has(k)
 if(name&&FEMALE_TITLE.test(name))return true
 if(name&&MALE_TITLE.test(name))return false
 return null
}

const hashOf=s=>[...String(s||'')].reduce((a,c)=>(a*31+c.codePointAt(0))%1000003,7)

// Use the actor key, never a current job, town, array position or the six-way
// human voice number. The elder and child each have one part across both sexes.
export function ambientVoice(o,seed=o.seed){
 const {people,id,age}=o,kind=o.as||o.kind
 if(people==='human'||!isPeople(people))return
 if(o.kid&&String(id).endsWith('.child0'))return people+'-young3'
 const assigned=partOf(null,id)
 if(assigned&&assigned.startsWith(people+'-'))return assigned
 if(o.child||o.kid||kind==='lad'||kind==='lass'||kind==='cub'||age!=null&&age<16)return people+'-young'
 if(o.old||kind==='elder'||kind==='crone'||age>=58)return people+'-old'
 const key=typeof id==='string'||typeof id==='number'?id:o.key??o.name??seed
 const n=hashOf(people+'/'+key),female=isFemale({kind,sex:o.sex,name:o.name})??!!(n&4)
 return people+'-'+(female?'f':'m')+(1+n%4)
}

// Deterministic right-accent, matching-sex recorded voice for any speaker that
// lacks its own recordings yet.
export function defaultVoice(o={}){
 const slot=ambientVoice(o)
 if(slot)return slot
 const fr=isFrenchPerson(o)
 const h=o.seed!=null&&Number.isFinite(Number(o.seed))?Math.floor(Math.abs(Number(o.seed))):hashOf((o.name||o.voice||'')+'|'+(o.place||''))
 const fem=isFemale(o),side=fem==null?h%2:+fem
 return (fr?QC_CAST:EN_CAST)[side][h%2]
}

const spareRank=f=>/^(?:near\/settle|settle)\/|\/(?:common-|old-|child-|guard-|city-(?:deux|government|glasshouse|bellows|fr-vendor|vendor|fr-shopper|shopper)-|(?:crew|again|deck|rig|helm|cards|cargo|ashore|wages)-)/.test(f)?0:/\/(?:notice-|fire-|flood-|hurt-|alarm|warning)|^(?:drop|door)\//.test(f)?2:/^echo\//.test(f)?3:1

// Pick up to 12 general French and 12 general English verified spare clips per speaker.
export function rankSpares(clips){
 const sorted=[...clips].sort((a,b)=>spareRank(a[0])-spareRank(b[0])||a[0].localeCompare(b[0]))
 return [...sorted.filter(c=>isFrenchFile(c[0])).slice(0,12),...sorted.filter(c=>!isFrenchFile(c[0])).slice(0,12)]
}
