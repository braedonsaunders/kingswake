import {fork,char,hide} from './peoples/orcTimber.js'
import {lancetEdge,heart as bark} from './peoples/elfWood.js'
import {basalt,grey,light} from './peoples/dwarfStone.js'
import {fittings as craft,knee} from './peoples/fittings.js'
import { blaze, burning } from './flames.js';
import * as T from 'three/webgpu'
import {Fn,vec3,attribute,reference,uniform,varying,diffuseColor,positionPrevious,positionGeometry} from 'three/tsl'
import { canvasUnit, skin } from './surfaces.js';
import { has, high, piece } from './props.js';
const real = typeof document !== 'undefined';
import { oakFinish } from './carpentry.js';
import { Mason } from './portsMason.js';
import { band, moulding, lathe } from './timbers.js';
import { on, prints } from './prints.js';
import { litGlass } from './glazing.js';
import { lamplit } from './lamplit.js';
import { homes, council, turret, fittings, lofts } from '../shared/homes.js';
import { holdHomes } from './holdHomes.js';

// Kingswake's player-built district. +Z is the street, Y=0 is the finished
// floor. Footings under the shallow sills are chosen by the site survey.
const PI = Math.PI, Q = PI / 2, sides = [-1, 1];
const oak = 0x99613b, walnut = 0x623925, tar = 0x432c26, pine = 0xc98e55;
const boards = [0xb47946, 0xb88250, 0xcb9359, 0xac734c, 0xc38850];
const slate = [0x435660, 0x596872, 0x495766, 0x505d69, 0x576474];
const cedar = [0x89765a, 0x806951, 0x745c4a, 0x665644, 0x837356];
const lime = 0xd4c8ad, stone = 0xb7ad99, granite = 0x877e72, plaster = 0xe1c598;
const iron = 0x484448, steel = 0x979798, bronze = 0xd39143, brass = 0xffc568;
const cream = 0xf8dda2, rust = 0xa23622, lake = 0x464535, ink = 0x203439;
const color = new T.Color();
function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// A seamless rubble bond, with different beds, weathered arrises, chips,
// mica and pockets of damp. The same relief supplies the bump normals.
function stoneTexture(blocks) {
  const w = blocks ? 512 : 128, h = blocks ? 384 : 128;
  const data = new Uint8ClampedArray(w * h * 4), rand = random(42714);
  const fields = [8, 16, 32, 64].map(n => {
    const a = Float32Array.from({ length: n * n }, () => rand() - .5);
    const at = (i, j) => a[(i % n) + (j % n) * n];
    return (x, y) => {
      const i = x * n / w, j = y * n / h, u = i | 0, v = j | 0;
      const t = i - u, s = j - v;
      return (at(u,v) * (1-t) + at(u+1,v) * t) * (1-s)
        + (at(u,v+1) * (1-t) + at(u+1,v+1) * t) * s;
    };
  });
  const beds = [0, 44, 102, 147, 213, 258, 296, 343, h];
  for (let row = 0; row < (blocks ? beds.length - 1 : 1); row++) {
    const y0 = beds[row], y1 = blocks ? beds[row + 1] : h;
    const start = Math.floor(rand() * 105);
    for (let x0 = start; x0 < w + start;) {
      let x1 = blocks ? x0 + Math.floor(54 + rand() * 91) : w + start;
      if (x1 > w + start - 46) x1 = w + start;
      const tint = blocks ? 197 + rand() * 44 : 235, warm = (rand() - .5) * 14;
      for (let i = x0; i < x1; i++) for (let y = y0; y < y1; y++) {
        const x = i % w, k = (x + y * w) * 4;
        const a = fields[0](x,y), b = fields[1](x,y), c = fields[2](x,y), f = fields[3](x,y);
        const grain = (rand() - .5) * 27;
        let l = tint + 27*a + 23*b + 22*c + 19*f + grain - (rand() < .024 ? rand() * 72 : 0);
        if (blocks) {
          const dx = Math.min(i - x0, x1 - i), dy = Math.min(y - y0, y1 - y);
          const edge = Math.min(dx, dy, (dx + dy - 5) * .7) + 4*c + 3*f + .05*grain;
          if (edge < 1.5) l = 118 + grain + 25*f;
          else if (edge < 5) l += (y1 - y <= dy || i - x0 <= dx ? 14 : -41) + grain;
          else l += (y - y0) / (y1 - y0) * 14 - 7;
        }
        data[k] = l + warm; data[k+1] = l; data[k+2] = l - warm; data[k+3] = 255;
      }
      x0 = x1;
    }
  }
  const t = new T.DataTexture(new Uint8Array(data.buffer), w, h);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// Local light is baked into a single scalar per vertex. A shared flicker
// animates coals, wicks and reflected light without adding per-house lights
// to the whole lake (including its reflection and blueprint passes).
const clock=uniform(new T.Vector2()).onFrameUpdate((frame,node)=>{
 const t=performance.now()*.001%3600
 return node.value.set(t,node.value.x||t)
})
function warmth(type){
 const heat=attribute('warmth','float'),wind=attribute('wind','float')
 const t=clock.x,flame=type==='fire',cloth=type==='cloth'
 const fire=varying(heat.mul(t.mul(8).sin().mul(.068).add(1,t.mul(14.1).sin().mul(.048),t.mul(19.5).sin().mul(.032))))
 function bend(p,time){
  if(cloth){
   const sway=time.mul(4.15).sub(wind.mul(8)).add(p.y.mul(.25))
   return p.add(vec3(0,sway.mul(.815).cos().mul(.044),sway.sin().mul(.157)).mul(wind))
  }
  const phase=time.mul(11).add(p.x.mul(17),p.z.mul(13))
  return p.add(vec3(phase.mul(.68).sin().mul(.104),phase.sin().mul(.189).add(time.mul(16).cos().mul(.056)),phase.mul(.91).cos().mul(.073)).mul(heat))
 }
 return {
  key:flame?'frontier fire':cloth?'frontier cloth':'frontier',
  place:cloth||flame?({position})=>Fn(builder=>{
   if(builder.needsPreviousData())positionPrevious.assign(bend(positionGeometry,clock.y))
   return bend(position,clock.x)
  })():null,
  output:({colour})=>flame?colour.mul(fire.add(2.1),reference('value','float',lamplit).mul(.88).add(.12)):
   colour.add(diffuseColor.rgb.mul(vec3(1,.363,.089),fire))
 }
}
let plasterMap;
const materials = new Map();
function finishMaterial(type) {
  if (type === 'print') return prints();
  if (type === 'glass') return litGlass();
  if (materials.has(type)) return materials.get(type);
  const emissive = type === 'fire';
  const m = emissive ? new T.MeshBasicMaterial({ vertexColors: true })
    : new T.MeshStandardMaterial({ vertexColors: true, roughness: .86 });
  if (type === 'iron') {
    m.metalness = .78; m.roughness = .4;
    if (real) skin(m,'iron',{unit:1.1,tone:[.62,.61,.6],rough:.62,bump:.7});
    else m.roughnessMap = m.map = plasterMap ??= stoneTexture(false);
  }
  if (type === 'cloth' && real) skin(m,'hessian',{unit:canvasUnit,tone:[.66,.62,.52],own:0,bump:.6});
  else if (type === 'cloth') {
    const data = new Uint8ClampedArray(128*128*4), rand = random(1948);
    for (let i=0; i<128*128; i++) {
      const k = i*4, l = 195 + 28*((i+(i>>7)) % 2) + rand()*30 - 22*(i%8 === 0);
      data[k]=l; data[k+1]=l; data[k+2]=l; data[k+3]=255;
    }
    const t = new T.DataTexture(new Uint8Array(data.buffer),128,128);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter;
    t.anisotropy=4; t.needsUpdate=true;
    m.map=t;
  }
  if (type === 'wood') oakFinish(m);
  if (type === 'roof' && real) skin(m,'slate',{unit:2.4,tone:[.55,.56,.57],bump:1.2});
  if (type === 'ashlar' || type === 'stone') {
    if (real) skin(m,type === 'ashlar' ? 'ashlar' : 'plaster',type === 'ashlar' ? {unit:3.2,tone:[.6,.54,.45],bump:1.2} : {unit:2.2,tone:[.62,.58,.52]});
    else m.map = m.bumpMap = type === 'ashlar' ? stoneTexture(true) : (plasterMap ??= stoneTexture(false));
    m.bumpScale = type === 'ashlar' ? .028 : .006;
  }
  m.name = 'Frontier ' + type;
  m.kw=warmth(type)
  materials.set(type, m);
  return m;
}

// The same indexed buffer serves at every distance. Order each material's
// triangles from large members to fine fittings. The renderer runs these
// hooks around each draw, including reflections and directional shadows.
// Restore the full range for subsequent clones, selection and raycasting.
class HomeMesh extends T.Mesh {
  select(camera,geometry) {
    const c = camera.matrixWorld.elements, p = this.matrixWorld.elements;
    const d2 = (c[12]-p[12])**2 + (c[13]-p[13])**2 + (c[14]-p[14])**2;
    const {middle,far,scale} = geometry.userData;
    const distance = d2/(camera.zoom*camera.zoom*scale*scale);
    geometry.drawRange.count = distance>52**2 ? far : distance>23**2 ? middle : Infinity;
  }
  onBeforeRender(renderer,scene,camera,geometry) { this.select(camera.sunEye||camera,geometry); }
  onAfterRender() { this.geometry.drawRange.count=Infinity; }
}

const unit = new T.BoxGeometry(), axisY = new T.Vector3(0,1,0);
// One bearing surface also closes the gaps between boards and pavers.
// Avoid thousands of hidden side and bottom faces on courtyard stones.
const paving = new T.PlaneGeometry().rotateX(-Q);
const temp = new T.Vector3(), normal = new T.Vector3();
const transform = (x,y,z,angle) => new T.Matrix4().makeRotationY(angle).setPosition(x,y,z);

// Indexed batches, in local metres. Boxes are stamped from one unit cube,
// with the grain running along the longest edge, even on a raking timber.
const stuff = {oak:['wood',.68,.8],brass:['iron',1,1],plain:['iron',1,1],canvas:['cloth',2.2,2.2],hemp:['cloth',.2,.05],stone:['ashlar',1.4,1.4]};
class Yard {
  basis = new T.Matrix4();
  batches = new Map();
  lights = [];
  fires = [];
  goods = [];
  constructor(kind, seed, builders) {
    this.style=craft(builders)
    this.kind = kind;
    this.rand = random(seed);
    this.objects = Object.values(fittings[kind] || {});
    this.grain = real ? .62 : 1.95;
  }
  stain(type,tint){
   if(type==='wood'){
    if(tint===walnut)return this.style.wood
    if(tint===oak)return this.style.rim
   }
   if(type==='roof'&&this.style.id!=='human')return this.style.cloth
   return tint
  }
  pick(palette) { return palette[Math.floor(this.rand() * palette.length)]; }
  at(x,y,z,angle,fn) {
    const parent = this.basis;
    this.basis = parent.clone().multiply(transform(x,y,z,angle));
    fn();
    this.basis = parent;
  }
  landmark(fn) {
    const old = this.detail;
    this.detail = true;
    fn();
    this.detail = old;
  }
  // Something out of the prop library, standing in this frame.
  put(name,x,y,z,a=0,s=1,tint=null,pitch=0,roll=0) {
    if (!has(name)) return false;
    const p = piece(name,x,y,z,a,s,tint,pitch,roll);
    p.matrix.premultiply(this.basis);
    this.goods.push(p);
    return true;
  }
  // Real fire, drawn with every other flame, spark and puff in the game.
  burn(kind,x,y,z,w,h) {
    const p = temp.set(x,y,z).applyMatrix4(this.basis);
    this.fires.push([kind,p.x,p.y,p.z,w,h]);
  }
  // The shapes of timbers.js laid into these batches, by the towns' names for
  // what they are cut from. Their uv is in metres.
  vertex(m,tint,p,n,u,v,shade=1) {
    const [type,ku,kv] = stuff[m] || [m,1,1];
    if (!this.batches.has(type)) this.batches.set(type,{position:[],normal:[],color:[],uv:[],levels:[[],[],[]],warmth:[]});
    const out = this.batches.get(type);
    if (type === 'cloth') (out.wind ??= []).push(0);
    temp.set(...p).applyMatrix4(this.basis);out.position.push(temp.x,temp.y,temp.z);
    temp.set(...n).transformDirection(this.basis);out.normal.push(temp.x,temp.y,temp.z);
    out.uv.push(u*ku,v*kv);
    color.set(this.stain(type,tint));out.color.push(color.r*shade,color.g*shade,color.b*shade);
    out.warmth.push(0);
    return out.position.length/3-1;
  }
  link(m,...at) {
    this.batches.get((stuff[m]||[m])[0]).levels[this.detail?0:1].push(...at);
  }
  tube(...args) { Mason.prototype.tube.apply(this,args); }
  cord(...args) { this.tube('hemp',args[2]??0xd8c39a,args[0],args[1],args[3]??5); }
  light(x,y,z,power) {
    const p = temp.set(x,y,z).applyMatrix4(this.basis);
    this.lights.push({x:p.x,y:p.y,z:p.z,power});
  }
  add(type, g, tint, x,y,z, rotation, size, flame = 0) {
    if (!this.batches.has(type)) this.batches.set(type, {position:[],normal:[],color:[],uv:[],levels:[[],[],[]],warmth:[]});
    const out = this.batches.get(type);
    if (type === 'cloth') out.wind ??= [];
    const off = out.position.length / 3, { position:p, normal:n, uv } = g.attributes;
    const m = new T.Matrix4();
    if (rotation) m.makeRotationFromQuaternion(rotation);
    m.setPosition(x,y,z).premultiply(this.basis);
    color.set(this.stain(type,tint));
    const shift = this.rand();
    const [w,h,d] = size ?? [1,1,1];
    for (let i = 0; i < p.count; i++) {
      temp.fromBufferAttribute(p,i);
      temp.x *= w; temp.y *= h; temp.z *= d;
      normal.fromBufferAttribute(n,i);
      let u = uv?.getX(i) || 0, v = uv?.getY(i) || 0;
      if (size) {
        const side = Math.abs(normal.x) > .8, top = Math.abs(normal.y) > .8;
        u = side ? temp.z : temp.x; v = top ? temp.z : temp.y;
        if (type === 'wood') {
          if ((side ? d : w) < (top ? d : h)) [u,v] = [v,u];
          u = u / 2.2 + shift; v = v * this.grain + shift * 1.31;
        } else if (type === 'roof') {
          // X follows the pitch. Pick a course for the whole row.
          u = (temp.z+z)/2.44;
          v = (Math.floor(Math.abs(x)*4)%10 + .5 - Math.sign(x)*temp.x/w)/10;
        } else if (type === 'ashlar') {
          u = (u + (side ? z : x)) / 3.2; v = (v + (top ? z : y)) / 2.4;
        } else { u += shift; v -= shift; }
      }
      temp.applyMatrix4(m);
      normal.transformDirection(m);
      out.position.push(temp.x,temp.y,temp.z);
      out.normal.push(normal.x,normal.y,normal.z);
      out.uv.push(u,v);
      if (out.wind) out.wind.push(g.attributes.wind?.getX(i) || 0);
      // Occlusion near the floor and along the inside edges of the room.
      let ao = 1;
      if (type !== 'fire' && temp.y < 1.1) {
        const plan = homes[this.kind];
        const edge = Math.min(plan.w/2-Math.abs(temp.x),plan.d/2-Math.abs(temp.z));
        ao -= .29 * Math.exp(-4*Math.abs(temp.y));
        if (edge > 0 && plan.wall) ao -= .21 * Math.exp(-3*Math.abs(edge-plan.wall));
        if (normal.y>.8 && temp.y>=0 && temp.y<.032) {
          let nearest=1;
          for (const [cx,cz,width,depth] of this.objects) {
            const gap=Math.max(Math.abs(temp.x-cx)-width/2,Math.abs(temp.z-cz)-depth/2);
            nearest=Math.min(nearest,gap);
          }
          ao *= 1-.56*Math.exp(-5*Math.max(0,nearest+.024));
        }
      }
      if (flame) {
        const f = Math.min(1,Math.max(0,p.getY(i)/flame));
        out.color.push(1,.52*(1-f)**1.5,.096*(1-f));
      } else out.color.push(color.r*ao,color.g*ao,color.b*ao);
      out.warmth.push(flame ? Math.max(0,p.getY(i)) : 0);
    }
    let length = Math.max(w,h,d);
    if (!size) {
      g.computeBoundingBox();
      const span = g.boundingBox.getSize(temp);
      length = Math.max(span.x,span.y,span.z);
    }
    // Even a small lit window/lantern, roof course or flag reads from shore.
    const essential = this.detail || type==='roof' || g.attributes.wind ||
      (type==='fire' && !flame && length>.19) || (type==='stone' && length>.44);
    const index = out.levels[essential || length>.62 ? 0 : length>.235 ? 1 : 2];
    if (g.index) for (const i of g.index.array) index.push(off+i);
    else for (let i = 0; i < p.count; i++) index.push(off+i);
    if (g !== unit && g !== paving) g.dispose();
  }
  box(type,c,x,y,z,w,h,d,roll=0,pitch=0) {
    const q = roll || pitch ? new T.Quaternion().setFromEuler(new T.Euler(pitch,0,roll)) : null;
    this.add(type,unit,c,x,y,z,q,[w,h,d]);
  }
  wood(...args) { this.box('wood',...args); }
  metal(...args) { this.box('iron',...args); }
  rock(...args) { this.box('stone',...args); }
  bond(...args) { this.box('ashlar',...args); }
  cyl(type,c,x,y,z,r,h,base=r,count=10,roll=0,pitch=0) {
    const g = new T.CylinderGeometry(r,base,h,count).rotateY(PI/count);
    if (type === 'stone' || type === 'wood') {
      const {uv,position:p,normal:n} = g.attributes;
      const width = Math.max(1,Math.round((r+base)*PI*(type==='wood' ? this.grain : 1)));
      for (let i=0; i<p.count; i++) {
        const u=uv.getX(i),v=uv.getY(i);
        if (Math.abs(n.getY(i))>.96) uv.setXY(i,p.getX(i),p.getZ(i));
        else if (type==='wood') uv.setXY(i,v*h*.56,u*width);
        else uv.setXY(i,u*width,v*h);
      }
    }
    if (roll) g.rotateZ(roll);
    if (pitch) g.rotateX(pitch);
    this.add(type,g,c,x,y,z);
  }
  oval(type,c,x,y,z,w,h,d) {
    const small = Math.max(w,h,d)<.14;
    this.add(type,new T.SphereGeometry(1,small?7:10,small?4:7).scale(w,h,d),c,x,y,z);
  }
  ring(c,x,y,z,r,t,pitch=0,roll=0) {
    this.add('iron',new T.TorusGeometry(r,t,5,12).rotateX(pitch).rotateY(roll),c,x,y,z);
  }
  strut(c,a,b,w,d=w,type='wood') {
    const mid = new T.Vector3(...a), dir = new T.Vector3(...b).sub(mid);
    mid.addScaledVector(dir,.5);
    const length = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(axisY,dir.normalize());
    this.add(type,unit,c,mid.x,mid.y,mid.z,q,[w,length,d]);
  }
  finish() {
    const group = new T.Group();
    group.name = 'Kingswake ' + this.kind;
    for (const [type, data] of this.batches) {
      const {position:p,normal:n,warmth} = data;
      if (type !== 'fire') for (let i = 0; i < p.length; i+=3) {
        for (const lamp of this.lights) {
          const x = lamp.x-p[i], y = lamp.y-p[i+1], z = lamp.z-p[i+2], r2 = x*x+y*y+z*z;
          if (r2 > 32) continue;
          const cosine = Math.max(0,(x*n[i]+y*n[i+1]+z*n[i+2])/Math.sqrt(.012+r2));
          warmth[i/3] += lamp.power * (.13 + cosine) * (1-r2/32)**2 / (.34+r2);
        }
      }
      const g = new T.BufferGeometry();
      const [large,medium,fine] = data.levels;
      g.userData = {far:large.length, middle:large.length+medium.length, scale:this.kind==='keep'?1.34:1};
      g.setIndex(large.concat(medium,fine));
      for (const field of ['position','normal','color','uv','warmth']) {
        g.setAttribute(field,new T.Float32BufferAttribute(data[field],field === 'uv' ? 2 : field === 'warmth' ? 1 : 3));
      }
      if (data.wind) g.setAttribute('wind',new T.Float32BufferAttribute(data.wind,1));
      const mesh = new HomeMesh(g,finishMaterial(type));
      mesh.castShadow = mesh.receiveShadow = type !== 'fire' && type !== 'glass';
      group.add(mesh);
    }
    // Loose things have no baked light of their own, so the lamps tint them.
    for (const g of this.goods) {
      temp.setFromMatrixPosition(g.matrix);
      let warm = 0;
      for (const lamp of this.lights) {
        const r2 = (lamp.x-temp.x)**2+(lamp.y-temp.y)**2+(lamp.z-temp.z)**2;
        if (r2 < 32) warm += lamp.power*.62*(1-r2/32)**2/(.6+r2);
      }
      const t = g.tint?.clone() || new T.Color(1,1,1);
      g.tint = t.multiply(new T.Color(1+warm*2.6,1+warm*1.15,1+warm*.42));
    }
    if (real && this.fires.length) group.add(burning(this.fires));
    return group;
  }
}

// The flat tops of the planks or flagstones coincide with homeFloor.
// Drainage joints have a dark backing instead of showing the lake below.
function floor(b, {w,d}, timber = false) {
  b.rock(granite,0,-.23,0,w-.025,.26,d-.025);
  b.rock(0x55493f,0,-.054,0,w-.007,.092,d-.007);
  const rows = Math.round(d / (timber ? .225 : .58)), step = d/rows;
  for (let j = 0; j < rows; j++) {
    const z = (j+.5)*step-d/2;
    let x = -w/2;
    while (x < w/2) {
      let end = x + (timber ? 1.48 : .72) * (.76 + .55*b.rand());
      if (end > w/2 - .35) end = w/2;
      const c = timber ? b.pick(boards) : b.pick([granite,0x938979,0xb3a28b,0xa09580]);
      b.add(timber?'wood':'stone',paving,c,(x+end)/2,0,z,null,[end-x-.009,1,step-.008]);
      x = end;
    }
  }
  for (const s of sides) {
    b.wood(walnut,0,-.092,s*(d/2-.05),w,.174,.097);
    b.wood(walnut,s*(w/2-.05),-.092,0,.097,.174,d-.2);
  }
}

function flame(b,x,y,z,size) {
  b.burn('wick',x,y,z,size*.52,size);
}

function lantern(b,x,y,z) {
  b.at(x,y,z,0,()=>{
    b.light(0,0,.06,.86);
    b.burn('wick',0,-.025,0,.05,.134)
    b.wood(cream,0,-.088,0,.084,.134,.084)
    b.burn('halo',0,.018,0,1.9,.66)
    b.landmark(()=>{
      b.cyl('iron',bronze,0,-.148,0,.14,.052,.11,6);
      b.cyl('iron',iron,0,.189,0,.04,.108,.166,6);
    });
    b.cyl('iron',brass,0,.135,0,.15,.028,.15,6);
    for (let i=0; i<6; i++) {
      const a = PI*(i+.5)/3;
      b.metal(iron,Math.sin(a)*.113,0,Math.cos(a)*.113,.014,.28,.014);
    }
    b.ring(iron,0,.28,0,.055,.013);
  });
}

// The sun in a little boat is repeated on the eaves, hall rugs and colours.
function badge(b,x,y,z,r,field=lake) {
  b.landmark(()=>{
    b.cyl('wood',walnut,x,y,z,r,.049,r,8,0,Q);
    b.cyl('iron',bronze,x,y,z+.027,r*.94,.018,r*.94,8,0,Q);
    b.cyl('wood',field,x,y,z+.041,r*.82,.014,r*.82,8,0,Q);
    // An eight-pointed compass star above the gunwale.
    b.metal(brass,x,y+r*.128,z+.052,.082*r,.895*r,.02);
    b.metal(brass,x,y+r*.128,z+.052,.79*r,.082*r,.02);
    b.cyl('iron',brass,x,y+r*.128,z+.06,r*.183,.019,r*.183,10,0,Q);
    for (const s of sides) {
      b.metal(brass,x,y+r*.128,z+.053,r*.664,r*.073,.022,s*PI/4);
      b.metal(brass,x+s*r*.273,y-r*.316,z+.054,r*.603,r*.115,.023,s*.38);
    }
    b.metal(bronze,x,y-r*.497,z+.051,r*.472,r*.074,.023);
  });
}

function colours(b,x,y,z,w,h,tint=rust) {
  b.wood(walnut,x,y,z,w+.22,.065,.07);
  for (const s of sides) b.cyl('iron',brass,x+s*(w/2+.11),y,z,.066,.094,.066,8,0,Q);
  // Narrow stripes flanking a split tongue.
  for (let i = 0; i < 10; i++) {
    const a = (i-4.5)/10, length = h*(1-.36*Math.max(0,.5-Math.abs(a)));
    b.box('cloth',i===1 || i===8 ? cream : tint,x+a*w,y-length/2,z,w*.101,length,.027);
  }
  badge(b,x,y-h*.36,z+.027,w*.292,tint);
}

function flag(b,y,w) {
  b.cyl('iron',bronze,0,y-.53,0,.033,1.16,.045,7);
  b.oval('iron',brass,0,y+.08,0,.083,.115,.083);
  // Tail narrows continuously. Opposite windings let a lakeside observer
  // see the same pennant when circling the tower. The hoist stays pinned.
  for (const sign of sides) {
    const g = new T.PlaneGeometry(w,1,13,1), p = g.attributes.position;
    const wind = new Float32Array(p.count);
    for (let i=0; i<p.count; i++) {
      const t = p.getX(i)*sign/w+.5;
      wind[i]=t;
      p.setXYZ(i,t*w,(p.getY(i)*(.453-.434*t)-.21)*w+.042*Math.sin(5*t),.006*sign);
    }
    g.computeVertexNormals();
    g.setAttribute('wind',new T.BufferAttribute(wind,1));
    b.add('cloth',g,rust,0,y,0);
  }
  b.wood(cream,.057,y-.207*w,0,.052,w*.424,.022);
}

// Portal made of two separate leaves pinned back against the facade. The
// central passage is physically empty right up to the head of the frame.
function portal(b,plan,leaves=true) {
  const w = plan.door, h = plan.lintel, d = plan.wall;
  b.at(0,0,plan.d/2-d/2,0,()=>{
    for (const s of sides) {
      const x = s*(w/2+.095);
      b.wood(walnut,x,h*.5,-.003,.19,h,d-.007);
      for (const y of [.16,h-.185]) {
        b.metal(iron,x,y,0,.194,.089,d+.006);
        b.cyl('iron',brass,x,y,d/2,.024,.026,.024,7,0,Q);
      }
      if (!leaves) continue;
      const width = w/2-.018;
      for (let i = 0; i < 5; i++) {
        b.wood(i%2 ? lake : 0x625039,s*(w/2+.215+width*(i+.5)/5),h*.5, d/2-.054,width/5-.006,h-.09,.096);
      }
      for (const y of [.31,h-.33]) {
        b.metal(iron,s*(w/2+.2+width*.44),y,d/2,width*.88,.082,.023);
        for (const u of [.34,.77]) b.cyl('iron',bronze,s*(w/2+.2+width*u),y,d/2+.013,.02,.018,.02,7,0,Q);
      }
      b.ring(bronze,s*(w+.035),.99,d/2+.037,.061,.011);
    }
    b.wood(walnut,0,h+.097,0,w+.46,.214,d)
    if(b.kind==='tavern'||b.kind==='cottage'||b.kind==='smithy'){
     const span=w+.85
     for(const f of sides){
      const x=f*(w/2+.104)
      b.strut(walnut,[x,h-.4,d/2],[x,h+.17,d/2+.094],.128,.089)
      b.wood(walnut,x,h+.163,d/2+.032,.162,.112,.211)
     }
     b.wood(b.style.wood,0,h+.287,d/2+.042,span,.113,.177,0,.24)
    }
    b.wood(pine,0,h+.235,0,w+.59,.046,d+.012);
    for (const s of sides) b.cyl('iron',bronze,s*(w/2+.095),h+.107,d/2,.034,.024,.034,7,0,Q);
  });
}

function windowFrame(b,w,low,high,depth,shutters) {
  const h = high-low, y = low+h*.5;
  for (const s of sides) {
    b.wood(walnut,s*(w/2-.049),y,0,.098,h,depth-.027);
    if (shutters) {
      b.at(s*(w*.745+.018),y,depth/2-.044,0,()=>{
        for (let i = -1; i <= 1; i++) b.wood(b.style.cloth,i*w*.16,0,.084,w*.16-.005,h,.058);
        for (const a of sides) b.metal(iron,0,a*h*.335,.119,w*.48,.051,.019);
      });
    }
  }
  // The sill stands proud of the wall under it, and the head comes down past the
  // wall over it. Flush, the two of them flicker.
  b.wood(oak,0,low-.044,0,w+.2,.104,depth+.125);
  b.wood(walnut,0,high+.043,0,w+.15,.11,depth-.012);
  b.wood(walnut,0,y,0,.048,h,.067);
  for(const f of sides)b.strut(walnut,[f*(w/2-.09),high-.38,0],[0,high-.04,0],.074,.093)
}

// The panels are built around real through-openings. This is used for
// entrance rooms under the towers as well as both timber houses.
function room(b,plan,timber=false) {
  const {w,d,wall:t,lintel,door,ceiling:H} = plan;
  const depth = t-.116;
  const fill = (x,y,z,width,h) => {
    if(timber&&b.style.id==='dwarf')b.bond(grey,x,y,z,width,h,depth)
    else if(timber&&b.style.id==='orc'){
     const n=Math.ceil(h/.32)
     for(let i=0;i<n;i++)b.wood(i%3?char:walnut,x,y-h/2+h*(i+.5)/n,z,width,h/n,depth+(i%2)*.026)
    }
    else if (timber) b.rock(plaster,x,y,z,width,h,depth);
    else b.bond(stone,x,y,z,width,h,depth);
  };
  for (const side of sides) {
    const z = side*(d-t)/2;
    if (side > 0) {
      for (const s of sides) {
        const span = (w-door)/2-t*.5-.09, x = s*(w+door-t+.18)/4;
        fill(x,(H+.67)/2,z-.061,span,H-.67);
        b.bond(granite,x,.335,z-.043,span,.67,t-.074);
      }
      fill(0,(H+lintel)/2,z,door+.204,H-lintel);
    }
    // Rear wall and two flanks have deep sills and open upper lights.
    const windowBay = (width,offset) => {
      const gap = timber ? 1.26 : .87, low = timber ? 1.05 : 1.23, high = timber ? 2.3 : 2.52;
      b.bond(granite,0,.36,0,width,.72,t-.041);
      fill(0,(.72+low)/2,0,width,low-.72);
      fill(0,(high+H)/2,0,width,H-high);
      for (const s of sides) {
        const span = (width-gap)/2-s*offset;
        fill(s*(width-span)/2,(low+high)/2,0,span,high-low);
      }
      b.at(offset,0,0,0,()=>windowFrame(b,gap,low,high,t,timber));
      b.wood(oak,0,.727,0,width,.125,t-.011);
      if (timber) for (const s of sides) {
        const x = s*(width/2-.135);
        b.strut(walnut,[x,2.66,0],[x-s*.68,2.02,0],.105,t-.015);
      }
    };
    if (side < 0) {
      // The council chamber backs onto the curtain wall. A window here
      // would open straight into the chimney and the adjoining masonry.
      if (plan === council) b.bond(stone,0,H/2,z,w,H,depth);
      else b.at(0,0,z,PI,()=>windowBay(w,b.kind==='watchtower' ? .927 : b.kind==='beacon' ? 1.131 : 0));
    }
    const offset = b.kind === 'tavern' && side < 0 ? 1.55 : b.kind === 'cottage' && side > 0 ? -.89 : b.kind === 'smithy' && side < 0 ? .917 : 0;
    b.at(side*(w-t)/2,0,0,side*Q,()=>windowBay(d-2*depth,offset));
    for (const s of sides) {
      const x = s*(w-t)/2;
      b.wood(walnut,x,(H+.454)/2,z,t+.014,H-.454,t+.014);
      b.rock(granite,x,.236,z,t+.018,.472,t+.018);
      b.metal(iron,x,.481,z,t+.024,.071,t+.024);
    }
    if(timber&&side>0){
     if(b.style.id==='dwarf')for(const f of sides){
      const x=f*(w/2-t*.64)
      for(let j=0;j<6;j++)b.bond(j%2?basalt:grey,x,.69+(j+.5)*(H-.69)/6,d/2-.19,j%2?.56:.48,(H-.69)/6-.012,.46)
     }
     const face=d/2-.081
     for(const f of sides){
      const X=w/2-t*.56,run=X-door/2-.22
      b.wood(walnut,f*(X-run/2),.72,face,run,.21,.19)
      b.wood(walnut,f*(X-run*.44),(H+.72)/2,face,.185,H-.72,.18)
      knee(b.style,(c,a,e,d,w)=>b.strut(c,a,e,w,d),f*X,H-.19,face,-f,run*.82,H-1.03,.2)
      for(const x of [X,X-run*.44])for(const y of [.73,H-.18])b.wood(pine,f*x,y,face+.11,.068,.068,.041)
     }
    }
    b.wood(walnut,0,H-.114,z,w-.016,.229,t+.006);
    b.wood(walnut,side*(w-t)/2,H-.154,0,t+.006,.24,d-2*t);
  }
  portal(b,plan,b.kind==='beacon' || b.kind==='tavern');
}

// The same tooth, lancet and mountain stone used on the public halls.
// Fit them between the tie and ridge without raising the roof.
function gableHead(b,w,h){
 const {id,wood,rim}=b.style
 if(id==='orc'){
  for(let i=0;i<7;i++)b.wood(i%2?char:wood,0,h*(i+.5)/7,0,w*(1-(i+.5)/7),h/7,.127)
  for(const f of sides)b.strut(hide,[f*w*.32,.08,.093],[0,h*.7,.093],.24,.088)
  // Cut the fork in shallow relief so the next roof can abut the gable.
  b.at(0,h*.25,.124,0,()=>{
   b.basis.scale(new T.Vector3(1,1,.24))
   fork(b,h*.47,0)
   fork(b,h*.47,2)
  })
 }else if(id==='elf'){
  for(let j=-1;j<=1;j++){
   const H=h*(j?.47:.84),x=j*w*.15,r=w*.062
   b.at(x,.08,.025,0,()=>{
    b.wood(bark,0,H*.32,0,r*2,H*.64,.081)
    for(const f of sides)b.tube('oak',rim,lancetEdge(r,H,f,.07),.063,6)
    for(let i=-1;i<=1;i++)b.wood(wood,i*r*.57,H*.31,.071,.042,H*.62,.052)
   })
  }
 }else{
  for(let j=0;j<6;j++)b.bond(j%2?grey:basalt,0,h*(5.5-j)/6,0,w*(.5+j)/6,h/6-.012,.192)
  for(const f of sides){
   b.strut(light,[f*w*.42,.09,.116],[0,h*.89,.116],.17,.12)
   for(const g of sides)b.strut(rim,[0,h*(.43+.24*g),.126],[f*h*.24,h*.43,.126],.107,.074)
  }
 }
}

function gableRoof(b,w,d,y,rise,palette,timber=true) {
  const pitch = Math.atan2(rise,w/2), slope = rise/(w/2);
  const rows = Math.ceil(Math.hypot(w/2,rise)/.34);
  const tip = y+rise;
  for (const side of sides) {
    const z = side*(d/2-.2);
    // Solid gable heads inset behind the carved barge boards.
    const shape = new T.Shape();
    shape.moveTo(-w/2,0); shape.lineTo(w/2,0); shape.lineTo(0,rise); shape.closePath();
    b.add('stone',new T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false}),timber?plaster:stone,0,y,z-.08);
    b.wood(walnut,0,y+.04,z,w,.16,.26);
    for (const s of sides) {
      b.strut(walnut,[0,tip-.06,z],[s*(w/2-.05),y,z],.17,.27);
      b.strut(oak,[s*.2,y+.16,z],[s*w*.27,y+rise*.435,z],.116,.217);
      b.wood(walnut,s*w/4,y+rise/2+.04,side*(d/2-.042),Math.hypot(w/2,rise)+.09,.166,.082,-s*pitch);
      b.wood(b.style.rim,s*w/4,y+rise/2-.057,side*(d/2-.037),Math.hypot(w/2,rise),.038,.07,-s*pitch);
    }
    b.wood(walnut,0,y+rise/2,z,.204,rise,.24);
    if(b.style.id!=='human')b.at(0,y,side*(d/2-.07),side<0?PI:0,()=>gableHead(b,w,rise))
    else for(const f of sides){
     // Tenons in the tie beam and paired studs framing a smoke louvre.
     for(const t of [.24,.55]){
      const h=rise*(1-t)-.09
      b.wood(walnut,f*t*w*.5,y+h*.5,z,.14,h,.23)
      b.wood(b.style.rim,f*t*w*.5,y+.055,z+side*.145,.072,.063,.033)
     }
     b.strut(walnut,[f*.13*w,y+rise*.65,z],[f*.255*w,y+.13,z],.124,.24)
    }
    if(b.style.id==='human'&&(b.kind!=='smithy'||side<0)){
     const h=rise*.39
     b.wood(tar,0,y+h*.91,z+side*.128,.68,h,.058)
     for(let i=0;i<5;i++)b.wood(oak,0,y+h*(.5+.2*i),z+side*.178,.72,h*.115,.123,0,side*.31)
     for(const f of sides)b.wood(walnut,f*.38,y+h*.91,z+side*.154,.105,h+.13,.141)
    }
    b.wood(oak,side*w/4,y+rise/2,0,Math.hypot(w/2,rise),.11,d-.18,-side*pitch);
    const step = w/(2*rows), length = step/Math.cos(pitch);
    for (let i=0; i<rows; i++) {
      const x = (i+.5)*step;
      // The slate atlas already contains individual tiles. One overlapping
      // course suffices when it is present. Keep relief for untextured QA.
      if (real) {
        b.box('roof',b.pick(palette),side*x,tip-slope*x+.097,0,length+.051,.057,
          d-.139,-side*(pitch-.089));
        continue;
      }
      let z0 = -d/2+.069;
      while (z0 < d/2-.069) {
        let next = z0+.21+b.rand()*.17;
        if (next > d/2-.22) next = d/2-.069;
        b.box('roof',b.pick(palette),side*x,tip-slope*x+.097,(z0+next)/2,length+.051,.057,
          next-z0-.005,-side*(pitch-.089));
        z0 = next;
      }
    }
    b.wood(walnut,side*(w/2-.078),y-.044,0,.144,.185,d-.04);
  }
  const n = Math.round(d/1.24);
  for (let i=0; i<=n; i++) {
    const z = (i/n-.5)*(d-.67);
    b.wood(walnut,0,y-.095,z,w-.29,.18,.19);
    b.wood(oak,0,y+rise*.45,z,.128,rise*.94,.138);
    for (const s of sides) b.strut(walnut,[0,tip-.135,z],[s*(w/2-.13),y-.135,z],.166,.155);
  }
  b.wood(walnut,0,tip+.135,0,.18,.169,d);
  for (const s of sides) b.metal(bronze,0,tip+.135,s*(d/2-.1),.191,.176,.096);
}


// Hearth and forge both exhaust at the anchors used by the smoke system.
// A masonry throat rises from the lintel, with soot-darkened firebricks
// behind the andirons and a bed of clinkers below the flames.
function hearth(b, width,depth,top,forge=false) {
  const h = forge ? .78 : .185, opening = forge ? 1.03 : 1.23;
  const front = depth/2, cap = h+opening;
  const stack = forge ? 1.04 : .804;
  b.bond(granite,0,h*.5,0,width,h,depth);
  b.rock(0x5b5149,0,h-.031,.022,width+.026,.085,depth);
  b.bond(0x473835,0,h+opening/2,-depth*.33,width-.2,opening,depth*.333);
  for (const s of sides) {
    const x = s*(width/2-.159);
    b.bond(0xa3998a,x,h+opening/2,-.052,.317,opening,depth-.108);
    b.metal(iron,s*.376,h+.102,.124,.062,.059,.59);
    b.metal(iron,s*.376,h+.136,.409,.074,.264,.078);
    b.cyl('iron',bronze,s*.376,h+.29,.409,.048,.064);
  }
  b.bond(granite,0,cap+.101,-.021,width+.02,.221,depth);
  b.wood(walnut,0,cap+.252,front-.139,width+.108,.127,.379);
  const hood = new T.CylinderGeometry(stack/Math.SQRT2,width/Math.SQRT2,.82,4).rotateY(PI/4).scale(1,1,depth/width);
  const uv = hood.attributes.uv;
  for (let i=0; i<uv.count; i++) uv.setX(i,uv.getX(i)*5);
  b.add('stone',hood,stone,0,cap+.65,0);
  b.bond(granite,0,(top+cap+.65)/2,0,stack,top-cap-1.16,stack);
  for (const [y,w,h] of [[top-.48,stack+.107,.092],[top-.218,stack+.17,.15],[top-.086,stack+.05,.114]]) {
    b.rock(granite,0,y,0,w,h,w);
  }
  b.rock(0x211e1d,0,top-.015,0,stack*.75,.035,stack*.75);
  const z = front*.41;
  // Pool of coals under the steel. Short tongues split around the kettle.
  if (!b.put('embers',0,h,z-.03,0,[1.02,1,forge?1.25:.92])) {
    b.oval('fire',0xf63809,0,h+.031,z,.494,.044,.171);
    for (const s of sides) b.cyl('wood',tar,0,h+.17,z+s*.103,.093,1.06,.084,8,Q+.12*s);
  }
  // Low under the kettle, tall to either side of it.
  for (const [kind,...at] of blaze(0,h+.06,z,1.02,forge?.62:.5,{n:7,depth:.3})) b.burn(kind,...at);
  b.burn('halo',0,h+.34,z+.1,forge?2.6:1.9,0);
  b.light(0,h+.34,front+.07,forge?3.8:2.58);
  if (forge) {
    const [,,thickness,reach] = fittings.smithy.bar;
    b.metal(iron,0,h+.202,front*.56,thickness,.064,2*(front*.44+reach));
    b.box('fire',0xff8038,0,h+.205,front*.86,.083,.068,depth*.37);
  } else {
    b.metal(iron,0,cap-.166,.164,.024,.36,.024);
    b.ring(iron,0,h+.697,.172,.194,.017);
    if (!b.put('cauldron',0,h+.33,.174,0,1.35,0x8a7a70)) {
      b.oval('iron',0x373339,0,h+.468,.174,.247,.195,.234);
      b.cyl('iron',steel,0,h+.609,.174,.194,.041);
      b.cyl('stone',0x5b2814,0,h+.633,.174,.171,.014);
    }
    badge(b,0,cap+.599,front-.045,.212,rust);
  }
}

function table(b,w,d,h,tint=oak) {
  const n = Math.ceil(d/.24), k = d/n/2-.002, top = [[-k,-.03],[k,-.03],[k+.001,-.018],[k+.001,.02],[k-.012,.032],[-k+.012,.032],[-k-.001,.02],[-k-.001,-.018]];
  for (let i=0; i<n; i++) {
    const z = (i+.5)*d/n-d/2, sag = .003*Math.sin(i*2.1);
    moulding(b,'oak',i%2?tint:b.pick(boards),[[-w/2,h-.032,z],[0,h-.036+sag,z],[w/2,h-.032,z]],[0,0,1],top);
  }
  const x = w/2-.097, z = d/2-.119;
  const post = [[-.045,-.055],[.045,-.055],[.055,-.045],[.055,.045],[.045,.055],[-.045,.055],[-.055,.045],[-.055,-.045]];
  const railing = [[-.035,-.055],[.035,-.055],[.042,-.045],[.042,.05],[-.042,.05],[-.042,-.045]];
  for (const s of sides) {
    moulding(b,'oak',walnut,[[s*x,h-.119,-z],[s*x,h-.119,z]],[1,0,0],railing);
    moulding(b,'oak',walnut,[[-x,h-.121,s*z],[x,h-.121,s*z]],[0,0,1],railing);
    for (const a of sides) moulding(b,'oak',oak,[[s*x,0,a*z],[s*x,h*.5,a*z],[s*x,h-.068,a*z]],[1,0,0],post,{up:[0,0,1]});
    moulding(b,'oak',walnut,[[-x,.148,s*z],[x,.148,s*z]],[0,0,1],railing.map(([u,v])=>[u*.8,v*.8]));
    // Pegged where the rails meet the legs.
    for (const a of sides) b.cyl('wood',pine,s*x,h-.12,a*(z+.056),.011,.012,.011,6,0,Q);
  }
  moulding(b,'oak',oak,[[0,.146,-z],[0,.146,z]],[1,0,0],railing.map(([u,v])=>[u*.8,v*.7]));
}

function vessel(b,x,y,z,r,h,tint,neck=.64) {
  const outline = [[0,0],[.58,0],[.65,.07],[.94,.31],[1,.54],[.93,.705],
    [neck,.854],[neck,.928],[neck+.108,.943],[neck+.108,1],[neck-.03,1],[neck-.03,.82],[0,.81]];
  const profile = outline.map(([u,v])=>new T.Vector2(r*u,h*v));
  b.add('stone',new T.LatheGeometry(profile,10),tint,x,y,z);
  b.cyl('stone',0x352623,x,y+h*.862,z,r*(neck-.035),.01);
}

function candle(b,x,y,z) {
  if (b.put('candle',x,y,z,x*7+z*5,1.25)) {
    b.burn('wick',x,y+.158,z,.03,.075);
    b.light(x,y+.24,z,.6);
    return;
  }
  b.cyl('iron',bronze,x,y+.017,z,.112,.034,.084);
  b.cyl('stone',cream,x,y+.109,z,.041,.178);
  b.metal(tar,x,y+.213,z,.007,.04,.007);
  flame(b,x,y+.22,z,.114);
  b.light(x,y+.278,z,.6);
}

function supper(b,x,y,z) {
  if (b.put('bowl',x,y,z,x*5+z*9,.86) || b.put('dish',x,y,z,0,1.7)) {
    b.put('stew',x,y+.03,z,z*4,.62);
    b.put('spoon',x+.2,y,z,.2,.75);
    return;
  }
  vessel(b,x,y,z,.16,.091,0xb0633c,.86);
  b.oval('stone',0xc88f3d,x,y+.094,z,.124,.026,.124);
  for (let i=0; i<6; i++) b.oval('stone',i%2?0x627d42:0x9b3522,
    x+Math.sin(i*1.05)*.073,y+.116,z+Math.cos(i*1.05)*.069,.026,.016,.022);
  b.wood(pine,x+.195,y+.015,z,.022,.022,.268);
  b.oval('wood',pine,x+.194,y+.021,z-.114,.041,.012,.059);
}

// Shaped, woven fabric over the mattress. The edges turn down over the
// sides and the narrow woven borders follow the same folds as the wool.
function cover(b,w,d) {
  const a = w*.5;
  const profile = [[-a-.038,.31],[-a-.029,.47],[-a-.009,.547],[-a+.042,.581],
    [-a+.171,.593],[-a*.31,.606],[.025,.6],[a*.341,.61],[a-.136,.59],
    [a-.034,.576],[a+.019,.538],[a+.026,.456],[a+.038,.29]];
  const length = d-.814, start = .29-length/2;
  const seams = [0,.075,.101,.138,.169,.208,.384,.55,.741,.962,length-.154,length-.121,length-.066,length];
  const bands = [lake,cream,rust,cream,lake,lake,lake,lake,lake,lake,cream,rust,lake];
  for (let row=0; row<bands.length; row++) {
    const g = new T.PlaneGeometry(1,1,profile.length-1,1);
    const {position:p,uv} = g.attributes;
    for (let i=0; i<p.count; i++) {
      const side = i%profile.length;
      const [x,y] = profile[side], z = seams[row+(i<profile.length ? 0 : 1)];
      const tuck = Math.cos(18*z+3*x) + .5*Math.sin(12*z-11*x);
      const edge = Math.min(1,Math.max(0,(.59-y)*6));
      p.setXYZ(i,x+edge*.011*tuck,y+.014*tuck,start+z+.024*Math.sin(x*7+z));
      uv.setXY(i,side*.113,z);
    }
    g.computeVertexNormals();
    b.add('cloth',g,bands[row],0,0,0);
  }
  b.box('cloth',lake,0,.507,.29,w-.096,.095,length-.023);
}

function drapes(b) {
  b.cyl('wood',walnut,0,2.499,-2.037,.03,1.926,.029,8,Q);
  for (const side of sides) {
    b.cyl('iron',bronze,side*.955,2.499,-2.037,.061,.071,.061,8,Q);
    b.metal(iron,side*.854,2.493,-2.127,.031,.041,.211);
    const g = new T.PlaneGeometry(1,1,14,9);
    const {position:p,uv} = g.attributes;
    for (let i=0; i<p.count; i++) {
      const u=uv.getX(i), v=1-uv.getY(i);
      const gather = Math.exp(-((v-.661)**2)/.065);
      const x = side*(.641+.114*gather) + (u-.5)*(.584-.447*gather);
      const z = -2.046 + .048*Math.cos(PI*6*u+v*1.2)*(1-.63*gather);
      p.setXYZ(i,x,2.49-v*(1.458+.033*Math.sin(PI*6*u)),z);
      uv.setXY(i,u*.481,v*1.35);
    }
    g.computeVertexNormals();
    // The back faces the lake through the open casement.
    const back = g.clone();
    back.index.array.reverse();
    back.computeVertexNormals();
    b.add('cloth',g,0x863723,0,0,0);
    b.add('cloth',back,0x863723,0,0,0);
    for (let i=0; i<5; i++) b.box('cloth',rust,side*.641+(i-2)*.124,2.499,-2.038,.065,.118,.066);
    b.box('cloth',cream,side*.755,1.521,-2.044,.202,.079,.069);
    b.cyl('iron',bronze,side*.755,1.518,-2.004,.049,.027,.049,8,0,Q);
    b.cyl('cloth',cream,side*.755,1.394,-2.029,.012,.173,.04,6);
  }
}

function bed(b,w,d) {
  b.wood(walnut,0,.285,0,w-.043,.195,d-.095);
  for (const s of sides) {
    b.wood(oak,s*(w/2-.06),.338,0,.121,.115,d);
    for (const a of sides) { b.wood(oak,s*(w/2-.062),.31,a*(d/2-.062),.122,.62,.122); lathe(b,'oak',pine,s*(w/2-.062),.62,a*(d/2-.062),[[.06,0],[.062,.012],[.035,.03],[.03,.045],[.052,.08],[.05,.11],[.024,.13],[.0001,.138]],12); }
    b.wood(walnut,0,.494,s*(d/2-.059),w-.16,.17,.097);
  }
  b.wood(oak,0,.636,-d/2+.052,w,.118,.126);
  b.box('cloth',0xebd2a4,0,.424,0,w-.117,.176,d-.22);
  // The softly squared bolster is compressed along its stitched edge.
  const pillow = new T.SphereGeometry(1,16,10);
  const p = pillow.attributes.position;
  const square = v => Math.sign(v)*Math.abs(v)**.6;
  for (let i=0; i<p.count; i++) {
    const x = square(p.getX(i)), z = square(p.getZ(i));
    p.setXYZ(i,x*w*.416,p.getY(i)*(.14-.018*Math.sin(9*x+6*z)),z*.261);
  }
  pillow.computeVertexNormals();
  b.add('cloth',pillow,0xf6e1bd,0,.554,-d/2+.385);
  cover(b,w,d);
}

function cask(b,x,z,r=.33,h=.88) {
  if (b.put('barrel',x,0,z,x*7+z*3,[r*2/.74,h/.87,r*2/.76])) return;
  for (const s of sides) {
    b.cyl('wood',oak,x,h*(.5+s*.25),z,r*(s===1 ? .84 : 1),h/2,r*(s===1 ? 1 : .84),12);
    for (const t of [.27,.424]) {
      const u = r*(1.038-.32*t);
      b.cyl('iron',iron,x,h*(.5+s*t),z,u,.052,u,12);
    }
  }
  b.cyl('wood',pine,x,h,z,r*.78,.027,r*.78,12);
  for (const s of sides) b.wood(walnut,x+r*.25*s,h+.015,z,.012,.006,r*1.38);
  b.cyl('wood',walnut,x+.43*r,h+.021,z,.041,.031);
}

function logs(b,n,depth) {
  if (b.put('woodpile',0,0,0,0,.66)) return;
  for (let j=0; j<n; j++) for (let i=0; i<n-j; i++) {
    const x = (i-(n-j-1)/2)*.178, y = .094+j*.155, z = .03*b.rand();
    b.cyl('wood',tar,x,y,z,.091,depth,.086,7,0,Q);
    b.cyl('wood',pine,x,y,z+depth/2,.074,.013,.074,7,0,Q);
    b.cyl('wood',oak,x,y,z+depth/2+.01,.031,.013,.031,7,0,Q);
  }
}

function coffer(b,w,d,h) {
  if (b.put('chest',0,0,0,0,[w/.96,h/.62,d/.52])) return;
  b.wood(walnut,0,h/2,0,w,h-.028,d);
  for (let i=0; i<4; i++) b.wood(b.pick(boards),0,.082+i*.151,d/2,w,.139,.029);
  for (const s of sides) {
    const x = (w/2-.195)*s;
    b.metal(iron,x,h/2,0,.065,h,d+.049);
    for (const y of [.066,h-.216,h-.061]) b.cyl('iron',brass,x,y,d/2+.025,.019,.015,.019,7,0,Q);
  }
  b.metal(iron,0,h-.163,d/2+.023,w,.044,.027);
  b.metal(bronze,0,h-.195,d/2+.046,.135,.146,.04);
  b.metal(tar,0,h-.189,d/2+.07,.018,.066,.015);
}

function rug(b,x,z,w,d,name='rug') {
  // A knotted rug with its warp tied off at both ends, never lying quite flat.
  const n = 14, k = 6, lift = (u,v) => .013+.005*Math.sin(v*9+u*3)*Math.sin(u*7+1);
  for (let j=0; j<k; j++) band(b,'print',n,(i,e)=>{
    const u=(j+e)/k,v=i/n;
    return [[x+(u-.5)*w,lift(u,v),z+(v-.5)*d],[0,1,0],...on(name,u,v),0xffffff,1];
  });
  const m = Math.round(w/.05);
  for (const s of sides) for (let i=0; i<m; i++) {
    const u=(i+.5)/m, a=[x+(u-.5)*w,lift(u,s>0?1:0),z+s*d/2];
    b.tube('hemp',0xe9dcc0,[a,[a[0]+.007*Math.sin(i*5),.009,a[2]+s*.045],[a[0]+.014*Math.sin(i*5),.006,a[2]+s*.08]],.0048,4);
  }
}

function cottage(b, custom=false) {
  const plan = homes.cottage, f = fittings.cottage;
  floor(b,plan,true);
  room(b,plan,true);
  gableRoof(b,4.99,4.995,plan.ceiling,2.19,cedar);
  for (const s of sides) {
    b.wood(walnut,s*1.996,1.456,2.223,.166,2.68,.171);
    b.strut(walnut,[s*1.032,2.43,2.313],[s*1.95,2.79,2.313],.144,.35);
    lantern(b,s*1.996,1.934,2.443);
    b.metal(iron,s*1.996,2.262,2.364,.042,.047,.232);
  }
  b.at(f.hearth[0],0,f.hearth[1],-Q,()=>hearth(b,f.hearth[3],f.hearth[2],5.93));
  drapes(b);
  if(custom)return;
  b.at(f.bed[0],0,f.bed[1],Q,()=>bed(b,f.bed[3],f.bed[2]));
  for (const key of ['table','bench','settle']) {
    const [x,z,w,d,h] = f[key];
    b.at(x,0,z,0,()=>table(b,w,d,key==='settle' ? .462 : h));
    if (key==='settle') {
      for (const s of sides) b.wood(walnut,x-.135,.656,z+s*.639,.076,.474,.086);
      b.wood(oak,x-.135,.834,z,.091,.168,d);
    }
  }
  const [x,z,,,h] = f.table;
  for (const s of sides) {
    supper(b,x,h,z+s*.467);
    if (!b.put(s<0?'mug':'tankard',x+s*.26,h,z+s*.36,s*2)) vessel(b,x+s*.277,h,z+s*.39,.067,.13,lake,.902);
  }
  candle(b,x-.203,h,z-.049);
  if (!b.put('pitcher',x+.2,h,z-.02,2.2)) vessel(b,x+.168,h,z,.114,.248,0x9c4928,.48);
  if (b.put('loaf',x+.02,h+.03,z+.13,.7,.9)) b.put('board',x+.02,h,z+.13,.7,.8);
  else b.oval('stone',0xb36c32,x,h+.059,z+.154,.154,.084,.084);
  b.put('cheese',x+.23,h,z+.17,1,.5);
  b.at(f.chest[0],0,f.chest[1],-Q,()=>coffer(b,f.chest[3],f.chest[2],f.chest[4]));
  b.at(f.fuel[0],0,f.fuel[1],-Q,()=>logs(b,3,.486));
  rug(b,.386,.383,1.34,2.6,'kilim');
  // Every shelf has a purpose: pantry jars, beeswax candles, stew herbs.
  b.wood(walnut,-1.991,1.766,-1.482,.431,.076,1.13);
  for (const z of [-1.876,-1.17]) b.strut(oak,[-2.196,1.456,z],[-1.845,1.751,z],.062);
  for (let i=0; i<4; i++) b.put(['jar','jug','vase','jar'][i],-1.926,1.805,-1.874+i*.255,i*2,[.8,.85,.62,.62][i],[null,null,0xb9a78f,0xd9b48c][i])
    || vessel(b,-1.926,1.805,-1.874+i*.255,.107,.192+.09*b.rand(),[lake,rust,cream,oak][i],.703);
  b.wood(oak,-.9,2.6,-1.95,1.75,.055,.055);
  for (const x of [-1.68,-.12]) b.strut(oak,[x,2.6,-1.93],[x,2.6,-2.2],.05);
  for (let i=0; i<3; i++) { const name=['garlic','herbs','ham'][i],x=-1.5+i*.62; if (!has(name)) continue;
    b.cord([[x,2.58,-1.95],[x,2.5,-1.95],[x,2.42,-1.95]],.006); b.put(name,x,2.47-high(name)*.8,-1.95,i,.8); }
  b.put('broom',1.02,.02,-2.03,.2,1,null,-.12);
  b.put('basket',1.75,.02,.98,.4,1.2);b.put('bucket',.92,.02,-1.72,1,.8);
  b.wood(walnut,1.794,1.324,1.71,.468,.078,.985);
  b.strut(oak,[1.794,1.021,2.19],[1.794,1.292,1.505],.054);
  candle(b,1.714,1.364,1.463);
  if (!b.put('flowers',1.799,1.364,1.806,0,.9)) {
  vessel(b,1.799,1.364,1.806,.118,.196,lake,.485);
  for (let i=0; i<8; i++) {
    const a = i*PI*.25, x = 1.8+.155*Math.cos(a), z = 1.8+.124*Math.sin(a);
    b.strut(0x637039,[1.8,1.535,1.8],[x,1.863+.055*Math.cos(3*a),z],.012);
    b.oval('cloth',i%2?cream:0xe29032,x,1.863+.055*Math.cos(3*a),z,.055,.048,.053);
  }
  }
  // Table light suspended from the tie; leave the centre aisle clear.
  b.wood(oak,-1.19,2.766,.12,.122,.105,1.64);
  b.metal(iron,-1.19,2.583,.37,.024,.37,.024);
  lantern(b,-1.19,2.111,.37);
}


function blade(b,x,y,z,angle=0) {
  // Straight double-edged blade with a raised spine, wrapped hilt and brass pommel.
  b.at(x,y,z,angle,()=>{
    b.cyl('wood',tar,0,.109,0,.033,.218);
    b.cyl('iron',brass,0,0,0,.049,.068,.057);
    for (const s of sides) {
      b.metal(bronze,s*.071,.238,0,.154,.038,.052,s*.145);
      b.metal(0xc2c9c9,s*.022,.585,0,.044,.675,.013);
    }
    b.metal(steel,0,.591,0,.027,.686,.024);
    const tip = new T.CylinderGeometry(.001,.061,.184,4).rotateY(PI/4).scale(1,1,.196);
    b.add('iron',tip,0xc2c9c9,0,1.005,0);
  });
}

function hammer(b,x,y,z,angle=0) {
  b.at(x,y,z,angle,()=>{
    b.wood(oak,0,.058,.191,.046,.046,.472);
    b.metal(iron,0,.067,0,.217,.124,.118);
    for (const s of sides) b.metal(steel,s*.112,.067,0,.026,.107,.112);
  });
}

function anvil(b) {
  b.cyl('wood',walnut,0,.301,0,.275,.602,.313,12);
  for (const y of [.111,.502]) b.cyl('iron',iron,0,y,0,.318-y*.063,.052,.318-y*.063,12);
  b.wood(pine,0,.6,0,.429,.047,.364);
  if (b.put('anvil',0,.62,0,0,.42)) { b.put('hammer',.1,1.03,0,-1.2,1.15,null,-Q); return; }
  b.metal(iron,0,.655,0,.485,.094,.329);
  b.metal(iron,0,.742,0,.26,.172,.186);
  for (const s of sides) b.strut(iron,[s*.076,.721,0],[s*.222,.89,0],.126,.203,'iron');
  b.metal(iron,.034,.896,0,.573,.145,.254);
  b.metal(steel,.033,.975,0,.581,.041,.266);
  b.cyl('iron',steel,-.369,.908,0,.009,.303,.107,9,Q);
  b.metal(tar,.25,.997,0,.046,.005,.046);
  b.metal(iron,.362,.926,0,.217,.131,.201);
  b.metal(steel,.374,.984,0,.2,.022,.201);
  b.at(.117,.997,.005,-1.265,()=>hammer(b,0,0,0));
}

// A great bellows: two pear-shaped boards with pleated leather nailed
// between them, a nozzle into the hearth, and a pole to work the top board.
function bellows(b,x,z) {
  b.at(x,0,z,Q,()=>{
    const n = 32, pear = Array.from({length:n},(_,i)=>{
      const a = i/n*2*PI, c = Math.cos(a), k = c<0 ? 1-.52*(-c)**1.5 : 1;
      return [.33*Math.sin(a)*k,.12+.5*c];
    });
    const tilt = (y,z) => y*(.34+.66*(z+.4)/1.05), at = ([u,v],y,g=1) => [u*g,.84+tilt(y,v),.12+(v-.12)*g];
    const lid = (y,t,c,f) => {
      const mid = b.vertex('oak',c,[0,.84+tilt(y,.12)+t,.12],[0,f,0],.3,.3);
      const rim = pear.map(p=>{const q=at(p,y,1.05);return b.vertex('oak',c,[q[0],q[1]+t,q[2]],[0,f,0],p[1]/1.5,p[0]/1.3,.94);});
      for (let i=0; i<n; i++) { const j=(i+1)%n; f>0 ? b.link('oak',mid,rim[i],rim[j]) : b.link('oak',mid,rim[j],rim[i]); }
    };
    const edge = (y,c) => band(b,'oak',n,(i,e)=>{const p=pear[i%n],q=at(p,y,1.05);return [[q[0],q[1]+(e?.018:-.018),q[2]],[p[0]*2.4,0,(p[1]-.12)*1.7],i*.05,e*.03,c,.8];});
    for (const [y,c] of [[0,walnut],[.4,oak]]) { lid(y,.018,c,1); lid(y,-.018,c,-1); edge(y,c); }
    // Four folds of oxhide, pinched in at every crease.
    const folds = 8;
    for (let k=0; k<folds; k++) band(b,'cloth',n,(i,e)=>{
      const p=pear[i%n],t=(k+e)/folds,out=(k+e)%2,q=at(p,.02+.36*t,out?1.03:.87);
      return [q,[p[0]*2.6,(k%2?-1:1)*(e===(k%2)?-.5:.5),(p[1]-.12)*1.8],i*.06,t*.3,(k+e)%2?0x7a4425:0x4a2413,out?1:.7];
    });
    for (let i=0; i<n; i+=2) for (const y of [0,.4]) { const q=at(pear[i],y,1.056); b.oval('iron',brass,q[0],q[1],q[2],.011,.011,.011); }
    // The nozzle, tarred and bound, leading into the fire.
    b.tube('oak',tar,[[0,.85,-.24],[0,.86,-.42],[0,.88,-.56]],t=>.085-.03*t,10);
    b.tube('brass',iron,[[0,.875,-.52],[0,.9,-.76],[0,.93,-.98]],t=>.052-.018*t,10);
    for (const t of [-.5,-.44]) b.tube('brass',iron,[[0,.868,t],[0,.869,t-.02]],.074,10);
    // Trestle under the lower board, pole and chain above.
    for (const s of sides) {
      moulding(b,'oak',walnut,[[s*.25,0,.06],[s*.22,.42,.06],[s*.2,.82,.06]],[1,0,0],[[-.035,-.045],[.035,-.045],[.045,-.035],[.045,.035],[.035,.045],[-.035,.045],[-.045,.035],[-.045,-.035]],{up:[0,0,1]});
      moulding(b,'oak',walnut,[[s*.25,.12,.06],[s*.25,.12,.5]],[1,0,0],[[-.03,-.035],[.03,-.035],[.03,.035],[-.03,.035]]);
    }
    moulding(b,'oak',walnut,[[-.29,.79,.06],[.29,.79,.06]],[0,0,1],[[-.05,-.04],[.05,-.04],[.05,.04],[-.05,.04]]);
    b.tube('oak',oak,[[.02,1.5,-.35],[.01,1.63,.2],[0,1.7,.72],[0,1.66,1.12]],t=>.034-.012*t,9);
    b.tube('brass',iron,[[0,1.28,.55],[0,1.49,.55],[0,1.68,.56]],.009,5);
    b.tube('brass',brass,[[0,1.24,.55],[0,1.29,.56],[0,1.3,.52],[0,1.25,.5]],.011,6);
  });
}

function quench(b,w,d,h) {
  b.wood(walnut,0,h*.5,0,w-.047,h-.132,d-.096);
  b.metal(0x5d97a3,0,h-.052,0,w-.088,.036,d-.123);
  for (const s of sides) {
    b.wood(oak,s*(w-.061)/2,h*.5,0,.061,h,d);
    b.wood(oak,0,h*.5,s*(d-.061)/2,w-.126,h,.061);
    for (const a of sides) b.metal(iron,s*(w-.058)/2,h*.5,a*(d/2-.186),.08,h+.016,.058);
  }
}

function smithy(b) {
  const plan = homes.smithy, f = fittings.smithy;
  floor(b,plan);
  room(b,plan);
  gableRoof(b,5.99,4.99,plan.ceiling,1.98,cedar,false);
  b.at(f.forge[0],0,f.forge[1],0,()=>hearth(b,f.forge[2],f.forge[3],6.94,true));
  b.at(f.anvil[0],0,f.anvil[1],0,()=>b.landmark(()=>anvil(b)));
  b.at(f.trough[0],0,f.trough[1],0,()=>quench(b,...f.trough.slice(2)));
  for (const key of ['counter','worktop']) {
    const [x,z,w,d,h] = f[key];
    b.at(x,0,z,0,()=>table(b,w,d,h));
  }
  // Order desk and damascened display sword lying on its felt.
  const [x,z,w,,h] = f.counter;
  b.box('cloth',lake,x,h+.006,z,1.32,.013,.514);
  for (const s of sides) {
    b.box('cloth',cream,x,h+.013,z+s*.214,1.27,.008,.018);
    b.box('cloth',lake,x+s*.531,.53,z+.337,.303,.773,.021);
  }
  const flatBlade = (x,y,z) => {
    // Rotate the sword's local up axis onto the counter.
    const basis = b.basis;
    b.basis = basis.clone().multiply(new T.Matrix4().makeRotationZ(-Q).setPosition(x,y,z))
      .multiply(new T.Matrix4().makeRotationY(-Q));
    blade(b,0,0,0);
    b.basis = basis;
  };
  if (!b.put('sword',x-.62,h+.04,z,Q,.86,null,Q)) flatBlade(x-.534,h+.064,z);
  b.wood(walnut,x,.762,z+.345,w+.01,.108,.06);
  b.wood(oak,x,.534,z+.265,w-.152,.397,.116);
  badge(b,x,.639,z+.389,.201,rust);
  candle(b,x-.697,h,z-.131);
  const [u,v,,,bench] = f.worktop;
  if (!b.put('hammer',u-.1,bench+.02,v+.1,-.67,1.2,null,-Q)) hammer(b,u,bench,v+.035,-.67);
  b.put('vice',u-.2,bench,v+.86,Q,1);
  b.put('helmet',u+.12,bench,v-.24,-1.2,.9);
  b.put('saw',u-.14,bench+.02,v+.48,1.1,.8,null,0,Q);
  // Tool comb, grinding wheel on a treadle, and a pair of crossed tongs.
  b.at(u,bench,v-.694,0,()=>{
    for (const s of sides) b.wood(walnut,0,.201,s*.142,.07,.401,.077);
    // A worn wheel, dished on its face, on an iron axle with a crank.
    lathe({vertex:(m,c,[x,y,z],[a,h,d],...r)=>b.vertex(m,c,[y,.389+x,z],[h,a,d],...r),link:(m,...i)=>{for(let k=0;k<i.length;k+=3)b.link(m,i[k],i[k+2],i[k+1]);}},'stone',0xc9bda6,0,0,0,[[.0001,-.072],[.05,-.073],[.29,-.078],[.318,-.07],[.324,-.04],[.32,0],[.324,.04],[.318,.07],[.29,.078],[.05,.073],[.0001,.072]],30);
    b.tube('brass',iron,[[-.26,.389,0],[.3,.389,0],[.31,.36,.02],[.31,.26,.06],[.34,.25,.065],[.42,.25,.065]],.014,7);
  });
  for (const s of sides) b.strut(iron,[u+.18+s*.074,bench+.034,v+.149],[u+.18-s*.05,bench+.034,v+.58],.025,.025,'iron');
  b.cyl('iron',bronze,u+.18,bench+.039,v+.404,.033,.057);
  b.at(2.549,0,.91,-Q,()=>{
    b.wood(walnut,0,1.79,-.049,.814,.136,.289);
    for (let i=0; i<4; i++) {
      const a = (i-1.5)*.19;
      b.cyl('iron',bronze,a,1.78,.087,.031,.113,.031,8,0,Q);
      if (b.put('hammer',a,1.45,.15,i*.2,[1,1.1,.94,1.16][i])) continue;
      b.wood(oak,a,1.577,.167,.04,.418,.041);
      b.metal(steel,a,1.778,.175,.156,.084,.071);
    }
  });
  const [bx,bz] = f.billets;
  bellows(b,f.bellows[0],f.bellows[1]);
  b.at(bx+.406,0,bz,0,()=>{
    b.wood(walnut,0,.103,0,1.03,.206,.554);
    for (let i=0; i<4; i++) for (let j=0; j<4-i; j++) {
      const a = (j-(3-i)/2)*.114;
      const l = .43+b.rand()*.05, y = .212+i*.1;
      moulding(b,'brass',(i+j)%2?0x6a6668:0x8b8886,[[-l,y,a],[0,y,a],[l,y,a]],[0,0,1],[[-.052,0],[.052,0],[.04,.088],[.034,.094],[-.034,.094],[-.04,.088]],{size:.9});
    }
  });
  for (const s of sides) {
    b.strut(walnut,[s*2.192,2.37,2.317],[s*1.544,2.837,2.317],.139,.174);
    b.metal(iron,s*1.404,2.639,2.172,.026,.363,.028);
    lantern(b,s*1.404,2.159,2.172);
    b.wood(tar,s*2.53,1.49,2.25,.251,2.96,.33);
    b.metal(iron,s*2.526,.64,2.25,.277,.21,.353);
    b.metal(iron,s*2.526,2.114,2.25,.277,.115,.353);
  }
  // The smith's sign reads from across the road: a hammer above an anvil.
  b.landmark(()=>{
    b.cyl('wood',tar,0,3.85,2.429,.658,.06,.658,8,0,Q);
    b.cyl('iron',bronze,0,3.85,2.467,.592,.026,.592,8,0,Q);
    b.cyl('wood',rust,0,3.85,2.484,.543,.016,.543,8,0,Q);
    b.metal(brass,0,3.804,2.497,.584,.118,.018);
    b.metal(brass,-.037,3.684,2.498,.227,.197,.018);
    b.metal(brass,-.037,3.576,2.498,.425,.064,.019);
    b.wood(cream,-.031,4.077,2.497,.428,.064,.017,-.49);
    b.metal(brass,.142,4.017,2.498,.125,.235,.021,-.49);
  });
}


// Dress the curved shafts in the same courses as the rectangular walls.
function drum(b,y,h,base,top,c,open=false,count=12) {
  const g = new T.CylinderGeometry(top,base,h,count,1,open).rotateY(PI/count);
  const uv = g.attributes.uv;
  for (let i=0; i<uv.count; i++) {
    uv.setXY(i,uv.getX(i)*Math.round(PI*(base+top)/3.2),(uv.getY(i)*h+y)/2.4);
  }
  b.add('ashlar',g,c,0,y+h/2,0);
}

// Its inside face, for whoever is on the ladder, and the rings laid round it.
function lining(b,y,h,base,top,c,count=12) {
  const g = new T.CylinderGeometry(top,base,h,count,1,true).rotateY(PI/count), {uv,normal:n} = g.attributes;
  for (let i=0; i<uv.count; i++) {
    uv.setXY(i,uv.getX(i)*Math.round(PI*(base+top)/3.2),(uv.getY(i)*h+y)/2.4);
    n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));
  }
  const at = g.index.array;for (let i=0; i<at.length; i+=3) [at[i],at[i+1]] = [at[i+1],at[i]];
  b.add('ashlar',g,c,0,y+h/2,0);
}
function collar(b,type,c,y,r,h,base,inner,count=12) {
  const g = new T.CylinderGeometry(r,base,h,count,1,true).rotateY(PI/count), {uv} = g.attributes;
  const round = Math.max(1,Math.round((r+base)*PI*(type==='wood' ? b.grain : 1)));
  for (let i=0; i<uv.count; i++) type==='wood' ? uv.setXY(i,uv.getY(i)*h*.56,uv.getX(i)*round) : uv.setXY(i,uv.getX(i)*round,uv.getY(i)*h);
  b.add(type,g,c,0,y,0);
  for (const s of sides) {
    const lip = new T.RingGeometry(inner,s>0 ? r : base,count,1).rotateX(-s*Q).rotateY(PI/count);
    b.add(type,lip,c,0,y+s*h/2,0);
  }
}

function slit(b,x,y,z,w=.36,h=.83,lit=true) {
  b.rock(granite,x,y,z,w+.252,h+.273,.109);
  b.wood(tar,x,y,z+.058,w+.119,h+.117,.067);
  b.box(lit?'glass':'stone',lit?0xffc070:0x302824,x,y,z+.096,w,h,.038);
  b.rock(lime,x,y-h/2-.109,z+.046,w+.39,.129,.258);
  b.wood(walnut,x,y,z+.119,.049,h,.041);
  b.wood(walnut,x,y+.104,z+.119,w,.054,.041);
}

// A ladder that is climbed: plumb, clear of the wall for a boot, and with its
// stiles carried on past the hatch for a hand to hold while stepping off.
function ladder(b,z,foot,top,wall,w=.78) {
  const n = Math.round((top-foot)/.3), reach = top+1.02;
  for (const s of sides) {
    b.wood(oak,s*w/2,(foot+reach)/2,z,.082,reach-foot,.098);
    b.metal(iron,s*w/2,reach-.03,z,.096,.075,.112);
    for (let y=foot+.9; y<top-.4; y+=1.9) b.metal(iron,s*w/2,y,(z+wall)/2,.047,.053,Math.abs(wall-z));
  }
  for (let i=1; i<n; i++) b.cyl('wood',i%4 ? pine : 0xb9834f,0,foot+i*(top-foot)/n,z,.0205,w,.0205,8,Q);
}

// Boards or flags laid round an opening. x0, x1, z0, z1 is the hole in them.
function holed(b,type,c,y,h,w,d,[x0,x1,z0,z1]) {
  b.box(type,c,0,y,(z0-d/2)/2,w,h,z0+d/2);
  b.box(type,c,0,y,(z1+d/2)/2,w,h,d/2-z1);
  b.box(type,c,(x0-w/2)/2,y,(z0+z1)/2,x0+w/2,h,z1-z0);
  b.box(type,c,(x1+w/2)/2,y,(z0+z1)/2,w/2-x1,h,z1-z0);
}

// The trimmed edge of a hatch, and its rail on the sides nobody steps off by.
function hatch(b,y,[x0,x1,z0,z1],open,thick=.24) {
  for (const x of [x0,x1]) b.wood(walnut,x,y-thick/2+.012,(z0+z1)/2,.07,thick+.03,z1-z0+.07);
  for (const z of [z0,z1]) b.wood(walnut,0,y-thick/2+.012,z,x1-x0+.07,thick+.03,.07);
  const posts = [[x0,z0],[x1,z0],[x0,z1],[x1,z1]];
  for (const [x,z] of posts) {
    b.wood(oak,x,y+.49,z,.075,.98,.075);
    b.cyl('iron',bronze,x,y+1,z,.034,.05,.05,8);
  }
  for (const up of [.46,.9]) {
    for (const x of [x0,x1]) b.wood(up>.5 ? oak : walnut,x,y+up,(z0+z1)/2,.05,.062,z1-z0);
    b.wood(up>.5 ? oak : walnut,0,y+up,open<0 ? z1 : z0,x1-x0,.062,.05);
  }
}

function weaponRack(b) {
  for (const y of [.24,1.173]) b.wood(oak,0,y,0,1.742,.139,.203);
  for (const s of sides) {
    b.wood(walnut,s*.805,.726,0,.132,1.453,.175);
    b.wood(walnut,s*.805,.067,0,.157,.134,.409);
    for (let i=0; i<2; i++) {
      const x = s*(.488+.18*i);
      b.cyl('wood',pine,x,.976,.111,.029,1.93,.031,7);
      b.cyl('iron',iron,x,1.877,.111,.046,.174);
      b.cyl('iron',steel,x,2.053,.111,0,.273,.079,5);
      b.metal(iron,x,1.173,.127,.084,.093,.074);
    }
  }
  badge(b,0,1.021,.131,.418,rust);
  b.ring(bronze,0,1.021,.172,.335,.015);
}

function logBook(b) {
  for (const s of sides) {
    b.wood(walnut,s*.147,.019,0,.295,.034,.413,s*.079);
    b.rock(cream,s*.142,.041,0,.278,.057,.382,s*.079);
    for (let i=0; i<9; i++) {
      const w = .124+.087*b.rand();
      b.wood(tar,s*.135,.071,i*.032-.133,w,.003,.006,s*.079);
    }
  }
}

// The clerk charts the two harbours, the saddle between them and the
// skerries at its ends. Draw on the parchment with the existing cloth batch.
function chart(b) {
  b.box('cloth',cream,0,.009,0,.773,.014,1.13);
  for (const s of sides) {
    b.cyl('cloth',cream,0,.047,s*.573,.046,.776,.046,10,Q);
    b.box('cloth',rust,s*.348,.018,0,.009,.004,1.016);
    b.box('cloth',rust,0,.018,s*.505,.705,.004,.008);
    for (const side of sides) {
      b.cyl('wood',walnut,side*.408,.047,s*.573,.025,.046,.025,8,Q);
      b.cyl('iron',bronze,side*.432,.047,s*.573,.037,.013,.037,8,Q);
    }
  }
  b.box('cloth',0x5f9190,0,.018,0,.651,.004,.969);
  const land = points => {
    const shape = new T.Shape(points.map(([x,z])=>new T.Vector2(x*.005,-z*.007)));
    b.add('cloth',new T.ShapeGeometry(shape).rotateX(-Q),0xd6b872,0,.022,0);
  };
  land([[-39,39],[-27,20],[-16,12],[-6,16],[3,14],[17,18],[23,15],[32,21],
    [38,36],[33,42],[36,49],[19,60],[2,67],[-21,61],[-31,55]]);
  land([[-39,-47],[-26,-61],[3,-67],[27,-62],[42,-45],[35,-33],[21,-21],
    [12,-29],[-3,-25],[-9,-29],[-21,-22],[-24,-27],[-31,-25]]);
  land([[-41,0],[-32,-5],[-20,-6],[-17,-10],[-8,-6],[2,-4],[14,-7],
    [24,-3],[33,-5],[40,1],[33,8],[16,5],[8,8],[2,4],[-32,6]]);
  land([[-63,14],[-52,8],[-45,25],[-56,19]]);
  land([[44,-22],[56,-19],[60,-8],[53,-6]]);
  for (let i=0; i<=11; i++) {
    const x=Math.sin(i*PI/11)*.221, z=.091-i*.024;
    b.cyl('cloth',rust,x,.025,z,.009,.003,.009,6);
  }
  for (const z of [.112,-.189]) {
    b.cyl('iron',bronze,0,.051,z,.012,.061,.017,6);
    b.oval('iron',brass,0,.088,z,.024,.024,.024);
  }
  b.ring(ink,-.246,.025,.396,.055,.005,Q);
  for (let i=0; i<4; i++) b.at(-.246,.027,.396,i*PI/4,()=>{
    b.box('cloth',i%2 ? ink : rust,0,i*.0005,0,i%2 ? .008 : .014,.004,i%2 ? .083 : .137);
  });
}

function ledger(b) {
  logBook(b);
  b.cyl('iron',ink,-.231,.045,.476,.053,.09,.071,8);
  b.cyl('iron',bronze,-.231,.093,.476,.055,.012,.055,8);
  b.strut(cream,[-.231,.073,.476],[-.094,.382,.435],.009);
  for (let i=0; i<6; i++) {
    const x=-.167+i*.012, y=.226+i*.027;
    b.at(x,y,.455-i*.004,-.754,()=>{
      b.box('cloth',cream,0,0,0,.085-i*.009,.034,.007,i%2 ? -.41 : -.29);
    });
  }
  b.cyl('cloth',cream,.166,.043,-.497,.042,.487,.042,8,0,Q);
  b.cyl('cloth',rust,.166,.043,-.497,.045,.056,.045,8,0,Q);
  b.cyl('iron',rust,.166,.093,-.497,.042,.016,.042,8);
}

function towerRoof(b,y,r,h,count) {
  for (let j=0; j<7; j++) {
    const a = j/7, c = (j+1)/7;
    const roof = new T.CylinderGeometry(r*(1-c),r*(1-a),h/7+.022,count,1,true).rotateY(PI/count);
    const uv = roof.attributes.uv;
    for (let i=0; i<uv.count; i++) uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(PI*r*(1-a))),.1*(j+uv.getY(i)));
    b.add('roof',roof,slate[(j*3)%slate.length],0,y+(a+c)*h/2,0);
    b.cyl('iron',j===0 ? bronze : ink,0,y+a*h,0,r*(1-a)+.007,.052,r*(1-a)+.041,count);
  }
  b.cyl('iron',bronze,0,y+h-.037,0,.06,.255,.146,count);
}

function watchtower(b) {
  const plan = homes.watchtower, f = fittings.watchtower;
  floor(b,plan,true);
  room(b,plan);
  b.at(f.arms[0],0,f.arms[1],Q,()=>weaponRack(b));
  b.at(f.desk[0],0,f.desk[1],-Q,()=>{
    table(b,f.desk[3],f.desk[2],f.desk[4]);
    b.at(.05,.853,0,-.179,()=>logBook(b));
    candle(b,-.487,.85,0);
    if (!b.put('mug',.46,.85,.1,2)) vessel(b,.51,.85,.04,.097,.136,lake);
    b.put('inkwell',-.26,.85,-.16,1,.6);b.put('scrolls',.62,.85,-.12,.4,.8);
  });
  // One ladder from the guardroom floor, up through the shaft to the lookout.
  const {y:deck,hatch:hole} = lofts.watchtower;
  holed(b,'wood',walnut,3.097,.19,3.99,3.99,hole);
  for (const s of sides) {
    b.bond(granite,0,4.91,s*1.205,2.74,3.524,.33);
    b.bond(granite,s*1.205,4.91,0,.33,3.524,2.08);
  }
  ladder(b,-.88,0,deck,-1.04);
  lantern(b,.78,4.94,.72);b.metal(iron,.78,5.21,.86,.035,.035,.36);
  for (let i=0; i<4; i++) b.at(0,0,0,i*Q,()=>{
    for (const s of sides) {
      b.wood(walnut,s*1.356,4.988,1.393,.185,3.7,.206);
      b.strut(oak,[s*1.27,3.283,1.447],[0,4.61,1.447],.169,.146);
      b.strut(walnut,[s*1.313,5.954,1.447],[s*1.749,6.853,1.786],.164);
      b.strut(oak,[s*.942,6.858,1.886],[s*1.29,6.024,1.442],.13);
      b.wood(oak,s*1.724,8.074,1.721,.146,2.61,.148);
      b.strut(oak,[s*1.69,8.789,1.717],[s*1.07,9.334,1.717],.126);
    }
    b.wood(walnut,0,4.67,1.41,2.93,.171,.19);
    slit(b,0,5.589,1.388,.38,.788);
    b.wood(tar,0,5.589,1.036,.5,.93,.03);b.box('glass',0xffc070,0,5.589,1.018,.34,.74,.022);
    b.wood(walnut,0,5.589,1.004,.045,.74,.03);b.rock(lime,0,5.1,1.01,.6,.09,.14);
    b.wood(walnut,0,7.901,1.73,3.53,.14,.159);
    for (let j=-4; j<=4; j++) b.wood(oak,j*.342,7.431,1.74,.077,.854,.071);
    if (!(i%2)) colours(b,0,7.883,1.866,.832,1.68);
  });
  holed(b,'wood',walnut,6.9,.147,3.924,3.924,hole);
  // Boards over the joists, cut short where the hatch is.
  for (let i=0; i<14; i++) {
    const z = (i+.5)*.28-1.96, c = b.pick(boards), cut = z>hole[2]-.1 && z<hole[3]+.1;
    if (cut) for (const s of sides) b.wood(c,s*(1.962+.5)/2,deck-.033,z,1.462,.066,.272);
    else b.wood(c,0,deck-.033,z,3.924,.066,.272);
  }
  hatch(b,deck,hole,-1);
  b.wood(walnut,0,9.366,0,3.828,.268,3.828);
  // The lamp hangs in the corner, out of the way of anybody's head.
  b.metal(iron,1.34,9.11,1.34,.028,.3,.028);
  lantern(b,1.34,8.71,1.34);
  towerRoof(b,9.479,2.71,1.882,4);
  flag(b,11.893,1.356);
}

function beacon(b) {
  const plan = homes.beacon, f = fittings.beacon;
  floor(b,plan,true);
  room(b,plan);
  b.at(f.bunk[0],0,f.bunk[1],0,()=>bed(b,f.bunk[2],f.bunk[3]));
  for (const s of sides) cask(b,1.48,-1.21+s*.341,.329,s<0?1.113:.868);
  b.at(f.table[0],0,f.table[1],Q,()=>{
    table(b,2,.8,.88);
    b.at(.018,.886,.107,.177,()=>logBook(b));
    candle(b,.683,.88,-.161);
    // Brass lens in its cradle and the keeper's oil jug.
    b.wood(oak,-.584,.925,0,.442,.089,.177);
    b.ring(ink,-.584,1.189,0,.226,.036);
    b.ring(brass,-.584,1.189,.011,.206,.021);
    b.oval('iron',0x88a4a8,-.584,1.189,0,.198,.198,.068);
    if (!b.put('jug',.505,.88,.108,1)) vessel(b,.505,.88,.108,.13,.259,lake,.41);
    b.put('compass',.3,.93,-.2,.4,1.1);b.put('scrolls',-.12,.88,-.24,1.4,.7);
  });
  const {y:deck,hatch:hole} = lofts.beacon;
  holed(b,'stone',lime,3.21,.18,4.98,4.98,hole);
  holed(b,'wood',walnut,3.1,.045,3.96,3.96,hole);
  for (let i=0; i<4; i++) b.at(0,0,0,i*Q,()=>{
    b.wood(lake,0,3.331,2.33,4.952,.125,.245);
    for (const s of sides) {
      b.rock(lime,s*2.213,3.542,2.227,.468,.664,.481);
      b.cyl('iron',bronze,s*2.213,3.915,2.227,.304,.206,.367,4);
    }
  });
  // The tower is a hollow pipe with the ladder up the back of it.
  drum(b,3.293,9.787,2.139,1.52,lime,true);
  lining(b,3.3,deck-3.36,1.93,1.33,stone);
  ladder(b,-.93,0,deck,-1.28);
  for (let i=0; i<4; i++) {
    const y = 3.508+i*2.419, r = 2.207-i*.155;
    collar(b,'stone',lime,y,r,.241,r+.06,r-.12);
    collar(b,'wood',lake,y+.285,r-.016,.383,r-.003,r-.12);
    collar(b,'iron',bronze,y+.491,r-.01,.045,r,r-.12);
    for (const s of sides) b.at(0,0,0,i*PI/3+(s<0 ? PI : 0),()=>{
      const z = (r-.182)*.967, m = z-.262;
      slit(b,0,y+1.396,z,.405,.944,i%2===0);
      if (s>0 || i) {
        b.wood(tar,0,y+1.396,m+.02,.53,1.09,.05);b.box('glass',0xffc070,0,y+1.396,m-.012,.36,.88,.022);
        b.wood(walnut,0,y+1.396,m-.03,.045,.88,.03);
      }
    });
    if (i) b.at(0,0,0,.95+i*2.1,()=>{ const z = r-.62;lantern(b,0,y-.2,z);b.metal(iron,0,y+.1,z+.13,.034,.034,.36); });
  }
  collar(b,'stone',stone,13.16,2.52,.566,1.651,1.34);
  collar(b,'stone',lime,13.526,2.592,.216,2.56,1.34);
  // The floor of the watch room.
  for (let i=0; i<9; i++) {
    const z = (i-4)*.296, half = Math.sqrt(1.36**2-Math.max(0,Math.abs(z)-.06)**2), c = b.pick(boards);
    if (z>hole[2]-.1 && z<hole[3]+.1) for (const s of sides) b.wood(c,s*(half+.5)/2,deck-.05,z,half-.5,.1,.288);
    else b.wood(c,0,deck-.05,z,half*2,.1,.288);
  }
  hatch(b,deck,hole,1,.16);
  for (let i=0; i<12; i++) b.at(0,0,0,i*PI/6,()=>{
    b.strut(walnut,[0,12.127,1.446],[0,13.408,2.4],.141);
    b.metal(iron,0,14.105,2.47,.061,1.013,.063);
    b.cyl('iron',brass,0,14.644,2.47,.066,.096);
    for (const y of [14.084,14.536]) b.at(.6175,y,2.3046,PI/12,()=>b.metal(iron,0,0,0,1.3,.057,.059));
    // A glazed cage stands on the breast wall, all but where the door is.
    b.at(0,0,0,PI/12,()=>{ if (i && i<11) b.metal(iron,0,15.92,1.36,.085,3.06,.09); });
    if (i) for (const y of [15.2,16.3]) b.metal(iron,0,y,1.33,.715,.045,.045);
  });
  for (let i=2; i<30; i++) b.at(0,0,0,(i+.5)*PI/16,()=>{
    b.wood(i%2 ? lake : 0x2b6f74,0,14.0,1.37,.274,.73,.14);
    b.wood(walnut,0,14.375,1.37,.285,.07,.22);
    b.rock(lime,0,deck+.05,1.37,.285,.12,.2);
  });
  for (const s of sides) b.wood(walnut,s*.555,14.72,1.262,.1,2.17,.16);
  b.wood(walnut,0,15.79,1.262,1.3,.13,.17);
  // The beacon burns above the gallery. Its old mounting holds the basket.
  b.metal(iron,0,15.86,0,2.68,.07,.08);b.metal(iron,0,15.86,0,.08,.07,2.68);
  b.cyl('iron',iron,0,15.93,0,.44,.13,.56,12);
  b.light(0,16.1,0,1.1)
  for(let j=0;j<12;j++){
   const a=j*PI/6,x=Math.sin(a),z=Math.cos(a)
   b.strut(iron,[x*.47,15.96,z*.47],[x*.85,16.94,z*.85],.057,.057,'iron')
  }
  for(const y of [16.04,16.77])b.ring(iron,0,y,0,y>16.5?.78:.49,.052,Q)
  for(const [kind,x,y,z,w,h] of blaze(0,16.06,0,1.32,1.36,{n:9,halo:6}))b.burn(kind,x,y,z,w,h)
  b.cyl('iron',iron,0,17.568,0,1.472,.223,1.344,12);
  towerRoof(b,17.694,1.612,1.256,12);
  flag(b,19.434,1.37);
}

function merlons(b,width,y,z) {
  const count = Math.max(2,Math.round(width/.878));
  for (let i=0; i<count; i++) {
    const x = (i-(count-1)/2)*(width-.648)/(count-1);
    b.rock(stone,x,y+.276,z,.517,.565,.422);
    b.rock(lime,x,y+.565,z,.603,.093,.515);
  }
}

function wall(b) {
  b.bond(granite,0,-1.34,0,3.992,3.32,.996);
  b.bond(stone,0,1.444,0,3.997,2.377,.778);
  for (const y of [.339,2.365]) b.rock(granite,0,y,0,3.999,.133,.866);
  b.rock(lime,0,2.588,0,3.996,.173,.999);
  merlons(b,4,2.671,.218);
  for (const s of sides) {
    b.rock(granite,s*1.594,1.441,0,.376,2.17,.916);
    b.rock(lime,s*1.594,2.214,0,.418,.124,.98);
    b.rock(lime,s*1.594,.548,0,.446,.166,.987);
    for (let i=0; i<5; i++) b.rock(stone,s*1.594,.78+i*.292,0,.385,.259,.94);
  }
  colours(b,0,2.406,.45,.783,1.42,b.style.cloth)
  for(const f of sides)b.at(f*1.58,0,.48,0,()=>{
   knee(b.style,(c,a,e,d,w)=>b.strut(c,a,e,w,d),0,2.41,0,-f,.77,.95,.104)
  })
  ladder(b,-.575,-1.33,2.674,-.42,.7);
}


function well(b) {
  b.cyl('stone',granite,0,.115,0,.778,.23,.807,12);
  // Each voussoir tapers towards the throat. The side faces meet on a
  // radius so no triangular daylight shows between successive courses.
  const block = (c,centre,h,r,d) => {
    const g=new T.BoxGeometry(1,h,d), {position:p} = g.attributes;
    for (let j=0; j<p.count; j++) p.setX(j,Math.sign(p.getX(j))*(r+p.getZ(j))*Math.tan(PI/12));
    g.computeVertexNormals();
    b.add('stone',g,c,0,centre,r);
  };
  for (let i=0; i<12; i++) b.at(0,0,0,i*PI/6,()=>{
    block(i%3 ? granite : stone,.361,.29,.571,.219);
    b.at(0,0,0,PI/12,()=>block(i%4 ? stone : lime,.65,.288,.577,.216));
    block(i%2 ? lime : stone,.854,.12,.567,.285);
  });
  b.cyl('iron',0x4d7373,0,.372,0,.533,.035,.533,12);
  for (const s of sides) {
    b.wood(oak,s*.751,1.041,0,.153,2.081,.181);
    b.metal(iron,s*.751,.382,0,.176,.093,.204);
    b.metal(iron,s*.751,1.582,0,.167,.176,.195);
    b.wood(walnut,s*.751,2.082,0,.174,.147,1.442);
    for (const a of sides) b.strut(oak,[s*.751,1.788,a*.018],[s*.751,2.057,a*.486],.099);
    for (let i=0; i<4; i++) {
      const z=.092+i*.182;
      b.wood(i%2 ? lake : 0x326e6a,0,2.509-.567*z,s*z,1.839,.065,.253,0,s*.421);
    }
    b.wood(walnut,0,2.068,s*.692,1.871,.115,.118);
    b.wood(pine,0,2.113,s*.755,1.873,.034,.023);
  }
  b.wood(walnut,0,2.522,0,1.878,.123,.154);
  b.cyl('wood',walnut,0,1.594,0,.092,1.725,.092,8,Q);
  for (let i=-3; i<=3; i++) b.cyl('wood',i%2 ? pine : 0xc79c63,i*.033,1.594,0,.128,.03,.128,10,Q);
  b.metal(iron,.872,1.459,0,.062,.339,.062);
  b.cyl('wood',oak,.937,1.302,0,.041,.174,.052,8,Q);
  b.wood(pine,0,1.413,.128,.026,.367,.026);
  b.ring(iron,0,1.088,.128,.15,.011);
  // Open, hooped bucket with a reflecting surface below the rim.
  b.cyl('wood',walnut,0,.963,.128,.149,.231,.124,10);
  b.cyl('iron',0x476569,0,1.081,.128,.14,.009,.14,10);
  b.cyl('iron',iron,0,.899,.128,.144,.024,.144,10);
  b.ring(bronze,0,1.087,.128,.144,.011,Q);
}

function grocer(b) {
  table(b,2.541,1.16,.821);
  for (const s of sides) {
    b.wood(oak,s*1.219,1.252,-.589,.143,2.504,.127);
    b.wood(walnut,s*1.219,2.374,0,.107,.087,1.477,0,.184);
    b.strut(walnut,[s*1.219,1.653,-.589],[s*1.219,2.31,.378],.074);
  }
  b.wood(walnut,0,2.213,.687,2.666,.11,.096);
  for (let j=0; j<9; j++) {
    const x = (j-4)*.299, c = j%2?cream:rust;
    b.box('cloth',c,x,2.45,0,.298,.044,1.509,0,.202);
    b.box('cloth',c,x,2.17,.736,.298,.294,.042);
    b.cyl('cloth',c,x,2.023,.736,.149,.038,.149,9,0,Q);
  }
  for (let i=-1; i<=1; i++) {
    const x = i*.733;
    b.wood(walnut,x,.874,0,.678,.102,.851);
    for (const s of sides) {
      b.wood(pine,x,.947,s*.426,.689,.128,.049);
      b.wood(oak,x+s*.314,.947,0,.048,.127,.814);
    }
    if (i === 0) {
      for (const s of sides) for (let j=-1; j<=1; j++) {
        const a=s*.142, z=j*.249;
        if (b.put('pumpkin',a,.93,z,j*2+s,.7)) continue;
        b.oval('stone',b.pick([0xc56f27,0xda8b3b]),a,1.012,z,.138,.092,.107);
        for (let n=-1; n<=1; n++) b.at(a+.061*n,1.105-.012*n*n,z,.318,()=>{
          b.rock(cream,0,0,0,.014,.007,.096,-.31*n);
        });
      }
      continue;
    }
    // Seat each fruit on the tray or in the dip between four neighbours.
    for (let j=0; j<15; j++) {
      const r=.088+b.rand()*.007, top=j>11;
      const a=x+(top ? (j%2-.5) : (j%3-1))*.182;
      const z=(top ? j-13 : Math.floor(j/3)-1.5)*.187;
      const y=top ? 1.113 : .925+r*.94;
      if (b.put('apple',a,y-r,z,j*1.7,r*19,i<0 ? null : 0xc8d98a)) continue;
      b.oval('stone',b.pick(i<0 ? [0xba3626,0xdc5027] : [0x73863d,0x90a74d]),a,y,z,r,r,r);
      b.wood(walnut,a+.009,y+r,z,.012,.059,.013,-.24);
      if (top || j%3) b.box('cloth',0x567d34,a-.017,y+r+.012,z,.064,.01,.032,-.319);
    }
  }
  lantern(b,-1.094,1.873,.505);
}

function cornerTower(b,top) {
  drum(b,0,top-2.477,turret.radius,1.316,stone);
  b.cyl('stone',granite,0,.379,0,1.489,.758,1.537,12);
  for (const y of [4.37,7.77,top-2.716]) {
    b.cyl('stone',lime,0,y,0,1.489,.164,1.395,12);
    b.cyl('wood',walnut,0,y+.086,0,1.441,.059,1.441,12);
  }
  b.cyl('stone',lime,0,top-2.348,0,1.51,.415,1.37,12);
  towerRoof(b,top-2.143,1.548,2.902,12);
  flag(b,top+1.288,1.303);
  for (let i=0; i<4; i++) b.at(0,0,0,i*Q,()=>{
    slit(b,0,top-3.916,1.277,.328,.987);
    slit(b,0,6.204,1.354,.297,.731,i%2===0);
  });
}

function gate(b) {
  // The raised portcullis, keystone and splayed arch sit above the
  // walk-through opening. The passage is level with the courtyard.
  const z = 5.307;
  b.bond(stone,0,4.675,z,5.405,2.507,1.308);
  b.rock(lime,0,5.914,z,5.716,.237,1.367);
  merlons(b,5.507,6.032,5.694);
  for (const s of sides) {
    b.bond(granite,s*2.18,1.82,z,1.36,3.64,1.344);
    b.rock(lime,s*2.201,3.129,z,1.413,.195,1.365);
    for (let j=0; j<6; j++) b.rock(lime,s*1.661,.25+j*.509,z,.347,.49,1.371);
    b.metal(iron,s*1.522,1.616,z,.058,3.224,.109);
    colours(b,s*2.313,5.657,5.984,.858,2.115);
    lantern(b,s*1.973,2.372,5.986);
    b.metal(iron,s*1.973,2.685,5.932,.056,.067,.232);
  }
  for (let i=-5; i<=5; i++) {
    const x = i*.261, y = 3.654-.22*x*x;
    b.metal(iron,x,y+.091,z,.068,.627,.086);
    b.cyl('iron',steel,x,y-.295,z,0,.186,.082,4,PI);
    b.landmark(()=>b.rock(i===0 ? lime : stone,x,y+.02,5.973,.269,i===0 ? .612 : .368,.093,-.42*x));
  }
  badge(b,0,4.839,5.972,.727,lake);
}

function hall(b) {
  b.at(0,0,council.z,0,()=>{
    room(b,council);
    b.wood(walnut,0,4.326,0,7.971,.167,5.746);
    for (const z of [-2,-.667,.667,2]) {
      b.wood(oak,0,4.091,z,7.237,.283,.237);
      for (const s of sides) b.strut(walnut,[s*3.51,3.106,z],[s*2.649,4.031,z],.193,.213);
    }
    b.bond(stone,0,7.688,0,7.988,6.626,5.783);
    for (const y of [4.484,7.756,10.91]) {
      b.rock(granite,0,y,0,8.176,.16,6.016);
      b.rock(lime,0,y+.144,0,8.284,.131,6.11);
    }
    for (const s of sides) {
      b.at(0,0,0,s<0?PI:0,()=>{
        for (const a of sides) {
          b.rock(lime,a*3.533,5.48,2.868,.342,10.96,.376);
          b.rock(granite,a*3.533,.479,2.868,.503,.958,.508);
          for (const y of [6.13,9.246]) slit(b,a*2.27,y,2.906,.736,1.371,y>7);
          colours(b,a*1.774,3.902,2.947,.787,2.577);
          lantern(b,a*1.235,2.487,2.952);
          b.metal(iron,a*1.235,2.794,2.883,.042,.048,.252);
        }
        slit(b,0,6.069,2.907,1.124,1.681);
        colours(b,0,10.819,2.965,1.356,2.63,lake);
      });
      b.at(0,0,0,s*Q,()=>{
        for (const y of [6.136,9.249]) for (const a of sides) slit(b,a*1.238,y,4.01,.558,1.209);
      });
    }
    gableRoof(b,8.36,6.341,11.08,3.993,slate);
  });
  const f = fittings.keep;
  b.at(0,0,f.hearth[1],0,()=>hearth(b,f.hearth[2],f.hearth[3],4.902));
  rug(b,0,-1.205,1.807,3.737);
  for (const key of ['left','right']) {
    const [x,z,w,d,h] = f[key];
    const clerk = key === 'left';
    colours(b,x,3.494,-4.423,1.036,2.013,clerk ? rust : lake);
    b.at(x,0,z,0,()=>{
      table(b,w-.86,d,h);
      for (const s of sides) {
        b.at(s*.753,0,0,0,()=>table(b,.341,d-.183,.488));
        candle(b,s*.216,h,s*1.021);
        if (!b.put(s<0?'goblet':'mug',-s*.181,h,s*.977,s)) vessel(b,-s*.181,h,s*.977,.086,.166,lake,.796);
        b.put(clerk ? 'tomes' : 'inkwell',s*.2,h,s*.6,s+.4,.9);
      }
      b.at(0,h,0,clerk ? .283 : -.091,()=>clerk ? ledger(b) : chart(b));
      b.metal(iron,0,3.624,0,.051,1.353,.051);
      lantern(b,0,2.648,0);
    });
  }
  b.ring(bronze,0,2.886,-1.966,.708,.054,Q);
  for (let i=0; i<6; i++) {
    const a = i*PI/3, x = .705*Math.sin(a), z = -1.966+.705*Math.cos(a);
    candle(b,x,2.884,z);
    if (i%2) b.strut(iron,[x,2.884,z],[0,4.21,-1.966],.028,.026,'iron');
  }
}

function keep(b) {
  const plan = homes.keep, f = fittings.keep;
  floor(b,plan);
  for (const s of sides) {
    for (const a of sides) b.at(s*turret.x,0,a*turret.z,0,()=>cornerTower(b,a>0?16.882:14.613));
    b.at(s*7.569,0,0,s*Q,()=>{
      b.bond(stone,0,1.761,0,9.021,3.522,.79);
      b.rock(lime,0,3.557,0,9.043,.152,.857);
      merlons(b,9.021,3.634,.167);
      b.rock(granite,0,.179,0,9.03,.358,.855);
    });
    b.bond(stone,s*4.68,1.761,5.588,3.645,3.522,.803);
    b.rock(lime,s*4.68,3.557,5.588,3.645,.152,.817);
    b.at(s*4.113,0,0,0,()=>merlons(b,3.687,3.634,5.728));
  }
  b.bond(stone,0,1.763,-5.583,13.026,3.526,.816);
  b.rock(lime,0,3.569,-5.583,13.119,.16,.83);
  merlons(b,13,3.634,-5.732);
  gate(b);
  hall(b);
  b.at(f.well[0],0,f.well[1],0,()=>well(b));
  b.at(f.stall[0],0,f.stall[1],0,()=>grocer(b));
  b.at(f.stores[0],0,f.stores[1],Q,()=>{
    for (const x of [-1.034,-.239,.591]) cask(b,x,0,.381,.969);
    b.at(-.611,.977,0,0,()=>coffer(b,1.327,.594,.62));
    b.put('sack',1.18,0,.06,.5,.9);b.put('grain',1.05,0,-.42,2,.9);
  });
}


const drawings = { cottage, smithy, watchtower, beacon, wall, keep,
  ...holdHomes({ gableHead, floor, hearth, bed, coffer, rug, lantern, candle, table, cask, room, gableRoof, supper, colours, badge }) };
const masters = new Map();
export function building(kind, custom=false, builders='human') {
  if (!Object.hasOwn(drawings,kind)) return new T.Group();
  const key=builders+':'+(kind==='cottage'&&custom?'cottage-empty':kind)
  if (!masters.has(key)) {
    const yard = new Yard(kind,67 + kind.length * 21,builders);
    drawings[kind](yard,custom);
    masters.set(key,yard.finish());
    larder.set(key,yard.goods);
  }
  return masters.get(key).clone();
}
// The loose things in a finished building. Each house needs its own batch.
const larder = new Map();
export function furnishing(kind, custom=false, builders='human') {
  return larder.get(builders+':'+(kind==='cottage'&&custom?'cottage-empty':kind)) || [];
}
export default building;
