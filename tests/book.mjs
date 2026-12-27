// The Lake Book, page by page, and the chart with the race courses on it.
import {voyage,wait} from './harness.mjs'
import {siteById} from '../shared/sites.js'
const v=await voyage('book',({at,p,w})=>{at('swing1',.3,-.9,undefined,0);w.time=900;p.cups={town:3,arm:1};p.heard=['fleche'];p.shoot={best:94,won:2,shot:5};w.province.butts={best:[{name:'Rowan',n:94},{name:'Iris',n:71}]};p.skies=['wall','aurora','burning','moon','sundown'];p.keeps=['weatherglass'];p.places=['west-bay'];w.province.races={town:[{name:'Rowan',t:176.4},{name:'Jory',t:188}],arm:[{name:'Jory',t:241.2}]};p.odd=['bench1','bell1','swing1'];p.sights=['nightglass','haven','camp']})
try{await wait(3500);await v.key('KeyJ');await wait(700)
 for(const k of ['skies','races','wonders']){await v.page.click(`[data-lb="tab/${k}"]`);await wait(500);if(k==='skies'){await v.page.click('[data-lb="see/y.aurora"]');await wait(500);await v.snap('skies')}
  if(k==='races'){await v.page.click('[data-lb="see/r.eight"]');await wait(900);await v.snap('races');await v.page.click('[data-lb="see/r.town"]');await wait(900);await v.snap('races2')}else await v.snap(k)}
 console.log(v.errors.length?v.errors:'ok book')
}finally{await v.close()}
