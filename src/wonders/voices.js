// A short roll for each instrument, cut once on approach. The space between
// calls matters too. Leave room to hear the oars and the birds again.
const {sin,exp,PI,min,max,abs,round,sqrt}=Math
const tau=2*PI
export const rate=16000
// The shipped stone recording rings at 222 Hz. The tuning card starts on D3.
const lowD=146.832
export const stakeRate=n=>lowD/222*2**(n/12)
export function roll(voice){
 const seconds=voice==='steeple'?tau/1.86*4:voice==='goose'?21:voice==='band'||voice==='solo'?8:12
 const pcm=new Float32Array(round(seconds*rate))
 let seed=731
 function sound(at,length,strength,wave,attack=.008,decay=2){
  const start=round(at*rate),n=round(length*rate)
  for(let i=0;i<n;i++){
   const t=i/rate,u=i/n
   pcm[(start+i)%pcm.length]+=strength*min(1,t/attack,(1-u)*18)*exp(-u*decay)*wave(t,u)
  }
 }
 function rush(at,length,vol,cut,attack=.02){
  let lo=0,bass=0
  sound(at,length,vol,()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   lo+=cut*(seed/2147483648-1-lo)
   bass+=cut*.11*(lo-bass)
   return lo-bass
  },attack)
 }
 function ring(at,pitch,vol,length=2){
  for(const [k,a,d] of [[1,1,1],[2.014,.47,.82],[2.77,.4,.49],[4.05,.22,.36],[5.35,.14,.19]]){
   sound(at,length*d,vol*a,t=>sin(tau*pitch*k*t),.002,4)
  }
 }
 function tap(at,vol,pitch=142){
  rush(at,.16,vol,.58,.002)
  sound(at,.17,vol,t=>sin(tau*pitch*t+1.6*sin(t*49)),.002,6)
 }
 function call(at,hz,length,volume,bend,edge=.3){
  sound(at,length,volume,(t,u)=>{
   const a=tau*hz*t+bend*sin(PI*u)+.21*sin(32*t)
   return sin(a)+edge*(sin(a*2)+.75*sin(a*3)+.5*sin(a*5))
  },.063,1.3)
 }
 function wheels(n,step){
  for(let i=0;i<n;i++){
   const t=i*step
   tap(t,.4,89+i%3*15)
   tap(t+.083,.21,191)
   rush(t,step,.52,.08)
   if(i%5===2)call(t,537,.26,.1,-14)
  }
 }
 function drip(t,hz){
  sound(t,.24,.61,x=>sin(tau*hz*x-16*sin(28*x)),.003,7)
  rush(t,.21,.28,.68)
 }
 switch(voice){
 case 'band':case 'solo':
  for(const [i,n] of [0,4,9,7,2,4,0,7,9,14,11,7,4,5,2].entries()){
   const solo=voice==='solo',hz=146.83*2**(n/12)
   call(i/3,solo?hz:hz*2,i%3?.29:.41,.6,-.65,.86)
   if(!solo&&i%3===0){
    call(i/3,146.83*2**([0,7,0,7,2][i/3]/12),.7,.74,-.51,.61)
    call(i/3,hz*1.335,.56,.41,-.48,.75)
   }
  }
  break
 case 'organ':case 'piano':
  for(const [i,n] of [7,9,14,12,9,4,5,2,9,7,4,0,2,5,4,9,7,0].entries()){
   const hz=261.63*2**(n/12),t=i*.48
   if(voice==='organ'){
    rush(t,.28,.23,.44)
    sound(t,.5,.64,x=>sin(tau*hz*x)+.26*sin(tau*hz*2.008*x)+.19*sin(tau*hz*3*x),.04,.44)
    call(t,130.81*2**([0,0,5,0,2,7][Math.floor(i/3)]/12)*(i%3?1.5:1),.34,.64,.21)
   }else{
    sound(t,1.8,.55,x=>sin(tau*hz*x)+.55*sin(tau*hz*1.002*x)+.2*sin(tau*hz*2.006*x),.005,5)
    if(!(i%3))tap(t,.2,72)
   }
  }
  break
 case 'steeple':
  ring(PI/3.72,189,.92,6)
  ring(PI/3.72+tau/1.86,189,.44,5)
  break
 case 'goose':
  for(const t of [.2,.61,9])call(t,393,.34,.7,-18,1.23)
  rush(2,.99,.89,.93,.14)
  break
 case 'fair':case 'camp':
  if(voice==='fair')wheels(27,.44)
  ring(.26,586,.57)
  ring(.68,586,.36)
  ring(7.49,586,.5)
  break
 case 'race':
  ring(1.6,1140,.47,.89)
  ring(1.89,1140,.52,.89)
  for(let i=0;i<16;i++)for(const k of [0,.14,.38,.47])tap(i*.75+k,.53,k>.2?128:163)
  break
 case 'post':
  for(let i=0;i<22;i++)rush(i*.54,.29,.83,.34)
  for(const [t,pitch] of [[1,952],[1.26,1132],[1.57,1068],[2.19,846]])call(t,pitch,.25,.21,-2,.04)
  break
 case 'house':case 'cow':case 'moose':
  if(voice==='house'){
   wheels(11,1.09)
   for(const t of [1.9,5.1,9.5])call(t,128,.82,.41,-22,.83)
  }
  call(3,voice==='moose'?78:114,1.81,.8,-47,.75)
  rush(5,.85,1.4,.16,.15)
  if(voice==='house')call(8,92,1.52,.68,18,.56)
  break
 case 'wheels':wheels(17,.71);break
 case 'drip':for(const t of [.1,.79,2.61,2.8,6.01,8.68,9.18])drip(t,618+t*47);break
 case 'copper':case 'gate':case 'desk':case 'school':
  ring(.45,{copper:322,gate:417,desk:1050,school:752}[voice],.57)
  if(voice!=='desk')ring(.72,voice==='school'?752:518,.4)
  if(voice==='gate')call(5,347,.91,.24,43,.87)
  break
 case 'pipe':case 'steam':case 'fog':
  for(const t of [.3,2.5]){
   const hz={pipe:1120,steam:320,fog:103}[voice],length=voice==='pipe'?.51:1.8
   call(t,hz,length,.61,-1)
   call(t,hz*(voice==='pipe'?1.014:1.49),length,.49,-1.1)
   rush(t,length,.61,.33,.12)
  }
  break
 case 'echo':
  for(let i=0;i<6;i++)call(.2+i*.83,326,.59,.79**i,-38,.59)
  break
 case 'sand':
  for(const [i,n] of [0,7,12].entries()){
   const hz=lowD*2**(n/12)
   sound(i*.8,9,.32,t=>sin(tau*hz*t+.4*sin(t*2)),2.6)
  }
  rush(.1,11,.7,.06,2)
  break
 case 'hives':case 'wires':case 'cord':
  for(let i=0;i<11;i++){
   const hz=(voice==='hives'?142:voice==='wires'?321:463)*(1+(i%3)*.5)+sin(13*i)*4
   sound(i*.93,3,.32,t=>sin(tau*hz*t+sin(t*3+i)),voice==='cord'?.007:.8)
  }
  rush(.1,11,.9,.09,2)
  break
 case 'clock':for(let i=0;i<12;i++)tap(i,.58,i%2?829:655);break
 case 'knock':case 'wood':
  for(const t of [.3,.56,.91,6.13,6.53])tap(t,.65,voice==='wood'?201:123)
  break
 case 'sleep':
  for(const t of [.3,5.9]){
   rush(t,2,.89,.25,.45)
   call(t,81,1.39,.22,26,.62)
  }
  break
 case 'cloth':case 'pages':case 'leaves':case 'wind':case 'water':case 'falls':
  for(let i=0;i<8;i++){
   const long=voice==='falls'||voice==='wind'
   const cut={falls:.54,wind:.054,leaves:.68,pages:.84,cloth:.24,water:.13}[voice]
   rush(1.5*i,long?5:voice==='pages'?.58:1.88,.54+.32*sin(i*8),cut,long?1.5:.21)
   if(voice==='water'&&i%3===0)drip(i*1.5+.44,465+i*87)
  }
  break
 }
 // The quietest town bell peaks at .21 and averages .022 RMS. Allow for
 // two neighbours sounding together, even standing between them.
 let peak=0,power=0
 for(const v of pcm){peak=max(peak,abs(v));power+=v*v}
 const gain=min(.078/max(.001,peak),.009/sqrt(power/pcm.length))
 for(let i=0;i<pcm.length;i++)pcm[i]*=gain
 return pcm
}
