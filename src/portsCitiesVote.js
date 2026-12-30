import {oak} from './portsMason.js'

// The same candidate as the marionette on stage, printed in three inks.
// The posters and the omnibus destinations share a strip of the sign sheet.
export function printVote(g,y,h){
 g.save()
 g.translate(0,y)
 const paper='#ffe5ac',black='#1c302e',red='#a93026'
 const oval=(x,y,w,h,c)=>{
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill()
 }
 const line=(text,x,y,w,size,c)=>{
  g.font='bold '+size+'px Georgia'
  g.fillStyle=c;g.fillText(text,x,y,w)
 }
 g.fillStyle=paper;g.fillRect(0,0,1024,512)
 g.strokeStyle=red;g.lineWidth=7;g.strokeRect(10,10,364,492)
 line('VOTEZ',192,51,299,64,black)
 line('CANARD',192,114,339,73,red)
 oval(192,269,138,115,black)
 oval(192,269,130,107,red)
 oval(187,326,69,44,paper)
 oval(187,271,59,61,black)
 oval(228,288,56,15,paper)
 oval(213,256,12,12,paper)
 oval(217,254,6,6,black)
 oval(176,219,99,13,black)
 g.fillStyle=black;g.fillRect(119,150,114,71)
 g.fillStyle=paper;g.fillRect(119,192,114,12)
 for(const x of [160,211])oval(x,332,22,8,red)
 line('DUCK FOR MAYOR',192,410,338,48,black)
 line('VOTE • CITY HALL',192,467,335,40,red)
 for(const [i,text] of ['LE MARCHÉ','HÔTEL DE VILLE'].entries()){
  g.fillStyle=black;g.fillRect(404,i*216,620,166)
  line(text,714,i*216+85,576,76,paper)
 }
 g.restore()
 return {flyer:[.003,1-(y+508)/h,.371,1-(y+4)/h],
  bus:[0,216].map(k=>[.401,1-(y+k+159)/h,.994,1-(y+k+6)/h])}
}

function paper(m,w,h,z,[l,b,r,t]){
 m.face('letters',0xffffff,[-w/2,0,z],[w/2,0,z],[w/2,h,z],[-w/2,h,z],1,[l,b,r,b,r,t,l,t])
}

export function poster(m,vote){
 m.box('oak',oak,0,-.043,0,.91,1.17,.09)
 paper(m,.81,1.08,.052,vote.flyer)
}

export function destination(m,vote,market){
 m.box('oak',oak,0,-.048,0,1.92,.54,.08)
 paper(m,1.84,.45,.045,vote.bus[market?1:0])
}
