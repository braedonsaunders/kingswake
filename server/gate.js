import {createHmac,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {readdirSync} from 'node:fs'
// An optional password in front of everything: the page, its files and the
// lakes themselves. Whoever has given it once is let through for a season.
const days=90,name='kw_pass',tries=10,rest=6e5
const free=/^\/(health|seal\.svg|art\/kingswake\.webp|assets\/(cinzel|barlow)[\w-]*\.woff2)$/
// However it was written down: Red Canoe, red canoe and red-canoe are one.
const clean=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/[\s-]+/g,'-')
export function makeGate(word,{assets='',caller=()=>'',now=Date.now}={}){
 word=clean(word);if(!word)return null
 // A new password makes every old pass worthless.
 const key=scryptSync(word,'kingswake gate',32),salt=randomBytes(32),wrong=new Map()
 const sign=t=>createHmac('sha256',key).update(t).digest('base64url'),same=(a,b)=>timingSafeEqual(createHmac('sha256',salt).update(a).digest(),createHmac('sha256',salt).update(b).digest())
 const pass=()=>{const t=(now()+days*864e5).toString(36);return t+'.'+sign(t)}
 const path=req=>String(req.url||'/').split('?')[0]
 function knows(req){
  const given=String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)
  const [t,seal]=String(given||'').split('.');return !!t&&!!seal&&/^[\da-z]{6,12}$/.test(t)&&same(seal,sign(t))&&parseInt(t,36)>now()
 }
 const cookie=req=>name+'='+pass()+'; Path=/; Max-Age='+days*86400+'; HttpOnly; SameSite=Lax'+(/^https\b/.test(req.headers['x-forwarded-proto']||'')?'; Secure':'')
 const failed=ip=>{const l=(wrong.get(ip)||[]).filter(t=>now()-t<rest);l.length?wrong.set(ip,l):wrong.delete(ip);return l}
 function enter(req,res){
  let body='';req.setEncoding('utf8')
  req.on('data',d=>{body+=d;if(body.length>2048)req.destroy()}).on('error',()=>{})
  req.on('end',()=>{
   const form=new URLSearchParams(body),quiet=form.has('quiet'),ip=caller(req),end=(code,say)=>{if(quiet){res.writeHead(code);res.end()}else page(res,code,say)}
   if(failed(ip).length>=tries)return end(429,'Too many tries. Wait ten minutes.')
   if(!same(clean(form.get('password')),word)){
    if(wrong.size>5000)for(const k of [...wrong.keys()])failed(k)
    wrong.set(ip,[...failed(ip),now()]);return setTimeout(()=>end(401,'That is not it.'),400)
   }
   wrong.delete(ip);res.setHeader('Set-Cookie',cookie(req))
   if(quiet){res.writeHead(204);return res.end()}
   res.writeHead(303,{Location:'/'});res.end()
  })
 }
 function page(res,code,say=''){
  let font='',small='';try{const l=readdirSync(assets);font=l.find(f=>/^cinzel.*500.*\.woff2$/.test(f))||'';small=l.find(f=>/^barlow.*\.woff2$/.test(f))||''}catch{}
  const nonce=randomBytes(12).toString('base64url')
  res.setHeader('Content-Security-Policy',`default-src 'none'; img-src 'self'; font-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; form-action 'self'; frame-ancestors 'self'; base-uri 'none'`)
  res.writeHead(code,{'Content-Type':'text/html; charset=utf-8'});res.end(html({font,small,nonce,say}))
 }
 return {
  knows,
  // True when it has been dealt with here.
  stops(req,res){
   const at=path(req)
   if(at==='/enter'){res.setHeader('Cache-Control','no-store');if(req.method==='POST')enter(req,res);else{res.writeHead(303,{Location:'/'});res.end()}return true}
   if(free.test(at))return false
   if(knows(req)){if(at==='/')res.setHeader('Set-Cookie',cookie(req));return false}
   res.setHeader('Cache-Control','no-store')
   if(at==='/'&&(req.method==='GET'||req.method==='HEAD'))page(res,401);else{res.writeHead(401);res.end('Password needed')}
   return true
  }
 }
}
const face=(family,file)=>file?`@font-face{font-family:${family};src:url(/assets/${file}) format('woff2');font-display:swap}`:''
const html=({font,small,nonce,say})=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0b1719">
<title>Kingswake</title><link rel="icon" href="/seal.svg">
<style>${face('Cinzel',font)}${face('Barlow',small)}
*{box-sizing:border-box;margin:0}html{background:#0b1719}html,body{height:100%}
body{display:grid;place-items:center;color:#efe3c6;font:500 18px Barlow,'Helvetica Neue',sans-serif;letter-spacing:.03em}
.painting,.shade{position:fixed;inset:0;z-index:-1}.painting{inset:-2%;background:url(/art/kingswake.webp) 60% center/cover;filter:blur(3px) brightness(.62)}
.shade{background:radial-gradient(ellipse at center,#051012d9,#05101266 46%,#051012b0)}
form{width:min(370px,86vw);text-align:center}img{width:78px;filter:drop-shadow(0 2px 6px #04100f)}
h1{font:500 clamp(38px,9vw,54px) Cinzel,Georgia,serif;letter-spacing:.06em;color:#ffebba;margin:.12em 0 .5em;text-shadow:0 3px 14px #020808}
label{display:block;text-wrap:balance;margin:0 0 9px;color:#d8c391}
input{width:100%;font:inherit;font-size:20px;text-align:center;color:#fff4d6;background:#081314d9;border:1px solid #a98c58;padding:12px;outline:none;border-radius:2px}
input:focus{border-color:#ffd98c;box-shadow:0 0 0 3px #ffd98c2e}
button{margin-top:14px;width:100%;font:500 19px Cinzel,Georgia,serif;letter-spacing:.08em;color:#ffebba;padding:12px;border:0;border-block:1px solid #e7bd78;background:linear-gradient(100deg,#382a18,#85542e 54%,#382a18);cursor:pointer}
button:hover,button:focus-visible{filter:brightness(1.25);outline:none}button:disabled{opacity:.6}
p{min-height:1.5em;margin-top:13px;color:#ffc08a}.no{animation:no .34s}@keyframes no{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
@media(prefers-reduced-motion:reduce){.no{animation:none}}</style></head>
<body><div class="painting"></div><div class="shade"></div>
<form method="post" action="/enter"><img src="/seal.svg" alt=""><h1>Kingswake</h1>
<label for="p">This lake is private. Enter the password to come aboard.</label>
<input id="p" name="password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" maxlength="200" required autofocus>
<button>Come aboard</button><p role="alert">${say}</p></form>
<script nonce="${nonce}">
const f=document.querySelector('form'),p=f.querySelector('p'),b=f.querySelector('button'),i=f.querySelector('input')
f.onsubmit=async e=>{
 e.preventDefault();b.disabled=true;p.textContent='';f.classList.remove('no')
 const d=new URLSearchParams(new FormData(f));d.set('quiet','1')
 const r=await fetch('/enter',{method:'POST',body:d}).catch(()=>null)
 if(r&&r.ok)return location.reload()
 b.disabled=false;p.textContent=!r?'No answer. Try again in a moment.':r.status===429?'Too many tries. Wait ten minutes.':'That is not it.'
 f.classList.add('no');i.select()
}
</script></body></html>`
