// The drawings of a lakeside lodge, bay by bay, for whoever has the timber.
// Every line is something a player can do with the kit of parts: lay a floor,
// fit a piece, set down a chair. Bays are 3 m. i runs east and j runs down to
// the lake. Sides are s, e, n, w and storeys count from 0 at the ground.
const side={s:0,e:1,n:2,w:3}
export const origin={x:-19722,z:-771}
export const place=(i,j)=>({x:origin.x+3*i,z:origin.z+3*j})

// Where each floor begins, which settles its height, and where to stand meanwhile.
export const levels={house:{first:[1,3],block:true,rise:0},shore:{first:[3,10],trestle:true,rise:4},boat:{first:[10,13],trestle:true,rise:3}}
export const stand=place(8,8)

export function drawings(){
 const bays=new Map(),parts=[],things=[]
 const lay=(i,j,how='house')=>{const k=i+'/'+j;if(!bays.has(k))bays.set(k,{i,j,how})}
 const block=(i0,i1,j0,j1,f)=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)f(i,j)}
 const fit=(i,j,slot,kind,more={})=>parts.push({i,j,slot,kind,...more})
 // A run of pieces along one side: north and south go east, east and west go
 // down to the lake. One letter a bay, a dot for nothing.
 const kinds={W:'wall',w:'window',g:'glazed',b:'bay',G:'lights',a:'arch',d:'door',h:'hearth',r:'rail',s:'steps'}
 const run=(l,d,i,j,text,mat)=>[...text].forEach((c,n)=>{
  if(c==='.')return
  const k=kinds[c],along='ns'.includes(d);fit(i+(along?n:0),j+(along?0:n),'e'+l+side[d],k,c==='s'?{}:{mat:mat||'timber'})
 })
 const floor=(i0,i1,j0,j1,kind,r=0)=>block(i0,i1,j0,j1,(i,j)=>fit(i,j,'floor',kind,kind==='flag'?{}:{r}))
 const loft=(l,i0,i1,j0,j1,skip=()=>false)=>block(i0,i1,j0,j1,(i,j)=>skip(i,j)||fit(i,j,['','loft','loft2','loft3'][l],'loft'))
 const stair=(l,i,j,d)=>fit(i,j,['','loft','loft2','loft3'][l],'stairs',{r:side[d]})
 const roof=(at,i,j,kind,d,mat='shake')=>fit(i,j,'roof',kind,{r:side[d],mat,at})
 const paint=(i0,i1,j0,j1,tone)=>block(i0,i1,j0,j1,(i,j)=>fit(i,j,'trim','paint',{paint:tone}))
 const put=(kind,i,j,u=0,v=0,r=0,l=0)=>things.push({kind,i,j,u,v,r,l})

 // ---- What stands on stone --------------------------------------------------
 block(0,7,1,4,(i,j)=>lay(i,j))              // the long house
 block(2,5,5,6,(i,j)=>lay(i,j))              // the great hall, out towards the water
 block(8,9,4,5,(i,j)=>lay(i,j))              // the tower
 block(8,10,1,2,(i,j)=>lay(i,j))             // the kitchen
 block(3,4,0,0,(i,j)=>lay(i,j))              // the portico
 block(-1,-1,1,5,(i,j)=>lay(i,j));block(0,1,5,5,(i,j)=>lay(i,j)) // the verandah
 block(6,7,5,5,(i,j)=>lay(i,j))              // the porch under the balcony
 block(0,1,6,6,(i,j)=>lay(i,j));block(6,7,6,6,(i,j)=>lay(i,j));block(0,7,7,7,(i,j)=>lay(i,j)) // the terrace
 block(8,10,3,3,(i,j)=>lay(i,j))             // the kitchen yard
 block(8,9,6,6,(i,j)=>lay(i,j))              // and under the tower
 // Down at the lake: a landing at the foot of the steps, a jetty and a boathouse.
 block(3,4,8,8,(i,j)=>lay(i,j,'shore'))
 block(2,5,9,9,(i,j)=>lay(i,j,'shore'));block(3,3,10,14,(i,j)=>lay(i,j,'shore'));lay(2,14,'shore');lay(4,14,'shore')
 block(10,11,11,14,(i,j)=>lay(i,j,'boat'));block(10,10,9,10,(i,j)=>lay(i,j,'boat'))

 // ---- Ground floor ----------------------------------------------------------
 const L='log',S='stone',B='batten',C='timber',P='lime'
 floor(0,1,1,4,'parquet',1);floor(2,5,1,2,'flag');floor(2,5,3,6,'parquet');floor(6,7,1,4,'parquet',1)
 floor(8,10,1,2,'flag');floor(8,9,4,5,'flag')
 run(0,'n',0,1,'wgwddwgw',L);run(0,'w',0,1,'ghgg',L);run(0,'s',0,4,'dg',L);run(0,'s',6,4,'dg',L)
 run(0,'w',2,5,'gh',S);run(0,'e',5,5,'gg',S);run(0,'s',2,6,'GddG',S)
 run(0,'n',8,1,'wgw',L);run(0,'e',10,1,'hg',L);run(0,'s',8,2,'dgw',L)
 run(0,'n',8,4,'Wg',S);run(0,'e',9,4,'gg',S);run(0,'s',8,5,'gg',S);run(0,'w',8,5,'d',S)
 run(0,'e',7,3,'da',L)
 // Within: library and parlour to the west, dining and music rooms to the east.
 run(0,'w',2,1,'WaaW',P);run(0,'s',0,2,'Wa',P)
 run(0,'e',5,1,'WaaW',P);run(0,'s',6,2,'aW',P);run(0,'e',7,1,'Wa',P)

 // ---- First floor: a gallery over the hall and five bedrooms -----------------
 loft(1,0,1,1,4);loft(1,2,5,1,3,(i,j)=>i===5&&j===1);loft(1,6,7,1,4);stair(1,5,1,'e')
 loft(1,6,7,5,5);loft(1,8,9,4,5)
 run(1,'n',0,1,'gwgGGgwg',B);run(1,'w',0,1,'ghgg',B);run(1,'s',0,4,'gg',B);run(1,'s',6,4,'dg',B)
 run(1,'w',2,5,'gW',S);run(1,'e',5,5,'gg',S);run(1,'s',2,6,'GGGG',S)
 run(1,'e',7,1,'WWgd',B)
 run(1,'e',10,1,'Wg',B)
 run(1,'n',8,4,'gg',B);run(1,'e',9,4,'gg',B);run(1,'s',8,5,'bb',B);run(1,'w',8,5,'d',B)
 run(1,'w',2,1,'dWdw',P);run(1,'s',0,2,'WW',P);run(1,'e',5,1,'Wddw',P);run(1,'s',6,2,'WW',P)
 run(1,'s',2,3,'rrrr');run(1,'s',6,5,'rr')

 // ---- Under the roof ---------------------------------------------------------
 loft(2,0,1,1,4);loft(2,2,5,1,2,(i,j)=>i===2&&j===2);loft(2,6,7,1,4);stair(2,2,2,'w')
 loft(2,8,9,4,5,(i,j)=>i===9&&j===4);stair(2,9,4,'n')
 run(2,'w',0,1,'WWgW',B);run(2,'e',7,1,'WggW',B)
 run(2,'w',2,1,'WdWW',P);run(2,'e',5,1,'WdWW',P)
 run(2,'s',2,2,'rrrr')
 run(2,'s',2,6,'GGGG',S)
 run(2,'n',8,4,'gg',B);run(2,'e',9,4,'gg',B);run(2,'s',8,5,'gg',B);run(2,'w',8,5,'g',B)
 // The peaks, and the room at the top of the tower.
 run(3,'w',0,2,'Wg',B);run(3,'e',7,2,'gg',B);run(3,'w',2,2,'WW',P);run(3,'e',5,2,'WW',P);run(3,'s',3,6,'GG',S)
 loft(3,8,9,4,5,(i,j)=>i===8&&j===5);stair(3,8,5,'w')
 run(3,'n',8,4,'gg',B);run(3,'e',9,4,'gg',B);run(3,'s',8,5,'gg',B);run(3,'w',8,4,'gg',B)

 // ---- Roofs ------------------------------------------------------------------
 for(let i=0;i<8;i++){if(i!==3&&i!==4)roof(2,i,1,[1,6].includes(i)?'dormer':'slope','n');roof(3,i,2,'slope','n')}
 roof(2,3,1,'valley','n');roof(2,4,1,'valley','e');run(2,'n',3,1,'GG',B)
 for(const i of [0,1,2,5,6,7])roof(3,i,3,'slope','s')
 for(const i of [0,1,6,7])roof(2,i,4,[1,6].includes(i)?'dormer':'slope','s')
 roof(2,2,4,'valley','w');roof(3,3,3,'valley','w');roof(2,5,4,'valley','s');roof(3,4,3,'valley','s')
 roof(3,3,4,'slope','w');roof(3,4,4,'slope','e')
 for(const j of [5,6]){roof(2,2,j,'slope','w');roof(3,3,j,'slope','w');roof(3,4,j,'slope','e');roof(2,5,j,'slope','e')}
 for(const [i,j,d] of [[8,4,'n'],[8,5,'w'],[9,5,'s'],[9,4,'e']])roof(4,i,j,'corner',d,'copper')
 for(const i of [8,9,10]){roof(1,i,1,'slope','n');roof(1,i,2,'slope','s')}
 roof(1,3,0,'slope','w');roof(1,4,0,'slope','e')
 for(let j=1;j<5;j++)roof(1,-1,j,'porch','w')
 roof(1,-1,5,'porchend','w');for(const i of [0,1])roof(1,i,5,'porch','s')

 // ---- Out of doors -----------------------------------------------------------
 run(0,'w',-1,1,'rr.rr');run(0,'s',0,7,'rrrssrrr');run(0,'w',3,8,'r');run(0,'e',4,8,'r');run(0,'w',0,6,'rr');run(0,'e',7,7,'r');run(0,'s',8,6,'rr');run(0,'e',9,6,'r');run(0,'s',-1,5,'r')
 run(0,'e',10,3,'s');run(0,'s',10,3,'r')
 run(0,'w',3,0,'r');run(0,'e',4,0,'r')
 // The landing and the jetty.
 run(0,'e',5,9,'s');run(0,'w',2,9,'r');run(0,'s',2,9,'r.rr');run(0,'n',2,9,'r..r')
 run(0,'w',3,10,'rrrr');run(0,'e',3,10,'rrrr')
 // The boathouse: boats below, a room above them, and a balcony over the water.
 run(0,'n',10,11,'dw',B);run(0,'w',10,11,'gwg',B);run(0,'e',11,11,'gwg',B);run(0,'s',10,13,'aa',B)
 floor(10,11,11,14,'pine',1);run(0,'n',10,9,'s');run(0,'w',10,9,'rr');run(0,'e',10,9,'.r')
 loft(1,10,11,11,14,(i,j)=>i===11&&j===11);stair(1,11,11,'n')
 run(1,'n',10,11,'gg',B);run(1,'w',10,11,'gwg',B);run(1,'e',11,11,'gwg',B);run(1,'s',10,13,'dd',B)
 run(1,'w',10,14,'r',B);run(1,'e',11,14,'r',B);run(1,'s',10,14,'rr',B)
 run(2,'n',10,11,'GG',B);run(2,'s',10,13,'GG',B)
 for(let j=11;j<14;j++){roof(2,10,j,'slope','w');roof(2,11,j,'slope','e')}
 for(const b of bays.values())if(b.how==='boat')fit(b.i,b.j,'trim','paint',{paint:'ember'})
 for(const b of bays.values())if(b.how==='shore')fit(b.i,b.j,'trim','paint',{paint:'moss'})
 for(const [k,b] of bays)if(b.how==='house')fit(b.i,b.j,'trim','paint',{paint:'moss'})
 furnish(put)
 return {bays:[...bays.values()],parts,things}
}

// Which way a thing looks: s, e, n, w again. u and v are metres from the middle
// of its bay, and l the storey it stands on.
function furnish(set){
 const put=(l,i,j,...list)=>{for(const [kind,u,v,d='s'] of list)set(kind,i,j,u,v,side[d],l)}
 const table=(l,i,j,along='ns')=>put(l,i,j,...along==='ns'?[['supper',0,0,'e'],['seat',-.78,-.45,'e'],['seat',-.78,.45,'e'],['seat',.78,-.45,'w'],['seat',.78,.45,'w']]:[['supper',0,0,'s'],['seat',-.45,-.78,'s'],['seat',.45,-.78,'s'],['seat',-.45,.78,'n'],['seat',.45,.78,'n']])
 // The great hall: two long tables, and good chairs about the fire.
 for(const j of [4,5]){table(0,4,j);put(0,3,j,['runner',.7,0])}
 put(0,2,6,['carpet',.1,.15,'e']);put(0,3,6,['settee',-.1,.1,'w'],['lamp',.95,-.95])
 put(0,2,5,['throne',.1,.6,'s'],['candles',-.85,.2,'e']);
 put(0,2,4,['banner',-.92,0,'e']);put(0,5,4,['banner',.92,0,'w'],['lamp',.95,.95])
 put(0,5,5,['cabinet',.92,-.4,'w'],['bloom',.85,.85]);put(0,5,6,['pine',.85,.85],['globe',-.3,.5])
 put(0,2,3,['lamp',-.95,-.95])
 // Inside the front door.
 put(0,3,1,['runner',.55,0]);put(0,4,1,['runner',-.55,0],['pine',.85,-.85]);put(0,2,1,['cabinet',-.92,-.3,'e'],['lamp',-.95,.75])
 // Library.
 put(0,1,1,['books',.92,.3,'w'],['globe',-.5,-.75]);put(0,0,1,['desk',0,-.8,'s'],['seat',0,-.05,'n'],['lamp',-.95,.9])
 put(0,0,2,['carpet',.1,-.15],['seat',.85,-.75,'w'],['seat',.85,.2,'w'],['books',-.1,.9,'n']);put(0,1,2,['candles',-.85,.9])
 // Parlour.
 put(0,0,3,['cabinet',.2,-.92,'s'],['settee',-.8,.2,'e'],['lamp',-.95,-.95]);put(0,1,3,['carpet',-.15,.1])
 put(0,1,4,['settee',.35,.8,'n'],['bloom',-.85,.85]);put(0,0,4,['seat',-.85,-.6,'e'],['stool',.85,-.75])
 // Dining room, music room, and breakfast in the tower.
 table(0,6,1,'ew');put(0,7,1,['supper',-.3,0,'s'],['seat',-.5,.78,'n'],['seat',.3,.78,'n'],['seat',-.3,-.8,'s']);put(0,7,2,['cabinet',-.3,.92,'n'],['lamp',.9,.95]);put(0,6,2,['lamp',-.95,.95])
 put(0,6,4,['settee',-.8,-.25,'e'],['stool',.4,-.85]);put(0,7,3,['loom',-.4,-.85,'s'],['lamp',.95,-.95]);put(0,7,4,['carpet',-.15,0],['bloom',-.85,.85])
 table(0,9,5);put(0,9,4,['pine',.85,-.85],['cabinet',-.4,-.92,'s']);put(0,8,4,['lamp',.95,-.95]);put(0,8,5,['bloom',-.1,.85])
 // Kitchen.
 put(0,9,1,['pot',-.55,-.75,'s'],['chest',.75-.1,-.85,'s']);put(0,8,1,['cabinet',.3,-.92,'s'],['lamp',-.95,-.95]);put(0,9,2,['supper',0,.1,'s'],['stool',-.4,-.65],['stool',.5,-.65])
 put(0,10,1,['runner',.1,0,'s'],['stool',-.8,.8]);put(0,10,2,['pot',.65,.5,'w'],['chest',-.5,.86,'n'],['lamp',.95,-.85])

 // ---- First floor -------------------------------------------------------------
 put(1,3,1,['settee',0,-.8,'s'],['bloom',1.05-.2,.85]);put(1,4,1,['lamp',.95,-.95],['pine',-.85,-.85]);put(1,4,2,['runner',0,0,'e'])
 put(1,3,3,['stool',-.6,.85]);put(1,2,3,['lamp',.95,.95]);put(1,5,3,['lamp',-.95,.95])
 put(1,0,1,['bed',-.15,-.45,'e'],['lamp',-.95,.6]);put(1,1,1,['cabinet',0,-.92,'s']);put(1,0,2,['carpet',.1,-.1],['chest',.3,.86,'n']);put(1,1,2,['bath',0,.7,'n'],['candles',.8,-.8])
 put(1,0,4,['bed',-.15,.45,'e'],['lamp',-.95,-.8]);put(1,0,3,['cabinet',.2,-.92,'s'],['carpet',.1,.15]);put(1,1,4,['desk',.1,.8,'n'],['seat',.1,.05,'s']);put(1,1,3,['bloom',-.8,-.85])
 put(1,7,1,['bed',.15,-.45,'w'],['lamp',.95,.7]);put(1,6,1,['cabinet',.2,-.92,'s'],['seat',-.85,.3,'e']);put(1,7,2,['chest',.2,.86,'n'],['carpet',0,-.1]);put(1,6,2,['bloom',.8,.85])
 put(1,7,3,['bed',-.2,-.15,'s'],['lamp',.95,-.95]);put(1,6,3,['cabinet',.3,-.92,'s'],['carpet',.15,.15]);put(1,7,4,['settee',.1,.8,'n']);put(1,6,4,['seat',-.85,-.5,'e'],['bloom',-.85,.8])
 put(1,8,4,['bath',.2,-.7,'s'],['lamp',-.95,.95-.4]);put(1,9,5,['settee',.1,.8,'n'],['pine',.85,-.1]);put(1,8,5,['carpet',.15,-.1],['seat',.4,.85,'n'])

 // ---- Under the roof: bunks to the west, a workroom to the east -----------------
 for(const v of [-.6,.6]){put(2,0,2,['cot',-.15,v,'e']);put(2,0,3,['cot',-.15,v,'e'])}
 put(2,1,3,['chest',.85,-.5,'w'],['chest',.85,.6,'w'],['runner',-.6,0]);put(2,1,2,['lamp',-.1,-.9]);put(2,1,1,['stool',0,.6])
 put(2,6,3,['loom',-.85,0,'e'],['lamp',-.9,.95]);put(2,7,2,['desk',.8,0,'w'],['seat',.05,0,'e']);put(2,7,3,['books',.92,.1,'w'],['globe',-.4,.5]);put(2,6,2,['carpet',.15,0]);put(2,6,1,['rack',0,.7,'s'])
 put(2,3,2,['settee',.1,-.7,'s']);put(2,4,2,['globe',0,-.6],['lamp',.95,.9]);put(2,5,1,['chest',.6,.8,'n'])
 // The tower: charts, and at the very top a light and a glass to the horizon.
 put(2,9,5,['desk',.1,.8,'n'],['seat',.1,.05,'s'],['lamp',.95,-.9]);put(2,8,4,['books',.2,-.92,'s'],['globe',.6,.5])
 put(3,9,5,['lamp',.2,.2],['seat',-.75,-.4,'s'],['stool',.85,-.85]);put(3,9,4,['settee',.1,-.75,'s'],['candles',-.85,.5]);put(3,8,4,['carpet',.15,.1],['seat',-.85,-.8,'e'])

 // ---- Out of doors ------------------------------------------------------------
 put(0,3,0,['lamp',-.8,-.9],['pine',-.8,.8]);put(0,4,0,['lamp',.8,-.9],['pine',.8,.8])
 put(0,-1,2,['seat',.8,-.5,'w'],['seat',.8,.5,'w']);put(0,-1,4,['settee',.75,0,'w'],['bloom',-.6,.85]);put(0,1,5,['settee',.3,-.75,'s'],['lamp',-.95,-.9])
 put(0,6,5,['seat',.6,-.75,'s']);put(0,7,5,['seat',-.6,-.75,'s'],['lamp',.95,-.95])
 put(1,6,5,['seat',.4,-.6,'s'],['bloom',-.8,.7]);put(1,7,5,['seat',-.3,-.6,'s'],['lamp',.95,.75])
 put(0,0,7,['pine',-.75,.75],['lamp',.7,.8]);put(0,2,7,['lamp',.9,.8],['bloom',-.6,.75]);put(0,5,7,['lamp',-.9,.8],['bloom',.6,.75]);put(0,7,7,['pine',.75,.75],['lamp',-.6,.8]);put(0,9,6,['lamp',.75,.75],['pine',-.4,.7])
 put(0,6,6,['brazen',.6,.8],['settee',.3,-.75,'s'],['stool',-.6,.8]);put(0,0,6,['settee',0,.6,'n'])
 put(0,8,3,['bloom',.4,-.8],['chest',-.6,.8,'n']);put(0,10,3,['lamp',.8,.7]);put(0,9,3,['stool',0,.8],['bloom',.7,.8])
 put(0,2,9,['lamp',-.7,.7]);put(0,5,9,['lamp',.7,.7]);put(0,3,11,['lamp',.75,.6]);put(0,3,13,['lamp',-.75,-.6]);put(0,2,14,['brazen',-.2,0],['stool',-.3,.9],['stool',.8,-.6]);put(0,4,14,['settee',.1,-.7,'s'],['lamp',.9,.8])
 // The boathouse.
 put(0,10,12,['table',-.75,0,'e']);put(0,10,11,['rack',-.9,-.2,'e'],['lamp',-.95,.8]);put(0,11,13,['chest',.85,-.6,'w'],['chest',.85,.6,'w']);put(0,10,13,['lamp',-.95,.9]);put(0,11,14,['lamp',.85,.85])
 table(1,10,12,'ns');put(1,11,12,['settee',.75,0,'w'],['carpet',-.15,0]);put(1,10,11,['cabinet',-.9,.1,'e'],['lamp',.3,-.95]);put(1,11,13,['lamp',.95,.3],['bloom',.85,-.6]);put(1,10,14,['seat',.2,.3,'s'],['bloom',-.8,.8]);put(1,11,14,['seat',-.2,.3,'s'],['lamp',.85,.85])
}
