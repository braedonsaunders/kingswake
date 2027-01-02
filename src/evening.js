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
