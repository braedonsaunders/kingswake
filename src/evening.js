// Some offers act entirely on this page. Send only the third press, never
// a stream of keys or the contents of a conversation.
export function presses(send,now=()=>performance.now()){
 let last='',first=0,count=0
 return label=>{
  const prompt=typeof label==='string'?label.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().slice(0,120):''
  const at=now()
  if(prompt!==last||at-first>8000){last=prompt;first=at;count=0}
  if(prompt&&++count===3)send('repeatPrompt',{prompt})
 }
}

export function askHere(panel,send,view,eye){
 const form=document.createElement('form')
 form.id='evening-note'
 form.innerHTML='<label for="evening-text">Something wrong here?</label><input id="evening-text" autocomplete="off" maxlength="240" required><button class="pm-link">Send</button><small role="status"></small>'
 const input=form.querySelector('input'),button=form.querySelector('button')
 form.onsubmit=e=>{
  e.preventDefault()
  const text=input.value.trim()
  if(!text||button.disabled)return
  button.disabled=true
  form.querySelector('small').textContent='Sending…'
  send('eveningNote',{text,view,eye})
 }
 panel.append(form)
}
export function answered(m){
 const form=document.getElementById('evening-note')
 if(!form)return
 form.querySelector('small').textContent=m.text
 const input=form.querySelector('input')
 if(m.saved)input.value=''
 form.querySelector('button').disabled=false
}
