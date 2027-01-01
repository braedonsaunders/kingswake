// The two buildings of a new town that have an inside: a log cabin for two,
// and the tavern. Built from the same timbers as the rest of the kit, which
// hands them over in `kit` so that neither module has to know the other.
import { homes, fittings } from '../shared/homes.js';
import { has, high } from './props.js';
const PI = Math.PI, Q = PI / 2, sides = [-1, 1];
const bark = [0x93806a, 0x857259, 0x9e8a70, 0x8b7862, 0x7d6b56], sawn = 0xd9b483, chink = 0xc9bda2;
const walnut = 0x623925,oak = 0x99613b,iron = 0x484448,brass = 0xffc568,lake = 0x236267,rust = 0xa23622;
const shakes = [0x9a8a76, 0x8b7b68, 0xa6947c, 0x7f7161, 0x96846d];

export function holdHomes(kit) {
  const { gableHead, floor, hearth, bed, coffer, rug, lantern, candle, table, cask, room, gableRoof, supper, colours, badge } = kit;

  // One log, laid along x or z, its cut ends showing past the corner.
  const log = (b,x,y,z,r,length,along) => {
    b.landmark(() => b.cyl('wood',b.pick(bark),x,y,z,r*.98,length,r*1.03,11,along==='x' ? Q : 0,along==='z' ? Q : 0));
    for (const s of sides) b.cyl('wood',sawn,x+(along==='x'?s*(length/2+.003):0),y,z+(along==='z'?s*(length/2+.003):0),r*.9,.012,r*.9,11,along==='x'?Q:0,along==='z'?Q:0);
  };
  const shutter = (b,w,h) => {
    for (const s of sides) { b.wood(walnut,s*(w/2+.035),h/2,0,.07,h+.12,.36); b.wood(walnut,0,h/2+s*(h/2+.035),0,w+.14,.07,.36); }
    for(const f of sides){
     const x=f*(w/2+.211)
     for(let i=-1;i<=1;i++)b.wood(b.style.cloth,x+i*.101,h/2,.196,.098,h+.073,.062)
     for(const t of [.085,h-.085])b.metal(iron,x,t,.234,.32,.036,.021)
    }
    b.wood(walnut,0,h/2,0,.035,h,.05); b.wood(walnut,0,h/2,0,w,.035,.05);
    b.wood(oak,0,-.06,.2,w+.3,.05,.14);
  };

  function cabin(b) {
    const plan = homes.cabin, f = fittings.cabin, { w, d, wall, door, lintel, ceiling: H } = plan;
    const r = .128, step = .226, n = Math.ceil(H/step), X = w/2-wall/2, Z = d/2-wall/2;
    floor(b,plan,true);
    // Openings, as [wall, centre, width, sill, head]. The wall logs stop at them.
    const lights = [['front',1.62,.62,1.02,1.62],['back',-.2,.74,1.08,1.7],['right',.02,.66,1.12,1.7]];
    for (let i = 0; i < n; i++) {
      const y = .06+r+i*step;
      for (const [side,u] of [['front',1],['back',-1],['left',-1],['right',1]]) {
        const run = side==='front' || side==='back', length = (run ? w : d)+.2, off = run ? 0 : step/2;
        const at = y+off; if (at > H+.16) continue;
        // Cut this course wherever a door or a window comes through it.
        const cuts = lights.filter(l => l[0]===side && at+r*.6>l[3]-.06 && at-r*.6<l[4]+.06).map(l => [l[1]-l[2]/2-.07,l[1]+l[2]/2+.07]);
        if (side==='front' && at-r*.6 < lintel) cuts.push([-door/2-.09,door/2+.09]);
        cuts.sort((p,q) => p[0]-q[0]);
        let from = -length/2;
        for (const [p,q] of [...cuts,[length/2,length/2]]) {
          if (p-from > .12) { const c = (from+p)/2, l = p-from; run ? log(b,c,at,u*Z,r,l,'x') : log(b,u*X,at,-c*u,r,l,'z'); }
          from = q;
        }
      }
    }
    // Clay between the logs, seen from both sides, with the same holes in it.
    const slab = (side,u,run) => {
      const span = (run ? w : d)-wall, holes = lights.filter(l => l[0]===side).map(l => [l[1]-l[2]/2-.05,l[1]+l[2]/2+.05,l[3]-.05,l[4]+.05]);
      if (side==='front') holes.push([-door/2-.06,door/2+.06,0,lintel]);
      holes.sort((p,q) => p[0]-q[0]);
      const put = (a,c,lo,hi) => { if (c-a<.02 || hi-lo<.02) return; const m = (a+c)/2; run ? b.rock(chink,m,(lo+hi)/2,u*Z,c-a,hi-lo,.1) : b.rock(chink,u*X,(lo+hi)/2,-m*u,.1,hi-lo,c-a); };
      let from = -span/2;
      for (const [p,q,lo,hi] of holes) { put(from,p,0,H); put(p,q,0,lo); put(p,q,hi,H); from = q; }
      put(from,span/2,0,H);
    };
    slab('front',1,true); slab('back',-1,true); slab('left',-1,false); slab('right',1,false);
    for (const [side,c,width,lo,hi] of lights) {
      const place = side==='front' ? [c,lo,Z,0] : side==='back' ? [c,lo,-Z,PI] : [X,lo,-c,Q];
      b.at(...place,() => shutter(b,width,hi-lo));
    }
    // The two leaves of the door are hung by whoever draws the town: they move.
    for (const s of sides) b.wood(walnut,s*(door/2+.045),lintel/2,Z,.09,lintel,wall+.06);
    b.wood(walnut,0,lintel+.06,Z,door+.3,.13,wall+.1);
    b.at(door/2+.42,2.44,d/2+.075,0,() => lantern(b,0,-.12,.06));
    // Gable logs, shorter as they climb, and a roof of split cedar over them.
    const rise = 1.62, eave = H+.1, slope = Math.atan2(rise,w/2);
    for (const s of sides) for (let i = 1; i*step < rise-.1; i++) { const l = w*(1-i*step/rise)+.06; log(b,0,eave+i*step-.03,s*Z,r,l,'x'); b.rock(chink,0,eave+i*step-.12,s*Z,l*.94,step,.09); }
    for (const [x,y] of [[0,rise-.02],[-w*.27,rise*.44],[w*.27,rise*.44]]) log(b,x,eave+y,0,.085,d+.27,'z');
    for (const s of sides) {
      b.wood(0x6b513a,s*w/4,eave+rise/2+.09,0,Math.hypot(w/2,rise)+.06,.045,d+.1,-s*slope);
      const rows = 7, len = Math.hypot(w/2,rise)/rows;
      b.landmark(() => { for (let j = 0; j < rows; j++) for (let z = -d/2-.13; z < d/2+.1;) {
        const width = Math.min(.17+b.rand()*.15,d/2+.14-z), t = (j+.5)/rows, tint = b.pick(shakes);
        b.wood(tint,s*(w/2+.06)*t,eave+rise*(1-t)+.15+b.rand()*.018,z+width/2,len+.12,.03,width-.008,-s*(slope-.09)); z += width;
      } });
    }
    b.wood(shakes[1],.06,eave+rise+.17,0,.26,.035,d+.24,-.5); b.wood(shakes[3],-.06,eave+rise+.17,0,.26,.035,d+.24,.5);
    for(const f of sides){
     if(b.style.id!=='human')b.at(0,eave,f*(Z+.152),f<0?PI:0,()=>gableHead(b,w,rise))
     b.wood(walnut,f*w*.25,eave+rise*.5+.021,Z+.152,Math.hypot(w/2,rise),.172,.165,-f*slope)
     b.wood(walnut,f*1.54,.17,Z,.86,.26,.32)
     b.strut(walnut,[f*.786,1.73,Z+.09],[f*.786,2.34,Z+.52],.123,.142)
    }
    for(let j=0;j<3;j++)b.wood(b.style.wood,0,2.55-j*.085,Z+.19+j*.184,2.19,.085,.243,0,.42)
    b.at(f.hearth[0],0,f.hearth[1],Q,() => hearth(b,f.hearth[3],f.hearth[2],5.0))
    // Two beds, so nobody has to sleep on the floor again.
    b.at(f.bed[0],0,f.bed[1],Q,() => bed(b,f.bed[3],f.bed[2]));
    b.at(f.bunk[0],0,f.bunk[1],Q,() => bed(b,f.bunk[3],f.bunk[2]));
    b.at(f.chest[0],0,f.chest[1],0,() => coffer(b,f.chest[2],f.chest[3],f.chest[4]));
    rug(b,.02,-.3,1.15,1.8,'kilim');
    b.wood(walnut,-.95,1.72,-Z+.27,1.1,.05,.26); for (const x of [-1.38,-.55]) b.strut(oak,[x,1.5,-Z+.18],[x,1.7,-Z+.36],.05);
    for (let i = 0; i < 4; i++) b.put(['jar','mug','jug','bowl'][i],-1.35+i*.26,1.745,-Z+.27,i*2,.85);
    // A tie across the room carries the lamp, and herbs dry along it.
    b.wood(oak,0,2.6,.15,w-.36,.115,.13);
    for (const [name,x,s] of [['herbs',-.55,.72],['garlic',-1.05,.7],['herbs',1.3,.62]]) if (has(name)) {
      b.cord([[x,2.545,.15],[x+.004,2.48,.15],[x,2.4,.15]],.006); b.put(name,x,2.45-high(name)*s,.15,x*5,s);
    }
    b.put('broom',.95,.02,Z-.24,.2,1,null,-.1); b.put('bucket',-.75,.02,1.45,1,.8); b.put('lute',.72,.86,-1.68,0,.9);
    if (b.put('stool',-.55,0,.35,.4,.95)) candle(b,-.55,.42,.35);
    lantern(b,.35,2.02,.15); b.metal(iron,.35,2.45,.15,.016,.2,.016);
  }

  function tavern(b) {
    const plan = homes.tavern, f = fittings.tavern, H = plan.ceiling, front = plan.d/2;
    floor(b,plan,true); room(b,plan,true);
    gableRoof(b,7.99,5.995,H,2.75,shakes);
    for (const s of sides) { lantern(b,s*1.62,1.95,front+.02); b.metal(iron,s*1.62,2.3,front-.04,.04,.05,.2); }
    colours(b,-2.9,2.86,front+.05,.62,1.15,rust); colours(b,2.9,2.86,front+.05,.62,1.15,lake);
    b.at(f.hearth[0],0,f.hearth[1],Q,() => hearth(b,f.hearth[3],f.hearth[2],6.9));
    // The bar, its casks and the shelf behind it.
    const [bx,bz,bw,bd,bh] = f.bar;
    for (let i = 0; i < 12; i++) b.wood(b.pick([oak,0x8d5a36,0xa66d43]),bx-bw/2+(i+.5)*bw/12,bh/2-.03,bz+bd/2-.04,bw/12-.006,bh-.08,.06);
    for (const s of sides) b.wood(walnut,bx+s*(bw/2-.05),bh/2-.03,bz,.1,bh-.08,bd-.08);
    b.landmark(() => b.wood(0xb37a48,bx,bh-.03,bz,bw+.12,.07,bd+.1)); b.metal(brass,bx,.2,bz+bd/2+.09,bw-.2,.03,.03);
    b.put('tankard',bx-1.1,bh,bz+.1,.4,1); b.put('tankard',bx-.82,bh,bz-.02,2,1); b.put('mug',bx+.2,bh,bz+.12,1,1); b.put('pitcher',bx+.62,bh,bz,2,1.2); b.put('cheese',bx+1.05,bh,bz,.4,1); b.put('candle',bx-.3,bh,bz+.05,0,1.2); b.burn('wick',bx-.3,bh+.15,bz+.05,.03,.075);
    b.at(f.casks[0],0,f.casks[1],0,() => { for (let i = 0; i < 3; i++) b.put('barrel',-.8+i*.8,.36,.0,0,[.88,.62,.88],null,Q); b.wood(walnut,0,.16,.05,2.4,.12,.4); });
    b.wood(walnut,bx+.35,1.62,-2.5,2.7,.05,.28); b.wood(walnut,bx+.35,2.05,-2.5,2.7,.05,.28);
    for (let i = 0; i < 9; i++) { b.put(['bottle','jug','tankard','jar','bottle','mug','pitcher','bottle','goblet'][i],bx-.8+i*.29,1.645,-2.48,i*2,.9); b.put(['plates','bottle','jar','goblet','bowl','jug','bottle','plates','mug'][i],bx-.8+i*.29,2.075,-2.48,i,.9); }
    for (const key of ['left','right']) {
      const [x,z,w,d,h] = f[key];
      b.at(x,0,z,0,() => table(b,w,d,h));
      for (const s of sides) { b.put('stool',x+s*.42,0,z+s*.62,s,1); supper(b,x+s*.38,h,z+s*.16); b.put(s<0?'mug':'tankard',x-s*.3,h,z+s*.2,s*2,1); }
      candle(b,x,h,z);
    }
    rug(b,-.35,-1.0,2.2,1.7,'rug');
    b.put('trophy',-.4,2.05,-2.62,0,.62); b.put('lute',-2.4,1.62,-2.6,.1,1,null,-.1); b.put('fishbasket',3.35,0,2.3,.4,.9); b.put('woodpile',-3.05,0,.85,0,.8);
    for (const [x,z] of [[-1.4,.1],[1.5,.2]]) { lantern(b,x,2.38,z); b.metal(iron,x,2.8,z,.018,.3,.018); }
    badge(b,0,2.72,front+.02,.26,rust);
  }
  return { cabin, tavern };
}
