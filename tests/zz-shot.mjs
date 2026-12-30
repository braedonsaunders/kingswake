// SETUP: code with o (the harness helpers); DO: code with page, wait, snap.
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs'),{readFileSync}=await import('node:fs')
const code=f=>f?.startsWith('@')?readFileSync(f.slice(1),'utf8'):f||''
const AF=Object.getPrototypeOf(async()=>{}).constructor
const [w,h]=(process.env.SIZE||'1280x720').split('x').map(Number)
const v=await voyage(process.env.NAME||'shot',o=>{o.w.time=+(process.env.HOUR||700);o.p.first={s:9};return new AF('o',code(process.env.SETUP))(o)},{width:w,height:h,dpr:+(process.env.DPR||1),quality:process.env.QUALITY||'balanced'})
try{await wait(2500);await new AF('page','wait','snap','v',code(process.env.DO)||"await snap('a')")(v.page,wait,v.snap,v)}finally{await v.close()}
