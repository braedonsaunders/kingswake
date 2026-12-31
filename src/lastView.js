// One picture in this browser. The lake never receives it. Match against
// the signed-in session, including moves made on another computer.
let picture,busy=false,again=0,previous,revision=0
export function matchesView(me,view){
 const p=me?.position
 return !!(me?.name&&p&&view?.name===me.name&&Math.hypot(p.x-view.x,p.z-view.z)<180)
}
export async function recallView(me){
 const read=++revision
 picture=null
 try{
  if(!me?.name){delete localStorage.kwView;return}
  if(!me.position||!localStorage.kwView)return
  const info=JSON.parse(localStorage.kwView)
  if(!matchesView(me,info)||!info.src?.startsWith('data:image/webp;base64,'))return
  const image=new Image()
  image.alt=''
  image.src=info.src
  await image.decode()
  if(read===revision)picture={name:info.name,place:info.place,image}
 }catch{}
}

// Pick once, before the title disappears. A slow read must never swap
// pictures or change a line of text halfway through the crossing.
export function showView(el,name,place){
 if(!el.hidden)return
 const saved=!place&&picture?.name===name?picture:null
 el.querySelector('.view').replaceChildren(...(saved?[saved.image]:[]))
 el.querySelector('h2').textContent=place||saved?.place||'Lake Nipissing'
 revision++
 picture=null
}

// Take only the world canvas, before the browser presents it. The
// compass, chat, names and other overlays live on separate elements.
export function rememberView(canvas,name,q,where){
 if(!q||busy||document.hidden)return
 const now=performance.now()
 if(!again){again=now+2000;return}
 if(now<again||Math.abs(q.pitch||0)>.55)return
 const {x,z,yaw=0}=q
 if(previous&&Math.hypot(x-previous.x,z-previous.z)<12&&Math.abs(yaw-previous.yaw)<.65)return
 again=now+15000
 const sheet=document.createElement('canvas'),scale=Math.min(1,1440/canvas.width,960/canvas.height)
 sheet.width=Math.round(scale*canvas.width);sheet.height=Math.round(scale*canvas.height)
 const info={name,x,z,place:where(q)}
 previous={x,z,yaw}
 try{
  sheet.getContext('2d',{alpha:false}).drawImage(canvas,0,0,sheet.width,sheet.height)
  busy=true
  sheet.toBlob(blob=>{
   if(!blob||blob.size>500000||blob.type!=='image/webp'){busy=false;return}
   const reader=new FileReader()
   reader.onloadend=()=>{
    busy=false
    try{
     if(reader.result&&localStorage.kwName===name)localStorage.kwView=JSON.stringify({...info,src:reader.result})
    }catch{}
   }
   reader.readAsDataURL(blob)
  },'image/webp',.86)
 }catch{busy=false}
}
