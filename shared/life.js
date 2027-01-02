import {rank,attr,moveFactor,perk} from './growth.js'

// Seconds of practice, and the gradual effects between choices.
export const practice={roast:36,timed:54,brew:48,pack:25,talk:42,deal:32,news:55,plant:18,care:45,tame:110,spot:90,trail:1.35,quiet:2}
export const lifeRate={
 swim:.0045,oars:.0024,haggle:.001,charisma:.005,spot:.01,quiet:.002,dry:.008,meal:.003,
 seal:60,shallow:.65,deep:6.1,hook:1.1
}
export const spotting=p=>1+lifeRate.spot*(attr(p,'perception')-1)
export const stroke=p=>1+lifeRate.swim*(rank(p,'athletics')-1)
export const oarStrength=p=>1+lifeRate.oars*(rank(p,'sailing')-1)
export const onFoot=(p,q)=>q.swim||q.ride||q.row?1:moveFactor(p)
export const firmStep=(p,q)=>q.wade<=lifeRate.shallow&&perk(p,'ford')
export const skipBrush=(p,running)=>running&&perk(p,'brushRunner')
export const bendLow=(p,q)=>!!q.posture&&perk(p,'stormBrace')
export const iceStop=(p,skating,input)=>skating&&!input.run&&!input.fwd&&!input.right&&perk(p,'edgeTurn')
export const jumpFromLow=(p,rising)=>rising&&perk(p,'runningStart')
