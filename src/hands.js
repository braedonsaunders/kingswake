import {linePose,lead} from './bladeMotion.js'
import {canGuard,offhand as secondWeapon} from '../shared/duel.js'
import {rankOf} from '../shared/orders.js'
import {fitted} from './webgpu/bowyer.js'
import {spellHands} from './spellHands.js'
import {focusIn} from './spellPose.js'
import {tierOf} from '../shared/ladder.js'
import {finishGear} from './tierSurface.js'
import {edgeContact,heldStroke} from './edgeFeel.js'
import {impactTime,swingTime} from '../shared/reach.js'
import {tuckSleeve,sleeveDrop} from './ownSleeves.js';
import {followThrough,tip as workingEnd} from './followThrough.js'
import {smear} from './smear.js'
import {twoHands,arms,melee,trap,isThrown,isAmmo} from '../shared/weapons.js'
import {shieldOut,wornOf} from '../shared/armour.js'
import {weaponHand,poseWeapon} from './armsHands.js'
import {showFind,showBite,binding} from './foundGear.js'
import {dressArm} from './cuffs.js'
import {fitting} from './people.js'
const carried=k=>Object.hasOwn(arms,k)||isThrown(k)
import {isGun} from '../shared/arms.js'
import {firearm} from './firearms.js'
import {makeGunView} from './gunView.js'
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { chainWindow } from '../shared/combat.js';
import {single,stain} from './props.js';
import { skin } from './surfaces.js';

// View space in decimetres. Every implement shares the same palm centre and
// handle diameter. Local +Y runs up the haft, -X is the working edge.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const {sin,cos,PI,max,min}=Math;
const TAU = 2 * PI;
const mix = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;
const up = V(0, 1, 0);
const steel = 0x74787a, iron = 0x44464a, bright = 0xc4c6c2, black = 0x242426;
const gold = 0x8f6d40, gilt = 0xa98855, bronze = 0x6f5138;
const hide = 0x573a2a, edge = 0x80593c, dark = 0x2c1e18, cord = 0xbfa57c;
const ash = 0x9c7550, oak = 0x6a4731;

// What is still made here (the bow, the brace, straps and plates) takes its
// grain from the same scans as the world. The colours come from the parts.
function surfaces() {
  const real = (name, unit, roughness, metalness, bump, own = 0) => skin(new THREE.MeshStandardMaterial({
    vertexColors: true, roughness, metalness, side: THREE.DoubleSide,
  }), name, { unit, tone: [.8, .8, .8], own, bump, rough: roughness });
  return {
    leather: real('leather', 2.6, .9, 0, 1, .8),
    wood: real('timber', [7, 3.4], .8, 0, .8, .5),
    metal: real('iron', 3, .62, .5, .7),
    wool: real('hessian', 1.6, 1, 0, .6),
    ember: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }),
  };
}

// Bake rigid details (including thread and rivets) into one indexed mesh per
// surface per moving part. Stationary tools incur no per-frame geometry work.
class Part {
  constructor(materials) {
    this.materials = materials;
    this.batches = {};
  }
  add(type, geo, tint, matrix) {
    if (matrix) geo.applyMatrix4(matrix);
    const batch = this.batches[type] ??= { p: [], n: [], uv: [], c: [], ix: [] };
    const { position, normal, uv, color } = geo.attributes;
    const start = batch.p.length / 3;
    const rgb = new THREE.Color(tint);
    for (let i = 0; i < position.count; i++) {
      batch.p.push(position.getX(i), position.getY(i), position.getZ(i));
      batch.n.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      batch.uv.push(uv.getX(i), uv.getY(i));
      if (color) rgb.fromBufferAttribute(color, i);
      batch.c.push(rgb.r, rgb.g, rgb.b);
    }
    const count = geo.index ? geo.index.count : position.count;
    for (let i = 0; i < count; i++) batch.ix.push(start + (geo.index ? geo.index.getX(i) : i));
  }
  build() {
    const group = new THREE.Group();
    for (const [type, b] of Object.entries(this.batches)) {
      const g = new THREE.BufferGeometry();
      for (const [name, values] of [['position', b.p], ['normal', b.n], ['uv', b.uv], ['color', b.c]])
        g.setAttribute(name, new THREE.Float32BufferAttribute(values, name === 'uv' ? 2 : 3));
      g.setIndex(b.ix);
      group.add(new THREE.Mesh(g, this.materials[type]));
    }
    return group;
  }
}

function grid(part, mat, cols, rows, point, wrap = false, matrix) {
  const g = new THREE.BufferGeometry(), p = [], c = [], uv = [], index = [];
  const col = new THREE.Color();
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const [x, y, z, color, u, v, shade = 1] = point(i / cols, j / rows, i, j);
      p.push(x, y, z);
      col.setHex(color).multiplyScalar(shade);
      c.push(col.r, col.g, col.b);
      uv.push(u, v);
      if (i && j) {
        const d = j * (cols + 1) + i;
        index.push(d - cols - 2, d - 1, d, d, d - cols - 1, d - cols - 2);
      }
    }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  if (wrap) {
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i += cols + 1) {
      const avg = V().fromBufferAttribute(n, i).add(V().fromBufferAttribute(n, i + cols)).normalize();
      n.setXYZ(i, avg.x, avg.y, avg.z);
      n.setXYZ(i + cols, avg.x, avg.y, avg.z);
    }
  }
  part.add(mat, g, undefined, matrix);
}

function ball(part, mat, color, x, y, z, w, h = w, d = w, rot = 0) {
  const g = new THREE.SphereGeometry(1, w < .06 ? 8 : 16, w < .06 ? 5 : 10);
  g.scale(w, h, d).rotateZ(rot).translate(x, y, z);
  part.add(mat, g, color);
}
function block(part, mat, color, x, y, z, w, h, d, bevel, rot = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 1, bevel);
  g.rotateZ(rot).translate(x, y, z);
  part.add(mat, g, color);
}
function line(part, mat, color, points, radius, steps = 0, sides = 6) {
  const pts = points.map(p => V(...p));
  const path = pts.length === 2 ? new THREE.LineCurve3(...pts) : new THREE.CatmullRomCurve3(pts);
  part.add(mat, new THREE.TubeGeometry(path, steps || (pts.length === 2 ? 1 : pts.length * 3), radius, sides), color);
}

// A profile row is [height, radius X, tint, radius Z, offset X, offset Z].
// Shaped hems, pressed folds and the non-circular eye of an axe all use this.
function lathe(part, mat, rows, segments = 24, deform, matrix) {
  const span = max(...rows.map(r => r[1])) * TAU;
  grid(part, mat, segments, rows.length - 1, (u, v, i, j) => {
    const [y, r, color, d = r, x = 0, z = 0] = rows[j];
    const a = TAU * u, [dr, dy, shade] = deform ? deform(a, y, j) : [0, 0, 1];
    return [x + (r + dr) * cos(a), y + dy, z + (d + dr) * sin(a), color,
      u * (mat === 'wood' ? 1 : span * .72), y * (mat === 'wood' ? .32 : .72), shade];
  }, true, matrix);
}
function band(p, mat, y, h, r, color, rim, d = r, x = 0, z = 0, matrix) {
  const b = y - h / 2, t = y + h / 2, e = min(h * .22, r * .1, .028);
  lathe(p, mat, [
    [b, 0, color], [b, r - e, color], [b + e, r, rim],
    [b + e * 1.6, r, color], [t - e * 1.6, r, color], [t - e, r, rim],
    [t, r - e, rim], [t, 0, color],
  ].map(([a, w, c]) => [a, w, c, w * d / r, x, z]), r < .1 ? 12 : 24, null, matrix);
}
function rivet(p, x, y, z, r, color = gold) {
  ball(p, 'metal', black, x, y, z, r * 1.21, r * 1.21, r * .43);
  ball(p, 'metal', color, x, y, z + r * .22, r, r, r * .56);
}

// Gloves and sleeves are models out of the prop library, in metres, all of
// them right hands. A closed hand holds a haft along +y. An open one points
// at -z with its thumb up, like the drawn hands these poses were made for.
const gloves = {
  grip: ['glove', 10, [0, 0, 0], .5], open: ['gloveopen', 9, [.04, .02, -.32], .1],
  swim: ['gloveswim', 9, [.04, .02, -.32], .1], hook: ['glovehook', 9, [.42, -.2, .1], .1],
};
// Where the forearm enters each glove, in that glove's own frame.
export const heels = { grip: V(.02, -.8, .27), open: V(.13, -.03, .62), swim: V(.13, -.03, .62), hook: V(.52, -.25, 1.02) };
function glove(pose) {
  const g = new THREE.Group(), [name, scale, at, yaw] = gloves[pose], m = single(name, { close: true, own: 'hide' });
  m.scale.setScalar(scale);
  m.position.set(...at);
  g.add(m);
  g.userData.yaw = yaw;
  return g;
}
function sleeve() {
  const g = new THREE.Group(), m = single('sleeve', { close: true, own: true });
  m.scale.setScalar(10);
  g.add(m);
  g.userData.quilt = m;
  return g;
}
// A tool from the library, gripped at 'at' (metres up its own haft), turned
// so that its working edge faces -x.
function held(name, at, turn = [0, 0, 0], scale = 10) {
  const g = new THREE.Group(), m = single(name, { close: true, lit: name === 'shiplamp' });
  m.scale.setScalar(scale);
  m.rotation.set(...turn, 'YXZ');
  m.position.set(-at[0], -at[1], -at[2]).multiplyScalar(scale).applyEuler(m.rotation);
  g.add(m);
  return g;
}

function winding(p, y, count, r, step, color = hide, rim = edge) {
  const rows = [[y, r * .93, dark]];
  for (let i = 0; i < count; i++) {
    const b = y + i * step;
    rows.push([b,r*.97,dark],[b+.15*step,r,rim],[b+.4*step,r,color],
      [b+.9*step,r*.993,color],[b+step,r*.97,dark]);
  }
  rows.push([y+step*count,r*.92,dark]);
  lathe(p,'leather',rows,24,(a,h) => [
    .003*cos(a*3+h*10), step*(.22*sin(a+h*2)+.06*cos(a*2-h*3)), .95+.08*sin(a*5-h*3),
  ]);
}

function axe() {
  return { head: held('axe', [0, .185, -.088], [0, -PI/2, 0], 8.6) };
}
function hammer() { return { head: held('hammer', [0, .075, 0], [0, 0, 0], 13) } }
function pick() { return { head: held('pick', [-.004, .56, 0], [0, PI, 0], 7.4) } }
// Grip just under the crosspiece so the butt clears the sleeve on the thrust.
function shovel() { return { head: held('spade', [0, .988, .004], [0, 0, PI], 6.3) } }
// Plain steel first; the smith's own blade once it has been earned.
function sword(p,mats,tier){
  const cut=k=>{
    const m=weaponHand(k,tier)
    m.rotation.set(Math.PI/2,1.67,0,'YXZ');m.scale.setScalar(10)
    return m
  }
  return {blade:cut('sword'),inlay:cut('steel')}
}

function drill(p) {
  band(p,'wood',-.12,1.581,.166,ash,oak);
  winding(p,-.805,13,.179,.109);
  for (const y of [-.878,.617]) band(p,'metal',y,.115,.21,bronze,gilt);
  // Traditional offset brace, with a turned hardwood spinner and a spiral bit.
  line(p,'metal',steel,[[0,.6,0],[0,.761,0],[-.07,.839,0],[-.791,.886,0],
    [-.928,.997,0],[-.928,1.982,0],[-.848,2.071,0],[-.125,2.139,0],[0,2.264,0],[0,2.549,0]],.096,44,12);
  lathe(p,'wood',[[1.03,.127,oak],[1.167,.156,ash],[1.412,.177,ash],
    [1.65,.176,ash],[1.923,.128,oak]].map(([y,r,c])=>[y,r,c,r,-.928]));
  for (const y of [1.052,1.921]) band(p,'metal',y,.076,.162,bronze,gilt,.162,-.928);
  band(p,'metal',2.452,.465,.227,iron,steel);
  for (const y of [2.292,2.598]) band(p,'metal',y,.081,.239,gold,gilt);
  rivet(p,0,2.451,.222,.069);
  lathe(p,'metal',[[2.664,.113,steel],[4.24,.09,iron],[4.338,.141,bright],[4.609,0,steel]],12);
  const profile = [[.088,-.098,iron],[.216,-.029,steel],[.259,-.012,bright],
    [.26,.011,bright],[.225,.025,steel],[.087,.104,iron]];
  grid(p,'metal',profile.length-1,124,(u,v,i) => {
    const [r,y,c] = profile[i], a = 9*PI*v;
    const w = r*(.32+.68*smooth(v,0,.084))*(1-.68*smooth(v,.92,1));
    return [w*cos(a),2.722+1.605*v+y,w*sin(a),c,u*.35,v*6];
  });
}

function bow(p, mats) {
  // Keep the original wound leather, cast shelf and its inset brass lip.
  winding(p,-.659,12,.18,.108)
  block(p,'metal',bronze,0,.551,-.187,.25,.093,.231,.042)
  const arrow = new Part(mats);
  line(arrow,'wood',ash,[[-5.45,0,0],[.021,0,0]],.036,1,10);
  const m = new THREE.Matrix4().makeRotationZ(PI/2);
  lathe(arrow,'metal',[[5.38,.053,bronze],[5.51,.061,iron],[5.55,.153,bright,.046],[5.97,0,steel,0]],6,null,m);
  const feather = [[-.872,.028],[-.612,.099],[-.35,.121],[-.154,.128],[-.239,.03]];
  for (const s of [-1,1]) {
    grid(arrow,'wool',feather.length-1,1,(u,v,i) => {
      const [x,height] = feather[i];
      return [x,s*mix(.026,height,v),.024*s*v,s>0?cord:0x98311e,u,v*.21];
    });
  }
  line(arrow,'wool',cord,[[-.263,0,0],[-.055,0,0]],.045);
  const string = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
    V(1.022,-4.707,0), V(1.022,.552,.188), V(1.022,4.707,0),
  ]), new THREE.LineBasicMaterial({color:0xead4a2}));
  string.frustumCulled = false;
  return { arrow: arrow.build(), string };
}

function lantern(p, mats) {
  band(p,'wood',0,1.49,.169,oak,ash);
  winding(p,-.61,11,.181,.113);
  for (const y of [-.71,.71]) band(p,'metal',y,.182,.216,bronze,gilt);
  ball(p,'metal',bronze,0,-.801,0,.133,.15,.133);
  line(p,'metal',iron,[[0,.77,0],[-.025,.99,0],[-.182,1.117,0],[-1.036,1.117,0],
    [-1.29,1.027,0],[-1.345,.839,0]],.067,28,10);
  ball(p,'metal',gold,-1.345,.846,0,.131,.137,.125);
  const body = new THREE.Group();
  body.add(held('shiplamp', [0, .492, 0], [0, .5, 0], 6.6));
  body.position.set(-1.345,.8,0);
  return { body };
}

function grain() {
  return { body: held('grain', [0, .04, -.02], [.55, .45, -.14], 2.25) };
}

const tools = { hands(){}, axe, hammer, shovel, pick, sword, drill, lantern, grain, bow };
const heavy = new Set(['axe','hammer','shovel','pick','drill']);
// A drawn arm waits low and to the right, point up and away, so the man in
// front is never behind it: [right, down, pitch, yaw] from its carried pose.
const aside = {shortsword:[.35,-.3,0,-.16], longsword:[.55,-.45,-.06,-.42], greatsword:[.7,-.6,-.04,-.62],
  waraxe:[.75,-1.25,-.46,-.34], boardingaxe:[.5,-.6,-.22,-.28], maul:[.75,-.7,-.34,-.4],
  spear:[.5,-.45,.05,-.34], staff:[.5,-.45,.08,-.28], knife:[.25,-.25,0,-.1]};
const facing = { hands:0, axe:-.81, hammer:-.86, shovel:-.69, pick:-.723, sword:-.67,
  drill:-.76, lantern:-.55, grain:-.28, bow:-1.321 };
// Wrist travel to put each tool's working edge near the sight at 45%.
// The downturned pick reaches much further past the wrist than the hammer.
const contact = {
  hands:[0,0],
  axe:[.56,-.043], hammer:[.53,.016], pick:[.364,-.145], sword:[.712,-.19],
  shovel:[.894,.193], drill:[.908,.19], bow:[0,0], lantern:[0,0], grain:[0,0],
};

// The back of the shield faces its bearer.
function buckler() {
  const g = new THREE.Group();
  g.add(held('shield', [0, .8, 0], [0, PI, 0], 5.4));
  g.position.z = -.5;
  return g;
}

function armor(mats) {
  const p=new Part(mats);
  for(let i=0;i<3;i++) {
    const a=.62+.3*i,r=.5+i*.036;
    lathe(p,'metal',[[a,r-.03,iron],[a+.04,r,bright],[a+.096,r+.008,steel],
      [a+.28,r+.046,iron],[a+.365,r+.051,steel],[a+.391,r+.051,black]],24,
      t=>[.01*cos(8*t),-.116*sin(t),.79+.19*cos(t*8)]);
    rivet(p,0,a+.107,r+.038,.04,bronze);
    band(p,'metal',a+.011,.03,r+.022,bronze,gold);
  }
  return p.build();
}

// Our own edge, from two thirds out to the point. See smear.js.
function bladeWake(scene) {
  const trace=smear(scene),a=V(),b=V();
  return (dt,grip,strength,model,key,light)=>{
    if(strength<=.001){trace.step(dt,null,null,0,light);return}
    const end=workingEnd(model,model.inlay?.visible?'steel':key);
    a.copy(end).multiplyScalar(.67).applyQuaternion(model.group.quaternion).applyQuaternion(grip.quaternion).add(grip.position);
    b.copy(end).applyQuaternion(model.group.quaternion).applyQuaternion(grip.quaternion).add(grip.position);
    trace.step(dt,a,b,strength,light);
  };
}

function assemble(kind,mats,tier=1) {
  if(carried(kind)){
    const group=weaponHand(kind,tier);group.scale.setScalar(trap(kind)?3.4:10);
    return {group};
  }
  if(isGun(kind))return {group:new THREE.Group()};
  if(kind==='hands')return {group:new THREE.Group()};
  const p = new Part(mats);
  const parts = tools[kind](p, mats,tier);
  const group = p.build();
  if(kind==='bow'){
    group.add(fitted('bow',tier,true));
    parts.arrow.position.set(1.022,.607,-.218);
    parts.string.geometry.attributes.position.setXYZ(1,1.022,.607,-.218);
  }
  if(parts)group.add(...Object.values(parts));
  return { group, ...parts };
}

// Inspection and inventory previews use the same bindings, tool heads and
// finishes as the view model. The caller owns the group's GPU resources.
export function makeTool(kind,gear={}) {
  if(carried(kind)||isAmmo(kind)||kind==='plain'||kind==='steel'||kind==='sword'){
    const model=weaponHand(kind,tierOf({gear},kind));if(arms[kind]||kind==='sword'||kind==='steel')model.rotation.set(0,-Math.PI/2,kind==='crossbow'?1.12:0,'YXZ');model.scale.setScalar(10);const root=new THREE.Group();root.add(model);return root;
  }

  if(isGun(kind)){
    // Whatever is only seen while loading stays out of the picture and out of its frame.
    const model=firearm(kind);finishGear(model.group,kind,tierOf({gear},kind));
    model.blade.visible=kind==='musket'&&!!gear.bayonet;
    for(const part of Object.values(model.parts))if(!part.visible)part.removeFromParent();
    model.group.scale.setScalar(10);
    model.group.rotation.y=-Math.PI/2;
    const root=new THREE.Group();root.add(model.group);return root;
  }
  if(!Object.hasOwn(tools,kind))return new THREE.Group();
  const model=assemble(kind,surfaces(),tierOf({gear},kind));
  model.group.name=kind;
  return model.group;
}

// A mayfly at arm’s length. Tail filaments, six bent legs and two
// upright veined wings. Use the same lit surface as the leather grip.
function riders(scene,arm,support,mats){
  const b=new Part(mats),dark=0x3e2c19
  ball(b,'leather',dark,0,0,.036,.026,.046,.024)
  ball(b,'leather',0x251811,0,-.048,.033,.019)
  for(let j=0;j<7;j++)ball(b,'leather',j%2?0xa16734:0x694320,0,.039+j*.022,.031+.003*j,.018-.0016*j,.017,.015-.0013*j)
  for(const s of [-1,0,1])line(b,'leather',dark,[[0,.18,.05],[s*.047,.31,.055],[s*.114,.48,.009]],.0029,4,3)
  for(const s of [-1,1]){
    for(const j of [-1,0,1])line(b,'leather',dark,[[0,j*.019,.032],[s*.052,j*.057,.041],[s*.081,j*.112,-.019]],.0037,3,3)
    grid(b,'leather',8,9,(u,v,i)=>{
      const w=(u-.5)*.11*Math.pow(sin(v*PI),.52)
      return [s*(.01+.112*v+.14*w),v*.065+w,.043+.158*v+.02*sin(PI*u)*sin(PI*v),
        i%4?0xe1d39f:0x816239,u,v]
    })
    line(b,'leather',0x543c20,[[s*.017,-.016,.043],[s*.064,-.024,.121],[s*.122,.065,.202]],.003,5,3)
  }
  const fly=b.build(),perches=[]
  fly.name='Shadfly'
  for(const [sleeve,y,a,turn] of [[arm,.24,.52,-.72],[arm,.83,-.22,.5],[support,.33,-.21,1.3]]){
    const o=fly.clone()
    o.rotation.set(0,a,turn,'YXZ')
    sleeve.add(o)
    perches.push({o,sleeve,y,a})
  }
  const lens=fly.clone()
  scene.add(lens)
  lens.scale.setScalar(.24)
  return (on,t,camera)=>{
    for(const {o,sleeve,y,a} of perches){
      o.visible=!!on
      if(on){
        const r=sleeve.userData.cut==='coat'?.65:sleeve.userData.cut==='shirt'&&y>.5?.69:sleeve.userData.cut?.55:.43+y*.062
        o.position.set(sin(a)*r,y,cos(a)*r)
      }
    }
    const phase=t%5.8
    lens.visible=!!on&&phase<4.1
    if(lens.visible){
      const d=1.3,h=d*Math.tan(camera.fov*PI/360)
      lens.rotation.set(.31,-.53,.74+.12*sin(t*7))
      lens.position.set(-h*camera.aspect*(.74+max(0,1-phase*3)+max(0,phase-3.7)),h*(.47+.055*phase),-d)
    }
  }
}

export function makeHands() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(51,16/9,.035,28);
  const pool = new THREE.PointLight(0xff9c3f,0,1,1.6);
  scene.add(pool);
  const bare=spellHands(scene);
  const mats = surfaces();
  const grip = new THREE.Group(), hand = glove('grip'), arm = sleeve();
  const cock = hand.userData.yaw, wrist = heels.grip.clone().applyAxisAngle(up,cock);
  const heel = pose => pivot.copy(heels[pose]).setX(-heels[pose].x);
  const elbow = V(), across = V(), outward = V(), frame = new THREE.Matrix4();
  hand.rotation.y = cock;
  const open=glove('open'),other=glove('open');
  other.scale.x=-1;scene.add(other);grip.add(hand,open);
  const plates=armor(mats),support=sleeve(),left=glove('grip'),pluck=glove('hook');
  let stainedAt=-20,carrying,lastGuard='right',priorGuard='right',guardAt=-1
  const line=[],raisedLine=[],sweep=new THREE.Quaternion(),haft=new THREE.Euler()
  const along=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),PI/2)

  const past=V(),angle=new THREE.Quaternion();
  const shadflies=riders(scene,arm,support,mats)
  const otherPlates=plates.clone(),trace=bladeWake(scene),pivot=V();
  arm.add(plates);support.add(otherPlates);
  left.scale.x=-1;left.rotation.y=-cock;
  const shieldGrip=new THREE.Group(),shields={buckler:buckler()};
  // Open at the thumb. The smith leaves the gap in every Oar's ring.
  const splitRing=new THREE.Mesh(new THREE.TorusGeometry(.39,.062,7,28,PI*1.74),
    new THREE.MeshStandardMaterial({color:0xe9ae4f,metalness:.55,roughness:.38}));
  splitRing.position.set(.37,1.34,.13);
  let shieldName,lastFind,lastTales,mitts,coat;
  const offhand=new Map();
  scene.add(grip,arm,support,left,pluck,shieldGrip);
  let combo=0,lastSwing=0,lastCut=-10,block=0,focus=0,calm=0,reading=0,rest=1,run=0,fall=0,lastYaw,lastPitch,serverCut;
  const kickTurn=new THREE.Quaternion(),kickAxis=new THREE.Vector3(.67,.41,.61).normalize(),upAxis=new THREE.Vector3(0,1,0)
  let yawLag=0,pitchLag=0,stop=0,contactTime=-10;
  // A wrist only bends so far. Where the elbow would ask for more, given the
  // way the glove's cuff points, the forearm follows the hand instead.
  const grasped=V(.12,-.8,.59).normalize(),cuff=V(),bend=new THREE.Quaternion(),turn=new THREE.Quaternion();
  function reach(sleeve,heel,x,y,z,hand,side=1,limit=.95,lead=grasped){
    sleeve.position.copy(heel);
    elbow.set(x,y,z).sub(heel).normalize();
    if(hand){
      cuff.copy(lead).setX(lead.x*side).applyQuaternion(hand);
      const angle=cuff.angleTo(elbow);
      if(angle>limit)elbow.applyQuaternion(bend.setFromUnitVectors(elbow,cuff).slerp(turn.identity(),limit/angle));
    }
    tuckSleeve(heel,elbow,Math.max(58,camera.fov));
    across.set(elbow.y,-elbow.x,0).normalize();
    outward.crossVectors(across,elbow);
    sleeve.quaternion.setFromRotationMatrix(frame.makeBasis(across,elbow,outward));
  }

  // Build once on first equip. The bow string and suspended lantern are
  // independent of the rigid batch, and can lag or move through the grip.
  const cache = new Map();
  let equipped, model, transition = 1, walk = 0, phase = 0;
  const guns=makeGunView(scene,pool,[arm,support],reach),idle={left:()=>1,fired:-9,shots:0,lean:0,gun:{x:0}};
  // What a gun needs to know of the body that carries it. Filled in every frame.
  const bearing={};
  let currentTier
  function equip(kind,tier) {
    if (model) grip.remove(model.group);
    combo=0;lastSwing=0;lastCut=-10;
    equipped = kind;
    currentTier=tier
    const key=kind+'/'+tier
    if (!cache.has(key)) cache.set(key,assemble(kind,mats,tier));
    model = cache.get(key);
    grip.add(model.group);
  }

  function update(dt, time, kind, swing, speed, aspect, game={}) {
    if (!Object.hasOwn(tools,kind)&&!isGun(kind)&&!carried(kind)) kind = 'axe';
    for(const item of offhand.values())item.visible=false;
    const focusItem=focusIn(scene,game.conjuring,10);
    const tier=tierOf(game.p,kind)
    if (!equipped||equipped===kind&&currentTier!==tier||game.conjuring&&equipped!=='hands'){
      equip(kind,tier);transition=1;
    }
    if (equipped !== kind && transition >= 1) transition = 0;
    if (transition < 1) {
      transition = min(1,transition + dt / .326);
      if (transition >= .404 && kind !== equipped) equip(kind,tier);
    }
    const lower = smooth(transition,0,.404) * (1-smooth(transition,.404,1));
    if (camera.aspect !== aspect) {
      camera.aspect = aspect;
      camera.fov = 51 + 13 * (1-smooth(aspect,.56,1.24));
      camera.updateProjectionMatrix();
    }
    model.group.visible=true
    const chained=game.cut
    if(chained?.carry&&carrying!==chained){
      carrying=chained;past.copy(grip.position);angle.copy(grip.quaternion)
    }
    walk = THREE.MathUtils.damp(walk,speed,10,dt);
    phase += dt * (4.3 + 2.44 * walk);
    const sway = sin(phase) * walk, step = cos(phase*2) * walk;
    const breath = sin(time*1.87);
    const {p={},feedback={}}=game;
    if(!isGun(equipped)){guns.hide();pool.color.setHex(0xff9c3f);}
    pool.distance=1;pool.intensity=equipped==='lantern'?((p.lamp>game.w?.time?22:13.2)+1.2*sin(12*time))*.04:0;
    const yaw=p.yaw||0,view=p.pitch||0;
    const damp=THREE.MathUtils.damp;
    const clamp=THREE.MathUtils.clamp;
    const dy=yaw-(lastYaw??yaw);
    yawLag=clamp(damp(yawLag,0,10,dt)+Math.atan2(sin(dy),cos(dy)),-.24,.24);
    pitchLag=clamp(damp(pitchLag,0,11,dt)+view-(lastPitch??view),-.21,.21);
    lastYaw=yaw;lastPitch=view;
    run=damp(run,game.lean?.run?smooth(speed,.65,1):0,9,dt);
    fall=damp(fall,clamp((game.vy||0)*.036,-.27,.21),10,dt);
    if(equipped==='sword')showBite(p.gear?.steel?model.inlay:model.blade,p,p.gear?.steel?'steel':'sword')
    else if(carried(equipped))showBite(model.group,p,equipped)
    const lined=p.stitches?.[p.worn?.body]==='lining'
    binding(arm,'cuffKnot',lined,10);binding(support,'cuffKnot',lined,10)
    dressArm(arm,plates,p);dressArm(support,otherPlates,p);
    if(lastFind!==model||lastTales!==p.tales?.length||mitts!==wornOf(p,'hands')||coat!==wornOf(p,'body')){
      lastFind=model;lastTales=p.tales?.length;mitts=wornOf(p,'hands');coat=wornOf(p,'body')
      showFind(model.group,p,equipped)
      for(const sleeve of [arm,support]){
        showFind(sleeve,p,'furMitts',10,mitts==='furMitts')
        showFind(sleeve,p,'quiltJack',10,coat==='quiltJack')
      }
    }
    const which=wornOf(p,'shield');
    if(which!==shieldName){
      if(!shields[which]){
        const m=fitting(which);m.scale.multiplyScalar(10);shields[which]=m;
      }
      shieldGrip.clear();shieldGrip.add(shields[which],splitRing);shieldName=which;
    }
    if(which==='targe')showFind(shieldGrip,p,which,10)
    splitRing.visible=rankOf(p,'cutwardens')>=2;
    if(which!=='buckler')finishGear(shields[which],which,tierOf(p,which))
    const hitAge=time-(feedback.time??-10);
    const impact=(1-smooth(hitAge,0,.31))*cos(hitAge*21)*(feedback.strength||0);
    if(feedback.time!==contactTime){
      contactTime=feedback.time;
      stop=swing&&melee(equipped)&&hitAge<.11?feedback.stop??.057:0;
    }
    if(swing>0&&(!lastSwing||swing<lastSwing)){
      combo=time-lastCut<chainWindow?combo%3+1:1;
      lastCut=time;
    }
    if(p.cutAt!==serverCut){
      serverCut=p.cutAt;
      if(p.chain&&melee(equipped)&&game.w?.time-p.cutAt<.25)combo=p.chain;
    }
    if(melee(equipped)&&!swing&&p.chain===0)combo=0;
    lastSwing=swing;
    // A woodsman's axe meets the trunk at the mark under the eye.
    // It never gets the combat reply that a boarding axe gets.
    const wood=equipped==='axe'&&swing&&game.strike&&!game.reduceCombat
    const edge=wood?edgeContact('axe','cut'):feedback.weapon===equipped&&edgeContact(equipped,feedback.kind)
    const ageAtEdge=wood?swing*swingTime('axe',false)-impactTime('axe',false):hitAge
    const s=edge?heldStroke(swing,swingTime(equipped,game.power),ageAtEdge,wood?edge.stop:feedback.stop):
      swing>0?max(0,swing-min(max(0,swing-.34),stop*1.8)):0;
    if(hitAge>(feedback.stop??.048))stop=max(0,stop-dt*.8);
    block=damp(block,p.guard&&(canGuard(equipped)||!!focusItem)?1:0,22,dt);
    focus=damp(focus,game.aim&&(isGun(equipped)||equipped==='bow')?1:0,10,dt);

    const wind = smooth(s,0,.207) * (1-smooth(s,.209,.425));
    const hit = smooth(s,.213,.479) * (1-smooth(s,.526,1));
    const snap = smooth(s,.423,.485) * (1-smooth(s,.485,.611));
    const follow = smooth(s,.39,.589) * (1-smooth(s,.589,.936));
    const isLamp = equipped === 'lantern', isFeed = equipped === 'grain', isBow = equipped === 'bow';
    const thrust = equipped === 'drill' || equipped === 'shovel';
    const slash = equipped === 'sword';
    const [dip, turn] = contact[equipped]||[0,0];
    const a = isLamp || isFeed || isBow ? 0 : hit, b = isLamp || isFeed || isBow ? 0 : wind;
    const strike = isLamp || isFeed || isBow ? 0 : follow;
    const lift = isLamp ? smooth(s,0,.39)*(1-smooth(s,.51,1)) : 0;
    const x = min(2.47,1.407*aspect);
    const y = isLamp ? -.14 : isFeed ? -1.28 : isBow ? -1.02 : -1.417;
    grip.position.set(
      x*(1-.524*a-.155*lift)+.367*b-.305*strike+.089*sway+.019*cos(time*1.61)+.366*lower,
      y+.02*breath+.051*step+.46*b+.474*a-.178*strike+.618*lift-6.2*lower,
      -5.86+.039*step+.677*b-(thrust?1.68:1.07)*a+.121*snap*a-.33*lift+.334*lower);
    const pitch = isLamp ? -.084 : isFeed ? -.18 : -.413;
    grip.rotation.set(
      pitch+.23*b-dip*a-.266*strike+.026*step+.006*breath-.68*lower,
      .009*cos(time*1.224)-.23*b+turn*a+.348*strike+.041*sway,
      (isLamp ? .012 : -.197)+.024*sway-.194*b+.168*a
        +.32*strike-.45*lower+.013*sin(time*1.68),
      'YXZ');
    // A spade stays in the ground as the back hand presses down.
    if(equipped==='shovel'){
      const pry=smooth(s,.5,.67)*(1-smooth(s,.67,.95))
      grip.position.y-=.52*pry
      grip.position.z-=.44*pry
      grip.rotation.x+=.24*pry
      grip.rotation.z-=.21*pry
    }
    model.group.rotation.y = (facing[equipped]||0)+(equipped==='drill' ? TAU*smooth(s,.085,.864) : 0)
      +.032*sin(time*1.933)+.029*sway;
    if (isLamp) {
      // The bail is in the fist. The weight below it lags a turn or a lift.
      model.body.rotation.set(.088+.071*sin(phase)*walk+.46*pitchLag-.075*sin(s*2*PI),
        .13*sin(time*2.2)-.58*yawLag,
        .078*sin(phase-.771)*walk+.033*sin(time*2.48)-.142*lift+.49*yawLag)
      mats.ember.color.setRGB(1,.945+.045*sin(time*13.1),.89);
    }
    const free=equipped==='hands';
    hand.visible=!isBow&&!free;
    open.visible=other.visible=free;
    shieldGrip.visible=left.visible=pluck.visible=support.visible=false;
    const moving=run*(1-a)*(1-block)*(1-focus);
    grip.position.x-=yawLag*1.48+.67*moving;
    grip.position.y-=pitchLag*1.52+fall+.47*moving;
    grip.rotation.z+=yawLag*.58+.51*moving;
    grip.rotation.x-=pitchLag*.63+.16*moving;
    // Out walking, a long tool rides low and leans away. It comes up when there
    // is something to use it on.
    rest=damp(rest,s>0||game.ready||game.p.guard?0:1,s>0?26:game.ready?11:4.5,dt);
    if(heavy.has(equipped)){
      const k=rest*rest*(3-2*rest);
      grip.position.x+=.5*k;
      grip.position.y-=.98*k;
      grip.position.z+=.2*k;
      grip.rotation.x-=.34*k;
      grip.rotation.z-=.4*k;
    }
    const c=game.cut?.tool===equipped&&!game.toss?game.cut:null
    const z=game.zone||'right',cutting=c&&swing>0,zone=cutting?c.zone:z
    if(z!==lastGuard){priorGuard=lastGuard;lastGuard=z;guardAt=time}
    const roll=smooth(time-guardAt,0,.128),sideGuard=mix(lead(priorGuard),lead(z),roll)
    const heightOf=k=>k==='top'?1:k==='low'?-1:0
    const guardHeight=mix(heightOf(priorGuard),heightOf(z),roll)
    const dual=slash&&secondWeapon(p)
    function raiseShield(bash){
        const lift=max(block,bash);
        shieldGrip.visible=support.visible=left.visible=true;
        shieldGrip.position.set(mix(-x-.37,-x*.97,lift)+x*.78*bash-.09*sway,
          mix(-3.68,-1.98,lift)+1.15*bash-.09*step-.27*moving-6.2*lower,
          -4.66-.57*lift-2.41*bash+.44*impact);
        shieldGrip.rotation.set(-.04-.32*(1-lift),-.37+.15*lift+.25*bash,.12-.12*lift,'YXZ');
        shieldGrip.position.x+=block*(1.31+.73*sideGuard)
        shieldGrip.position.y+=block*guardHeight*1.23
        shieldGrip.rotation.z+=block*.31*sideGuard
        left.position.copy(shieldGrip.position);left.quaternion.copy(shieldGrip.quaternion);left.rotateY(-.45);
        heel('grip').applyQuaternion(left.quaternion).add(left.position);
        reach(support,pivot,-x-1.19,-3.31-6*lower,-2.94,left.quaternion,-1);
        grip.position.x+=.64*bash;grip.rotation.z-=.72*bash;
      }
    let glow=0
    // Stop the edge exactly once. The wrist settles after the tip and the
    // second hand follows its point on the shaft, even through a feint.
    function blade(){
      const active=cutting&&!c.pair,age=active?time-c.start:0
      const land=active?c.contact:.19,draw=land*(c?.reply?.32:.54)
      if(c?.hit&&!c.planted)c.planted=min(time,c.start+land+.115)
      const after=active?time-(c.planted??c.missed??(c.start+land+.046))-(c.stop||0):0
      const pass=game.edgePhase=!active||c.cancel?0:after<0&&!c.hit&&!c.missed?.5*smooth(age,draw,land):
        .5+(c.turned?-.42:.5)*smooth(after,0,min(.19,c.period*.27))
      const settle=!active?1:c.cancel?smooth(time-c.cancel,0,.135):
        smooth(after,c.period*.13,max(.09,c.period-land-(c.stop||0)-.056))
      const prepare=active?.1+.9*smooth(c.cancel?c.cancel-c.start:age,0,draw):0
      const carry=c?.carry&&!c.turned&&!c.cancel
      const amount=prepare*(1-settle*(c?.held&&slash&&!c.power&&!c.turned&&!c.cancel&&!c.missed?.085:1))
      const guard=block*(1-amount)
      const swap=c?.fromZone?smooth(time-c.feintAt,0,min(.1,max(.026,land-(c.feintAt-c.start)))):1
      linePose(raisedLine,true,z,0,roll,priorGuard,false,false,null,true)
      linePose(line,true,zone,pass,swap,c?.fromZone,c?.reply,c?.master,c?.finisher)
      const move=(k,w)=>{
        if(w<=0)return
        pivot.set(k[0]+.04*breath,k[1]-lower*6.2+.14*impact,k[2]+.3*impact)
        grip.position.lerp(pivot,w)
        sweep.setFromEuler(haft.set(k[3]+.12*impact,k[4],k[5],'YXZ'))
        if(!slash)sweep.multiply(along)
        grip.quaternion.slerp(sweep,w)
      }
      move(raisedLine,guard)
      move(line,amount)
      // Let the rear grip clear the chin when lifting a long haft.
      if(twoHands(equipped)&&zone==='top')grip.position.z-=2.6*amount*(1-smooth(pass,.04,.41))
      if(carry&&active&&age<draw){grip.position.lerp(past,1-prepare);grip.quaternion.slerp(angle,1-prepare)}
      if(slash)model.group.rotation.y=mix(-.54,-.6-.51*sin(PI*pass),amount)
      glow=game.reduceCombat?0:.14*sin(PI*pass)*amount
      return max(guard,zone==='top'||c?.power||c?.finisher?amount:0)
    }

    if(carried(equipped)){
      const bash=smooth(time-(game.bash??-10),0,.45),throwing=s>0&&game.toss;
      const pose=melee(equipped)&&!throwing&&(cutting||block>.02)?'idle':throwing?'throw':s>0?(game.power?'heavy':'cut'+(combo||1)):bash>0&&bash<1?'shove':block>.02?'guard':'idle';
      const h=poseWeapon(model.group,equipped,pose==='shove'?bash:pose==='guard'?block:s,pose);
      model.group.visible=!throwing||s<.54||s>.93;
      model.group.rotation.set(0,0,0);
      const dx=x-2.47+.096*sway-yawLag*1.25-.36*moving;
      const dy=.068*step+.039*breath-pitchLag*1.15-fall-.38*moving-6.1*lower+.18*impact;
      grip.position.set(...h.right.at);grip.position.x+=dx;grip.position.y+=dy;
      grip.rotation.set(...h.right.turn,'XYZ');
      const clear=melee(equipped)&&!throwing&&aside[equipped]
      if(clear){
        grip.position.x+=clear[0];grip.position.y+=clear[1]
        grip.rotation.x+=clear[2];grip.rotation.y+=clear[3]
      }
      if(melee(equipped)&&!throwing&&(cutting||block>.02)){
        blade()
        if(!cutting&&twoHands(equipped))grip.position.z-=2.65*sin(PI*bash)
      }
      if(h.left){
        left.visible=support.visible=true;
        left.position.set(...h.left.at);left.position.x+=dx;left.position.y+=dy;
        left.rotation.set(...h.left.turn,'XYZ');
        // The second hand stays on the haft wherever the first has taken it.
        if(clear)left.position.set(0,0,equipped==='spear'?-3.95:equipped==='greatsword'?1.92:-2.72).applyQuaternion(grip.quaternion).add(grip.position)
        if(melee(equipped)&&(cutting||block>.02)){
          const along=equipped==='spear'?-3.95:equipped==='greatsword'?1.92:-2.72
          left.position.set(0,0,along).applyQuaternion(grip.quaternion).add(grip.position)
          left.quaternion.copy(grip.quaternion);left.rotateZ(-.72)
        }
        heel('grip').applyQuaternion(left.quaternion).add(left.position);
        reach(support,pivot,-x-1.19,-4.24-6*lower,-2.94,left.quaternion,-1,1.24);
      }else if(shieldOut(p)&&melee(equipped)&&!twoHands(equipped))raiseShield(sin(PI*bash));
    }else if(isGun(equipped)){
      hand.visible=left.visible=false;
      guns.update(dt,game,game.gun||idle,Object.assign(bearing,{kind:equipped,aim:game.aim,x,lower,sway,step,breath,yawLag,pitchLag,fall,
        running:run>.45&&!game.aim,calm:game.reduceCombat}));
    }else if(free){
      // Empty hands hang at your sides, and come into sight when you run.
      const drop=lower*5.5+fall+.31*pitchLag+1.55*(1-Math.min(1,run*1.25));
      const side=min(3.36,1.89*aspect),bob=.12*step+.037*breath;
      support.visible=true;
      for(const sign of [-1,1]){
        const glove=sign===1?grip:other;
        const pump=sign*sway;
        glove.position.set(sign*(side-.23*run+.06*sway)-yawLag,
          -2.49+bob+.29*pump+.16*run-drop,-5.82-.39*pump);
        glove.rotation.set(.3+.08*pump-.2*lower,sign*(.42+.07*pump),sign*(.7-.15*pump),'YXZ');
      }
      const shove=sin(PI*smooth(time-(game.bash??-10),0,.45))
      const now=game.w?.time
      const pull=p.grappleAt>now-.62?sin(PI*smooth(now-p.grappleAt,0,.62)):0
      const catchAt=p.clinchAt>now-.48?sin(PI*smooth(now-p.clinchAt,0,.48)):0
      if(!game.conjuring&&(cutting||block>.01||shove>0||pull||catchAt||game.fight||p.practice||p.spar)){
        hand.visible=left.visible=true;open.visible=other.visible=false
        const age=cutting?time-c.start:0
        const hit=cutting?smooth(age,0,c.contact)*(1-smooth(age,c.contact,c.period)):0
        const wind=cutting?sin(PI*smooth(age,0,c.contact)):0
        const high=heightOf(zone)
        for(const sign of [-1,1]){
          const fist=sign===1?grip:left,drive=sign===(zone==='left'?-1:1)?hit:0
          fist.position.set(sign*(2.16-.68*block-1.9*drive-.94*shove)+.65*block*sideGuard,
            -1.49+bob+.64*block+high*(.81*block+.91*wind)+.72*drive+.36*shove,
            -5.07-.53*block+.87*wind-3.46*drive-2.71*shove+.37*impact)
          // Catch with both hands, then fold the near arm across the body.
          fist.position.x+=pull*(1.63-.66*sign)-.36*sign*catchAt
          fist.position.y+=.77*catchAt+(.39+.64*sign)*pull
          fist.position.z-=1.9*catchAt+.34*pull
          fist.rotation.set(.57-.63*drive-.45*pull,sign*(.26-.29*drive),sign*(.59-.42*block+.53*drive+.51*catchAt)-.87*pull,'YXZ')
        }
      }
      if(game.conjuring){
        const {k,push,colour}=game.conjuring;
        pool.color.setHex(colour);pool.intensity=k*(game.conjuring.key==='mend'?.56:1.7);pool.distance=5;
        pool.position.set(1,-.3,-6.4);
        for(const sign of [-1,1]){
          const glove=sign===1?grip:other;
          const lift=k*(sign===1?1:.83);
          glove.position.lerp(pivot.set(sign*(2.14-push*.84),-1.48+.46*push+.08*breath,-6.2-push*1.27),lift);
          glove.rotation.set(.31+.76*lift-.94*push,sign*(.54-.33*lift),sign*(.6+.79*lift),'YXZ');
        }
      }
      if(focusItem){
        const c=game.conjuring;
        focusItem.position.copy(c.at);focusItem.rotation.copy(c.turn);
        pool.position.copy(c.tip);
        if(c.staff){pool.distance=16;pool.intensity*=7}
        hand.visible=true;open.visible=false;
        grip.position.copy(c.at);grip.rotation.set(1.24-c.turn.x,.17,-.19);
        if(c.two){
          other.visible=false;left.visible=true;
          left.position.set(0,0,-3.15).applyEuler(c.turn).add(c.at);
          left.rotation.set(1.22,-.28,-.43);
        }else if(c.rowing){
          // The left arm still follows the real oar on the hull.
          other.visible=support.visible=false;
        }else if(p.guard||p.worn?.shield){
          other.visible=false;raiseShield(0);
        }else if(p.tool==='sword'||p.tool==='pistol'){
          const key=p.tool+'/'+tierOf(p,p.tool)+'/'+!!p.gear.steel;
          if(!offhand.has(key)){
            const tool=makeTool(p.tool,p.gear);scene.add(tool);offhand.set(key,tool);
          }
          const tool=offhand.get(key);
          tool.visible=left.visible=true;other.visible=false;
          left.position.set(-2.9,-2.34-.21*c.push,-5.5);
          left.rotation.set(.77,-.33,-.24);
          tool.position.copy(left.position);
          tool.rotation.set(p.tool==='pistol'?.19:-1.06,-.31,.21);
        }
      }
      if(left.visible){
        heel('grip').applyQuaternion(left.quaternion).add(left.position);
        reach(support,pivot,-side-1.31,-3.6,-2.89,left.quaternion,-1,1.3);
      }else if(!game.conjuring?.rowing){
      heel('open').applyQuaternion(other.quaternion).add(other.position);
      reach(support,pivot,-side-1.31,-3.6-drop,-2.89);
      }
    }else if(thrust){
      // The forward hand slides the spade through the cut, or follows the
      // crank through a complete turn with its wrist free on the spinner.
      const crank=equipped==='drill';
      const brace=crank?1:smooth(s,0,.19)*(1-smooth(s,.69,1));
      grip.position.x-=.31*brace;
      grip.rotation.z+=.25*brace;
      if(brace>.003){
        left.visible=support.visible=true;
        left.position.set(crank?-.928:0,crank?1.49:2.45-.53*a,0)
          .applyQuaternion(model.group.quaternion).applyQuaternion(grip.quaternion).add(grip.position);
        left.quaternion.copy(grip.quaternion);
        left.rotateY(-.89+.39*strike);
        left.position.y-=3.54*(1-brace);left.position.x-=3.47*(1-brace);
        heel('grip').applyQuaternion(left.quaternion).add(left.position);
        reach(support,pivot,-x-1.38,-3.36-6.2*lower,-3.11,left.quaternion,-1);
      }
    }else if(slash){
      model.inlay.visible=!!p.gear?.steel;model.blade.visible=!p.gear?.steel;
      if(c?.blood)stainedAt=c.hit
      stain.value=game.options?.blood===false?0:.88*(1-smooth(time-stainedAt,4,11))
      reading=swing||p.guard?0:damp(reading,game.holds?.reading?.()?1:0,12,dt)
      grip.position.set(x*1.12+.09*sway+.043*breath-yawLag*1.4-.56*moving,
        -2.04+.063*step-4.5*reading-6.2*lower+.036*breath-pitchLag*1.6-fall-.5*moving,-5.87+impact*.36)
      grip.rotation.set(-.6-.26*moving-.75*reading-.72*lower+pitchLag*.42+.11*impact,
        .068-.076*impact,-.4+.038*sway+.45*moving+.035*breath+.11*impact+yawLag*.44,'YXZ')
      const brace=blade()
      const bash=sin(PI*smooth(time-(game.bash??-10),0,.45))
      if(!shieldOut(p)&&bash>0){
        grip.position.z-=2.9*bash;grip.position.x-=1.16*bash;grip.rotation.z+=.31*bash;
      }
      if(dual){
        const key=dual+'/'+tierOf(p,dual)
        if(!offhand.has(key)){
          const tool=weaponHand(dual,tierOf(p,dual));tool.scale.setScalar(10)
          scene.add(tool);offhand.set(key,tool)
        }
        const tool=offhand.get(key),age=cutting&&c.pair?time-c.start:-1
        const jab=smooth(age,0,c?.contact||.12)*(1-smooth(age,c?.contact||.12,c?.period||.31))
        left.visible=support.visible=tool.visible=true
        left.position.set(-2.8+2.51*jab+.47*block,-1.98+.97*jab+.43*block-6.2*lower,-5.24-3.44*jab)
        left.rotation.set(.65-.59*jab,-.29+.24*jab,.53+.72*jab)
        tool.position.copy(left.position);tool.quaternion.copy(left.quaternion)
        // Open a lane for the other wrist, even under a left guard.
        grip.position.x+=.84*jab+3.04*block*max(0,-sideGuard)
        grip.position.z+=.51*jab
      }else if(shieldOut(p)){raiseShield(bash);}else if(brace>.018){
        support.visible=left.visible=true;
        const move=cutting&&c.finisher
        if(move==='gap'||move==='disarm'){
          left.position.copy(workingEnd(model,model.inlay.visible?'steel':equipped))
            .multiplyScalar(move==='gap'?.37:.17).applyQuaternion(model.group.quaternion)
        }else left.position.set(0,-.944,0)
        left.position.applyQuaternion(grip.quaternion).add(grip.position)
        if(move==='knockback'||move==='down')left.position.set(-1.58,-1.64,-5.5-3.1*sin(PI*game.edgePhase))
        left.position.x-=3*(1-brace);left.position.y-=2.47*(1-brace);
        left.quaternion.copy(grip.quaternion);left.rotateY(-.47);
        heel('grip').applyQuaternion(left.quaternion).add(left.position);
        reach(support,pivot,-x-1.08,-3.25-6*lower,-2.9,left.quaternion,-1);
      }
    }else if(isBow){
      // Push the bow arm forward and draw the nock to the cheek. On
      // release the string springs past brace height and rings down.
      const reload=smooth(s,.42,.76);
      const loose=smooth(s,0,.117);
      const shot=loose*(1-smooth(s,.61,1));
      const steady=focus*(1-.15*shot);
      const tension=(s>0?mix(1-loose,reload,loose):1)*(.24+.76*(game.drawWeight??focus));
      const buzz=sin(69*s)*(1-smooth(s,.093,.38))*loose;
      const nock=1.022+3.6*tension+.16*buzz;
      grip.position.set(mix(-x*.61,-.61,steady)+(.112*sway-yawLag)*(1-.85*steady),
        mix(-1.44,-.97,steady)+.045*step-.45*shot-6.4*lower-fall-.37*moving,
        -6.28-1.25*steady+.49*shot);
      grip.rotation.set(mix(.29,.077,steady)-.068*shot-.63*lower,
        mix(.736,.217,steady),mix(.42,.102,steady)+.03*sway+.11*shot,'YXZ');
      model.group.rotation.y=-PI/2;
      for(const m of model.group.children)if(m.morphTargetInfluences)m.morphTargetInfluences[0]=tension;
      const position=model.string.geometry.attributes.position;
      for(const i of [0,2])position.setXYZ(i,1.022+.836*tension,(i-1)*(4.707-.513*tension),0);
      position.setXYZ(1,nock,.607,-.218);position.needsUpdate=true;
      model.arrow.visible=s<.117||s>.55;
      model.arrow.position.set(nock-(s<.13?11*smooth(s,.06,.13):0),.607-.62*shot*(1-reload),-.218);
      model.arrow.rotation.y=.31*(1-reload)*shot;
      left.visible=support.visible=pluck.visible=true;
      left.position.copy(grip.position);
      left.quaternion.copy(grip.quaternion);left.rotateY(-.51);
      heel('grip').applyQuaternion(left.quaternion).add(left.position);
      reach(support,pivot,-x-1.07,-3.33-6.2*lower,-2.8,left.quaternion,-1);
      pluck.position.set(.218,.607,nock).applyQuaternion(grip.quaternion).add(grip.position);
      pluck.position.x+=shot*1.69*(1-reload);pluck.position.y-=shot*1.34*(1-reload);
      pluck.position.z+=3.12*shot*(1-reload);
      pluck.rotation.set(.236,.26+.68*shot,-.17-.56*shot);
      pivot.copy(heels.hook).applyQuaternion(pluck.quaternion).add(pluck.position);
      reach(arm,pivot,x+1.25,-2.56-6*lower,-.66);
    }
    // Nobody breaks stone or fells a tree with one hand: the other comes to the foot of the haft for the blow.
    if((equipped==='pick'||equipped==='axe')&&!left.visible&&!shieldOut(p)){
      const both=smooth(s,0,.13)*(1-smooth(s,.74,1));
      if(both>.003){
        left.visible=support.visible=true;
        left.position.set(0,-1.12,0).applyQuaternion(model.group.quaternion).applyQuaternion(grip.quaternion).add(grip.position);
        left.position.x-=3.2*(1-both);left.position.y-=3*(1-both);
        left.quaternion.copy(grip.quaternion);left.rotateY(-.62);
      }
    }
    if(!isGun(equipped)&&!(cutting&&c.pair))followThrough(model,equipped,grip,dual||shieldGrip.visible?null:left,game,s);
    // Keep the short blade in sight beside the knuckles. Turn about
    // the point so it still lands where the player aimed.
    if(equipped==='knife'&&s>0){
      const angle=.46*smooth(s,.13,.34)*(1-smooth(s,.61,.88))
      pivot.copy(workingEnd(model,equipped)).applyQuaternion(grip.quaternion)
      grip.position.add(pivot).sub(pivot.applyAxisAngle(upAxis,angle))
      grip.rotateOnWorldAxis(upAxis,angle)
    }
    // A parry knocks the wrist aside. A clean cut checks it briefly,
    // with the supporting hand still on the same part of the haft.
    if(edge&&!game.reduceCombat&&ageAtEdge>=0&&ageAtEdge<.23){
      const blocked=!wood&&feedback.kind==='deflect',hook=!wood&&feedback.kind==='break'
      const u=ageAtEdge/(blocked?.028:edge.stop*.73)
      const jolt=u*Math.exp(1-u)*(1-smooth(ageAtEdge,.14,.23))
      const side=wood?1:lead(zone)||feedback.side||1
      const twist=side*edge.turn*jolt*(blocked?1.65:hook?-1.33:1)
      const back=edge.back*jolt*(blocked?1.45:1)
      grip.position.z+=back
      if(left.visible&&(equipped==='axe'||twoHands(equipped)||slash&&!dual&&!shieldOut(p))){
        left.position.z+=back
        left.position.sub(grip.position).applyQuaternion(kickTurn.setFromAxisAngle(kickAxis,twist)).add(grip.position)
        left.quaternion.premultiply(kickTurn)
      }
      grip.rotateOnWorldAxis(kickAxis,twist)
    }
    if(cutting&&left.visible&&twoHands(equipped)){
      // Ease both hands down together as a long haft passes overhead.
      // The distance between the palms and the length of the sleeves stay fixed.
      heel('grip').applyQuaternion(left.quaternion).add(left.position)
      const drop=sleeveDrop(pivot,max(58,camera.fov))
      left.position.y-=drop;grip.position.y-=drop
    }
    if(left.visible&&equipped!=='bow'){
      heel('grip').applyQuaternion(left.quaternion).add(left.position);
      reach(support,pivot,-x-1.19,-4.24-6*lower,-2.94,left.quaternion,-1,1.24);
    }
    if(isLamp)pool.position.set(-1.345,-.54,0).applyQuaternion(model.group.quaternion)
      .applyQuaternion(grip.quaternion).add(grip.position);
    // Roll the whole view model together. The hands must stay on the bow
    // string, crank and grips even at the deepest point of a sidestep.
    const slip=!game.reduceCombat&&game.dodge;
    const duck=slip?sin(PI*smooth(time-slip.time,0,.47)):0;
    // At the butts the whole bow is held lower and further out, clear of the mark.
    calm=damp(calm,isBow&&game.sight?focus:0,8,dt);
    scene.position.set(-(slip?.r||0)*.64*duck-.35*calm,-.65*duck-1.15*calm,-1.5*calm);
    scene.rotation.z=(slip?.r||0)*duck*.18;
    const numb=max(0,((p.chill||0)-18)/82)
    if(numb&&!game.reduceCombat&&!game.aim){
      const shake=numb*(.5+.5*sin(time*3.1))**3
      scene.position.y+=shake*.048*sin(67*time)+numb*.14
      scene.rotation.z+=shake*.016*sin(55*time)
    }
    const palms=bare(p,game.conjuring,time,grip,other,left,hand,open);
    if(palms&&game.conjuring.two)reach(support,palms[1].m.position,-3.29,-3.6,-2.89,null,-1);
    if(p.disarmed>game.w?.time){
      // Keep the empty glove in view until the fighter recovers the weapon.
      model.group.visible=false
      for(const item of offhand.values())item.visible=false
      glow=0
    }
    trace(dt,grip,glow/.14,model,equipped,(game.day??1)*(1-.62*(game.weather?.rain||0)));
    shadflies(game.shadflies,time,camera)
    support.scale.x=support.scale.z=arm.scale.x=arm.scale.z=isGun(equipped)?.8:1
    if(!isBow&&!isGun(equipped)){
      if(palms)pivot.copy(palms[0].m.position);
      else pivot.copy(free&&!hand.visible?heels.open:wrist).applyQuaternion(grip.quaternion).add(grip.position);
      reach(arm,pivot,x+1.53,-3.28-6.2*lower,-2.89,free?null:grip.quaternion,1,slash?1.56:.95);
    }
  }
  // Swimming hands are open, and lie flat on the water.
  function swimArm(){
    const hand=glove('swim'),arm=sleeve(),guard=armor(mats);
    arm.add(guard);
    return {hand,sleeve:arm,plates:guard,reach,heel:heels.swim,dress:p=>dressArm(arm,guard,p)};
  }
  // One arm by itself, with its hand made to hold something, or to swim.
  const arm_=pose=>{const a=swimArm();if(pose==='swim')return a;a.hand=glove(pose);a.heel=heels[pose];return a;};
  return { scene, camera, update, swimArm, arm:arm_, guns, get track(){return isGun(equipped)?guns.mount:grip} };
}
