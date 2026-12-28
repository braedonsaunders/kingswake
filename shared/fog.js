// Fog on Lake Nipissing does not roll in. It comes down the lake like a wall,
// at about the pace of a good boat, and goes on for a mile or so.
export const bank={every:14000,deep:2200,speed:10.5,top:88}
const ramp=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// It is made at night and goes when the sun has had time to work. Not every morning.
export function fogPower(time){
 const s=((time%2400)+2400)%2400,morning=Math.floor((time+500)/2400)
 if(morning%3===2)return 0
 return s>1900?ramp(s,2040,2200):1-ramp(s,430,620)
}
// Neither face of it is straight: it leans out over a bay and hangs back at a
// point. The picture works this out for itself, from the same three numbers.
export const sway=[[170,.0021,1.3],[95,.0053,.7],[48,.0127,2.1]],swayed=313
export const lean=z=>sway.reduce((v,[much,often,from])=>v+much*Math.sin(z*often+from),0)
// The bank nearest to somewhere. Both edges are in metres east of the middle.
export function fogAt(time,x,z=0){
 const k=fogPower(time),along=(time*bank.speed)%bank.every,n=Math.round((x-along)/bank.every),c=n*bank.every+along
 const back=c-bank.deep/2+lean(z+3100),front=c+bank.deep/2+lean(z)
 return {k,id:n,back,front,inside:k*ramp(Math.min(x-back,front-x),0,130)}
}
