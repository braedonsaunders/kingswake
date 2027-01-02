import {fitAccount} from './zoom.js'
import {recallView} from './lastView.js'
// The way in. A name and a password, once, right there on the title; after that
// this browser is known and there is only one thing left to press.
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export function makeAccount({btn,changed,go,wake}){
 const $=id=>document.getElementById(id)
 // Until the lake has answered, whoever was here last is taken at their word.
 let me={name:localStorage.kwName||'',here:[]},word=false,side=localStorage.kwName?'in':'new',asked=null,busy=false
 // The word a lake asks of somebody new can come with the link to it. It does
 // not stay in the address, and it is not in anybody's records.
 const given=/^#invite=(.+)$/.exec(location.hash)
 if(given){try{sessionStorage.kwWord=decodeURIComponent(given[1])}catch{}history.replaceState(null,'',location.pathname+location.search);if(!me.name)side='new'}
 const asks=()=>word&&side==='new'&&!sessionStorage.kwWord
 const look=()=>asked=fetch('/me',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null).then(a=>{
  if(!a)return me
  const was=JSON.stringify(me);word=a.word===true;me={name:a.name||'',here:a.here||[],position:a.position,game:a.game}
  if(me.name)localStorage.kwName=me.name
  fitAccount(me.name)
  if(JSON.stringify(me)!==was)changed();else if($('who'))row()
  return me
 })
 const row=()=>{$('word-row').hidden=!asks();$('word').disabled=!asks()}
 const field=(id,label,more,end='')=>`<label id="${id}-row"><span>${label}</span><input id="${id}" ${more} spellcheck="false" autocapitalize="none" required>${end}</label>`
 function form(){
  const old=side==='in'
  return `<form id="who" novalidate>
  ${field('name',old?'Name':'Choose a name',`name="username" maxlength="20" autocomplete="username" value="${old?esc(localStorage.kwName||''):''}"`)}
  ${field('pass',old?'Password':'Password (at least 6 characters)',`name="password" type="password" maxlength="200" autocomplete="${old?'current':'new'}-password"`,'<button type="button" id="peek" aria-label="Show the password" aria-pressed="false">Show</button>')}
  ${field('word','Invite code','maxlength="80" autocomplete="off"')}
  <button class="action" id="start-btn">${old?'Sign in':'Create account'}</button>
  <p id="who-says" role="alert"></p></form>
  ${btn(old?'Create an account':'I already have an account','turn','small')}`
 }
 const list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1)+' are':l[0]+' is'
 function face(){
  if(!me.name)return form()+btn('Settings','settings','')
  return btn('Continue'+(me.game?'<small>'+esc(me.game.name)+'</small>':''),'continue','action')+btn('Games','games','')+`<span class="hint">as ${esc(me.name)}</span>`+(me.here.length?`<span class="hint here">${esc(list(me.here))} on the lake now</span>`:'')+btn('Settings','settings','')+btn('Sign out','out','small')
 }
 function says(text,at){
  const p=$('who-says');if(!p)return
  p.textContent=text;const el=at&&$(at),f=$('who');f.classList.remove('no');void f.offsetWidth;f.classList.toggle('no',!!text)
  for(const i of f.querySelectorAll('input'))i.toggleAttribute('aria-invalid',i===el);if(el){el.focus();el.select?.()}
 }
 async function post(what,o={}){
  const r=await fetch('/me/'+what,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).catch(()=>null)
  return {ok:!!r?.ok,...(await r?.json().catch(()=>({})))}
 }
 async function enter(){
  if(busy)return
  const name=$('name').value.trim(),password=$('pass').value,fresh=side==='new'
  if(name.length<2)return says('Enter a name, at least two letters.','name')
  if(!password||fresh&&password.length<6)return says(fresh?'Choose a password of at least six characters.':'Enter your password.','pass')
  if(asks()&&!$('word').value.trim())return says('You need an invite code to create an account. Ask whoever sent you here.','word')
  // The browser only lets the music in while a finger is still on the button.
  wake();busy=true;says('');$('start-btn').disabled=true
  const r=await post(fresh?'new':'in',{name,password,word:fresh?sessionStorage.kwWord||$('word').value:undefined});busy=false
  if(!$('who'))return
  $('start-btn').disabled=false
  if(!r.ok){
   // The word that came with the link is an old one.
   if(r.field==='word'){delete sessionStorage.kwWord;word=true;row()}
   return says(r.say||'The server is not answering. Try again in a moment.',r.field)
  }
  me={name:r.name,here:r.here||[],game:r.game};localStorage.kwName=r.name;fitAccount(me.name);delete sessionStorage.kwWord;go()
 }
 return {
  look,face,known:()=>asked||look(),get name(){return me.name},get game(){return me.game?.id},
  // After it is on the page.
  ready(){
   const f=$('who');if(!f)return
   row();f.onsubmit=e=>{e.preventDefault();enter()}
   // What was wrong with it stops being true as soon as somebody types.
   f.oninput=()=>{const p=$('who-says');if(p?.textContent){p.textContent='';f.classList.remove('no');for(const i of f.querySelectorAll('input'))i.removeAttribute('aria-invalid')}}
   $('peek').onclick=()=>{const p=$('pass'),on=p.type==='password';p.type=on?'text':'password';$('peek').textContent=on?'Hide':'Show';$('peek').setAttribute('aria-pressed',on);p.focus()}
   if(matchMedia('(pointer:fine)').matches)(side==='in'&&$('name').value?$('pass'):$('name')).focus({preventScroll:true})
  },
  turn(){const name=$('name')?.value;side=side==='in'?'new':'in';changed();if(name&&$('name')){$('name').value=name;$('pass').focus()}},
  async out(){await post('out');delete localStorage.kwName;fitAccount('');recallView(null);me={name:'',here:[]};side='in';await look();changed()}
 }
}
