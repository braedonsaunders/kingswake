import * as THREE from 'three';

const {sin,cos,PI,abs,max,sqrt,exp} = Math;
const {lerp,smoothstep} = THREE.MathUtils;
const sides=[-1,1];
const flesh=0x3000000;
const spot=(x,w)=>exp(-((x/w)**2));

// All the feature curves are measured on the same surface as the skull.
// Numbers in the profile are height, width, depth, centre, and nasal projection.
export function portrait(m,o) {
  const {skin,settler,raider,merchant,smith}=o;
  const hair=flesh+o.hair;
  const jaw=settler ? -.47 : smith ? .67 : merchant ? .27 : 0;
  const breadth=smith ? 1.07 : merchant ? 1.03 : settler ? .97 : 1;
  const nose=settler ? .86 : merchant ? 1.17 : 1;
  const rows=[
    [155.4,2,2.2,-5.47],[155.78,3.25+jaw,3.75,-4.86],[156.45,4.4+jaw,5.08,-4.22],
    [157.35,5.5+jaw,6.32,-3.28],[158.42,6.34+jaw,7.27,-2.28],
    [159.35,6.76+jaw,7.81,-1.91],[160.26,7.01+jaw,8.12,-1.66],
    [161.54,7.36+jaw*.6,8.58,-1.26,.11],[162.4,7.58+jaw*.4,8.94,-.87,.32],
    [162.83,7.68,9.16,-.62,1.72],[163.36,7.78,9.31,-.38,2.88],
    [163.95,7.94,9.36,-.32,3.01],[164.54,8.07,9.38,-.24,2.45],
    [165.48,8.13,9.42,-.11,1.86],[166.37,8.1,9.37,-.08,1.42],
    [167.2,8.02,9.47,-.02,1],[168,8.02,9.63,.02,.63],[168.84,8.11,9.89,.01,.33],
    [169.75,8.23,9.94,.04,.12],[171,8.38,9.96,.08],[173.7,8.15,9.81,.28],
    [176.4,6.99,8.52,.57],[178.5,4.8,6.61,.78],[179.6,2,3.21,1]
  ];
  function surface(x,y,row) {
    if(!row){
      let i=1;
      while(i<rows.length-1&&rows[i][0]<y)i++;
      const a=rows[i-1], b=rows[i], f=(y-a[0])/(b[0]-a[0]);
      row=b.map((v,k)=>lerp(a[k]??0,v,f));
    }
    const [,w,d,z,bridge=0]=row;
    const u=abs(x), c=sqrt(max(0,1-(u/(w*breadth))**2));
    const socket=spot(u-3.43,2.34)*spot(y-167,1.47);
    const ridge=spot(u-3.17,2.26)*spot(y-168.96-.09*u,.79);
    const cheek=spot(u-4.67,2.05)*spot(y-164.27,1.59);
    const hollow=spot(u-5.29,1.42)*spot(y-161.05,1.94);
    const ala=spot(u-1.36*nose,.68)*spot(y-163.39,.64);
    const nasal=bridge*nose*spot(u,1.17*nose)+ala*(smith?1.49:1.09);
    const muzzle=spot(u,3.16)*spot(y-160.18,1.51);
    const plane=z-d*c-c*(1-c)*5.1+(socket*.72-ridge*.4-cheek*.66+hollow*.32)*c;
    return plane-nasal-.4*muzzle+.12*spot(u,.27)*spot(y-161.58,.73);
  }
  // Concentrate vertices along the bridge, and put the seam at the nape.
  const angles=[0,.052,.099,.15,.202,.26,.33,.415,.51,.61,.72,.85,1,1.16,1.34,1.54,1.78,2.09,2.44,2.8,PI];
  const arc=[...angles,...angles.slice(1,-1).reverse().map(a=>-a)];
  // Only the band between cowl and veil is visible on the masked figures.
  const visible=raider?rows.slice(8,21):rows;
  const start=m.grid(skin,arc.length,visible.length,(i,j)=>{
    const a=arc[i], [y,w,d,z]=visible[j], c=cos(a), x=w*breadth*sin(a), u=abs(x);
    const height=y+(1-smoothstep(y,155,161))*(1-c)*2.35;
    if(c<0)return [x,height,z-d*c,.72];
    const depth=surface(x,y,visible[j]);
    const shade=1-.48*spot(u-3.2,2.64)*spot(y-167.5,1.54)
      -.24*spot(y-162.65,.52)*spot(u,2.51)-.32*spot(y-158.57,.41)*spot(u,1.86)
      -.24*spot(u-6.2,1.5)*spot(y-161.5,2.11)+.09*spot(y-164.5,1.45)*spot(u-4,2.14)
      -.31*smoothstep(y,169.8,172.8)-.27*(1-smoothstep(y,155.6,157));
    return [x,height,depth,shade];
  },true);
  for(let j=0;j<visible.length;j++)for(let i=0;i<arc.length;i++){
    const k=(start+j*arc.length+i)*3;
    const u=abs(m.positions[k])*100,y=m.positions[k+1]*100;
    const flush=max(0,cos(arc[i]))*(.25*spot(u-4.7,2)*spot(y-164,1.48)+.26*spot(u,1.6)*spot(y-163.5,1.12));
    m.colors[k]*=1+.21*flush;
    m.colors[k+1]*=1-flush;
    m.colors[k+2]*=1-.65*flush;
  }
  for(const s of sides){
    eye(m,o,s,surface,hair);
    if(raider)continue;
    const ear=s*8.08*breadth;
    m.oval(skin,ear,164.38,-.52,1.36,2.58,1.49,9,6);
    const rim=[[.07,1.33,-1.79,.2],[.56,2.39,-1.37],[1.34,2.49,-.72],[1.46,1.41,-.72],
      [1.22,-.07,-1.21],[.71,-1.53,-1.58,.4]];
    m.cord(skin,rim.map(([x,y,z,r])=>[ear+s*x,164.35+y,z,r]),.32,.35);
    m.oval(0x914536,ear+s*.64,164.85,-1.68,.49,1.19,.29);
    m.cord(skin,[[ear+s*.31,165.61,-1.96,.28],[ear+s*.69,165.14,-1.96],[ear+s*.41,164.22,-2,.43]],.19);
    if(merchant||settler) {
      const hoop=Array.from({length:13},(_,i)=>[ear+s*.57,161.03+1.3*cos(i*PI/6),-1+sin(i*PI/6)]);
      m.cord(0x2efb353,hoop,.22);
      m.oval(0x2ffe09a,ear+s*.57,162.27,-1.51,.4,.4,.39,6,4);
    }
    m.oval(0x491f1a,1.17*nose*s,163.07,-11.02-(nose-1)*1.21-(smith?.28:0),.46,.205,.31,8,4);
  }
  if(!raider)mouth(m,o,surface);
  if(settler) {
    for(let i=0;i<30;i++){
      const x=(i%2?1:-1)*(.4+5.2*m.random()),y=164.1+1.38*m.random()+abs(x)*.07;
      const r=.04+.055*m.random();
      m.oval(0x9c573b,x,y,surface(x,y)-.026,r,r*.89,.048,4,2);
    }
  }
}

function eye(m,o,s,surface,hair){
  const {skin,settler,player,raider,merchant,smith}=o;
  const paint=settler ? 0x4e2522 : 0x391d18;
  const tint=settler ? 0x427663 : player ? 0x4d8182 : raider ? 0xa36a32 : 0x794627;
  const center=smith ? 3.5 : 3.34, half=settler ? 1.81 : 1.72;
  const aperture=raider ? .43 : smith ? .52 : settler ? .646 : .55;
  const cx=s*center;
  const axis=raider?.29:merchant?-.045:.105;
  const curve=u=>.98*max(0,1-u*u)**.79;
  const rise=u=>.06+axis*u;
  // Cornea bulges ahead of the socket, tapering back into the canthi.
  function eyeZ(u,v) {
    return -9.32+.66*u+.17*u*u+.15*v*v;
  }
  const lid=(u,upper)=>rise(u)+aperture*(upper?.91:-.73)*curve(u);
  const x=u=>s*(center+half*u);
  m.bind('blink');
  m.grid(0xd9c3ad,13,5,(i,j)=>{
    const u=i/6-1,t=j*.25,v=lerp(lid(u,false),lid(u,true),t);
    return [x(u),167+v,eyeZ(u,v),(.93-.57*t**2)*(1-.5*u**4)];
  });
  // A dark limbus, lighter lower iris, pupil and an off-centre glint.
  const rings=[.025,.35,.38,.63,.68,.764];
  m.grid((i,j)=>[0x120d10,0x130f12,tint,tint,0x25191a,0x25191a][j],16,rings.length,(i,j)=>{
    const a=i*PI/8,r=rings[j]*(settler?1.08:1);
    const u=(r*sin(a)-.11)/half;
    const v=THREE.MathUtils.clamp(.143+r*cos(a),lid(u,false),lid(u,true));
    return [x(u),167+v,eyeZ(u,v)-.069-.04*(1-r),.95-.55*cos(a)+.16*sin(7*a)];
  },true);
  m.oval(0xfff7db,cx+.1,167.23,eyeZ(.1*s/half,.23)-.14,.138,.14,.07,6,3);
  for(const upper of [true,false]){
    // Skin weights fade up the lid, keeping the crease fixed as the rim closes.
    const weight=[1,.86,.84,.58,0,0];
    const washes=upper?[.45,.96,.78,1,.56,.83]:[.53,.87,.94,1,1.22,1];
    m.bind('head','blink',(_,y,z,j)=>weight[j]);
    m.grid((i,j)=>j<2?paint:skin,13,6,(i,j)=>{
      const u=i/6-1;
      const edge=lid(u,upper), f=[0,.12,.18,.4,.58,1][j];
      const X=x(u)+s*u*f*.85;
      const v=edge+(upper?1:-1)*f*(upper?1.18:1.08);
      const z=lerp(eyeZ(u,edge)-.103,surface(X,167+v)+.1,smoothstep(f,.07,upper?.85:.59));
      return [X,167+v,z-[0,.062,.096,.072,.01,0][j],washes[j]];
    });
  }
  m.bind('head');
  const browHeight=raider ? 1.03 : smith ? 1.31 : settler ? 1.83 : 1.55;
  const thickness=settler?.37:smith?.63:.51;
  const brow=(u)=>{
    const X=s*(1.16+5.16*u);
    const y=167+browHeight+(raider ? .82 : .25)*u+.43*sin(PI*1.19*u)+s*.16*u-(player?.33:0)+(merchant?s*.27:0);
    return [X,y,surface(X,y)-.11];
  };
  m.grid(hair,11,4,(i,j)=>{
    const u=i/10,[x,y,z]=brow(u);
    const h=thickness*(1-.9*u**3)*(.59+.41*smoothstep(u,0,.17));
    return [x,y+h*(j/1.5-1),z-(j===0||j===3?0:.24),[.58,.87,1.2,.93][j]];
  });
}

function mouth(m,o,surface){
  const {settler,merchant,smith}=o;
  const lip=settler ? 0xb6524a : smith ? 0x874637 : 0xa95b46;
  const width=settler?2.72:3.02;
  const smile=settler?.47:merchant?.42:smith?-.14:.12;
  for(const upper of [true,false]){
    m.grid((i,j)=>j===0?0x471c19:lip,19,5,(i,j)=>{
      const u=i/9-1,x=u*width,wing=max(0,1-u*u)**.74;
      const h=upper ? .43+.15*spot(abs(u)-.31,.2) : .62;
      const base=160.07+smile*u*u+.073*u+.09*spot(abs(u)-.35,.26);
      const y=base+(upper?1:-1)*[0,.15,.37,.72,1][j]*h*wing;
      return [x,y,surface(x,y)-wing*[.51,.55,.59,.42,.01][j]-.046,
        (upper?.76:1.06)*[.5,.71,1,1.13,.82][j]];
    });
  }
}

// Comb a continuous ridge down a tapered lock. The alternating vertex washes
// break up specular highlights even on the small silhouettes at game scale.
export function coiffure(m,o) {
  const {smith,merchant,settler,player}=o;
  const hair=flesh+o.hair;
  const lock=(path,w,d,axis=[1,0,0],tone=1)=>{
    const start=m.colors.length;
    const curve=new THREE.CatmullRomCurve3(path.map(([x,y,z])=>new THREE.Vector3(x,y,z)));
    const steps=path.length+(path.length===6?4:1);
    const points=curve.getPoints(steps).map((p,i)=>{
      const t=i*(path.length-1)/steps, k=Math.floor(t);
      return [p.x,p.y,p.z,lerp(path[k][3]??1,path[k+1]?.[3]??1,t-k)];
    });
    m.cord(hair,points,w,d,axis,6);
    const wash=[.74,1.58,.74,1.15,.71,1.45];
    for(let j=0;j<=steps;j++)for(let i=0;i<6;i++){
      const k=start/3+j*6+i;
      const light=tone*wash[i]*(.77+.34*sin(j*PI/steps));
      for(let c=0;c<3;c++)m.colors[k*3+c]*=light;
      m.uv[k*2]=i/6+.002*sin(j)+(start*.051)%1;
      m.uv[k*2+1]=.983+.013*j/steps;
    }
  };
  if(smith||player){
    const bottom=smith?150.5:154.3;
    m.loft(hair,[[bottom,.67,1,-7],[bottom+1.4,4.27,4.68,-5.1],
      [156.7,6.7,6.79,-4.4],[158.1,7.1,8.29,-2.8],[159.5,7.86,8.69,-1.5],
      [162.4,8.18,9.42,-.65]],32,(p,a,j)=>{
      p[1]+=(j===5?1.49-5.1*max(0,cos(a))**4:0)+.16*sin(7*a);
      p[3]*=.81+.26*sin(a*13);
    });
    for(const s of sides) {
      // Sideburns, cheek whiskers and the two lobes beneath the chin.
      for(let i=0;i<6;i++){
        const u=i/5;
        const root=1.05+6.93*u;
        const z=-10.41+6.52*u**2;
        const top=159.51+5.91*u**1.77;
        const end=bottom+(smith?4.51:3.27)*u+.59*sin(i*5);
        lock([[s*root,top,z+.83,.37],[s*(root+.32),top-1.23,z+.37,.94],
          [s*(root+.11),157.37+3.81*u,z-.32],
          [s*(.67+u*5.42),end+1.02,z+.52*u,.86],[s*(.15+u*4.8),end,z+.97,.04]],
          1.36,1.33,[1,0,.8*s*u],smith?1.4:1.2);
      }
    }
  }
  if(!settler)for(const s of sides){
    const bend=merchant ? 1 : 0;
    lock([[s*.02,161.76,-10.47,.44],[s*1.45,161.47,-10.79],
      [s*3,160.8,-10.69,.92],[s*4.34,160.21+.39*bend,-10,.66],
      [s*(5.39+1.1*bend),158.41+3.21*bend,-8.71,.075]],merchant?1.16:.93,.81,[0,1,0]);
    lock([[s*.16,162,-10.37,.1],[s*1.65,161.99,-11.18,.87],
      [s*3.44,161.25,-10.98],[s*5.07,159.32+1.44*bend,-9.49,.04]],.34,.32,[0,1,0],1.7);
  }
  // Raise the hairline over the forehead and leave the ears clear.
  m.loft(hair,[[157,7.66,8.88,2],[165,8.86,10.2,1],[172,9.41,11,.3],
    [176,9.11,10.62,.4],[179.75,7.11,8.4,.62],[181.5,3.74,5,.96],[182,1.4,2,1]],32,
    (p,a,j)=>{
      const front=smoothstep(cos(a),-.02,.8);
      p[1]+=(j===0?15.6:j===1?8.7:j===2?2:0)*front;
      p[1]-=smith?1.15:0;
      p[3]*=.79+.18*cos(13*a+j*.58);
    });
  for(const s of sides){
    for(let i=0;i<5;i++){
      const a=1.28+i*.424,x=s*sin(a),z=-cos(a);
      const y=smith?161:merchant?157:155;
      const edge=i===0;
      const height=edge ? 162.9 : y+1.71*sin(i*4.44);
      lock([[x*5,merchant?174:180,z*6,.57],[x*8.63,175,z*10.64],
        [x*9.1,170,z*10.55+.13],[x*8.72,166,z*10.3+(edge?-1.3:1.72),.87],
        [x*8.1,height,z*10+(edge?-1:3),.063]],edge?1.69:2.47,1.31,[cos(a),0,x]);
    }
  }
  if(merchant)return;
  if(smith){
    // Short, tightly curled forelock.
    for(let i=0;i<9;i++) {
      const x=i*1.8-7.2,z=-9.97+.071*x*x;
      lock([[x-.6,171.7+.57*cos(i*3),z+.19,.29],[x,173.47+.44*sin(i),z-.21],[x+.77,175.74-.05*x*x,z+.73],
        [x,178-.074*x*x,z+4.97,.51]],1.33,1.34,[1,0,.12*x],1.72);
    }
    return;
  }
  // Sweep the fringe away from a side part. Two loose strands turn back
  // towards the face in front of the ears.
  for(const s of sides){
    const short=s<0;
    for(let i=0;i<5;i++){
      const x=-2.91+s*(.61+i*.56),y=i*1.37;
      lock([[-2.52+i*.24,177.34+y*.24,-5.31+i*1.21,.28],
        [x,175.72+y*.87-(short?.94:0),-9.71+i*1.23+(short?.64:0)],
        [x+s*(short?1.44:4.76),173.31+.97*y+(player?-.87:0),-10.41+i*.83+(short?2.97:0)],
        [s*(6.58+i*.31),171.64+.87*y,-7.79+i*.69+(short?1.88:0),.92],
        [s*8.86,168.9+y*.84,-2.2+i*.98,.71],
        [s*8.39,166.32+y*.71,4.71,.12]],1.79,1.31,[0,1,.25],1.24+.37*sin(i*7));
    }
    if(!short){
      lock([[-3.51,176.3,-8,.19],[-1.91,173.79,-10.43],[1.69,171.9,-11.08,.72],
        [5.61,170.8,-9.26,.54],[7.32,168.34,-7.41,.025]],1.03,.82,[0,1,0],1.47);
      if(player)lock([[-3.1,175.5,-9,.25],[-2.25,173,-10.78],[-1.08,171.5,-11.07,.82],
        [-.13,169.68,-10.41,.03]],1.19,.87,[1,0,0],1.69);
    }
    const long=settler&&s===1;
    lock([[6.42*s,175.9,-7,.14],[7.7*s,171.4,-7.3],
      [7.46*s,167.5,-6.72,.82],[s*8.46,164.24,-5.24,.51],
      [s*7.95,long?159.51:162.37,-5.93,.04]],1.08,.73,[1,0,1.17*s],1.44);
  }
  const y=settler?174:164;
  m.oval(hair,0,y,11.76,5.73,5.9,5.81,14,8);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    lock([[0,y,9.3,.52],[4.41*cos(a),y+4.42*sin(a),12.5],
      [3.7*cos(a+.55),y+3.71*sin(a+.55),16.57],[0,y,17.62,.22]],2.41,1.18,[-sin(a),cos(a),0]);
  }
  if(player){
    for(let i=-2;i<=2;i++){
      lock([[0,162,13.2,.48],[i*1.66,158.52,14.22],[i*1.43,154.6,15.2],
        [i*1.3+1.18,149.7+cos(i*4),16.84,.09]],1.56,1.94);
    }
    m.loft(0x1814a32,[[157.4,4.04,3.11,14],[159.51,4.37,3.27,14]],12);
  }
}
