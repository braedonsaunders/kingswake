import {zoneOf,offhand,canGuard,duelRules} from '../shared/duel.js'
import {styleOf,mannerOf,tempoOf,fightingStep} from './fightingStep.js'
import {contactOf} from './fencing.js'
import {linePose,lead as lineSide} from './bladeMotion.js'
import {showBite,binding} from './foundGear.js'
import {fitted} from './webgpu/bowyer.js'
import {tierOf} from '../shared/ladder.js'
import {finishGear} from './tierSurface.js'
import {posedBody} from './bodySpace.js'
import {followActor} from './webgpu/livingBatches.js'
import {posture} from '../shared/posture.js'
import {twoHands as needsBoth,arms as fieldArms,isThrown,trap} from '../shared/weapons.js'
import {weaponHand} from './armsHands.js'
import {weaponRoll} from './propGrips.js'
import {isGun,bayonet} from '../shared/arms.js'
import {wornOf,shieldOut} from '../shared/armour.js'
import {fighters} from '../shared/combat.js'
import {firearm} from './firearms.js'
import * as THREE from 'three';
import { portrait, coiffure } from './peopleFaces.js';
import { carry } from './optics.js';
import { figured, frame, person, nearness, ready, present } from './figures.js';

const { sin, cos, PI, abs, max, min, sqrt } = Math;
const { lerp, smoothstep } = THREE.MathUtils;
const tau = 2 * PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sides = [-1, 1]; // Wearer's right, left. The face looks towards -Z.

// The high byte selects a strip of the surface atlas. Pigment is painted
// separately at each vertex so the same cloth can have many dye colours.
const hide = 0x1000000, metal = 0x2000000, flesh = 0x3000000;
const leather = hide + 0x71402b, harness = hide + 0x482b23, welt = hide + 0xac6840;
const boot = hide + 0x422c26, sole = hide + 0x251c1a, oak = hide + 0x99502a;
const steel = metal + 0x8998a2, iron = metal + 0x505863, rim = metal + 0xc8d1d0;
const gold = metal + 0xd99a49, bronze = metal + 0x926037, gilt = metal + 0xffda81;
const linen = 0xd7c6a2, thread = 0xd9b37b, shadow = 0x221b1c;

const wardrobe = {
  player:   { shirt:0x36575b, coat:leather,       pants:0x343338, cape:0xc0621b, trim:0xffbd52, skin:0xc9865f, hair:0x48261d },
  guard:    { shirt:0x263a42, coat:steel,         pants:0x303438, cape:0x145769, trim:0xe9b752, skin:0xb67851, hair:0x382b25 },
  raider:   { shirt:0x4c3730, coat:hide+0x55352b, pants:0x332f2b, cape:0x80302b, trim:0xbd814b, skin:0xb57450, hair:0x281b19 },
  bandit:   { raider:true, shirt:0x413d2e, coat:hide+0x674127, pants:0x322d27, cape:0x714134, trim:0xd3995e, skin:0x99593c, hair:0x352320 },
  archer:   { raider:true, shirt:0x3a4235, coat:hide+0x594334, pants:0x35332c, cape:0x4d573c, trim:0xd8ab69, skin:0xd29064, hair:0x321c15 },
  captain:  { guard:true, shirt:0x4b2724, coat:iron, pants:0x322726, cape:0x762420, trim:0xe5aa59, skin:0xa06542, hair:0x302222 },
  vanguard: { guard:true, shirt:0x413240, coat:steel, pants:0x2e3034, cape:0x493350, trim:0xffbe64, skin:0xad6d40, hair:0x342624 },
  outrider: { raider:true, shirt:0x473f4c, coat:hide+0x4a3630, pants:0x322f36, cape:0x483553, trim:0xd69957, skin:0xb57551, hair:0x261b1c },
  settler:  { shirt:0x779b93, coat:hide+0x975636, pants:0x434344, skin:0xd79970, hair:0x803e22 },
  merchant: { shirt:0xb59166, coat:0x285956,      pants:0x493331, skin:0xa46445, hair:0x989084 },
  smith:    { shirt:0xc2ad8b, coat:hide+0x633726, pants:0x423b39, skin:0x8c5036, hair:0x251b1b }
};

function randomSource() {
  let seed = 731;
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}

// A single material for skin, woven linen, scuffed hide and hammered iron.
// Both maps use the same coordinates. Broad stains sit underneath fine grain.
function makeMaterial() {
  const random = randomSource();
  const w = 256, h = 1024;
  const dye = new Uint8ClampedArray(w * h * 4 * 4);
  const finish = new Uint8ClampedArray(dye.length);
  for (let k = 0; k < 4; k++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = ((y + h * k) * w + x) * 4;
        const a = x * tau / w, b = y / 31;
        const stain = sin(3*a + b) * cos(5*a - b) + .5 * sin(11*a + 2*b + sin(7*b));
        const fleck = random() - .5;
        const grain = k === 0 ? 31 * cos(48*a+y*.71) * sin(y * 1.6)+9*cos(18*a+y*.41) :
          k === 1 ? -33 * max(0, sin(31*a + 5*b + 2*stain)) ** 16 :
          k === 2 ? 9 * cos(y * 1.23 + stain) : 0;
        // A narrow strip above the skin swatches follows the hair shafts
        // from root to tip, giving long locks a combed grain.
        const strand = k===3 && y>=934;
        const value = strand
          ? 212+22*sin(27*a+.6*sin(y*.049+3*a))+15*sin(57*a+sin(6*a)+.011*y)+12*fleck
          : 220 + (grain + 17 * stain + 55 * fleck) * (k === 3 ? .28 : 1);
        dye[i] = dye[i+1] = dye[i+2] = value;
        finish[i+1] = strand ? 149+23*sin(27*a) : [236, 172, 96, 191][k] + 25 * fleck + 14 * stain;
        finish[i+2] = k === 2 ? 145 + 23 * stain : 0;
        dye[i+3] = finish[i+3] = 255;
      }
    }
    if (k === 1 || k === 2) {
      for (let j = 0; j < 1300; j++) {
        const x = w * random(), y = (h-45) * random(), slope = random() * PI;
        const length = 2 + random() ** 3 * 40, edge = random() > .45 ? 60 : -90;
        for (let d = 0; d < length; d++) {
          const i = 4 * ((h*k + Math.floor(y + d*sin(slope))) * w + (Math.floor(x + d*cos(slope)) & 255));
          dye[i] = dye[i+1] = dye[i+2] += edge * sin(PI*d/length);
        }
      }
    }
  }
  function texture(bytes) {
    const t = new THREE.DataTexture(new Uint8Array(bytes.buffer), w, h*4);
    t.wrapS = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = t.needsUpdate = true;
    return t;
  }
  const map = texture(dye), surface = texture(finish);
  return new THREE.MeshStandardMaterial({
    vertexColors:true, side:THREE.DoubleSide, map, bumpMap:map, bumpScale:.12,
    roughnessMap:surface, metalnessMap:surface, metalness:1, roughness:1
  });
}

// Model in centimetres in the standing bind pose. Each component writes
// directly into the same indexed mesh. The last point coordinate controls
// light/dark washes in creases, under straps, along worn edges, etc.
export class Tailor {
  positions = [];
  colors = [];
  uv = [];
  indices = [];
  joints = [];
  weights = [];
  random = randomSource();
  pigment = new THREE.Color();

  constructor(rig) {
    this.names = Object.keys(rig);
    this.wear = this.names[0] !== 'base';
  }
  bind(name, other = name, blend = null) {
    this.a = this.names.indexOf(name);
    this.b = this.names.indexOf(other);
    this.blend = blend;
  }
  vertex(paint, x, y, z, shade = 1) {
    const surface = paint >>> 24;
    const c = this.pigment.setHex(paint & 0xffffff);
    // Desaturate mud-spattered hems and darken undercuts below the knees.
    const grime = this.wear?(1-smoothstep(y+3*sin(x*.6+z*.4),4,42))*.52:0;
    if (surface !== 2) {
      c.r = lerp(c.r,.073,grime); c.g = lerp(c.g,.046,grime); c.b = lerp(c.b,.03,grime);
    }
    // Contact shadows under belts, cuffs and the collar.
    if(this.wear && surface!==2){
      if(y>92&&y<111&&abs(x)<18) shade*=.69+.31*smoothstep(abs(y-103),2,8);
      if(y>144&&y<158&&abs(x)<8) shade*=.54+.46*smoothstep(y,152,158);
      if(abs(x)>16&&y>108&&y<118) shade*=.58+.42*smoothstep(abs(y-113),1,5);
    }
    const light = shade * (1 + (this.random() - .5) * (surface === 3 ? .045 : .14));
    this.colors.push(c.r * light, c.g * light, c.b * light);
    this.positions.push(x*.01, y*.01, z*.01);
    this.uv.push((x + .63*z + .13*y) / 48, (surface + (y + (this.wear?35:108) + .31*z - .11*x) / 255) * .25);
    const t = this.blend ? this.blend(x,y,z,this.row) : 0;
    this.joints.push(this.a, this.b, 0, 0);
    this.weights.push(1-t, t, 0, 0);
  }
  // Strips run across first, then up. Closed rings share seam vertices.
  grid(paint, cols, rows, point, wrap = false) {
    const start = this.positions.length / 3;
    for (let j = 0; j < rows; j++) {
      this.row = j;
      for (let i = 0; i < cols; i++) {
        this.vertex(typeof paint === 'function' ? paint(i,j) : paint, ...point(i, j));
        if (j && (i || wrap)) {
          const b = start + j*cols + i, a = i ? b-1 : b+cols-1;
          this.indices.push(a-cols, a, b, b, b-cols, a-cols);
        }
      }
    }
    return start;
  }
  // Horizontal sections [height, half-width, depth radius, z, x, wash].
  loft(paint, rings, n = 12, sculpt = null, caps = true) {
    const start = this.grid(paint, n, rings.length, (i,j) => {
      const [y,w,d,z=0,x=0,light=1] = rings[j], a = tau*i/n;
      const p = [x + w*sin(a), y, z - d*cos(a), light];
      if (sculpt) sculpt(p, a, j);
      return p;
    }, true);
    if (caps) {
      const last = start + (rings.length-1)*n;
      for (let i = 1; i < n-1; i++) {
        this.indices.push(start, start+i, start+i+1, last, last+i+1, last+i);
      }
    }
  }
  oval(paint, x,y,z, w,h,d, n=8, rows=5) {
    if(this.names[0]==='hips'&&max(w,h,d)<1.3){n=min(n,6);rows=min(rows,3);}
    const rings = [];
    for (let i = 0; i <= rows; i++) {
      const a = (i/rows-.5)*3.09;
      rings.push([y+h*sin(a), w*cos(a), d*cos(a), z, x, .92+.13*sin(a)]);
    }
    this.loft(paint, rings, n);
  }
  // Tapered, optionally flattened lengths for piping, straps, locks and tools.
  cord(paint, path, width, depth = width, axis = [1,0,0], n = 6) {
    const points = path.map(([x,y,z]) => V(x,y,z));
    const frames = points.map((p,i) => {
      const dir = points[min(i+1,points.length-1)].clone().sub(points[max(0,i-1)]).normalize();
      let v = V(...axis).cross(dir);
      if (v.lengthSq() < .0001) v = V(0,0,1).cross(dir);
      v.normalize();
      return [dir.cross(v), v];
    });
    this.grid(paint, n, path.length, (i,j) => {
      const [u,v] = frames[j], t = tau*i/n, r = path[j][3] ?? 1;
      const p = points[j].clone().addScaledVector(u, width*r*sin(t)).addScaledVector(v, -depth*r*cos(t));
      return [p.x,p.y,p.z, .94+.1*cos(t)];
    }, true);
  }
  box(paint, x,y,z, w,h,d, angle=0) {
    const c = cos(angle), s = sin(angle);
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
    const start = this.grid(paint, 4, 4, (i,j) => {
      const bevel = j === 0 || j === 3;
      const a = corners[i][0]*w*(bevel ? .43 : .5), b = [-.5,-.4,.4,.5][j]*h;
      return [x+c*a-s*b,y+s*a+c*b,z+corners[i][1]*d*(bevel ? .43 : .5),bevel ? 1.25 : .85];
    }, true);
    this.indices.push(start,start+1,start+2, start,start+2,start+3);
    const top = start+12;
    this.indices.push(top,top+2,top+1, top,top+3,top+2);
  }
  finish() {
    const g = new THREE.BufferGeometry();
    for (const [name, values, size] of [
      ['position',this.positions,3], ['color',this.colors,3], ['uv',this.uv,2], ['skinWeight',this.weights,4]
    ]) g.setAttribute(name, new THREE.Float32BufferAttribute(values,size));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.joints,4));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

function crease(amount, count=6, twist=.09) {
  return (p,a) => {
    const t = count*a + twist*p[1];
    const f = sin(t) + .45*sin(2*t + a + 1);
    p[0] += amount*f*sin(a);
    p[2] -= amount*f*cos(a);
    p[1] += amount*.72*sin(a*3+p[1]*.37);
    p[3] *= 1 + .14*f;
  };
}

function leg(m, outfit, s) {
  const { pants, guard, player, raider } = outfit;
  const x = 9.6*s;
  m.bind('calf'+s,'thigh'+s, (_,y) => smoothstep(y,45,57));
  m.loft(pants, [
    [35,5,5,0,x,.5],[39,6.7,6,0,x],[41,7.9,6.8,0,x],[43,6.2,6,0,x,.59],
    [47,7,7,-.4,x],[51,6.5,7.4,-.9,x],[55,6.6,6.8,0,x,.73],
    [59,7.4,7.8,.4,x],[64,7.7,8.7,.4,x],[76,8.5,9.3,.4,x],
    [87,8.5,9.4,.3,x,.66],[95,7.5,8.2,.2,x,.46]
  ],14,crease(.5,5));
  m.bind('calf'+s);
  m.loft(boot, [
    [7,5.3,6.4,0,x],[12,5.1,5.7,.3,x],[14,5.7,6.3,0,x],
    [16,5.2,5.6,0,x,.65],[23,5.9,6.7,.6,x],[31,6.7,7.5,.9,x],
    [38,6.8,7,.4,x],[40,7,7.3,.4,x,.63]
  ],12,crease(.3,4));
  for (const y of [15,35]) {
    const r = y === 15 ? 5.85 : 7.15;
    m.loft(leather, [[y,r,r+.7,.5,x],[y+2,r+.18,r+.9,.5,x,1.3]],12);
    m.box(bronze,x+s*r*.78,y+1,-r*.65,2.5,2.3,1.7);
  }
  m.loft(guard ? iron : harness, [[37,7.4,7.9,.4,x],[41,7.8,8.1,.4,x],[41.6,7.6,8,.4,x,1.6]],12);
  if (guard || player) {
    m.loft(guard ? steel : leather,[[13,5.5,6.5,0,x],[20,6.3,7,.4,x],[33,7.2,8,.8,x],[39,7.4,8,.2,x]],12,
      (p,a) => { p[2] -= 1.5*max(0, cos(a))**14; p[3] *= 1+.23*cos(a*5); });
    m.cord(guard ? rim : welt, [[x,14,-7],[x,25,-9],[x,39,-9.4]],.44,.28);
    m.oval(guard ? steel : harness,x,50,-6.4,7.2,7.8,3.7,10);
    m.cord(guard ? gold : bronze,[[x-6,53,-8],[x,55,-9.9],[x+6,53,-8]],.53,.42,[0,1,0]);
  }
  if (raider) m.loft(0x882521,[[29,7.2,8,.7,x],[34,7.25,8,.7,x]],12,crease(.22));
  m.bind('foot'+s);
  // Broad toe box and a raised leather heel.
  m.loft(sole,[[0,5.7,13.7,-6,x],[2,6,14,-6,x],[3.2,5.9,13.9,-6,x,1.4]],14);
  m.loft(boot,[[2.6,6.1,14,-6,x],[3.6,6.1,14.1,-6,x,1.46],[6,5.8,13.3,-6,x],
    [8,5.6,10,-3.4,x],[11,5.2,6.9,-.4,x],[14,5.3,6,0,x]],14,
    (p,a) => { p[0] += s*max(0,cos(a)); });
  m.cord(guard ? rim : welt,[-1,-.78,-.44,0,.44,.78,1].map(u =>
    [x+.53*s+5.75*u,4+3.65*sqrt(1-u*u),-11.3]),.34,.34,[0,0,1]);
}

function buckle(m,x,y,z,w,h,angle=0) {
  const c = cos(angle), s = sin(angle);
  for (const side of sides) {
    m.box(gold,x+c*side*w/2,y+s*side*w/2,z,.82,h+.55,1,angle);
    m.box(gold,x-s*side*h/2,y+c*side*h/2,z,w+.55,.78,1,angle);
  }
  m.box(bronze,x,y,z-.45,w*.85,.7,.8,angle);
}

function pouch(m,x,y,z,size) {
  const r = size;
  m.box(harness,x,y,z,12*r,13*r,6*r);
  m.box(leather,x,y+2*r,z-3*r,12.3*r,7*r,1.5*r);
  m.box(welt,x,y-1.1*r,z-3.7*r,11.6*r,.6*r,.7*r);
  m.box(harness,x,y-2*r,z-4*r,2.5*r,6*r,1*r);
  m.oval(gold,x,y-2*r,z-4.5*r,.8*r,.8*r,.38*r,6,3);
}

function torso(m,o) {
  const {guard,player,smith,raider,settler,merchant,coat,shirt,skin} = o;
  const width = smith ? 1.11 : settler ? .93 : 1;
  m.bind('hips');
  m.loft(o.pants,[[83,17,10,1],[92,18,11,.45],[105,16,11]],16);
  // Skirts are split into two panels so each hem follows its own thigh.
  const hem = merchant ? 62 : smith ? 65 : settler ? 77 : 74;
  for (const s of sides) {
    m.bind('hips','thigh'+s,(_,y) => smoothstep(102-y,0,24));
    const skirt = (i,j) => {
      const t = j/6, a = s*(i/20*PI + (.13-.085*t)*cos(i/20*PI));
      const f = sin(9*a+2*t)+.4*sin(15*a-2*t);
      const flare = smoothstep(1-t,0,.58);
      const r = 17+6.5*flare+f*.78;
      const depth = 12.8+3.3*flare+.78*f;
      return [r*sin(a), lerp(hem+1.6*sin(3*a)+f,103,t),
        -depth*cos(a)*(smith && cos(a)>0 ? .76 : 1), (.98+.15*f)*(1-.33*t)];
    };
    m.grid(smith ? shirt : guard ? o.cape : coat,21,7,skirt);
    m.grid(merchant || guard ? thread : raider ? shadow : welt,21,2,(i,j) => {
      const [x,y,z] = skirt(i,0);
      return [x*1.016,y+.65+j*.98,z*1.016];
    });
    if (smith) {
      m.grid(coat,9,6,(i,j) => {
        const u=i/8, t=j/5;
        return [s*(.45+(19-4*t)*u),62+40*t+3*u*u,
          -18 + 4.6*t*t+4*u*u+.55*sin(u*11+t),.78+.15*sin(u*11+t)+.15*t];
      });
      m.cord(welt,[[s*19,65,-14.3],[s*17,84,-13.1],[s*15,102,-9.7]],.57);
    }
    if (player || guard) {
      for (let i=0; i<3; i++) {
        const y = 85+i*5;
        const z = -14.3+i*.6;
        m.box(guard ? steel : harness,s*12,y,z,13,6.7,3.6,s*.11);
        m.box(guard ? rim : welt,s*12,y-2.7,z-1.84,12.8,.6,.6,s*.11);
        m.oval(gold,s*16,y,z-1.86,.58,.58,.32,6,3);
      }
    }
  }
  m.bind('hips','chest',(_,y) => smoothstep(y,102,121));
  const under = [
    [99,16.6,12],[108,15.6,11],[116,16.8,11.4],[126,19,12.5,-.4],
    [136,20.2,12.6,-.7],[143,21,11.1],[147,19.8,9.6],[151,10,7],[152,7,6]
  ];
  const fit = smith ? 1 : .94;
  m.loft(shirt,under.map(([y,w,d,z]) => [y,w*width*fit,d*fit,z]),24,crease(.5,9));
  if (!smith) {
    m.loft(coat,[
      [103,17,12.5],[108,16.7,12],[113,16.9,12.3],[118,17.8,12.5],
      [128,19.7,13.7,-.6],[137,20.8,13.5,-1],[144,21.6,11.8],
      [147,19.7,10.5],[150,12,8.7],[151,8,7]
    ].map(([y,w,d,z]) => [y,w*width,d,z]),28,guard ?
      (p,a) => {
        p[2] -= max(0,cos(a))**12 * 2.2;
        p[3] *= .88+.13*cos(8*a)+.16*cos(3*a);
      } : crease(.34,10));
    if (player || guard) {
      m.box(guard ? bronze : harness,0,121.85,guard ? -16.42 : -15.58,3.46,3.46,1.21,.785);
      m.oval(gold,0,121.85,guard ? -17.16 : -16.26,.82,.82,.44);
      for (let i=0;i<3;i++) {
        const y = 110+4*i;
        m.loft(guard ? steel : leather,[[y,17+i*.57,13+i*.36,0,0,.72],[y+1,17.3+i*.57,13.35+i*.36],[y+4,17.5+i*.57,13.55+i*.36]],20,
          (p,a) => { p[1]-=2.4*max(0,cos(a)); p[2]-=guard ? 1.7*max(0,cos(a))**9 : 0; },false);
      }
    }
    // Bound front opening and offset fasteners.
    for (const s of sides) {
      const edge = guard ? rim : merchant ? thread : raider ? harness : welt;
      m.cord(edge,[[s*1.2,105,-12.7],[s*1.2,117,-12.9],[s*1.3,129,-14.8],
        [s*1.4,137,-15.2],[s*3,143,-13.1],[s*7,148,-10]],guard ? .48 : .68,.45);
      if (player || guard) {
        m.cord(guard ? gold : welt,[[s*1,122,-15.7],[s*9,126,-13.4],[s*15,131,-10.7],[s*18.8,140,-7]],.55);
      }
    }
    for (let i=0;i<5;i++) {
      const z = [-12.95,-13.3,-14.4,-14.7,-14.2][i];
      m.oval(guard ? gold : bronze,3.8,113+6.4*i,z,.8,.8,.49,6,3);
    }
    if (raider || player || settler) {
      for (const s of sides) for (let i=0;i<4;i++) {
        m.oval(raider ? steel : gold,12*s,119+i*6.2,-[9.4,10.6,11.8,11.9][i],.62,.62,.55,6,3);
      }
    }
  } else {
    // A soot-stained bib rises from the split apron.
    m.grid(coat,15,8,(i,j) => {
      const u = i/7-1, t = j/7;
      return [u*(16-4*t),101+38*t+1.7*u*u,-14.2-1.3*t+4.7*u*u+.48*sin(9*u+t),
        .77+.1*sin(9*u+t)+.16*sin(3*u+4*t)];
    });
    for (const s of sides) {
      m.cord(leather,[[s*10,136,-13.7],[s*11,146,-11.4],[s*10,151,0],[s*12,145,9],[s*13,110,8]],2,.68);
      m.oval(gold,s*10,138,-13,.8,.8,.5);
    }
    m.box(leather,0,124,-15.4,14,10,1.35);
    m.box(welt,0,128.6,-16.1,14.5,1.1,.67);
    for (const s of sides) m.oval(bronze,s*6,127,-16.1,.59,.59,.22,6,3);
  }
  if (merchant || player || raider || settler) {
    const path = [[-15,104,-7.7],[-10,111,-11.4],[-4,119,-14.2],[3,127,-15.7],
      [10,136,-13.9],[15,145,-9.9],[15,150,0],[13,145,9],[3,127,14],[-11,109,10],[-15,104,8]];
    m.cord(harness,path,2.65,.78,[1,-.7,0],8);
    m.cord(welt,path.map(([x,y,z])=>[x-1.85,y+1.4,z-.5]),.26);
    buckle(m,6.3,131,-16,5.6,5,-.72);
  }
  m.bind('chest');
  m.loft(skin,[[144,6,6],[151,6.2,6,0,0,.67],[158,5.3,5.4,0,0,.72],[164,6,6]],12);
  m.loft(guard ? iron : merchant ? 0x7d3027 : shirt,[[146,10,9],[149,9,8.8],[153.4,7.9,7.8],[154,7.5,7.5,0,0,1.35]],18,crease(.34));
  m.bind('hips');
  m.loft(harness,[[99.5,17.8,13.5],[100,18.35,14.5],[105.5,18,14],[106.2,17.3,13.4]],24);
  for (const y of [100,105]) m.loft(welt,[[y,18.35,14.6],[y+.43,18.35,14.6]],24,null,false);
  buckle(m,0,103,-14.8,9,6);
  for (const s of sides) {
    m.box(leather,9*s,103,-12.7,2.2,8,2);
    m.oval(gold,9*s,103,-13.8,.56,.56,.36,6,3);
  }
  pouch(m,-15,97,-10,merchant ? 1.6 : .85);
  if (merchant || settler) pouch(m,15,96,-9,.92);
  if (smith) {
    for (const s of sides) m.cord(iron,[[14+s*3,114,-10],[14-s*1.4,98,-11],[14-s*2,87,-12],[14,84,-12]],.85);
    m.oval(steel,14,98,-12,1.3,1.3,.72);
    m.box(harness,14,103,-12,8,4,2);
  }
}

// Front folds sit clear of the breastplate and return over the shoulders.
// Use the same grid for the hem and its facing so they bend together.
function collar(m,o) {
  const {merchant,settler,smith,shirt,coat}=o;
  m.bind('chest');
  const dye=merchant ? 0x952e2b : settler ? 0x285457 : 0x845038;
  if(smith){
    m.loft(0x6d3530,[[144,11.6,11.42,-1.43],[146,12.1,11.9,-1.55],[150,10,10,-1],[153,8,8.61]],24,
      (p,a,j)=>{p[1]+=2.5*sin(a+j*.42)-max(0,cos(a))**3*3.1;p[3]*=.84+.17*sin(4*a+j);});
    for(const s of sides){
      m.cord(harness,[[s*9,138,-13.74],[s*11,144,-12.31],[s*12,149,-8.36],[s*12,151.2,1],[s*12,146,8]],
        2.1,.61);
      buckle(m,s*10.32,142,-12.95,3.98,4.53,-s*.24);
    }
    return;
  }
  m.loft(merchant?linen:shirt,[[135,7,7,-8],[140,9,9,-5],[146,9,9,-2],[151,8.2,7.7],[154,7.2,7.1]],22,
    (p,a,j)=>{p[1]-=max(0,cos(a))**3*(4-j);p[3]*=.83+.12*sin(12*a);});
  for(const s of sides){
    const edge=merchant ? thread : welt;
    const panels=[
      [[1,130,-15.33],[1.97,130.7,-15.41]],
      [[1.51,136,-15.62],[6.4,137.55,-15.13]],
      [[3.93,141,-14.48],[12,143,-12.28]],
      [[6.53,147,-11],[15.1,147.24,-8.65]],
      [[7.21,151,-6],[13,151.25,-5.6]],
      [[7.13,153,0],[11,152.1,2]],
      [[6.25,152.73,6.32],[11.5,149.15,7.21]]
    ];
    const flap=(i,j)=>{
      const [[x,y,z],[a,b,c]]=panels[j],t=i/5;
      return [s*lerp(x,a,t),lerp(y,b,t)+sin(PI*t)*.87,lerp(z,c,t)-sin(t*PI)*1.08,.65+.62*sin(t*PI*.82)];
    };
    m.grid(merchant ? dye : coat,6,7,flap);
    m.cord(edge,panels.map((_,j)=>flap(5,j).slice(0,3)),.35,.34);
    m.cord(merchant ? gold : thread,panels.map((_,j)=>flap(1,j).slice(0,3)),.19);
    for(let i=0;i<3;i++) {
      const y=132.75+2.67*i, x=s*(1.76+.64*i);
      m.oval(bronze,x,y,-15.47,.61,.61,.39,6,3);
      m.cord(merchant ? gold : linen,[[x,y,-15.74],[-x-s*.58,y+2.2,-15.94]],.25,.24);
    }
    m.oval(gold,s*8.74,144.6,-13.18,.94,.94,.42,7,4);
  }
  if(merchant){
    m.loft(0x802723,[[146,10,11,-.26],[150,10.51,10.81],[154,8.64,8.32]],24);
    for(let j=0;j<3;j++){
      m.loft(0x762421,[[146+j*2,11-j,11.4-j,0,0,.55],[148+j*2,11.6-j,11.9-j],[150+j*2,10.81-j,10.9-j]],24,
        (p,a)=>{p[1]+=1.37*sin(a+j);p[3]*=1+.15*sin(6*a);},false);
    }
    m.oval(bronze,0,146.5,-11.15,2.8,3.3,1.57,12);
    m.oval(gold,0,146.5,-12.37,2.39,2.81,.87,12);
    m.oval(metal+0x208579,0,146.5,-13.13,1.91,2.27,.86,8);
  }else{
    m.loft(dye,[[147,11.13,10.4],[149,11.7,10.82],[151,10.15,10.1],[154,8.42,8.72]],24,
      (p,a,j)=>{p[1]+=1.75*sin(a+j*.51);p[3]*=.93+.21*sin(4*a+j);});
    m.cord(dye,[[-4.53,149,-10.63],[-3.1,145,-12.62],[-5.1,138.41,-15.98,.28]],2.1,.77);
    m.oval(gold,-4.1,147.32,-11.52,1.9,1.91,1.11);
  }
}

// A folded mantle and a free-hanging back panel. The stripe, lining and
// embroidered device are sampled from the cloth itself and share its weights.
function cloak(m,o) {
  const {cape,trim,guard,raider} = o;
  const length = raider ? 64 : guard ? 96 : 109;
  function panel(u,t,offset=0) {
    const k = 4.1*PI*u + .5*sin(5*u+4*t);
    const fold = sin(k) + .34*sin(2*k+1);
    const worn = raider ? 2.5*sin(43*u)+1.3*sin(23*u) : 1.2*sin(17*u+.1);
    const x = u*(20.8+11*t+1.8*sin(4*t));
    const y = 147-4*u*u - t*(length-11*u*u) + (worn+3*u)*t**6;
    const z = 13.5 + 18*t + (1.6+1.55*t)*fold - (6+5*t)*u*u + offset;
    return [x,y,z,(.87+.18*fold+.08*cos(k))*(1-.23*t**5)];
  }
  function cloth(u,t,offset) {
    if (t<.5) m.bind('chest','mantle',(_,y) => smoothstep(147-y,0,length*.5));
    else m.bind('mantle','hem',() => smoothstep(t,.5,1));
    return panel(u,t,offset);
  }
  const rows = Array.from({length:14},(_,j)=>j*.07);
  rows.push(.92,.924,.93,.933,.94,.943,.957,.96,.967,.97,.976,.98,1);
  m.grid((i,j) => {
    const t = rows[j];
    if (t < .924 || t > .976) return cape;
    if (raider || (t>=.933 && t<=.94) || (t>=.96 && t<=.967)) return trim;
    return 0x683223;
  },41,rows.length,(i,j) => cloth(i/20-1,rows[j],0));
  for (const s of sides) {
    m.grid(trim,2,15,(i,j) => cloth(s*(.96+i*.027),j/14,.24));
  }
  if (!raider) {
    // Three peaks above ripples, the lake badge.
    for (let row=0;row<3;row++) {
      m.grid(trim,21,2,(i,j) => {
        const u = i/20-.5;
        const peak = max(0,.125-abs(u)*.4,.075-abs(abs(u)-.32)*.45);
        return cloth(u,.43+row*.044+j*.018-(row ? .015*cos(u*13) : peak),.66);
      });
    }
  }
  m.bind('chest');
  m.loft(cape,[[137,22,15,-.5,0,.69],[141,25.7,16],[145,26,15.6],
    [149,22,14],[152,15,12],[154,12,10.6],[155,10,9.5]],32,
    (p,a,j) => {
      const f = sin(a*9+j*.45)+.4*sin(15*a);
      p[1]+= (3.8-j*.5)*sin(a+.6)+1.3*cos(4*a+j*.5);
      p[2]-=f*cos(a)*1.1;
      p[3]*=1+.18*f;
    });
  for (let j=0;j<2;j++) m.loft(cape,[[145+4*j,16-2*j,14-j,0,0,.55],
    [148+4*j,17-2*j,15-j],[151+4*j,14-2*j,13-j]],26,
    (p,a) => { p[1]+=2.6*sin(a+j)-1.3*cos(2*a); p[3]*=1+.12*sin(9*a); });
  if (!raider) {
    m.cord(gold,[[-12,145,-14.26],[-7,141,-16.51],[0,139,-17.71],[7,141,-16.76],[12,145,-14.26]],.57,.57,[0,1,0]);
    m.oval(bronze,0,136.68,-17.84,2.73,3.41,1.17,10);
    m.oval(gold,0,136.68,-18.81,2.17,2.72,.71,9);
    m.box(guard?0x16475c:0x983725,0,136.68,-19.43,2.57,2.57,.71,.785);
    m.oval(gilt,0,136.68,-19.88,.48,.48,.21);
    for (const s of sides) {
      m.oval(bronze,s*12,145,-13.5,3.55,3.55,1.65,12);
      m.oval(gold,s*12,145,-14.4,2.9,2.9,1.2,10);
      m.box(guard ? 0x21475c : 0x95332a,s*12,145,-15.6,2.8,2.8,.9,.785);
      m.oval(gilt,s*12,145,-16,.61,.61,.33);
    }
  }
}

function helm(m) {
  // Fluted sallet, overlapping neck lames and a hinged, pierced visor.
  m.loft(steel,[[159,11.5,12,2],[165,11.3,12,1],[171,11.3,12.4,.4],
    [175,10.8,11.8,.5],[179,8.8,10,.8],[182,5.4,7,1],[183.4,1.2,2,1]],24,
    (p,a,j) => {
      if (!j) {p[1]-=3*(1-cos(a)); p[2]+=5*max(0,-cos(a));}
      p[3]*=.89+.17*cos(8*a);
    });
  m.loft(iron,[[164.8,11.6,13.6,-.7],[169.7,11.7,13.5,-.6]],24);
  m.loft(shadow,[[166,12,14,-.85],[169.6,12,14,-.85]],24);
  for (const [y,r,h,c] of [[169,14.8,1.6,rim],[170.6,13.7,.75,gold],[156,15.5,1.2,gold]]) {
    m.loft(c,[[y,12.2,r,-.7],[y+h,12.2,r,-.7]],24,(p,a) => { p[1]+=1.15*cos(2*a); });
  }
  m.loft(steel,[[156,10.8,12.2,-.7],[160,11.5,13,-.7],[164.5,12,14,-1],[166,12,14.4,-.9]],24,
    (p,a) => {p[2]-=2.3*max(0,cos(a))**10; p[1]+=.6*cos(2*a); p[3]*=.9+.16*cos(a*6);});
  for (const s of sides) {
    m.oval(bronze,s*11.8,168,0,1.4,3,3);
    m.oval(gold,s*12.7,168,0,.86,1.6,1.6);
    for (let i=0;i<4;i++) {
      const a = s*(.3+.17*i);
      m.oval(0x162028,12*sin(a),162,-1.2-13.9*cos(a)-2.3*cos(a)**10,.58,1.95,.58,6,3);
    }
    for (let j=0;j<4;j++) {
      const a=.23+j*.26;
      m.oval(gold,s*11.21*sin(a),172.45+.49*cos(2*a),.36-12.42*cos(a),.52,.52,.52,7,4);
    }
    m.cord(rim,[[s*2.1,172.39,-11.68,.42],[s*3.28,176,-10.46],
      [s*3.26,179,-8.57],[s*2,182,-5.5,.46]],.39);
    m.cord(bronze,[[s*6.7,172.36,-9.26,.42],[s*6.67,176,-8.81],
      [s*5.98,179,-6.57],[s*3.64,182,-3.77,.46]],.34);
    m.cord(gold,[[s*.58,166.66,-17.51],[s*3.7,166.27,-15.98],[s*6,166.15,-13.64],[s*9,165.54,-10.52],
      [s*11.52,165.36,-5.22]],.35,.35,[0,1,0]);
  }
  m.cord(gold,[[0,166,-17.6,.52],[0,171,-15.7],[0,177,-11.2],[0,183,-6.6],
    [0,184,1],[0,182,8],[0,175,12],[0,163,14,.55]],1.15,1.35);
  m.cord(rim,[[0,158,-15.6,.45],[0,162,-16.6],[0,166,-17.4,.65]],.72,.45);
}

function face(m,o) {
  m.bind('head');
  if (o.guard) { helm(m); return; }
  const {raider,merchant} = o;
  portrait(m,o);
  if (raider) {
    // Cowl folds return around the open face. A second wrap hides the jaw.
    m.loft(o.cape,[[148,14,13,1],[154,12.5,12,1],[161,11,12,1],
      [169,11.3,12,.5],[175,11.5,13,.1],[179,9.6,11.7,.5],[183,5.5,7,1],[184,1,1.8,2]],28,
      (p,a,j) => {
        p[1]-=max(0,cos(a))**3 * [0,0,0,0,4.7,2.4,1,0][j];
        if(j===2||j===3) p[2]+=max(0,cos(a))**4*9;
        p[3]*=.85+.14*sin(a*7+j);
      });
    m.loft(o.archer ? 0x323529 : o.outrider ? 0x39263a : 0x4c2923,[[150,11,12],[154,11,13,-.5],[158,10,12,-1],[161,10,12,-1],[164,9.8,12.6,-1]],24,
      (p,a,j) => { p[1]+=1.2*sin(2*a+j*.6); p[3]*=.8+.14*sin(a*4+j); });
    // Linen seams shaped around the cowl opening and a wrapped jaw panel.
    for (const s of sides) {
      m.cord(harness,[[s*8.3,163,-7.7],[s*7.7,168,-8.45],[s*6.5,171.3,-10.6],
        [s*3.3,171.6,-12],[0,170.5,-12.8]],.68,.54);
      m.cord(o.trim,[[s*7.1,170.2,-10.36],[s*3.3,171.9,-12.6],[0,171,-13.2]],.22);
    }
    const wrap=o.archer?0x394032:o.outrider?0x463247:0x582923;
    for(let i=0;i<3;i++){
      const y=155.3+2.35*i;
      m.loft(wrap,[[y,10.81,12.82,-.76,0,.56],[y+.71,11.07,13.22,-.75],
        [y+2.1,10.62,13.32,-.92],[y+3.05,10.03,13.01,-.93,0,.74]],28,
        (p,a)=>{p[1]+=1.57*sin(2*a+.52*i)+.51*cos(3*a);p[3]*=1+.14*sin(7*a+i);},false);
    }
    for(const s of sides){
      m.cord(harness,[[s*3.19,161,-13.68,.04],[s*5.77,162.4,-12.42],
        [s*8.91,164.01,-8.34],[s*9.58,162,-5.07,.04]],.82,.47,[0,1,0]);
      for(let i=0;i<3;i++)m.oval(bronze,s*(5.84+1.16*i),162.4+.54*i,
        -12.71+1.21*i,.41,.43,.45,6,3);
    }
    return;
  }
  coiffure(m,o);
  if (merchant) {
    m.loft(0x833735,[[173.73,10.5,11.1],[175.61,12.6,13,0,-1],[179,13,12,1,-2],
      [181.6,10,10,2,-3],[183,4,6,2,-3]],24,crease(.57,8));
    m.loft(harness,[[171,10.6,12.3],[174.2,12,13],[174.8,12.1,13,0,0,1.7]],28);
    for(const y of [171.42,174.25])m.loft(gold,[[y,10.92+(y-171)*.44,12.56+(y-171)*.24],
      [y+.29,11.01+(y-171)*.44,12.64+(y-171)*.24]],28,null,false);
    for(let j=-5;j<=5;j++){
      const a=j*.246;
      m.oval(gold,11.65*sin(a),172.91,-13.02*cos(a),.38,.38,.44,7,3);
    }
    m.oval(gold,9,173,-8.7,1.84,1.84,1.08);
    m.oval(metal+0x208579,9,173,-9.63,1.25,1.26,.55);
    m.cord(linen,[[9,173,-8.6,.13],[12,180,-6,.88],[14,184,-4],[16,187,1,.1]],2.3,.48);
  }
}

function insignia(m,o) {
  if(o.raider) {
    m.bind('chest');
    // Iron scales stitched to the left breast under the haversack strap.
    for (let i=0;i<4;i++) {
      const y=113+i*5.2;
      for (let j=0;j<2;j++) {
        const x=-7.1-6.8*j, z=-12.2-.68*i+3.4*j;
        m.box(i%2 ? harness : boot,x,y,z,7.1,6.2,2.4,.09);
        m.box(iron,x,y-1.4,z-1.25,6.9,1,1.22,.09);
        m.oval(bronze,x,y+1,z-1.44,.68,.64,.47);
      }
    }
    // Jagged iron brooch gathering the cloak to one shoulder.
    m.oval(iron,-12,143,-14.5,4.2,4.2,1.74,12);
    m.oval(bronze,-12,143,-15.9,3.44,3.44,.96,12);
    m.oval(harness,-12,143,-16.51,2.55,2.55,.7);
    m.cord(o.trim,[[-14,145,-17.2],[-11.7,140,-17.36],[-9,146,-17.1]],.51);
    for (let i=0;i<3;i++) {
      m.cord(o.trim,[[-12-i,136,-15],[-11-i,130+i,-15.2,.77],
        [-11+i,124+i,-15.66,.08]],.98,.4);
    }
  }
  if(o.captain||o.vanguard){
    m.bind('head');
    m.loft(bronze,[[174,11.8,12.9],[176,11.2,12.3],[177,10.3,11.4]],24);
    for(let i=-3;i<=3;i++) {
      const t=i/3;
      m.cord(i%2 ? o.cape : o.captain ? 0xa6482a : 0x624068,
        [[0,181,-4,.3],[t*2,187,-1],[t*4,191+3*(1-abs(t)),9],
         [t*4.4,188+4*t,18],[t*6,176+6*t,24,.68],[t*5,168+9*t,25,.06]],2.2,2);
    }
    m.bind('chest');
    for (const s of sides) {
      for (let i=0;i<11;i++){
        const x=(5+i*1.65)*s;
        m.cord(i%2 ? harness : o.captain ? hide+0xb28354 : hide+0x876440,
          [[x*.8,151,-10+abs(x)*.19,.45],[x,147,-15.8+.009*x*x],
           [x+1,141,-17+.009*x*x],[x+1,133+3*sin(i*4),-16+.009*x*x,.07]],1.65,1.3);
      }
    }
  }
  if(o.archer){
    m.bind('chest');
    m.cord(harness,[[13,98,21],[-15,151,21]],7.1,6.5,[1,0,0],12);
    for(let i=0;i<6;i++) {
      const x=-13-i*1.23;
      m.cord(oak,[[x+10,133,21],[x-7,168+i%3*3,20+i*.53]],.56);
      m.cord(i%2 ? linen : o.cape,[[x-2,157+i%3*3,20+i*.53,.3],[x-6,166+i%3*3,20+i*.53],
        [x-7,167+i%3*3,20+i*.53,.32]],1.65,.63);
    }
  }
}

function weapon(m,o,x) {
  const y = 81;
  if (o.merchant) {
    // Rolled chart, tied twice and sealed in wax.
    m.cord(linen,[[x,y,12],[x,y,-18]],2.55,2.55,[1,0,0],12);
    for (const z of [-18,12]) m.oval(thread,x,y,z,2.55,2.55,.22,10);
    for (const z of [-7,6]) m.cord(harness,[[x,y,z],[x,y,z-1.5]],2.8,2.8,[1,0,0],10);
    m.oval(0xac2924,x-2.68,y,-7,1,1.91,1.83);
    return;
  }
  if (o.smith || o.settler) {
    m.cord(oak,[[x,y,12,.88],[x,y,9,1.13],[x,y,5],[x,y,-28],[x,y,-33,1.12]],1.7,2,[1,0,0],9);
    for (const z of [9,-20,-22,-24]) m.cord(harness,[[x,y,z],[x,y,z-1.35]],1.82,2.17,[1,0,0],9);
    if (o.smith) {
      m.box(iron,x,y,-29,7.4,19,7);
      for (const s of sides) m.box(steel,x,y+s*8.6,-29,8,3.4,7.7);
      m.box(rim,x,y,-32.55,3.2,2.6,.55);
    } else {
      m.box(iron,x,y+1,-29,5,9,6);
      m.loft(steel,[[y-13,.42,7,-27,x,1.35],[y-11,1.14,6.45,-27,x],[y-5,2.3,3.35,-29,x,.77],[y,2.52,3,-29,x]],8);
      m.loft(rim,[[y-13.3,.3,7,-27,x],[y-11.5,1.06,6.66,-27,x]],8);
    }
    return;
  }
  const fitting = o.raider ? iron : gold;
  const pommel=o.captain?19.6:10;
  m.cord(harness,[[x,y,pommel],[x,y,-8]],1.7,1.8,[1,0,0],9);
  for (let i=0;i<(o.captain?11:7);i++){
    const z=pommel-2-2.4*i;
    m.cord(i===0 ? fitting : welt,[[x,y,z],[x,y,z-.58]],1.82,1.91);
  }
  m.oval(fitting,x,y,pommel,2.75,3.25,3.12);
  m.oval(iron,x-2.4,y,pommel,.71,1.5,1.52);
  m.cord(fitting,[[x,y-12,-11,.72],[x,y-10,-10],[x,y-5,-8,.79],
    [x,y,-8,1.45],[x,y+5,-8,.79],[x,y+10,-10],[x,y+12,-11,.72]],1.38,1.5,[1,0,0],8);
  m.box(iron,x,y,-8,4,5,4,.78);
  m.oval(fitting,x-2,y,-8,.73,1.47,1.47);
  // Diamond section with bright ground edges and a dark central fuller.
  const length = o.captain ? 96 : o.raider ? 74 : 81;
  const profile = [[0,-1],[.65,-.75],[1,-.21],[.7,0],[1,.21],[.65,.75],[0,1]];
  for (const s of sides) {
    const point = (i,j) => {
      const [dx,dy] = profile[i];
      const r = [1,.95,.66,.035][j];
      const z = -9-[0,11,length-13,length][j];
      return [x+s*dx*r*.68,y+dy*r*(o.raider ? 3.17 : 2.76),z,
        [1.62,1.16,.94,.48,1.21,.88,1.58][i]];
    };
    m.grid(o.raider ? steel : rim,7,4,point);
    if (o.captain || o.steel) {
      m.cord(gold,[[x+s*.61,y,-10],[x+s*.56,y,-24],[x+s*.41,y,-59,.14]],.35,.18,[0,1,0]);
    }
  }
}

function shield(m,x,o) {
  // Cambered heater shield. Its straps turn with the shield hand.
  if(m.wear)m.bind('shield');
  const heights = [52,60,72,88,101,106,108];
  const widths = [.64,11,19,22,22,20,0.6];
  const surface = (u,j,d=0) => [x+widths[j]*u,heights[j],-10+5*u*u+d];
  m.grid(o.vanguard ? 0x462944 : 0x164652,15,7,(i,j)=>surface(i/7-1,j));
  m.grid(harness,15,7,(i,j)=>surface(i/7-1,j,1.4));
  for (const s of sides) {
    m.cord(gold,heights.map((_,j) => surface(s,j,.45)),1.54,1.33,[0,0,1]);
    m.cord(thread,[[x,74,-10.5],[x+s*7,85,-10.1],[x+s*10,78,-9.4],[x+s*14,90,-8.28]],1.72,.58,[1,0,0]);
    m.cord(gold,[[x,97,-10.5,.15],[x+s*5,89,-10.4],[x,81,-10.8,.1]],2.2,.5);
    for (let i=2;i<=5;i++) m.oval(gilt,...surface(s,i,-.72),.91,.91,.83,6,3);
  }
  for (let i=0;i<2;i++) m.cord(gold,[[-10,0],[-5,1],[0,0],[5,-1],[10,0]]
    .map(([u,v])=>[x+u,72+v-4*i,-10.6+.014*u*u]),1.12,.62,[0,1,0]);
  m.oval(bronze,x,81,-10.2,5.2,5.2,2.7,12);
  m.oval(gold,x,81,-11.4,4.1,4.1,2.7,12);
}

function arm(m,o,s) {
  const {guard,player,raider,smith,merchant,settler,shirt,skin} = o;
  const x = s*o.shoulder;
  const rolled = smith || settler;
  m.bind('elbow'+s,'arm'+s,(_,y) => smoothstep(y,109,121));
  if (guard || player || raider) m.loft(shirt,[[107,4.5,4.7,0,x],[113,6.3,6.7,0,x,.74],
    [116,6.8,7.3,0,x],[118,6.25,6.8,0,x,.56],[121,7.1,7.6,0,x],
    [125,7.65,7.9,0,x],[131,7.3,8,0,x],[137,7.7,8.15,0,x],
    [143,7.48,7.54,0,x],[148,6.2,6.8,0,x],[151,3.4,4,0,x]],14,crease(.43,6));
  m.bind('arm'+s);
  if (guard || player || raider) {
    for (let j=0;j<3;j++) {
      const y = 130+5.6*j, r = 8.45+.35*j;
      const paint = player && j<2 ? harness : raider ? iron : steel;
      m.loft(paint,[[y,r,9.4,0,x,.54],[y+.84,r+.44,10,0,x,1.21],[y+5,r,9.8,0,x],
        [y+9,r*.74,7.6,0,x],[y+11.4,r*.36,4.4,0,x]],16,(p,a) => {
        p[1]+=s*1.15*sin(a); p[3]*=1+.12*cos(5*a);
      });
      m.loft(raider ? iron : guard || j===2 ? gold : welt,[[y+.53,r+.51,10.04,0,x,.78],
        [y+1.07,r+.56,10.08,0,x,1.15]],16,(p,a)=>{p[1]+=s*1.15*sin(a);},false);
      m.oval(raider ? steel : gold,x+s*(r+.34),y+3.4,0,.68,.94,.94,6,4);
      m.oval(raider ? steel : gold,x+s*4.7,y+2,-8.57,.69,.69,.64,6,4);
    }
  } else {
    // Gather the shoulder seam into the rolled sleeve.
    const sleeve=smith ? 8.93 : 8.46;
    const gather=crease(.54,7);
    m.bind('elbow'+s,'arm'+s,(_,y) => smoothstep(y,109,121));
    m.loft(shirt,[[112,5.49,5.92,0,x,.58],[122,7,7,0,x,.58],[124.42,sleeve,8.44,0,x],
      [127,sleeve+.25,8.29,0,x],[131,sleeve-.82,8,0,x,.68],[139,sleeve+.47,8.64,0,x],
      [144,sleeve+.25,8.41,0,x],[148.5,7.1,7.41,0,x],[150.71,4.54,5.01,0,x],
      [151.72,1.05,1.41,0,x,.76]],20,(p,a,j)=>{if(j>1&&j<8)gather(p,a);});
    m.loft(merchant?0x842921:shirt,[[136,sleeve+.9,9.31,0,x],[137,sleeve+1,9.46,0,x],
      [139,sleeve+1.13,9.61,0,x],[140,sleeve+1.05,9.46,0,x]],20,
      (p,a)=>{p[1]+=s*1.12*sin(a);p[3]*=.79+.11*sin(5*a);},false);
    m.loft(merchant?thread:linen,[[137,sleeve+1.21,9.65,0,x],[137.59,sleeve+1.24,9.69,0,x]],20,
      (p,a)=>{p[1]+=s*1.12*sin(a);},false);
    m.loft(rolled ? linen : 0x69352a,[[113,6.6,6.9,0,x],[114,7.8,7.96,0,x],[116,8.1,8.29,0,x],
      [119,7.65,7.98,0,x,.71],[121,8.36,8.64,0,x],[123,8.28,8.53,0,x]],18,crease(.17));
  }
  m.bind('elbow'+s);
  m.loft(rolled ? skin : shirt,[[87,3.44,3.74,0,x],[93,3.88,4.23,0,x],
    [104,5.11,5.3,-.37,x],[109,5.25,5.48,0,x],[115,4.85,5.17,0,x,.71]],12);
  const top = settler ? 93 : smith ? 103 : 111;
  const r = settler ? 4.45 : 6;
  m.loft(guard ? steel : player ? leather : harness,[[86,4.1,4.6,0,x],[89,4.33,4.73,0,x],
    [top-1.5,r,r+.44,0,x],[top,r+.31,r+.82,0,x,1.42]],12);
  for (const y of [87,top-3]) {
    const a = y===87 ? 4.64 : r+.32;
    m.loft(guard ? gold : welt,[[y,a,a+.37,0,x],[y+1.5,a+.14,a+.58,0,x]],12);
  }
  if(!settler){
    const mid=(top+87)*.5;
    m.loft(harness,[[mid-1.28,5.54,5.98,0,x],[mid+1.41,5.73,6.13,0,x]],12,
      (p,a)=>{p[1]+=1.87*sin(a);},false);
    buckle(m,x,mid,-6.13,3.76,2.63,.31);
  }
  if (player || guard || raider) {
    m.cord(guard ? rim : iron,[[x+s*4.1,89,0,.61],[x+s*4.9,98,0],[x+s*5.8,107,0,.79]],3.65,.88,[0,0,1]);
    m.oval(iron,x,115,4.5,6.1,6.3,3.6);
  }
  m.bind('hand'+s);
  const glove = settler || merchant ? skin : smith ? leather : boot;
  const articulated = player || settler || smith || merchant;
  // The knuckles form a sloping arch. Keep the palm clear of the haft
  // and wrap each finger from the outside of the palm underneath it.
  m.loft(glove,[[77.66,1.24,3.2,0,x+s*2.43,.64],[79.57,1.91,4.57,0,x+s*2.35],
    [82.84,2.61,4.89,0,x+s*1.41],[85.1,3.54,4.53,0,x+s*.64],
    [87.47,3.42,3.74,0,x,.76]],12);
  if(guard||player||raider){
    m.oval(guard ? steel : harness,x+s*3.6,82.11,0,.92,3.61,4.42,9,5);
    m.cord(guard ? gold : welt,[[x+s*3.67,82.37,-4.21],[x+s*4.57,81.47,0],
      [x+s*3.67,82.37,4.21]],.35,.33,[0,1,0]);
  }
  for(let i=0;i<4;i++){
    const z=-3.34+i*2.23,y=77.74+.23*i+.09*i*i;
    const r=[1.13,1.17,1.11,.98][i];
    const fan=(i-1.7)*.18;
    const path=
      [[2.57,81.1,.87],[2.77,y+.84],[2.18,y-.41,.97],
        [.46,y-.94,.9],[-1.72,y-.58,.86],[-2.84,y+.71,.72],[-2.79,y+1.66,.26]];
    if(articulated)m.bind('hand'+s,'curl'+s,(_,y,z,j)=>[0,0,.07,.57,.91,1,1][j]);
    m.cord(glove,path.map(([dx,h,w],j)=>[x+s*dx,h,z+fan*j*.17,w]),r,r,[0,0,1],7);
    if(articulated)m.bind('hand'+s);
    if(guard||player)m.oval(guard ? rim : leather,x+s*3.36,y+1.73,z,.64,1.21,r,6,4);
  }
  m.cord(glove,[[x-s*1.14,85.61,-1.72,.83],[x-s*2.64,83.76,-2.84,1.17],
    [x-s*3.53,82,-3.29],[x-s*3.35,80.63,-3.13,.87],
    [x-s*3.07,79.66,-2.53,.68],[x-s*2.87,79.29,-2.31,.19]],1.49,1.48,[0,0,1],8);
  if (s === -1 && !o.player && !o.archer) weapon(m,o,x);
  if (s === 1 && guard && !o.captain) shield(m,x,o);
}

const patterns = new Map();
let fabric;

function role(kind) {
  const o = { ...wardrobe[kind], [kind]:true };
  o.skin += flesh;
  o.shoulder = o.smith ? 22.6 : o.settler ? 19.3 : 21.4;
  return o;
}

function pattern(kind) {
  if (patterns.has(kind)) return patterns.get(kind);
  const o = role(kind);
  const rig = {
    hips:[null,0,94,0], chest:['hips',0,108,0], head:['chest',0,154,0]
  };
  if (!o.guard) rig.blink=['head',0,167,0];
  if (o.cape) {
    rig.mantle = ['chest',0,143,12];
    rig.hem = ['mantle',0,o.raider ? 115 : 98,23];
  }
  for (const s of sides) {
    const x = s*o.shoulder;
    rig['thigh'+s] = ['hips',9.6*s,94,0];
    rig['calf'+s] = ['thigh'+s,9.6*s,51,0];
    rig['foot'+s] = ['calf'+s,9.6*s,8,0];
    rig['arm'+s] = ['chest',x,146,0];
    rig['elbow'+s] = ['arm'+s,x,115,0];
    rig['hand'+s] = ['elbow'+s,x,88,0];
    if(o.player||!o.cape)rig['curl'+s]=['hand'+s,x+s*2.43,78.1,0];
  }
  if (o.guard && !o.captain) rig.shield = ['hand1',o.shoulder,81,0];
  const tailor = new Tailor(rig);
  for (const s of sides) leg(tailor,o,s);
  torso(tailor,o);
  if (o.cape) cloak(tailor,o);
  else collar(tailor,o);
  face(tailor,o);
  insignia(tailor,o);
  for (const s of sides) arm(tailor,o,s);
  const result = {rig, geometry:tailor.finish(), o};
  patterns.set(kind,result);
  return result;
}

// Rigid fittings live on the animated bones. Geometry and the cloth atlas
// are shared even when two co-op players equip different tools.
const fittings = new Map();
const arms={falchion:{raider:true},claymore:{captain:true},broadsword:{}};
// What gloves have above the wrist: the stuff, the edge, how wide, how much fur, and which gloves.
const cuffs={'quilt cuff':[0x85754f,0x9a8a62,.2,0,'quiltMitts'],'hide cuff':[0x5b3b22,0x3c2614,1.5,0,'hideGloves'],'fur cuff':[0x6d5439,0x8d7050,.4,1.1,'furMitts']};
export function fitting(name) {
  if(name==='bow'||name==='targe'||name==='heater')return fitted(name)
  if (!fittings.has(name)) {
    const m = new Tailor({base:0});
    m.bind('base');
    if(name==='scalebuckler'){
      m.oval(bronze,0,0,-6,20,20,3,32,8)
      for(const [r,n,z] of [[15,16,-9],[10,11,-11],[5,6,-13]])for(let i=0;i<n;i++){
        const a=i*tau/n
        m.oval(i%2?0x56706a:0x789188,r*cos(a),r*sin(a),z,3.7,4.5,1.8,10,5)
      }
      m.oval(gold,0,0,-14,5,5,3,16,6)
    }else if(name==='buckler'){
      m.oval(iron,0,0,-6,17,17,4,26,8);
      m.oval(steel,0,0,-9,16.6,16.6,4,26,8);
      m.oval(bronze,0,0,-12,7.2,7.2,3,13,7);
      m.oval(rim,0,0,-14,5.8,5.8,4,13,6);
      for(let i=0;i<14;i++)m.oval(gold,14.1*cos(i*tau/14),14.1*sin(i*tau/14),-11.4,.93,.93,.71,6,4);
    }else if(name==='knife'){
      m.cord(harness,[[0,0,7],[0,0,-7]],1.54);
      m.box(iron,0,0,-6.7,3,11,2.36);
      m.cord(steel,[[0,0,-7],[0,0,-17],[0,0,-34,.06]],2.42,.77,[0,1,0]);
    }else if(name==='greave'||name==='vambrace'){
      // One plate in front, hinged round, with a ridge down the middle. Down the bone, from its joint.
      const leg=name==='greave',rows=leg?[[-3,8.2],[-9,8.9],[-17,8.7],[-27,7.4],[-35,6.6]]:[[-3,6],[-9,6.2],[-16,5.6],[-22,4.9]];
      const around=(i,r,y)=>{const a=(i/12-.5)*4.1;return [(r)*sin(a),y,-r*cos(a)*(1+.13*Math.exp(-a*a*14))+(leg?1.1:0)];};
      m.grid((i)=>i===6?rim:steel,13,rows.length,(i,j)=>around(12-i,rows[j][1],rows[j][0]));
      for(const [y,r] of [rows[0],rows[rows.length-1]])m.cord(gold,Array.from({length:13},(_,i)=>around(i,r+.2,y)),.46);
      for(const s of sides)for(const y of leg?[-9,-25]:[-7,-18])m.oval(gold,s*(leg?7.6:5.2),y,leg?-3.2:-2,.8,.8,.8,6,4);
    }else if(name==='sabaton'){
      for(let i=0;i<4;i++)m.grid(i%2?iron:steel,9,3,(k,j)=>{const a=(.5-k/8)*2.7,r=5.6-.46*i;return [r*sin(a),-3+r*.86*cos(a)-.5*i,-3-3.6*i-2.2*j];});
    }else if(cuffs[name]){
      // The cuff of a glove, over the end of the sleeve: it flares towards the elbow.
      const [paint,edge,flare,fluff]=cuffs[name],n=16,rows=[[-25.5,3.9],[-22,4.5],[-17.5,5.2+flare*.5],[-13,5.7+flare]];
      m.loft(paint,rows.map(([y,r],j)=>[y,r*(1+.02*sin(j*2.1)),r*.96,-.2]),n,null,false);
      m.loft(edge,[[-13.6,5.75+flare],[-13.1,6.3+flare+fluff],[-12,6.35+flare+fluff],[-11.6,5.6+flare],[-12.4,5.2+flare]].map(([y,r])=>[y,r,r*.96,-.2]),n,null,false);
      m.loft(edge,[[-25.8,3.95],[-25.2,4.35+fluff*.5],[-24.3,4.35+fluff*.5],[-23.8,4.1]].map(([y,r])=>[y,r,r*.96,-.2]),n,null,false);
      if(!fluff)for(let i=0;i<5;i++)m.oval(edge,(5.35+flare*.55)*cos(i*.42-.84),-17.6+i*.0,(5.2+flare*.55)*sin(i*.42-.84),.36,.36,.36,6,4);
    }else if(name==='knuckles'){
      for(let i=0;i<3;i++)m.grid(i%2?iron:steel,9,3,(k,j)=>{const a=(.5-k/8)*2.4;return [4.9*sin(a),-1.2-2.5*i-1.6*j,-(3.9-.25*i)*cos(a)];});
    } else if (name === 'quiver') {
      // A rolled leather case. The two straps go round the case and
      // under the shoulder. Shafts spread only beyond the dark mouth.
      const ring=(y,r)=>[y,r,r*.81,0,0]
      m.loft(0x693a22,[[0,4],[2,5],[32,5.6],[44,6.4],[46,6.1]].map(([y,r])=>ring(y,r)),16)
      m.loft(0x211714,[ring(45.9,6),ring(46.1,5.8)],16)
      for(const [y,r,h] of [[0,5.2,3],[6,5.32,2],[36,6.2,2.5],[43,6.72,3.5]]){
        m.loft(0x39271c,[ring(y,r-.45),ring(y+.4,r),ring(y+h,r),ring(y+h+.23,r-.4)],16,null,false)
        m.loft(0xc78a4c,[ring(y+.66,r+.05),ring(y+1.12,r+.07)],16,null,false)
      }
      for(const strap of [
        [[2,37,-3],[6,45,-4],[10,51,-8],[11,53,-14],[11,50,-23]],
        [[2,7,-3],[6,5,-6],[9,4,-13],[9,4,-21]]
      ])m.cord(harness,strap,1.68,.42)
      for(let i=0;i<11;i++)m.cord(0xb98150,[[-.53,9+i*2.4,4.15+i*.06],[.52,10+i*2.4,4.19+i*.06]],.15)
      for(let i=0;i<7;i++){
        const a=i*2.4,h=70-2.6*(i%4),k=.6+i*.13
        const shaft=y=>[cos(a)*k*(y-26)*.18,y,sin(a)*k*(y-26)*.136]
        m.cord(oak,[shaft(45),shaft(h)],.46)
        m.cord(0xb45734,[shaft(h-2.8),shaft(h-.4)],.52)
        for(let j=0;j<3;j++){
          const d=a+j*tau/3
          m.grid(j?thread:0x953d2c,2,4,(u,v)=>{
            const [x,y,z]=shaft(h-[12,9,4,2.8][v]),r=.3+u*[.14,1.02,1.6,.36][v]
            return [x+r*cos(d),y,z+r*sin(d)]
          })
        }
      }
    } else if (name === 'arrow') {
      m.cord(oak,[[0,0,0],[0,0,-77]],.56);
      m.cord(rim,[[0,0,-75],[0,0,-78],[0,0,-82,.01]],2.1,.43);
      m.cord(thread,[[0,0,-3],[0,0,-11,.32]],1.8,.47,[0,1,0]);
    } else if (name === 'string') {
      m.cord(thread,[[0,0,0],[0,0,100]],.18,.18,[1,0,0],4);
    } else if (name === 'halberd') {
      // Taller than whoever carries it. The hand is a yard and a bit up.
      m.cord(0x4f3524,[[0,0,111],[0,0,40],[0,0,-90]],1.62,1.62,[1,0,0],10);
      m.cord(iron,[[0,0,112],[0,0,103]],1.98);m.cord(iron,[[0,0,113,.3],[0,0,118,.05]],1.6);
      for(let i=0;i<10;i++)m.cord(harness,[[0,0,9-3*i],[0,0,7.6-3*i]],1.86);
      m.cord(iron,[[0,0,-78],[0,0,-108]],2.2);for(const s of sides)m.box(steel,s*1.9,0,-74,.5,1.7,26);
      m.cord(steel,[[0,0,-106],[0,0,-111,1.5],[0,0,-120,1.1],[0,0,-141,.05]],2.1,.8,[0,1,0]);
      for(const f of sides)m.grid((i,j)=>j>4?rim:steel,9,7,(i,j)=>{
        const u=i/4-1,t=j/6,half=5.5+8.5*t*t,bow=4.2*(1-u*u)*t;
        return [f*(1.05-1.02*t),-(1.6+14.5*t+bow),-94+u*half+1.6*t];
      });
      m.cord(steel,[[0,1,-93,1.5],[0,7,-94,1.1],[0,13,-90,.7],[0,16,-86,.05]],1.5,.7,[1,0,0]);
      for(const z of [-85,-103])m.cord(gold,[[0,0,z],[0,0,z-1.6]],2.6);
    } else if (name === 'scabbard') {
      m.cord(boot,[[0,0,-9],[0,0,-40],[0,.6,-88,.72]],2.5,1.15,[0,1,0],9);
      m.cord(gold,[[0,0,-9],[0,0,-14]],2.7,1.35,[0,1,0],9);m.cord(gold,[[0,.5,-80],[0,.6,-90,.5]],2.3,1.3,[0,1,0],9);
      for(const z of [-18,-34])m.cord(gold,[[0,0,z],[0,0,z-1.6]],2.65,1.3,[0,1,0],9);
      m.cord(harness,[[0,2.4,-17],[-3,9,-13],[-6,13,-6]],.9,.5);m.cord(harness,[[0,2.4,-33],[-3,12,-22],[-6,14,-8]],.9,.5);
    } else if (name in arms) {
      weapon(m,arms[name],0);
      for(let i=1;i<m.positions.length;i+=3)m.positions[i]-=.81;
    } else if (name.startsWith('shield')) {
      shield(m,0,{vanguard:name==='shield of the watch'});
      for(let i=1;i<m.positions.length;i+=3)m.positions[i]-=.81;
    } else if (name === 'sword'||name === 'steel') {
      weapon(m,{steel:name==='steel'},0);
      for(let i=1;i<m.positions.length;i+=3)m.positions[i]-=.81;
    } else if (name === 'grain') {
      m.cord(iron,[[0,-14,-7],[0,0,-7],[0,0,7],[0,-14,7]],1.05);
      m.loft(oak,[[-30,7,7],[-14,9,9]],10);
      for (const y of [-26,-17])m.loft(iron,[[y,8.4,8.4],[y+1.8,8.6,8.6]],10);
      m.loft(0xd8b156,[[-15,8.2,8.2],[-10.5,5.2,5.2],[-8.5,1,1]],10);
    } else if (name === 'lantern') {
      m.cord(iron,[[0,-21,-7],[0,0,-7],[0,0,7],[0,-21,7]],1.22);
      m.loft(0xffba49,[[-29,6,6],[-18,7,7,0,0,3],[-13,4,4]],8);
      for (const y of [-30,-15])m.loft(bronze,[[y,8,8],[y+3,7,7]],8);
      m.loft(iron,[[-12,7.3,7.3],[-9,3,3],[-7,3,3]],8);
      for(let i=0;i<8;i++){
        const x=6.7*cos(i*tau/8),z=6.7*sin(i*tau/8);
        m.cord(bronze,[[x,-28,z],[x,-14,z]],.57);
      }
    } else if(name==='drill'){
      m.cord(harness,[[0,0,9],[0,0,-9]],2.1);
      m.cord(steel,[[0,0,-8],[1,0,-10],[11,0,-11],[12,0,-12],
        [12,0,-23],[11,0,-24],[1,0,-25],[0,0,-28]],1.24,1.24,[0,1,0]);
      m.cord(oak,[[12,0,-12],[12,0,-14,1.2],[12,0,-21,1.2],[12,0,-23]],1.82);
      m.cord(iron,[[0,0,-27],[0,0,-32]],2.85);
      for(const z of [-28,-32])m.cord(gold,[[0,0,z],[0,0,z-.87]],3);
      m.cord(steel,[[0,0,-30],[0,0,-55],[0,0,-59,.01]],1.67);
      m.grid((i)=>i===0?iron:rim,3,62,(i,j)=>{
        const a=tau*3.6*j/61,r=1.38+i*1.17;
        return [r*cos(a),r*sin(a),-33-.34*j-.29*i];
      });
    } else {
      m.cord(name==='hardwood'?hide+0x6c2f1f:oak,[[0,0,16],[0,0,-43]],1.64,1.93);
      m.cord(harness,[[0,0,13],[0,0,-8]],1.97,2);
      for(let i=0;i<9;i++)m.cord(welt,[[0,0,12-2.3*i],[0,0,11.64-2.3*i]],2.1);
      for(const z of [-31,-28,10])m.cord(gold,[[0,0,z],[0,0,z-2]],2.2,2.2);
      if(name==='pick'){
        m.cord(iron,[[0,21,-32,.05],[0,12,-37],[0,0,-39],[0,-12,-37],[0,-17,-34,.46]],2.76,2.36);
        m.loft(rim,[[-19,3,.5,-33],[-16,2,2,-35]],6);
        m.box(steel,0,0,-39,6.6,7.2,7);
      }else if(name==='hammer'){
        m.box(iron,0,3,-37,9,23,9);
        for(const y of [-8,14])m.box(steel,0,y,-37,10.6,2.5,10.6);
        for(const y of [-3,9])m.box(bronze,0,y,-37,9.65,.91,9.65);
      }else if(name==='shovel'){
        m.grid((i,j)=>j>=7?rim:steel,11,9,(i,j)=>{
          const u=i/5-1,t=j/8;
          return [u*9*(1-.51*t**4),2.5*u*u-3*t,-38-23*t+7*t**3*u*u];
        });
        m.cord(iron,[[0,0,-32],[0,0,-39],[0,-2,-53,.18]],2.23);
        m.cord(rim,[[-9,2.5,-38],[0,0,-38],[9,2.5,-38]],1.04);
      }
      else {
        m.loft(iron,[[-6,3.55,5,-37],[6,3.16,5,-37],[13,1.65,9,-36],[16,.6,10,-36]],10);
        m.loft(rim,[[15,1.33,10,-36],[17,.46,10.7,-36]],10);
        if(name==='hardwood')for(const s of sides){
          m.cord(gold,[[0,1.9,-9],[s*1.63,.33,-17],[0,1.9,-26]],.28);
          for(const z of [-40,-35])m.oval(gold,s*3.23,3,z,.92,.92,.92);
        }
      }
    }
    const geometry=m.finish();
    fittings.set(name,geometry);
  }
  // First-person kit can arrive before the first dressed figure.
  fabric ??= makeMaterial()
  const mesh=new THREE.Mesh(fittings.get(name),fabric);
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

function archeryRig(group,left,right,side=1) {
  const root=new THREE.Group(), bow=fitting('bow'),shaft=fitting('arrow');
  const strings=[fitting('string'),fitting('string')];
  root.add(bow,shaft,...strings);
  left.add(root);root.position.y=-.07;
  const hand=V(),dir=V(),along=V(0,0,1),q=new THREE.Quaternion(),angles=new THREE.Euler();
  return (visible,t,angle,reload,tier=1)=>{
    root.visible=!!visible;
    if(!visible)return;
    finishGear(bow,'bow',tier)
    bow.morphTargetInfluences[0]=t;
    left.getWorldQuaternion(q);
    root.quaternion.copy(q).invert().multiply(group.quaternion)
      .multiply(q.setFromEuler(angles.set(angle,0,-.98*side*(1-t))));
    right.localToWorld(hand.set(0,-.07,0));root.worldToLocal(hand);
    if(t<1)hand.lerp(dir.set(-.026*side,.068,.143),1-t);
    shaft.visible=!reload;
    shaft.position.copy(hand);
    shaft.quaternion.setFromUnitVectors(along,dir.set(hand.x+.025*side,hand.y-.068,hand.z).normalize());
    for(let i=0;i<2;i++){
      const string=strings[i];
      string.position.set(0,(i?1:-1)*(.62-.064*t),.13+.138*t);
      dir.subVectors(hand,string.position);
      string.scale.z=dir.length();
      string.quaternion.setFromUnitVectors(along,dir.normalize());
    }
  };
}

// Arm lengths are the same as the standing bind pose. Solve for the palm
// contact and an explicit weapon direction, including the wrist-to-grip
// offset. A pole outside each elbow prevents the joint flipping at extension.
function reachSolver() {
  const shoulder=V(),offset=V(),axis=V(),elbowAt=V(),pole=V(),tip=V(),down=V(0,-1,0),ahead=V(0,0,-1);
  const chestQ=new THREE.Quaternion(),aim=new THREE.Quaternion(),inv=new THREE.Quaternion(),q=new THREE.Quaternion();
  const X=V(),Y=V(),Z=V(),basis=new THREE.Matrix4();
  // fingers: which way the knuckles point, for a fist whose wrist stays straight.
  function frame(arm,hips,chest,target,direction,fingers){
    chestQ.copy(hips.quaternion).multiply(chest.quaternion);
    shoulder.copy(arm.position).applyQuaternion(chestQ);
    offset.copy(chest.position).applyQuaternion(hips.quaternion).add(hips.position);
    shoulder.add(offset);
    aim.setFromUnitVectors(ahead,direction.normalize());
    if(fingers){Z.copy(direction).negate();Y.copy(fingers).negate();Y.addScaledVector(Z,-Y.dot(Z)).normalize();aim.setFromRotationMatrix(basis.makeBasis(X.crossVectors(Y,Z),Y,Z));}
    offset.set(0,-.07,0).applyQuaternion(aim);
    axis.subVectors(target,shoulder).sub(offset);
    const d=axis.length();
    axis.normalize();
    return d;
  }
  function solve(limb,hips,chest,target,direction,weight,fingers){
    const {s,arm,elbow,hand,give}=limb,far=frame(arm,hips,chest,target,direction,fingers);
    let long=limb.reach||1
    if(give){
      long=min(max(give,long),max(long,far/.572))
      limb.rest??=[elbow.position.clone(),hand.position.clone()];
      elbow.position.copy(limb.rest[0]).multiplyScalar(long);hand.position.copy(limb.rest[1]).multiplyScalar(long);
    }
    const d=min(.579*long,max(.085,far));
    const upper=.31*long,along=(upper**2-(.27*long)**2+d*d)/(2*d);
    pole.set(s*.87,-.91,.58);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    elbowAt.copy(axis).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,upper**2-along**2)));
    tip.copy(axis).multiplyScalar(d).sub(elbowAt).normalize();
    inv.copy(chestQ).invert();
    q.setFromUnitVectors(down,elbowAt.normalize());
    arm.quaternion.slerp(inv.multiply(q),weight);
    inv.copy(q).invert();
    q.setFromUnitVectors(down,tip);
    elbow.quaternion.slerp(inv.multiply(q),weight);
    hand.quaternion.slerp(q.invert().multiply(aim),weight);
  }
  solve.limit=({arm,reach=1},hips,chest,target,direction)=>{
    const length=frame(arm,hips,chest,target,direction),limit=.576*reach
    if(length>limit)target.addScaledVector(axis,limit-length)
  };
  return solve;
}

// Release the knees, sit back on the hips, roll through the shoulders.
// The elbows and the knees settle at different times after ground contact.
const plainLine=z=>z,mirroredLine=z=>z==='left'?'right':z==='right'?'left':z
function collapse(bones,limbs,t) {
  const {hips,chest,head,mantle,hem}=bones;
  const sink=smoothstep(t,0,.49),fall=smoothstep(t,.21,.79);
  const bounce=sin(PI*smoothstep(t,.73,.96));
  hips.position.set(.07*sink,.91-.73*sink+.044*bounce,.46*sink);
  hips.rotation.set(fall*1.51,.18*sink,-.04*fall);
  chest.rotation.set(-.41*sink+.49*fall-.15*bounce,.24*sink-.36*fall,.16*(sink-fall));
  head.rotation.set(.21*(1-fall)-.24*bounce,.53*fall,.13*sink);
  for(const {s,thigh,calf,foot,arm,elbow,hand} of limbs){
    const knee=smoothstep(t,s<0?.25:.36,s<0?.79:1);
    const bend=(1.18+.14*s)*sink*(1-.9*knee);
    thigh.rotation.set(bend+.5*(sink-fall),s*.17*sink,s*(.07+.17*sink));
    calf.rotation.x=-1.71*bend;
    foot.rotation.set(-.1+.46*bend,s*.55*sink,0);
    arm.rotation.set(.32-.22*sink+.04*fall,.13*sink,s*(.27+.47*sink+.23*s*fall));
    elbow.rotation.set(.76-.65*fall,s*.21*fall,0);
    hand.rotation.set(-.33,s*1.51*fall,0);
  }
  if(mantle){
    mantle.rotation.set(.02,0,.12*fall);
    hem.rotation.set(.02,0,.13*fall);
  }
}

// Who plays each part, and what they carry in the hand that strikes.
const casting={player:'rover',guard:'guard',raider:'raider',bandit:'cutthroat',archer:'archer',captain:'brute',vanguard:'captain',
  outrider:'raider',settler:'sailor',merchant:'merchant',smith:'smith'};
const armed={guard:'broadsword',vanguard:'broadsword',raider:'falchion',bandit:'falchion',outrider:'falchion',captain:'claymore'};

/** A figure in its own pose. The caller owns the root transform. */
// How each gun sits in a fist, seen from over there. tilt: how far the thumb points above
// the barrel. work: how it is held to be loaded, muzzle up by, hands down by, and where along it the
// other hand is busy.
const holds={musket:{tilt:.42,work:[1.05,.24,.62]},pistol:{tilt:1.16,work:[.55,.3,.12]},scatter:{tilt:.45,work:[-.3,.26,.13]}};
// On a low chair a tall sitter brings the knees above the hips.
// Keep the lower legs and feet at the angle set by the sitting pose.
export function seatKnees(bones,height){
 if(height<=1.1)return
 const drop=.43*(1-1/height),y=bones.hips.position.y-drop
 for(const side of [-1,1]){
  const thigh=bones['thigh'+side],calf=bones['calf'+side]
  const angle=thigh.rotation.x
  if(angle<1.25)continue
  const ankle=.08+.43*Math.cos(angle+calf.rotation.x)
  const raised=Math.acos(Math.max(-1,Math.min(1,(y-ankle)/.43)))
  if(raised>angle){thigh.rotation.x=raised;calf.rotation.x-=raised-angle}
 }
}

export function makePerson(kind, as, aboard, carries,carriedTier=1) {
  const maul=kind==='mauler'||carries==='maul';
  if(maul)carries='maul';
  const dress=fighters[kind]?.dress;
  kind=fighters[kind]?.body||kind;
  if (!Object.hasOwn(wardrobe,kind)) kind = 'settler';
  const looks=as??dress??present(casting[kind]), figure=figured(looks)?person(looks):null;
  const {rig,geometry,o} = figure ? {rig:frame(looks),geometry:figure.levels[0],o:role(kind)} : pattern(kind);
  // The pose is worked out with the sword on one side and then turned over, so
  // that everybody who fights for a living is right-handed.
  const flip=!!figure&&(!!armed[kind]||!!o.player), pole=carries==='halberd';
  const swordHand=flip?'hand1':'hand-1', offHand=flip?'hand-1':'hand1';
  if(figure&&o.guard&&!o.captain&&!pole)rig.shield=[offHand,rig[offHand][1],rig[offHand][2]-7,0];
  const group = new THREE.Group();
  group.name = kind;
  fabric ??= makeMaterial();
  const mesh = new THREE.SkinnedMesh(geometry, figure ? figure.material : fabric);
  if(figure)followActor(mesh,4)
  if(figure&&(armed[kind]||role(kind).player))mesh.userData.fights=true
  mesh.name = kind+' body';
  mesh.castShadow = mesh.receiveShadow = true;
  // Include the raised blade and the full reach of a lunge in culling.
  mesh.boundingSphere = new THREE.Sphere(V(0,1.12,0),1.99);
  group.add(mesh);
  const bones = {};
  for (const [name,[parent,x,y,z]] of Object.entries(rig)) {
    const bone = bones[name] = new THREE.Bone();
    bone.name = name;
    bone.position.set(.01*x,.01*y,.01*z);
    if (parent) {
      const [,px,py,pz] = rig[parent];
      bone.position.set((x-px)*.01,(y-py)*.01,(z-pz)*.01);
    }
    (bones[parent] ?? mesh).add(bone);
  }
  mesh.bind(new THREE.Skeleton(Object.values(bones)));
  const {hips,chest,head,mantle,hem,shield} = bones;

  const limbs = sides.map(s => ({
    s, ground:0, ankle:0, tilt:0, thigh:bones['thigh'+s], calf:bones['calf'+s], foot:bones['foot'+s],
    arm:bones['arm'+s], elbow:bones['elbow'+s], hand:bones['hand'+s]
  }));
  const phase = Object.keys(wardrobe).indexOf(kind)*1.617;

  const reachHand=reachSolver(), palm=V(), direction=V(), key=V(), barrel=V(), rise=V(), knuckles=V();
  const toolRotation=new THREE.Quaternion(), forwardAxis=V(0,0,-1);
  const over=o.player&&flip?-1:1;
  const right=bones['hand'+-over], left=bones['hand'+over];
  const bow=o.archer||o.player ? archeryRig(group,left,right,over) : null;
  let buckler=o.player ? fitting('buckler') : null, slung=null, quiver=null;
  const knife=o.archer||o.bandit ? fitting('knife') : null;
  if(buckler){left.add(buckler);buckler.position.y=-.07;}
  if(knife){(o.bandit?bones[offHand]:right).add(knife);knife.position.y=-.07;}
  let longarm,posed,loading=0,level=0,paceX,paceZ,across=0,along=1;
  let lastServer=-1,timeAtSnapshot=0;
  // What a player has on that does not bend: plates on the shins, the forearms and the backs of the hands.
  const plates={};
  function bolt(at,on,list,tier){
    if(on&&!plates[at])plates[at]=list.flatMap(([name,bone,turn=0])=>sides.map(s=>{const m=fitting(name);m.rotation.y=-s*turn;bones[bone+s].add(m);return m;}));
    if(plates[at])for(const m of plates[at]){
      m.visible=on
      if(on)finishGear(m,at.startsWith('cuff')?'cloth':'metal',tier)
    }
  }
  function fittings(actor){
    bolt('feet',wornOf(actor,'feet')==='greaves',[['greave','calf'],['sabaton','foot']],tierOf(actor,'greaves'));
    bolt('hands',wornOf(actor,'hands')==='plates',[['vambrace','elbow'],['knuckles','hand',PI/2]],tierOf(actor,'plates'));
    for(const k in cuffs)bolt('cuff '+k,wornOf(actor,'hands')===cuffs[k][4],[[k,'elbow']],tierOf(actor,cuffs[k][4]));
  }
  function harnessed(actor,armed){
    fittings(actor);
    const name=wornOf(actor,'shield');
    if(buckler.name!==name){left.remove(buckler);buckler=fitting(name);buckler.position.y=-.07;left.add(buckler);if(slung)chest.remove(slung);slung=null;}
    buckler.visible=armed&&shieldOut(actor)||!!actor.shown&&!needsBoth(actor.tool)&&!['drill','shovel'].includes(actor.tool)&&!isGun(actor.tool);
    // A shield worth making is carried on the back in between.
    if(name!=='buckler'&&!slung){slung=fitting(name);slung.position.set(-.02,.2,.13);slung.rotation.set(.1,PI,.16);chest.add(slung);}
    if(name!=='buckler'){
     finishGear(buckler,name,tierOf(actor,name))
     if(slung)finishGear(slung,name,tierOf(actor,name))
    }
    if(slung)slung.visible=!armed&&!actor.shown;
    // Night Ranger already has a fletched case sewn into the mantle.
    const arrows=(actor.tool==='bow'||!!actor.gear?.bow)&&wornOf(actor,'body')!=='rangerBody'
    if(arrows&&!quiver){
      quiver=fitting('quiver')
      chest.add(quiver)
    }
    if(quiver){
      quiver.visible=arrows
      const outside=slung?.visible
      quiver.position.set(outside?-.17:.09,-.056,actor.worn?.cloak?.26:.205)
      quiver.rotation.set(-.065,0,outside?.24:.62)
    }
  }
  let weapon=null;
  if(figure&&armed[kind]){const m=weapon=fieldArms[carries]?weaponHand(carries,carriedTier):fitting(pole?'halberd':carries==='steel'||carries==='sword'?carries:armed[kind]);if(!fieldArms[carries])finishGear(m,'metal',carriedTier);bones[swordHand].add(m);m.position.y=-.07;if(maul){m.name='maul';m.scale.setScalar(1.18);}}
  if(weapon&&weaponRoll[carries])weapon.rotation.z=weaponRoll[carries]
  if(figure&&shield)shield.add(fitting(o.vanguard?'shield of the watch':'shield'));
  // On an ordinary day the sword is in its scabbard and the shield is on the back.
  let stowed=null, alert=0;
  if(figure&&o.guard&&!o.captain&&!pole&&weapon){
    const sword=carries==='boardingaxe'?weaponHand(carries):fitting(carries==='steel'?'steel':armed[kind]), sheath=fitting('scabbard'), hung=fitting(o.vanguard?'shield of the watch':'shield'), belt=new THREE.Group();
    belt.position.set(-.205,.015,-.075);
    belt.quaternion.setFromUnitVectors(V(0,0,-1),V(-.1,-.72,.68).normalize());
    belt.add(sword,sheath);hips.add(belt);
    hung.position.set(-.02,.2,.115);hung.rotation.set(.1,PI,.16);chest.add(hung);
    stowed={sword,hung};
  }
  // Swap the two sides of a finished pose.
  const twins=['thigh','calf','foot','arm','elbow','hand'].map(n=>[bones[n+1],bones[n+'-1']]), middle=[hips,chest,head,shield].filter(Boolean), keep=new THREE.Quaternion();
  function turnOver(){
    for(const [a,b] of twins){
      const p=a.quaternion,q=b.quaternion;keep.copy(p);
      p.set(q.x,-q.y,-q.z,q.w);q.set(keep.x,-keep.y,-keep.z,keep.w);
    }
    for(const b of middle){const q=b.quaternion;q.set(q.x,-q.y,-q.z,q.w);}
    hips.position.x*=-1;
    // The crank of a drill goes round the other way, on the other side.
    if(o.player&&held?.name==='drill'){held.rotation.z*=-1;held.scale.x=-Math.abs(held.scale.x);}
  }
  // Close a hand by k, from a loose open palm to a grip. Sewn hands are
  // drawn around a haft and unroll; photographed ones are open and close.
  function grasp(s,k){
    const curl=bones['curl'+s],tip=bones['tip'+s];
    if(!curl)return;
    curl.rotation.z=figure?-s*(.12+1.23*k):s*1.21*(1-k);
    if(tip)tip.rotation.z=-s*(.1+1.35*k);
  }
  const grip={'-1':1,'1':1};
  // A blow lands: the trunk goes with it, the head follows late, and both come
  // back like something on a spring. Directions are the world's; the figure
  // turns them to its own.
  const jolt={x:0,z:0,vx:0,vz:0,hx:0,hz:0,ache:0,until:-9};
  let bullet,previous,contact
  function buckle(hit,time,weight){
    const t=hit.age=max(.008,time-hit.at)
    hit.load=hit.ball*weight*smoothstep(t,0,.16)*(1-smoothstep(t,.18,.38+.43*hit.ball))
    return (hit.part==='leg'?.22:.082)*hit.load
  }
  function bendShot(hit,heading,side,weight){
    const {age:t,part,ball,load}=hit
    const arm=part==='arm',leg=part==='leg',high=part==='head'
    const hurt=hit.side*side,limb=limbs[hurt<0?0:1]
    // The first snap goes through the joint that was struck. Weight
    // shifts to the other foot a beat later, then the knees give.
    const peak=high?.044:arm?.053:leg?.088:.069,u=t/peak
    const snap=ball*u*Math.exp(1-u)*weight
    const x=(hit.x*cos(heading)-hit.z*sin(heading))*side
    const z=hit.x*sin(heading)+hit.z*cos(heading)
    const bend=snap*(arm?.21:leg?.12:.42)+load*.17
    hips.position.x+=x*.115*load-hurt*(leg?.087:.023)*load
    hips.position.z+=z*.125*load
    chest.rotation.x+=z*bend-(leg?.36:.21)*load
    chest.rotation.z-=x*bend+hurt*(leg?.24:.09)*load
    chest.rotation.y-=hurt*z*(arm?.68:.19)*snap
    head.rotation.x+=z*(high?.52:.11)*snap-.12*load
    head.rotation.y+=hurt*(high?.46:.13)*snap
    head.rotation.z-=x*(high?.49:.09)*snap
    if(arm){
      limb.arm.rotation.z+=hurt*.7*snap
      limb.elbow.rotation.x+=.56*snap+.4*load
    }else if(leg){
      limb.thigh.rotation.x+=.43*snap+.25*load
      limb.calf.rotation.x-=.82*snap+.49*load
      limb.foot.rotation.x+=.34*snap
    }
  }
  function struck(x,z,power=1,stop=0,wound){
    if(wound?.ball){
      // Start from the pose on the last frame. A second round catches
      // someone already off balance, without first standing them up.
      contact=null
      previous=bullet
      bullet={...wound,at:lastTime}
      jolt.until=-9
      return
    }
    // Hold the actual guard or swing at the instant of contact. By
    // the next message the attack itself may have been called off.
    jolt.until=lastTime+stop
    jolt.still=hips.position.clone()
    contact=[hips,chest,head,...limbs.flatMap(l=>[l.arm,l.elbow,l.hand,l.thigh,l.calf,l.foot])].map(b=>[b,b.quaternion.clone()])
    const a=group.rotation.y,c=cos(a),n=sin(a);
    jolt.vx+=(x*c-z*n)*power*(flip?-10:10);jolt.vz+=(x*n+z*c)*power*10;
    jolt.ache=max(jolt.ache,min(1,.55+power*.4));
  }
  function recover(dt){
    for(let t=min(dt,.1);t>0;t-=.008){
      const h=min(.008,t);
      jolt.vx-=(jolt.x*230+jolt.vx*17)*h;jolt.vz-=(jolt.z*230+jolt.vz*17)*h;
      jolt.x+=jolt.vx*h;jolt.z+=jolt.vz*h;
    }
    jolt.x=THREE.MathUtils.clamp(jolt.x,-.62,.62);jolt.z=THREE.MathUtils.clamp(jolt.z,-.62,.62);
    jolt.hx=THREE.MathUtils.damp(jolt.hx,jolt.x,15,dt);jolt.hz=THREE.MathUtils.damp(jolt.hz,jolt.z,15,dt);
    jolt.ache=max(0,jolt.ache-dt*1.35);
  }
  const frameKey=[],watchKey=[]
  let mate,watchLine='right',oldLine='right',changeAt=-9
  let held,lastTime=0,blendWalk=0,blendGuard=0,cycle=phase,lead=0,measured=false,draw=0,lastAngle,initialized=false;
  // The network root is 59 cm below the surface. Rotate about the neck
  // so the head stays out of the water as the legs lift into the glide.
  function swimPose(depth,pace){
    const sweep=sin(cycle),extend=cos(cycle),under=smoothstep(depth,.12,.63);
    const lean=lerp(.36,1.21+.3*under,pace);
    const neck=.638+.045*sweep;
    hips.position.set(.018*sweep,neck-.6*cos(lean),.23*sin(lean));
    hips.rotation.set(-lean,.035*sweep,0);
    chest.position.y=.14;
    chest.rotation.set(.033*extend,.08*sweep,.086*pace*sweep);
    head.rotation.set(lean*(.81-.38*under)-.04*extend,-.091*sweep,0);
    if(mantle){
      mantle.rotation.set(-.08+.07*extend,0,.06*sweep);
      hem.rotation.set(.085*sin(cycle-1),.14*sweep,0);
    }
    for(const limb of limbs){
      const {s,thigh,calf,foot,hand}=limb;
      const kick=s*sin(cycle*2-.84),bend=.35+.26*s*cos(2*cycle);
      thigh.rotation.set(.21*kick+.39*bend,0,s*(.18-.12*pace));
      calf.rotation.x=-bend;
      foot.rotation.set(-.68+.14*kick,-s*.17,0);
      const arc=lerp(.51+.13*sweep,.414+.26*sweep-.1*extend,pace);
      palm.set(s*arc,neck-.2+.154*extend,
        -.29-.37*sin(lean)-(.1+.22*pace)*extend);
      direction.set(0,1,-.23+.22*extend);
      reachHand(limb,hips,chest,palm,direction,1);
      hand.rotateX(-.21+.17*extend);
      hand.rotateY(s*(1.43-.56*sweep));
    }
  }
  // Faces: a blink every few seconds, sometimes two, and a jaw that follows a voice.
  let said=0,wide=0,saidAt=-9;
  // Nobody drops their jaw to talk. A shout is about two thirds of the way.
  const speak=v=>{said=v>.04?.76*Math.min(1,v)**.85:0;saidAt=lastTime;};
  function face(time,dt,shut=0){
    const seed=phase*3.1+(Number(actorId)||0)*1.317
    // A pause, sometimes a second blink, then a longer look.
    const t=((time+seed)%13.7+13.7)%13.7
    const wink=u=>smoothstep(u,0,.05)*(1-smoothstep(u,.07,.17));
    wide=THREE.MathUtils.damp(wide,time-saidAt<.2?said:0,said>wide?34:said?24:55,dt);
    const blink=max(shut,wink(t-2.4),wink(t-7.8),wink(t-8.04),wink(t-11.2))
    bones.lids.scale.set(1+blink,1+wide,1)
    bones.jaw.rotation.x=-.115*wide;
  }
  let actorId=0;
  // The string runs from hand to hand, so it waits until both are in place.
  let string=null;
  // Nothing a body does is instant. When a motion is broken off, by a stagger,
  // a new wound or a blow that will now never fall, the body travels from the
  // pose it was in to the new one, and that goes for a blow a ball knocks out of
  // the arm. A clean swing is left alone.
  const joints=Object.values(bones),last=joints.map(()=>new THREE.Quaternion()),from=joints.map(()=>new THREE.Quaternion()),seat=V(),broke=V(),to=new THREE.Quaternion()
  const jar={at:-9,seen:-9,flinch:false,stagger:false,wind:false,swung:undefined,wound:undefined,arms:''},now_={flinch:false,stagger:false,wind:false,swung:undefined,wound:undefined,arms:'',work:false}
  function ease(time){
    // Somebody newly seen, or seen again after a while, is simply as they are.
    const known=time-jar.seen>0&&time-jar.seen<.15
    if(known&&(now_.stagger&&!jar.stagger||!jar.wind&&now_.wind||jar.wind&&!now_.wind&&!(time-now_.swung<.3)||now_.flinch!==jar.flinch||now_.wound!==jar.wound||now_.arms!==jar.arms)){
      jar.at=time-(time-jar.seen)
      for(let i=0;i<joints.length;i++)from[i].copy(last[i])
      broke.copy(seat)
    }
    Object.assign(jar,now_);jar.seen=time
    // Hands on a turning crank or a sliding spade stay on it.
    const k=now_.work?1:smoothstep(time-jar.at,0,.16)
    for(let i=0;i<joints.length;i++){
      const q=joints[i].quaternion
      if(k<1){to.copy(q);q.copy(from[i]).slerp(to,k)}
      last[i].copy(q)
    }
    if(k<1)hips.position.lerp(broke,1-k)
    seat.copy(hips.position)
  }
  const stance={weight:0,step:0,heel:0,trip:0}
  let feet,readyUntil=-1,loose
  // Keep the original fitting hidden while disarmed. A detached copy
  // shares its geometry and takes the wrist's last transform on release.
  function releaseBlade(actor,now){
    const age=now-actor.finishedAt
    if(actor.finishedBy!=='disarm'||!(age>=0&&age<.78&&actor.disarmed>now)){
      if(loose){group.remove(loose.blade);loose=null}
      return
    }
    if(!loose){
      const m=armament()
      if(!m?.parent||age>.23)return
      m.updateWorldMatrix(true,false)
      const blade=m.clone(),mat=new THREE.Matrix4().copy(group.matrixWorld).invert().multiply(m.matrixWorld)
      mat.decompose(blade.position,blade.quaternion,blade.scale)
      loose={blade,origin:blade.position.clone(),turn:blade.quaternion.clone(),rest:keep.clone().setFromEuler(new THREE.Euler(0,-1.14,1.57))}
      blade.visible=true;group.add(blade)
    }
    const {blade,origin,turn,rest}=loose
    const t=min(.69,age)
    blade.position.set(origin.x+1.16*t,max(.04,origin.y+1.33*t-5.9*t*t),origin.z+.48*t)
    blade.quaternion.copy(turn)
    blade.rotateX(t*8.1)
    blade.rotateZ(t*5.2)
    const land=smoothstep(t,.46,.66)
    blade.quaternion.slerp(rest,land)
  }
  function update(...a){
    stance.solve=false
    posedBody(group)
    if(loose||a[4]?.disarmed)releaseBlade(a[4]||{},a[5]??a[0])
    // A fighter can fall on the tick the wound arrives. Keep the
    // last stride even when there is no further walking update.
    if(typeof group.shotId==='number'&&group.parent?.isScene){
      const {x,z}=group.position,t=a[0],s=group.stride??={x,z,t,vx:0,vz:0}
      const dt=t-s.t
      if(dt>0){
        const k=dt<.2&&Math.hypot(x-s.x,z-s.z)<dt*12?1/dt:0
        s.vx=(x-s.x)*k;s.vz=(z-s.z)*k;s.x=x;s.z=z;s.t=t
      }
    }
    string=null
    if(pose(...a)!==true){
      if(flip)turnOver()
      group.userData.fencing=stance.solve
      if(stance.solve){
        feet??=fightingStep()
        feet(a[0],stance.dt,group,mesh,bones,stance,a[6],a[4],a[7])
      }
      if(contact){
        const k=1-smoothstep(lastTime-jolt.until,0,.13)
        if(k){
          hips.position.lerp(jolt.still,k)
          for(const [b,q] of contact)b.quaternion.slerp(q,k)
        }else contact=null
      }
    }
    if(string){if(over<0)group.updateMatrixWorld(true);bow(string[0],string[1],string[2],string[3],tierOf(a[4],'bow'));}
  }
  let duck=0,crawl=0,run=0
  function pose(time=0, walk=0, attack=0, guard=false, actor={}, now=time, terrain, path) {
    if(figure)mesh.userData.blood=actor.blood?actor.untilBlood>now||actor.gifts?.[actor.blood]?.at>now-3?1:.38:0
    const dt=min(.12,max(0,time-lastTime));
    lastTime=time;
    // Steel bites, and for an instant neither of them can move.
    if(time<jolt.until&&actor.fall==null){
      const shake=.004*sin(time*190)*min(1,(jolt.until-time)*18);
      hips.position.copy(jolt.still);hips.position.x+=shake;hips.position.z+=shake*.6;
      return true;
    }
    if(actor.id&&!initialized){if(!measured)cycle+=actor.id*2.04;initialized=true;}
    if(now!==lastServer){lastServer=now;timeAtSnapshot=time;}
    now+=min(.1,time-timeAtSnapshot);
    const hostile=o.raider||o.captain||o.vanguard;
    const bashAge=now-actor.bashAt;
    const bash=bashAge>=0&&bashAge<.48?sin(PI*smoothstep(bashAge,0,.48)):0;
    const dodge=sin(PI*smoothstep(now-(actor.dodgeAt??-10),0,.47));
    const swimmer=(o.player||actor.bank)&&(actor.travel?.swim?actor.travel:actor.swim?actor:null);
    const tool=swimmer?'hands':actor.tool==='sword'&&actor.gear?.steel?'steel':
      actor.tool==='axe'&&actor.gear?.axe?'hardwood':actor.tool||'sword';
    if(figure){
      mesh.geometry=nearness(looks,mesh);mesh.fitPlate?.(time,walk,actor,run);
      hips.visible=ready(mesh);
    }
    if(!o.cape){grasp(1,0);grasp(-1,figure?0:1);}
    else if(!o.player&&figure)for(const s of sides)grasp(s,1);
    const unarmed=o.player&&tool==='hands';
    const fencing=hostile||o.player&&canGuard(actor.tool)||actor.zone&&!!(actor.wind||actor.swung||guard)
    const fists=unarmed||actor.unarmed
    const dual=o.player&&!unarmed&&offhand(actor)
    if(unarmed&&!guard&&!(actor.cutAt>now-.8||actor.masterAt>now-.6||actor.clinchAt>now-.6||actor.grappleAt>now-.6))attack=0
    if(mate&&(!dual||mate.name!==dual||mate.userData.tier!==tierOf(actor,dual))){left.remove(mate);mate=null}
    if(dual&&!mate){
      const tier=tierOf(actor,dual)
      mate=weaponHand(dual,tier);mate.name=dual;mate.userData.tier=tier;mate.position.y=-.07;left.add(mate)
    }
    const disarmed=actor.disarmed>now
    const sleeping=actor.act==='sleep',weaponsOff=disarmed||actor.unarmed||sleeping||actor.act==='surrender'||actor.act==='bound',quietAct=!actor.target&&!actor.wind&&['sleep','eat','cook','cards','clean','chop','water','quarrel','warm','surrender','bound'].includes(actor.act);
    // Whoever holds a weapon has their fingers round it.
    if(figure&&weapon&&!o.player&&!weaponsOff)grasp(flip?1:-1,1)
    const close=o.archer&&(actor.close||actor.move!=='arrow'&&(actor.wind||now-actor.swung<.76));
    if(previous&&time-bullet.at>.45)previous=null
    if(bullet&&time-bullet.at>1)bullet=null
    const flinch=bullet&&bullet.hard&&time-bullet.at<.32||previous&&previous.hard&&time-previous.at<.32
    const gun=sleeping||quietAct?null:o.player&&isGun(tool)?tool:hostile&&isGun(actor.gun)&&((actor.danger==='marksman'||actor.leader&&actor.kind==='musketeer')&&!actor.target||actor.move==='shot'&&(actor.wind||now-actor.swung<.61||longarm&&(bullet||actor.wound?.ball)))?actor.gun:null;
    if(gun&&longarm?.group.name!==gun){
      longarm?.group.removeFromParent();
      longarm=firearm(gun,{far:true});
      longarm.group.position.y=-.07;longarm.group.rotation.x=-holds[gun].tilt;
      bones[swordHand].add(longarm.group);
    }
    if(longarm){
      longarm.group.visible=!!gun;
      if(gun)finishGear(longarm.group,gun,tierOf(actor,gun));
      longarm.blade.visible=!!bayonet(actor);
    }
    const hasBow=!sleeping&&!quietAct&&(o.archer&&!close||o.player&&tool==='bow');
    // What is carried, not what the hands are busy with: going swimming is not a change of weapon.
    now_.arms=(close?'knife ':'')+(gun||'')+(o.player?actor.tool:'');now_.work=o.player&&(tool==='drill'||tool==='shovel')
    const sword=o.player&&['steel','sword'].includes(tool);
    const long=o.player&&needsBoth(tool)&&tool!=='bow',field=o.player&&(Object.hasOwn(fieldArms,tool)||isThrown(tool));
    const twoHands=long||o.player&&(tool==='drill'||tool==='shovel');
    posed=actor.move;
    if(knife)knife.visible=!sleeping&&!quietAct&&!gun&&!!(o.bandit||close);
    if(close)grasp(-1,1);
    if(o.player)binding(chest,'lining',actor.stitches?.[actor.worn?.body]==='lining')
    if(o.player)harnessed(actor,!!sword||!long&&Object.hasOwn(fieldArms,tool));
    if(!hasBow&&bow)bow(false);
    if(o.player){
      for(const s of sides){
        const open=unarmed?!(guard||attack||actor.cutAt>now-.7||actor.practice||actor.spar):s>0&&!dual&&!buckler.visible&&!hasBow&&!gun&&!twoHands;
        grip[s]=open?THREE.MathUtils.damp(grip[s],0,27,dt):1;
        grasp(s*over,grip[s]);
      }
      if(unarmed&&held){right.remove(held);held=null;}
      if((held?.name!==tool||held?.userData.tier!==tierOf(actor,tool))&&!hasBow&&!gun&&!unarmed){
        if(held)right.remove(held);
        const tier=tierOf(actor,tool)
        held=field||sword?weaponHand(tool,tier):fitting(tool);held.name=tool;held.userData.tier=tier
        if(tool==='shovel')held.scale.z*=1.65;
        if(trap(tool))held.scale.setScalar(.34);
        right.add(held);held.position.y=-.07;
      }
      if(held)held.visible=!hasBow&&!gun&&!disarmed;
      if(mate)mate.visible=!disarmed;
      if(held?.visible)showBite(held,actor,tool);
    }
    const released=o.player&&attack>0;
    const drawBow=hasBow&&(o.archer?actor.move==='arrow'&&actor.wind:actor.aim&&!released);
    const arch=o.archer&&actor.move==='arrow';
    const until=actor.wind-now,duration=actor.duration||.8;
    // The lake's stamp for a blow can be a moment ahead of the time guessed here.
    const age=now-(actor.swung??-5),since=age<0&&age>-.3?0:age;
    const wound=actor.wound||actor.travel?.wound,ageHit=now-(wound?.time??-10);
    // The reply confirms a locally seen hit. Never play a second flinch.
    const j=ageHit<0||wound?.ball&&bullet?0:sin(PI*smoothstep(ageHit,-.045,.34));
    const knee=wound?.grave?smoothstep(ageHit,.07,.48)*(1-smoothstep(ageHit,1.24,1.84)):0;
    const pain=max(j,wound?.ball?0:1-smoothstep(now-(actor.flash??-5),-.17,.13),.6*jolt.ache);
    recover(dt);
    const stagger=bullet||wound?.ball&&ageHit<2.4?0:smoothstep((actor.stun||actor.stagger||0)-now,0,.36);
    const fake=actor.move==='feint'&&actor.wind?smoothstep(until,.39,.68)*(1-smoothstep(until,.7,1.08)):0;
    const shove=actor.move==='shove';
    const master=actor.masterAt>now-.48&&!(actor.cutAt>actor.masterAt)
    const rip=actor.move==='return'||master||actor.replyAt!=null&&actor.replyAt===actor.cutAt&&now-actor.cutAt<.49
    const paired=actor.pairAt===actor.cutAt&&actor.cutAt>now-.38
    const finishing=actor.finishWind&&actor.cutAt>now-1.4&&!(actor.finishAt>=actor.cutAt)?actor.finishWind:
      actor.finishAt>=actor.cutAt&&actor.finishAt>now-.62?actor.finisher:null
    const struck=actor.finishedAt>now-.66?actor.finishedBy:null
    const recoil=struck?sin(PI*smoothstep(now-actor.finishedAt,0,.66)):0
    const kindred=actor.look?.people||mesh?.material.userData.look?.people||actor.people
    const style=styleOf(kindred),way=mannerOf(kindred)
    const [,,bend,blade,transfer,,elbowHeight]=style
    // Poses are mirrored onto the right-handed skeleton below. A blow
    // marked left needs to enter from the observer's left.
    const visibleLine=flip?mirroredLine:plainLine
    const zone=visibleLine(zoneOf(actor))
    if(zone!==watchLine){oldLine=watchLine;watchLine=zone;changeAt=now}
    const feint=actor.fromZone&&actor.feintAt>now-.18
    const flipAt=feint?smoothstep(now-actor.feintAt,0,.12):1
    const guardTurn=smoothstep(now-changeAt,0,.124)
    const handSide=lerp(lineSide(feint?visibleLine(actor.fromZone):oldLine),lineSide(zone),feint?flipAt:guardTurn)
    const grapple=actor.grappleAt>now-.62,clinch=actor.clinchAt>now-.48

    const heavy=actor.move==='crush';
    if(hostile||actor.wind&&fencing){
      // Gather, hold the silhouette, commit, and carry the weight through.
      // A false cut shows the tip and pulls it back before the real one.
      const load=heavy?.68:rip?.28:.47,slash=heavy?.29:shove?.14:.21;
      const recovery=maul&&heavy?1.32:heavy?.76:actor.move==='pair'?.42:.54;
      if(actor.wind)attack=.31*smoothstep(1-until/duration,0,load)+.22*smoothstep(slash-until,0,slash)-.19*fake;
      else attack=since>=0&&since<recovery?.53+.47*smoothstep(since,0,recovery):0;
      if(arch||stagger)attack=0;
    }else if(fencing&&(actor.cutAt!=null||master)){
      const age=now-(master?actor.masterAt:actor.cutAt)
      const at=contactOf(actor,paired,rip)
      const gather=at*.55;
      attack=age<at?.31*smoothstep(age,0,gather)+.22*smoothstep(age,gather,at):.53+.47*smoothstep(age-at,0,.36);
      if(!master&&actor.fakeAt>=actor.cutAt)attack=.28*(1-smoothstep(now-actor.fakeAt,0,.13));
      if(attack>=1)attack=0;
    }else if(o.player&&attack)attack=1-attack;
    draw=THREE.MathUtils.damp(draw,drawBow?1:0,drawBow?5:13,dt);
    level=THREE.MathUtils.damp(level,gun&&!flinch&&(actor.aim||actor.wind||since<.24)?1:0,flinch?18:9,dt);
    // A hard hit can interrupt the windup before the release packet
    // arrives. Never resume the back half of that same stroke.
    const interrupted=bullet?.hard&&hostile&&!actor.wind&&since>=time-bullet.at-.32
    if(hasBow||bash||gun||stagger||flinch||interrupted)attack=0;
    const blow=fencing&&attack>0&&attack<1
    if(blow)attack=tempoOf(attack,way)
    // How far into the draw, and how far into the blow itself.
    const drawn=blow?smoothstep(attack,0,.27)*(1-smoothstep(attack,.34,.53)):0
    const landed=blow?smoothstep(attack,.34,.53)*(1-smoothstep(attack,.7,.97)):0
    const sunk=way.sink[0]*drawn+way.sink[1]*landed
    now_.flinch=!!flinch;now_.stagger=stagger>0;now_.wind=!!actor.wind;now_.swung=actor.swung;now_.wound=actor.fall!=null||wound?.ball?jar.wound:wound?.time
    // Nobody stands about with a point at somebody's throat for no reason.
    const roused=sleeping||quietAct?0:o.captain||hostile&&!('target' in actor)?1:actor.target||actor.wind||since<2.4||stagger||guard||attack||bash||pain>.2?1:0;
    alert=dt>.11&&!alert?roused:THREE.MathUtils.damp(alert,roused,roused?7.5:2.1,dt);
    if(abs(alert-roused)<.006)alert=roused;
    if(stowed){
      const out=!weaponsOff&&(alert>.46&&actor.fall==null||actor.fall!=null&&alert>.2);
      weapon.visible=out&&!gun;stowed.sword.visible=!weaponsOff&&(!out||!!gun);
      if(shield){shield.visible=out&&!gun;stowed.hung.visible=!weaponsOff&&(!out||!!gun);}
    }
    if(!stowed&&weapon)weapon.visible=!weaponsOff&&!gun;
    blendWalk=THREE.MathUtils.damp(blendWalk,actor.wind||stagger||flinch?0:walk,swimmer?4:flinch?23:12,dt);
    blendGuard=THREE.MathUtils.damp(blendGuard,guard?1:0,guard&&fencing?32:16,dt);
    walk=blendWalk;
    const target=group.rotation.y;
    if(figure&&!hostile&&!o.player&&lastAngle!=null&&dt){
      const delta=target-lastAngle
      lead=THREE.MathUtils.damp(lead,0,6,dt)+THREE.MathUtils.clamp(Math.atan2(sin(delta),cos(delta)),-.34,.34)
      lead=THREE.MathUtils.clamp(lead,-.54,.54)
    }
    if(lastAngle!=null&&hostile){
      const delta=target-lastAngle;
      group.rotation.y=lastAngle+Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*(4.5+11.5*alert)));
    }
    if(dt)lastAngle=group.rotation.y;
    if(bones.blink){
      const t=(time+phase+((Number(actor.id)||0)*1.317)%4.61)%4.61;
      const shut=smoothstep(t,3.82,3.89)*(1-smoothstep(t,3.9,4.01));
      bones.blink.scale.y=actor.fall!=null||sleeping?.011:1-.989*max(shut,.63*pain);
    }
    actorId=actor.id;
    if(bones.lids){
      if(jolt.ache>.05&&said<.5){said=.75*jolt.ache;saidAt=time;}
      face(time,dt,actor.fall!=null?1:.62*max(pain,jolt.ache));
    }
    if(actor.fall!=null||actor.knockedUntil>now){
      // A living fighter gets the second half of the beat to tuck and rise.
      const left=actor.knockedUntil-now
      const prone=wound?.time!=null?ageHit:duelRules.down-left
      collapse(bones,limbs,actor.fall??min(prone*1.74,left*1.92));
      ease(time)
      if(hasBow)string=[true,0,0,true];
      return;
    }
    if(path||run)run=THREE.MathUtils.damp(run,path&&!swimmer&&walk>.5?smoothstep(path.v||0,4.8,7.2):0,12,dt)
    if(swimmer){
      cycle+=dt*tau*(.45+.47*walk);
      swimPose(swimmer.depth||0,walk);
      return;
    }
    // Match the step to distance travelled, including side and back steps.
    // Use deck coordinates at sea so the ship cannot make a sentry march.
    if(hostile&&actor.id){
      const pos=actor.deck||group.position,dx=pos.x-paceX,dz=pos.z-paceZ;
      const meters=Math.hypot(dx,dz);
      // A big man's stride is as much longer as he is bigger.
      if(meters>0&&meters<.64&&walk>.02){
        cycle+=meters*PI/(.61*max(.41,walk)*group.scale.y);
        // Ahead, back or sideways is read off where he has really gone,
        // against the way he faces, whoever it was that moved him.
        const facing=actor.deck?actor.angle:group.rotation.y
        along=THREE.MathUtils.damp(along,-(dx*sin(facing)+dz*cos(facing))/meters,18,dt)
        across=THREE.MathUtils.damp(across,-(dx*cos(facing)-dz*sin(facing))/meters,18,dt)
      }
      paceX=pos.x;paceZ=pos.z;
    }else if(path){
      // Follow the distance the spectator actually saw between frames.
      // On a moving deck the path is in ship coordinates.
      if(path.px!=null&&walk>.02){
        const dx=path.x-path.px,dz=path.z-path.pz,d=Math.hypot(dx,dz)
        if(d>.0001&&d<1.6){
          cycle+=d*PI/((.612*max(.35,walk)+run*.91)*group.scale.y)
          const a=path.yaw
          along=THREE.MathUtils.damp(along,(dx*sin(a)-dz*cos(a))/d,18,dt)
          across=THREE.MathUtils.damp(across,-(dx*cos(a)+dz*sin(a))/d,18,dt)
        }
      }
      path.px=path.x;path.pz=path.z
    }else if(actor.paces&&!measured){
      // The route supplies metres. Match them to the half stride of
      // the planted sole, even when the walker has been scaled down.
      const {x,z}=group.position
      if(paceX!=null&&walk>.02){
        const distance=Math.hypot(x-paceX,z-paceZ)/group.scale.y
        if(distance<.64)cycle+=distance*PI/(.612*max(.35,walk))
      }
      paceX=x;paceZ=z
    }else if(!measured)cycle+=dt*(4.65+5.1*walk);
    measured=false
    const step=cycle,stride=cos(step),swing=sin(step);
    if(figure)mesh.userData.hem=walk*(stride*.82+swing*.36)

    const breath = sin(time*2.28+phase), look = sin(time*1.12+phase);
    const wind = smoothstep(attack,0,.29) * (1-smoothstep(attack,.30,.59));
    const cut = smoothstep(attack,.30,.59) * (1-smoothstep(attack,.68,1));
    const reach = sin(PI*smoothstep(attack,.3,.59));
    const busy = wind+cut, block = blendGuard*(1-busy);
    const poised=hostile?(1-busy-block)*(1-stagger)*alert:0;
    const crush=zone==='top',stab=zone==='low';
    const stabLeft=o.bandit&&actor.move==='knife';
    // Feet start the transfer. Turn the pelvis before the ribcage and
    // release the hand last. Heavier fighters begin the transfer earlier.
    if(attack||guard||bash||actor.target||actor.practice||actor.spar||struck)readyUntil=now+.94
    const fighting=figure&&fencing&&!gun&&!hasBow&&!quietAct&&now<readyUntil&&!actor.shown&&!actor.travel?.swim
    stance.dt=dt
    stance.weight=THREE.MathUtils.damp(stance.weight,fighting?1:0,fighting?22:11,dt)
    if(stance.weight<.002)stance.weight=0
    stance.solve=!!(stance.weight&&figure&&fencing&&!gun&&!hasBow&&!quietAct)
    const loaded=smoothstep(attack,0,.24),back=1-smoothstep(attack,.67,1)
    const plant=smoothstep(attack,.21,.506)**transfer
    const swingHip=smoothstep(attack,.215,.514)**transfer
    const swingChest=smoothstep(attack,.287,.545)**transfer
    const thrusting=finishing==='gap'||stab
    const driving=finishing==='knockback'
    const reaping=finishing==='down'
    stance.style=style
    stance.step=plant*back
    stance.heel=max(stance.step*(thrusting?1:.78),bash*.68)
    stance.trip=reaping?smoothstep(attack,.29,.56)*back:0
    const lowering=fencing&&zone==='low'?wind*.16+block*.065:0
    const hook=finishing==='disarm'?cut:0,drive=finishing==='knockback'?reach:0
    const grappleWeight=grapple?sin(PI*smoothstep(now-actor.grappleAt,0,.62)):0

    const shotPitch=actor.aimY!=null?Math.atan2(actor.aimY-actor.y-1.5,
      Math.hypot(actor.aimX-actor.x,actor.aimZ-actor.z))+.096:.08;
    const aim=draw*(o.archer?shotPitch:actor.pitch||0);
    const turn = (stabLeft?-1:fencing?(handSide|| (crush?.33:.54))*(paired?-1:1):twoHands?.17:1)*(.48*wind-.57*cut)-(.23+.26*handSide)*block+.43*hook+.72*grappleWeight+.26*poised+.47*draw+.34*pain*(actor.hitSide<0?-1:1)-.33*fake+(gun&&gun!=='pistol'?.56:.31)*level;
    const lean = -.022-.13*drive-.18*grappleWeight-(finishing==='down'?.28*cut:0)-.097*walk-.11*run-.12*block+.072*wind-.27*cut-.071*poised+.18*pain+.31*stagger-.31*dodge-.18*bash-.05*level;
    const spread = (.16*block+.16*wind+.245*cut+.172*poised+.12*draw+.13*level)*(1-.65*walk);
    // During contact the foot goes back by the distance travelled. On
    // the free half of the step it swings forward in a smooth arc.
    const travel=walk*(.306+.074*run)*stride*(1-.18*swing*swing)
    // The faster runner is off both feet for part of each step. Only
    // the middle of the stance has to travel at ground speed.
    const planted=THREE.MathUtils.clamp((walk*.306+.455*run)*(2/PI)*Math.asin(stride),-.39,.39)
    // Track the soles on a slope instead of tilting the whole skeleton.
    // Reject discontinuities across ledges, decks and tunnel ceilings.
    const at=group.position, heading=group.rotation.y, side=flip?-1:1, width=.12+.075*poised+.086*busy+.04*block;
    const lateral=side*across*travel;
    const strideZ=travel*along+spread;
    let low=0;
    if(!stance.solve)for(const leg of limbs){
      const x=at.x+leg.s*(side*(width-lateral)*cos(heading)-strideZ*sin(heading));
      const z=at.z-leg.s*(side*(width-lateral)*sin(heading)+strideZ*cos(heading));
      const h=terrain&&!actor.boat&&!actor.deck&&!actor.travel?.deck?terrain.height(x,z):at.y;
      const valid=terrain&&abs(h-at.y)<.46&&!actor.boat&&!actor.deck&&!actor.travel?.deck;
      const toe=valid?terrain.height(x-.19*sin(heading),z-.19*cos(heading)):h;
      const edge=valid?terrain.height(x+.16*cos(heading),z-.16*sin(heading)):h;
      leg.ground=THREE.MathUtils.damp(leg.ground,valid?THREE.MathUtils.clamp(h-at.y,-.21,.245):0,22,dt);
      leg.ankle=THREE.MathUtils.damp(leg.ankle,THREE.MathUtils.clamp((toe-h)*4,-.39,.47),18,dt);
      leg.tilt=THREE.MathUtils.damp(leg.tilt,THREE.MathUtils.clamp((edge-h)*4,-.28,.28),18,dt);
      low=min(low,leg.ground);
    }
    const lowPose=actor.startled||actor.act==='wake'?1:posture(actor.travel||actor)
    const settle=1-Math.exp(-dt*15)
    duck+=((lowPose?1:0)-duck)*settle
    crawl+=((lowPose===2?1:0)-crawl)*settle
    // Lower the pelvis before solving the legs so the planted foot stays put.
    const residual=previous?Math.exp(-8*(time-bullet.at)):0
    const sink=(1-knee)*((bullet?buckle(bullet,time,1):0)+(previous?buckle(previous,time,residual):0))
    const bad=actor.limp>now&&actor.limpSide?actor.limpSide*side:0
    const hobble=bad?walk*max(0,bad*swing)*min(1,(actor.limp-now)*2):0
    const drop = .853-lowering-.12*grappleWeight-(finishing==='down'?.14*cut:0)+run*(.11*stride*stride-.045)-.39*knee-.135*(wound?.part==='leg'?j:0)-.36*duck - .059*walk*walk*stride*stride - .068*block - .08*busy-.069*poised-.073*stagger-.14*dodge+low*.82-.085*hobble-sink;
    const weight=figure&&!hostile&&!o.player&&!actor.boat&&!actor.deck
      ? .037*(1-min(1,walk*3))*(1-busy)*(1-duck)*Math.tanh(2.6*sin(time*.48+phase+(Number(actorId)||0)*.31)):0
    // Step through the cross-body cut to carry the short edge across the centre.
    const stepIn=fencing&&zone==='left'?.055*cut:0
    hips.position.set(weight-.044*handSide*wind+.093*handSide*cut+.016*walk*swing-.019*wind+.018*cut,drop+.08,-(fencing?.21:.13)*reach-.06*cut+.062*wind+.07*pain-.14*bash-.1*drive-stepIn);
    hips.rotation.set(0,.065*walk*stride,-weight*.95);
    chest.position.y = .14+.0036*breath;
    chest.rotation.set(lean+.009*breath,turn-.17*walk*stride+.019*look,weight*1.55+.033*walk*swing-.06*wind+.18*stagger+.13*pain,'YXZ');
    head.rotation.set(-lean*.76+.026*sin(time*1.64+phase)+.22*pain-.35*stagger+aim,-.84*turn+.085*walk*stride+
      (.115*look+.058*sin(time*.47))*(1-busy-block),-.022*look-.027*walk*swing,'YXZ');

    if(stance.solve){
      const k=stance.weight,coil=(paired?-.58:crush?.24:stab?.31:-handSide)*loaded
      const hipTurn=-blade*.68+back*(coil*.65*(1-swingHip)-.24*swingHip)
      const upper=-blade+back*(coil*1.04*(1-swingChest)-(.49+.16*handSide)*swingChest)
      const shove=driving?.13:0
      const forward=stance.step*(thrusting?.362:.294+shove)
      const offBalance=struck==='knockback'?recoil*.33:struck==='gap'?-.26*recoil:0
      hips.position.x=lerp(hips.position.x,.059*wind-.094*stance.step+.027*handSide+.035*walk*stride,k)
      hips.position.z=lerp(hips.position.z,.057*wind-forward-.104*bash+.13*recoil,k)
      hips.position.y=lerp(hips.position.y,.93-bend-.055*loaded*back-(thrusting?.078:.036)*stance.step-.097*recoil-.06*stance.trip-.13*dodge-.36*duck-.34*knee+low*.72,k)
      hips.rotation.y=lerp(hips.rotation.y,hipTurn+.48*stance.trip-.47*grappleWeight,k)
      chest.rotation.y=lerp(chest.rotation.y,upper-hipTurn+.41*hook-.85*stance.trip-.61*grappleWeight+(struck==='disarm'?.69*recoil:0),k)
      chest.rotation.x+=k*(.06-bend+.055*wind-.07*stance.step+offBalance)
      chest.rotation.z+=k*(.135*coil*(1-swingChest)-.13*handSide*stance.step+.23*stance.trip)
      head.rotation.y=lerp(head.rotation.y,-upper*.78-.28*hook+.21*stance.trip+.32*grappleWeight,k)
      head.rotation.x+=k*(bend-.05+.19*recoil)
    }
    if(drawn||landed){
      const tip=way.lean[0]*drawn+way.lean[1]*landed
      // A straight back stays straight: take the common lean out first.
      chest.rotation.x+=tip-lean*way.upright*min(1,drawn+landed)
      chest.rotation.y*=lerp(1,way.turn,min(1,drawn+landed))
      chest.rotation.z+=way.tilt[0]*drawn+way.tilt[1]*landed
      head.rotation.x-=tip*.7;head.rotation.z-=(way.tilt[0]*drawn+way.tilt[1]*landed)*.6
      hips.position.y+=sunk
    }
    if(figure){
      const people=mesh.material.userData.look?.people
      if(people==='orc'){chest.rotation.x-=.075;head.rotation.x+=.059}
      for(const limb of limbs){
        const reach=people==='orc'?1.085:1
        // Lengthen the segments themselves so a wrist can still turn
        // freely, and both hands solve against the same tool.
        if(reach!==(limb.reach||1)){
          limb.reach=reach
          limb.rest??=[limb.elbow.position.clone(),limb.hand.position.clone()]
          limb.elbow.position.copy(limb.rest[0]).multiplyScalar(reach)
          limb.hand.position.copy(limb.rest[1]).multiplyScalar(reach)
        }
        limb.hand.scale.y=people==='dwarf'?1.19:1
      }
    }
    if(lead){
      head.rotation.y+=lead
      chest.rotation.y+=lead*.27
    }
    if(jolt.x||jolt.z){
      hips.position.x+=.12*jolt.x;hips.position.z+=.15*jolt.z;
      hips.position.y-=.05*min(1,Math.hypot(jolt.x,jolt.z));
      chest.rotation.x+=.95*jolt.z;chest.rotation.z-=.95*jolt.x;chest.rotation.y-=.8*jolt.x;
      head.rotation.x+=.9*(jolt.hz-jolt.z)+.35*jolt.hz;head.rotation.z-=.9*(jolt.hx-jolt.x)+.35*jolt.hx;head.rotation.y-=.5*jolt.hx;
    }
    if(hobble)chest.rotation.z+=bad*.18*hobble
    for (const {s,thigh,calf,foot,arm,elbow,hand,ground,ankle,tilt} of limbs) {
      // Solve a two-link leg from the sole contact. Only the swinging foot
      // lifts. Heel and toe rolls compensate around the ankle pivot.
      const lift = walk*max(0,-s*swing)*(1+.82*run);
      const pitch = lift*(.25*s*stride-.18)+ankle*(1-lift);
      const up = lift*.105 + max(0,-sin(pitch)*.2,sin(pitch)*.08);
      const contact=figure&&s*swing>0&&walk<=1
      const forward = s*(contact?planted*along+spread:strideZ)*(bad===s?.62:1)
      const splay=s*(width-.096-(contact?side*across*planted:lateral))-weight;
      const down = max(.16,drop-up-ground);
      const roll=Math.atan2(splay,down);
      thigh.rotation.z=roll+weight*.95;
      const bend = Math.acos(min(1,sqrt(forward*forward+down*down)/.86));
      const angle = Math.atan2(forward,down);
      thigh.rotation.x = angle+bend;
      calf.rotation.x = -2*bend;
      foot.rotation.set(pitch-angle+bend,-s*.093,tilt*(1-lift)-roll);

      const sway = -s*walk*stride;
      const armed = s<0 && !!o.cape && !unarmed && !(stowed&&alert<.46);
      const ready = s>0 && o.guard && !(stowed&&alert<.46) && !pole;
      let raise = -.105 + .018*breath + sway*(armed ? .19 : .35+.33*run)-.24*run;
      let yaw = s*.035, out = .141 + .036*walk + (mesh.plateRoom||0);
      let flex = ready ? .72 : armed ? .54 : .36+.13*walk+.68*run;
      let wrist = armed ? -.95 : s<0 && !unarmed && !stowed ? -.63 : -.17;
      if (s<0) {
        raise = raise*(1-busy-block) + 1.65*wind+.71*cut+.59*reach+.32*block;
        yaw += .09*wind+.02*cut+.08*reach+(shield ? .16 : -.36)*block;
        out += .34*wind+.03*cut+.085*block;
        flex = flex*(1-busy-block)+1.02*wind+.32*cut+.95*block;
        wrist = wrist*(1-busy-block)-.52*wind-1.45*cut-.63*reach-(shield ? .09 : .35)*block;
      } else {
        raise = raise*(1-busy-block)+.44*wind-.52*cut+.71*block;
        yaw += .2*wind-.28*cut+.23*block;
        out += .14*wind+.27*cut+.042*block;
        flex = flex*(1-busy-block)+.88*wind+.47*cut+(shield ? .73 : 1.25)*block;
      }
      if(hostile){
        if(s<0){
          raise+=.34*poised+(crush?.59:stab?-.83:.18)*wind+.52*reach+.2*cut;
          flex+=.38*poised-.36*reach;
          yaw+=.18*poised+.29*wind-.49*cut-.24*reach;
          out+=.2*poised+.33*wind-.12*cut;
          wrist+=.47*poised+.04*wind+.33*reach+(stab?.41:.06)*cut;
        }else{
          raise+=(shield?.62:.44)*poised;
          yaw+=.15*poised;
          flex+=.53*poised+.37*wind;
          out+=.15*poised;
        }
        raise+=s*.34*pain-.37*stagger;
        out+=.47*stagger+.23*pain;
      }
      if(hasBow){
        const l=s>0;
        raise=lerp(l?.41:.12,l?1.46+aim:1.43+aim,draw)+sway*.12*(1-draw);
        yaw=lerp(.09,l?-.42:1.22,draw);
        out=lerp(.23,l?.17:.11,draw);
        flex=lerp(.52,l?.19:2.31,draw);
        wrist=-.18-.32*draw;
      }
      arm.rotation.set(raise,yaw,s*out,'YZX');
      elbow.rotation.set(flex,s*.08,0,'YXZ');
      hand.rotation.set(wrist,s*(armed ? .115 : .025),s*.065,'YXZ');
    }
    if(gun){
      // Solve both grips on the same gun, then mirror the finished pose.
      const high=level,short=gun==='pistol',{tilt,work}=holds[gun],{fore}=longarm.points,reload=actor.reload,age=now-(hostile?actor.swung:actor.gunAt)
      const recoil=age>=0?1-smoothstep(age,0,.41):0
      // Loading, as it looks from over there: the gun comes up or down for it, and the
      // other hand goes to the belt and back to wherever this kind is fed.
      const load=reload?THREE.MathUtils.clamp((now-reload.start)/(reload.end-reload.start),0,1):0
      loading=THREE.MathUtils.damp(loading,reload?1:0,13,dt)
      const up=max(high,loading),pump=gun==='musket'?loading*max(0,sin(load*PI*5))*smoothstep(load,.4,.5):0
      const fetch=loading*(smoothstep(load,.16,.3)*(1-smoothstep(load,.38,.54)))
      const {barrels,lever,rod}=longarm.parts
      if(barrels)barrels.rotation.x=reload?-.68*smoothstep(load,.08,.2)*(1-smoothstep(load,.72,.8)):0
      if(lever)lever.rotation.x=age>=0?smoothstep(age,.08,.24)*(1-smoothstep(age,.28,.46)):0
      if(rod)rod.position.z=rod.userData.home.z-.5*pump
      const jab=bayonet(actor)?sin(PI*smoothstep(now-(actor.thrustAt??-3),.06,.46)):0
      const rest=(1-high)*(1-loading),pitch=(actor.pitch||0)*high*(1-loading)-(short?.95:.5)*rest+(short?.36:.16)*recoil+loading*work[0]
      if(short)palm.set(lerp(-.27,-.055,up),lerp(.99,1.525,up),lerp(-.2,-.5,up));
      else palm.set(lerp(-.2,-.125,up),lerp(1.1,1.485,up),lerp(-.25,-.3,up));
      palm.y+=.03*recoil-work[1]*loading+.012*walk*swing;palm.z+=(short?.05:.075)*recoil-.24*jab+.06*loading;
      barrel.set((short?.1:.42)*rest+.1*loading,sin(pitch),-cos(pitch)).normalize();
      rise.set(0,1,0).addScaledVector(barrel,-barrel.y).normalize();
      direction.copy(barrel).multiplyScalar(cos(tilt)).addScaledVector(rise,sin(tilt));
      knuckles.copy(barrel).multiplyScalar(sin(tilt)).addScaledVector(rise,-cos(tilt));
      // Where the other hand belongs: round the first one, or under the wood with the palm up.
      if(short)key.set(.024,-.012,-.022);
      else key.copy(barrel).multiplyScalar(lerp(-fore.z,work[2]+.16*pump,loading)).addScaledVector(rise,fore.y+.012);
      reachHand.limit(limbs[0],hips,chest,palm,direction);
      if(!short)reachHand.limit(limbs[1],hips,chest,palm.add(key),direction),palm.sub(key);
      reachHand(limbs[0],hips,chest,palm,direction,1,knuckles);
      palm.add(key);palm.x+=.1*fetch;palm.y-=.34*fetch;palm.z+=.16*fetch;
      if(!short){direction.copy(barrel);direction.x+=.5;knuckles.set(-.85,-.3,-.45);grasp(over,.72);}
      reachHand(limbs[1],hips,chest,palm,direction,short?up:1,knuckles);
      head.rotation.x-=(short?.06:.2)*high*(1-loading)+.3*loading;head.rotation.z+=(short?.05:.24)*high*(1-loading);
    }else if(hasBow){
      for(const limb of limbs){
        const l=limb.s>0;
        palm.set(-.126,l?1.49+.71*sin(aim):1.559,-(l?.694:.081)*cos(aim));
        direction.set(0,.06,-1);
        reachHand(limb,hips,chest,palm,direction,draw);
      }
      string=[true,draw,aim,since<.52||released];
    }else if(fencing&&(hostile||sword||attack||bash||block>.001||paired||clinch||grapple||dual||fists&&(actor.practice||actor.spar))){
      const a=smoothstep(attack,0,.29),pass=THREE.MathUtils.clamp((attack-.31)/.22,0,1),finish=THREE.MathUtils.clamp((attack-.53)/.19,0,1)
      const rest=smoothstep(attack,.68,1),work=a*(1-rest)
      linePose(watchKey,false,zone,0,guardTurn,oldLine,false,false,null,true)
      const low=maul||twoHands
      palm.set(low?-.21:-.36,1.11+.033*breath+.05*walk*stride,low?-.36:-.46)
        .lerp(key.fromArray(watchKey),block)
      direction.set(low?.52:-.33,.68,-.74).lerp(key.fromArray(watchKey,3),block)
      if(attack&&!paired){
        linePose(frameKey,false,zone,.5*(pass+finish),flipAt,visibleLine(actor.fromZone),rip,master,finishing,false,maul||tool==='maul')
        palm.lerp(key.fromArray(frameKey),work)
        direction.lerp(key.fromArray(frameKey,3),work)
        if(low&&!((maul||tool==='maul')&&crush)){
          // The guiding palm needs room between the head and the rear hand.
          palm.x*=.76;palm.z+=(maul&&!rip?.292:.17)*work
        }
        // A return crosses the chest with a bent elbow. The thrust's
        // extra reach comes from the step already taken in the world.
        if(hostile||close)palm.z+=work*(rip?(maul?.038:.064):stab&&!stabLeft?.088:0)
        // An archer's knife comes up across the chest before it goes out, where one can see it.
        if(close&&stab){
          const show=a*(1-pass);
          palm.lerp(key.set(-.38,1.34,-.34),show);
          direction.lerp(key.set(.76,.61,-.32),show);
        }
        if(actor.move==='pair'){
          palm.y-=.26*wind+.17*cut;direction.y-=.51*wind;
        }
        if(fake){
          palm.lerp(key.set(-.16,1.37,-.63),fake);
          direction.lerp(key.set(.1,.17,-1),fake);
        }
        if(shove){
          palm.lerp(key.set(-.39,1.06+.17*wind,-.39+.26*cut),work);
          direction.lerp(key.set(-.76,.47,-.39),work);
        }
        if(stabLeft){
          palm.set(-.37,1.1+.22*wind,-.46+.38*cut);
          direction.set(-.54,.48,-.68);
        }
      }
      if(!fists&&!paired&&!finishing&&(drawn||landed)){
        // The shift of the hand goes with the trunk that carries it.
        palm.x+=way.wind[0]*drawn+way.blow[0]*landed
        palm.y+=way.wind[1]*drawn+way.blow[1]*landed+sunk*.7
        palm.z+=way.wind[2]*drawn+way.blow[2]*landed
        direction.normalize()
        direction.x+=way.aimWind[0]*drawn+way.aimBlow[0]*landed
        direction.y+=way.aimWind[1]*drawn+way.aimBlow[1]*landed
        direction.z+=way.aimWind[2]*drawn+way.aimBlow[2]*landed
        direction.normalize()
      }
      if(fists){
        const press=clinch?sin(PI*smoothstep(now-actor.clinchAt,0,.48)):grappleWeight
        for(const limb of limbs){
          const s=limb.s,punch=(zone==='left'?s>0:s<0)?work:0
          grasp(s*over,press?.45:1)
          palm.set(s*(.245-.093*block-.20*punch*pass),1.32+.13*block-lowering+.15*punch*wind,-.34-.13*block)
          palm.x+=.13*handSide*block+.18*grappleWeight
          palm.z+=.14*punch*wind-.46*punch*pass-.35*max(press,bash)
          direction.set(.14*s,.11,-1);knuckles.set(s*.84,-.28,-.2)
          reachHand(limb,hips,chest,palm,direction,1,knuckles)
        }
      }else{
      if(struck==='disarm'){
        palm.lerp(key.set(-.54,1.67,.03),recoil)
        direction.lerp(key.set(-.61,.74,.31),recoil)
        grasp(-over,1-recoil)
      }
      if(bash&&!fists){
        palm.lerp(key.set(-.17,1.29,-.72),bash)
        direction.lerp(key.set(.95,.26,-.16),bash)
      }
      palm.lerp(key.set(-.54,.88,.13),stagger*.94*(struck?1-recoil:1));
      direction.lerp(key.set(-.51,-.8,-.4),stagger);
      palm.x-=pain*.13-.5*jolt.x;palm.z+=pain*.12+.5*jolt.z;palm.y-=.16*jolt.ache;
      const braced=hostile?alert:1;
      reachHand(limbs[0],hips,chest,palm,direction,braced);
      if(maul||twoHands||needsBoth(carries)){
        // A foe has no tool, only the arm he carries, and grips it the same way.
        const arm=o.player?tool:carries
        palm.addScaledVector(direction,arm==='greatsword'?-.164:arm==='spear'?.34:.215-.07*work);
        reachHand(limbs[1],hips,chest,palm,direction,braced*(1-stagger));
      }else if(o.captain&&crush&&attack){
        // Slide the second gauntlet up to the long grip just below the
        // sword hand. Release it as the point comes back to guard.
        palm.addScaledVector(direction,-.098);
        reachHand(limbs[1],hips,chest,palm,direction,a*(1-rest));
      }
      if(!shield&&!buckler?.visible&&!dual&&!twoHands&&!maul&&!needsBoth(carries)&&!(o.captain&&crush&&attack)){
        const brace=crush&&!reaping&&!way.off||finishing==='gap'||finishing==='disarm'
        if(brace){
          palm.addScaledVector(direction,finishing==='gap'?.292:finishing==='disarm'?.115:-.094)
          palm.lerp(key.set(.229,1.2+elbowHeight,-.43),1-work)
          direction.lerp(key.set(-.47,.21,-.8),1-work)
          reachHand(limbs[1],hips,chest,palm,direction,braced)
          grasp(over,work)
        }else{
          // Free hand protects the chest at rest. A cutthroat carries a
          // short blade here, driving it forward while the main arm recoils.
          palm.set(.229,1.2+.031*breath,.19*walk*stride-.43);
          direction.set(-.47,.21,-.8);
          palm.y+=elbowHeight
          if(stab)palm.lerp(key.set(.33,1.29+elbowHeight,-.34),wind)
          else if(handSide>0)palm.lerp(key.set(.53,1.04+elbowHeight,-.52),wind)
          else palm.lerp(key.set(.394,1.19+elbowHeight,-.39),wind)
          if(block)palm.lerp(key.set(.115,1.22+elbowHeight,-.32),block)
          if(stabLeft){
            palm.lerp(key.set(.43,1.07,-.23),wind)
              .lerp(key.set(.05,1.16,-.77),pass*(1-rest));
            direction.lerp(key.set(-.08,.04,-1),a*(1-rest));
          }else{
            if(struck==='gap')palm.lerp(key.set(-.05,1.13,-.256),recoil)
            else if(driving)palm.lerp(key.set(.06,1.29,-.85),cut)
            else if(reaping)palm.lerp(key.set(.06,1.52,-.7),cut)
            else if(stab)palm.lerp(key.set(.55,1.02,.38),cut)
            else if(handSide<0)palm.lerp(key.set(.56,1.03,.19),cut)
            else palm.lerp(key.set(.149,1.29,-.3),cut)
            direction.lerp(key.set(.32,-.31,-.94),cut);
          }
          if(shove&&attack){
            const push=pass*work
            palm.lerp(key.set(.23-.15*push,1.23+.12*push,-.29-.47*push),work)
            direction.lerp(key.set(.12,.08,-1),work)
          }
          if(struck==='knockback')palm.lerp(key.set(.6,1.46,.16),recoil)
          // The free hand is where each people keeps it, on guard and in the blow.
          if(way.off&&!finishing&&!struck&&!stabLeft&&!shove){
            const out=max(min(1,drawn+landed),.8*(1-block))
            palm.lerp(key.set(...way.off),out);palm.y+=sunk*.7*out
            direction.lerp(key.set(.5,way.off[1]>1.4?.5:way.off[2]>0?-.8:0,-.6),out)
          }
          palm.lerp(key.set(.37,.86,.12),stagger*(struck?1-recoil:1));
          direction.lerp(key.set(.65,-.57,-.24),stagger);
          reachHand(limbs[1],hips,chest,palm,direction,braced);
        }
      }
      if(dual){
        const stab=paired?work*pass:0
        palm.set(.34-.33*stab,1.12+.24*stab+.07*block,-.36-.47*stab)
        direction.set(.36*(1-stab),.74*(1-stab),-.68-.32*stab)
        reachHand(limbs[1],hips,chest,palm,direction,1)
      }else if(buckler?.visible){
        palm.set(.39-.23*block,1.04+.23*block+.11*bash,-.33-.17*block-.31*bash);
        palm.x-=.19*block*handSide;palm.y+=block*(crush?.26:stab?-.25:0)
        palm.z-=.24*bash
        direction.set(.36-.42*block,0,-1);
        reachHand(limbs[1],hips,chest,palm,direction,1);
      }
      if(shield){
        const recoil=1-smoothstep(now-(actor.braced??-5),-.18,.08);
        palm.set(.36-.31*block,1.08+.18*block,-.32-.24*block+.12*recoil);
        palm.x-=.19*block*handSide;palm.y+=block*(crush?.26:stab?-.25:0)
        palm.z-=.24*bash
        direction.set(.47-.42*block,0,-1);
        reachHand(limbs[1],hips,chest,palm,direction,braced);
        shield.rotation.set(.04,-.52*(1-block),.09);
      }
      // The shield rim or free palm leads a shove. Keep the sword out wide.
      if((shove&&attack&&(shield||buckler?.visible||maul||needsBoth(carries)))||(bash&&!buckler?.visible&&!twoHands)){
        const push=shove?pass*(1-rest):bash;
        palm.set(.23-.15*push,1.23+.12*push,-.29-.47*push);
        direction.set(.12,.08,-1);
        reachHand(limbs[1],hips,chest,palm,direction,shove?a*(1-rest):bash);
      }
      }
    }else if(o.player&&held){
      // Companion tools have the same working end and grips as the view
      // models. Solve the other hand on the moving spinner in tool space.
      const pitch=THREE.MathUtils.clamp(actor.travel?.pitch??actor.pitch??0,-1.26,.77);
      const crank=tool==='drill',spade=tool==='shovel';
      if(tool==='lantern'||tool==='grain'){
        palm.set(-.39,1.19+.24*busy,-.39-.13*busy);
        direction.set(.05,.05*sin(step)*walk,-1);
      }else if(crank||spade||long){
        const stroke=crank?smoothstep(attack,0,.31)*(1-smoothstep(attack,.72,1)):cut;
        const angle=lerp(crank?-.16:spade?-.72:.36,spade?min(-1.02,pitch):pitch,stroke);
        palm.set(-.061-.07*wind,(spade?.96-.18*stroke:1.24)+.13*wind+.23*sin(pitch)*stroke,-.29-.12*stroke);
        direction.set(.08,sin(angle),-cos(angle));
        held.rotation.z=crank?tau*smoothstep(attack,.085,.864):0;
      }else{
        // On the page of what one carries it is held broadside, to be looked at.
        held.rotation.z=PI+(actor.shown?1.3:0);
        palm.set(-.33+.09*cut,1.03+.52*wind+.26*reach+.21*sin(pitch)*cut,-.28-.42*cut+.15*wind);
        direction.set(-.14,.46, -.65);
        direction.lerp(key.set(-.3,1,.39),wind);
        direction.lerp(key.set(.22,sin(pitch-.24),-cos(pitch-.24)),cut);
      }
      palm.y+=.021*breath+.066*walk*stride;
      if(crank||spade||long){
        toolRotation.setFromUnitVectors(forwardAxis,direction.normalize()).multiply(held.quaternion);
        key.set(crank?.12:0,0,long?(tool==='spear'?-.395:-.272):crank?-.175:-.33+.04*cut).applyQuaternion(toolRotation);
        // The haft is rigid. Project its two grips into both reach spheres
        // before rotating either arm so the far hand never drops the tool.
        for(let i=0;i<3;i++){
          reachHand.limit(limbs[0],hips,chest,palm,direction);
          reachHand.limit(limbs[1],hips,chest,palm.add(key),direction);
          palm.sub(key);
        }
        reachHand(limbs[0],hips,chest,palm,direction,1);
        palm.add(key);
        reachHand(limbs[1],hips,chest,palm,direction,1);
      }else reachHand(limbs[0],hips,chest,palm,direction,1);
    }
    if(stowed&&alert<1){
      // One hand lies on the hilt. When there is trouble the other crosses to it.
      const off=1-smoothstep(alert,.1,.5), draw=sin(PI*alert);
      palm.set(.2,1.035+drop-.853+.006*breath,-.2-.02*walk*stride);direction.set(-.22,-.42,-.88);
      reachHand(limbs[1],hips,chest,palm,direction,off*.94);
      if(draw>.01){palm.set(.13,1.06+drop-.853,-.25);direction.set(.5,-.35,-.8);reachHand(limbs[0],hips,chest,palm,direction,draw*draw);}
    }
    if(actor.shown&&buckler?.visible){
      palm.set(.25,1.08+.006*breath,-.33);direction.set(.16,0,-1);
      reachHand(limbs[1],hips,chest,palm,direction,1);
    }
    if(pole){
      // Butt on the stones while standing, on the shoulder while walking, and
      // level at whoever is waving a sword about.
      const march=smoothstep(walk,.12,.5)*(1-block), sway=.012*walk*swing;
      palm.set(lerp(-.345,-.185,march),lerp(1.2,1.1,march)+.02*walk*stride*stride,lerp(-.225,-.29,march));
      direction.set(lerp(.0,-.045,march)+sway,1-.12*march,lerp(-.05,.55,march));
      palm.lerp(key.set(-.29,1.0,-.1),block);direction.lerp(key.set(.16,.16,-1),block);
      weapon.position.z=-.62*march-.1*block;
      weapon.position.y=-.07;
      reachHand(limbs[0],hips,chest,palm,direction,1);
      if(block>.01){direction.normalize();palm.addScaledVector(direction,.44);reachHand(limbs[1],hips,chest,palm,direction,block);}
    }
    // Here, so that a ball's kick goes on top and is never slowed.
    ease(time)
    for(let hit=bullet;hit;hit=hit===bullet?previous:null)bendShot(hit,heading,side,hit===bullet?1:residual)
    if(wound&&(j||knee)){
      const {part,x,z,side}=wound,a=group.rotation.y;
      const roll=(x*cos(a)-z*sin(a))*j,push=(x*sin(a)+z*cos(a))*j;
      chest.rotation.x+=.34*push-.79*knee;chest.rotation.z-=.34*roll+.12*knee*side;
      head.rotation.x+=(part==='head'?.71:.14)*push-.36*knee;
      head.rotation.y+=side*j*(part==='head'?.52:.13);
      const hurt=limbs[(wound.ball&&flip?-side:side)<0?0:1];
      if(part==='arm'){hurt.arm.rotation.z+=side*.84*j;hurt.elbow.rotation.x+=.66*j;}
      if(part==='leg'){hurt.thigh.rotation.x+=.47*j;hurt.calf.rotation.x-=.82*j;}
      if(knee){
        hurt.thigh.rotation.x=lerp(hurt.thigh.rotation.x,.14,knee);
        hurt.calf.rotation.x=lerp(hurt.calf.rotation.x,-1.61,knee);
        hurt.foot.rotation.x=lerp(hurt.foot.rotation.x,-.98,knee);
        palm.set(.14*side,drop+(part==='leg'?.11:.41),-.42);
        reachHand(limbs[1],hips,chest,palm,direction.set(-.7,.1,-.3),knee);
      }
    }
    if(duck>.001){
      hips.position.z+=.12*duck
      chest.rotation.x-=.36*duck
      head.rotation.x+=.29*duck
      if(crawl>.001){
        // Face down, alternately drawing each knee and the opposite elbow up.
        const mix=(angle,x)=>lerp(angle,x,crawl)
        hips.position.y=mix(hips.position.y,.19)
        hips.rotation.x=-1.52*crawl
        chest.rotation.x=mix(chest.rotation.x,.09)
        head.rotation.x=mix(head.rotation.x,1.12+aim*.5)
        for(const {s,thigh,calf,foot,arm,elbow} of limbs){
          const reach=.5+.5*s*swing*walk
          thigh.rotation.set(mix(thigh.rotation.x,.26+.17*reach),0,mix(thigh.rotation.z,s*(.2+.4*reach)))
          calf.rotation.x=mix(calf.rotation.x,-.43-.54*reach)
          foot.rotation.x=mix(foot.rotation.x,-.74)
          arm.rotation.set(mix(arm.rotation.x,2.08+.41*reach),0,mix(arm.rotation.z,s*.77))
          elbow.rotation.x=mix(elbow.rotation.x,1.32-.55*reach)
        }
      }
    }
    if (mantle) {
      mantle.rotation.set(-.08-.21*walk-.11*cut+.035*sin(time*2.7+phase),
        .13*walk*sin(step-.8)-turn*.38,.055*walk*stride+.021*look);
      hem.rotation.set(.018+.08*walk*sin(step-1.4)+.044*sin(time*2.7+phase-1.1),
        .1*walk*cos(step-1.2)-.24*turn,.073*sin(time*2+phase)-.07*walk*stride);
    }
  }
  update();
  // Posed once to be built. That is not somebody who has been watched.
  jar.seen=-9
  group.updateMatrixWorld(true);
  // Whoever stands on a deck is carried along with the ship. The ground under
  // a walker stays where it is, and so does the foot that is on it.
  if(!aboard)carry(group,.5,2.05,.52,.12);
  // Put one hand on something, in the figure's own frame, after update().
  const hold=(s,at,way,w=1,fingers)=>reachHand(limbs[s<0?0:1],hips,chest,at,way,w,fingers);
  // Seen from inside, an arm may have to be longer than it looks from outside.
  const lengthen=most=>{for(const l of limbs)l.give=most};
  if(maul)lengthen(1.09);
  // Both ends of the edge that is doing the work, for the light it leaves.
  const edge=(a,b)=>{
    const m=armament();
    if(!m?.parent||!m.visible)return false;
    // Forged weapons have separate wood and metal meshes in grip space.
    let end=0;
    for(const part of m.geometry?[m]:m.children){
      const geo=part.geometry;
      if(!geo)continue;
      geo.boundingBox??geo.computeBoundingBox();
      end=min(end,geo.boundingBox.min.z);
    }
    if(!end)return false;
    m.updateWorldMatrix(true,false);
    m.localToWorld(a.set(0,0,end*.34));m.localToWorld(b.set(0,0,end*.98));
    return true;
  };
  // The hand that is doing the cutting: a cutthroat follows up with the other one.
  const armament=()=>o.player?held:o.archer||o.bandit&&posed==='knife'?knife:weapon;
  // Drivers have to put their hands on the wheel first. Add the same
  // impulse as a fighter after the last of the working poses.
  group.takeShot=(hit,age,heading)=>{
    hips.position.y-=buckle(hit,age,1)
    bendShot(hit,heading,flip?-1:1,1)
  }
  group.clearanceBones=bones;group.shotBones=bones;
  return {group,update,grasp,fittings,mirror:turnOver,hold,lengthen,figure,struck,edge,bones,beat:v=>{cycle=v;measured=true},get weapon(){return armament()},speak:bones.lids?speak:null};
}
