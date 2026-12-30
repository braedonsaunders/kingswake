import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { frame, pieceCollision } from '../shared/carpentry.js';
import { makePiece } from '../src/carpentry.js';
import { homes, fittings, homeFloor, homeCollision } from '../shared/homes.js';
import { plans, structureCollision, inside } from '../shared/rules.js';
import { building } from '../src/frontier.js';
import { realmLand, stride } from '../shared/lakeside.js';
import { World } from '../server/world.js';
import { loadAtlas } from '../server/atlas.js';

const turns = [0,1,2,3];
const kinds = Object.keys(homes);
const walkable = kinds.filter(k => k !== 'wall');
const site = (kind,r) => ({ kind, x: 23, z: -12.5, y: 4.25, r, done: true });
const point = (b,u,v,dy=0) => new Vector3(u,dy,v)
  .applyAxisAngle(new Vector3(0,1,0),b.r*Math.PI/2).add(b);
function hit(b,u,v,dy=0,pad=0) {
  const p = point(b,u,v,dy);
  return homeCollision(b,p.x,p.y,p.z,pad);
}
function floor(b,u,v) {
  const p = point(b,u,v);
  return homeFloor(b,p.x,p.z);
}
function cast(group,from,direction,far=Infinity) {
  return new Raycaster(new Vector3(...from),new Vector3(...direction),0,far)
    .intersectObject(group)[0];
}

test('the player kit preserves all six plots, cached geometry and independent blueprint materials',()=>{
  for (const kind of kinds) {
    const {w,d} = plans[kind];
    assert.deepEqual([homes[kind].w,homes[kind].d],[w,d]);
    const group=building(kind), copy=building(kind);
    assert.ok(group.isGroup && group.children.length && group.children.length<=8);
    const {min,max}=new Box3().setFromObject(group);
    // Sills, lanterns and barge boards have a small weather overhang.
    assert.ok(min.x>=-w/2-.15 && max.x<=w/2+.15 && min.z>=-d/2-.15 && max.z<=d/2+.15,kind);
    assert.ok(kind==='wall' ? min.y<=-3 : min.y>=-.38 && min.y<0);
    let triangles=0;
    for (const [i,m] of group.children.entries()) {
      const g=m.geometry;
      assert.equal(copy.children[i].geometry,g);
      for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
      triangles+=g.index.count/3;
      m.material=null;
      assert.ok(copy.children[i].material.isMaterial);
    }
    assert.ok(triangles<(kind==='keep'?50000:23000),kind);
  }
});

test('the main, reflection and shadow passes restore shared buffers after distance culling',()=>{
  const camera=new PerspectiveCamera();
  for (const kind of kinds) {
    const near=building(kind), far=building(kind);
    far.position.z=-87;
    far.updateMatrixWorld(true);
    let full=0, middle=0, distant=0;
    for (const [i,m] of far.children.entries()) {
      const g=m.geometry;
      full+=g.index.count;
      m.onBeforeRender(null,null,camera,g);
      const count=g.drawRange.count;
      assert.equal(count%3,0);
      assert.ok(count>=0 && count<=g.index.count);
      distant+=count;
      m.onAfterRender();
      assert.equal(g.drawRange.count,Infinity);
      // The sun's camera carries the eye it draws for.
      const sun=new PerspectiveCamera();
      sun.sunEye=camera;
      m.onBeforeRender(null,null,sun,g);
      assert.equal(g.drawRange.count,count);
      m.onAfterRender();
      assert.equal(g.drawRange.count,Infinity);
      camera.zoom=2.5;
      m.onBeforeRender(null,null,camera,g);
      middle+=g.drawRange.count;
      assert.ok(g.drawRange.count>=count && g.drawRange.count<=g.index.count);
      m.onAfterRender();
      camera.zoom=1;
      near.children[i].onBeforeRender(null,null,camera,g);
      assert.equal(g.drawRange.count,Infinity);
      near.children[i].onAfterRender();
    }
    assert.ok(distant>0 && distant<=middle && middle<full,kind);
  }
});

test('floor height is absolute, includes shared seams and leaves trestle underpasses open',()=>{
  for (const kind of walkable) for (const r of turns) {
    const b=site(kind,r), {w,d}=homes[kind];
    assert.equal(floor(b,0,0),b.y);
    for (const s of [-1,1]) {
      assert.equal(floor(b,s*w/2,0),b.y);
      assert.equal(floor(b,0,s*d/2),b.y);
      assert.equal(floor(b,s*(w/2+.001),0),-Infinity);
      assert.equal(floor(b,0,s*(d/2+.001)),-Infinity);
      assert.ok(!hit(b,s*(w/2-.1),0,-2.2));
      assert.ok(hit(b,s*(w/2-.1),0,-1.18));
    }
    assert.ok(!hit(b,0,0,23));
  }
  for (const k of ['wall','deck','constructor','unknown']) assert.equal(floor(site(k,0),0,0),-Infinity);
  assert.equal(hit(site('deck',0),0,0),false);
});

test('doors admit a player in all orientations, but not through jambs, backs, side windows or lintels',()=>{
  for (const kind of walkable) for (const r of turns) {
    const b=site(kind,r), {door,w,d,lintel}=homes[kind];
    for (const s of [-1,1]) {
      assert.equal(hit(b,s*(door/2-.17),d/2-.12,0,.15),false);
      assert.equal(hit(b,s*(door/2-.11),d/2-.12,0,.15),true);
      assert.equal(hit(b,s*(w/2-.15),0),true);
    }
    assert.equal(hit(b,0,d/2-.16,lintel-1.69),true);
    assert.equal(hit(b,0,-d/2+.16),true);
    for (let v=d/2+.6;v>=0;v-=.06) assert.ok(!hit(b,0,v,0,.15),kind);
    for (const [name,[u,v]] of Object.entries(fittings[kind])) assert.ok(hit(b,u,v),kind+' '+name);
  }
  for (const r of turns) {
    const b=site('wall',r);
    for (const u of [-1.9,0,1.9]) assert.ok(hit(b,u,0,1.3));
    assert.ok(!hit(b,0,.67,0,.15));
  }
});

test('raycasts find real thresholds and uninterrupted passage at shin, shoulder and eye level',()=>{
  for (const kind of walkable) {
    const group=building(kind), {d,w,door}=homes[kind];
    const front=d/2;
    for (const x of [-.26,0,.26]) for (const y of [.18,1.21,1.72]) {
      assert.ok(!cast(group,[x,y,front+1],[0,0,-1],front+1),kind+' blocked at '+[x,y]);
    }
    const hit=cast(group,[.243,.81,front-.147],[0,-1,0]);
    assert.ok(hit && Math.abs(hit.point.y)<.001,kind+' threshold');
    assert.ok(cast(group,[door/2+.086,1.47,front+1],[0,0,-1],2));
    assert.ok(cast(group,[w/2+1,.44,.2],[-1,0,0],2));
    assert.ok(cast(group,[.157,.41,-front-1],[0,0,1],2));
  }
  assert.ok(cast(building('wall'),[0,1.56,3],[0,0,-1]));
  assert.ok(!cast(building('keep'),[0,1.6,7],[0,0,-1],9.86));
  assert.ok(!cast(building('cottage'),[-3,1.49,.31],[1,0,0],1.44));
});

// A level meadow with nothing growing on it.
const atlas=loadAtlas(),bare=new Proxy({},{get:()=>-1});
const meadow=y=>realmLand({...atlas,height:()=>y,water:()=>false,still:null});
function walker(b,u,v,ground=b.y-.22) {
  const p=point(b,u,v);
  return {p:{x:p.x,z:p.z,y:ground,yaw:-b.r*Math.PI/2},t:meadow(ground),w:{builds:[b],felled:bare}};
}
function advance({p,t,w},frames,fwd) {
  const speed=4.8*fwd;
  for (let i=0;i<frames;i++) stride(t,p,speed*Math.sin(p.yaw),-speed*Math.cos(p.yaw),1/60,w);
}

test('real movement walks into and back out of each rotated home, stopping at walls',()=>{
  for (const kind of walkable) for (const r of turns) {
    const b=site(kind,r), {w,d}=homes[kind];
    const entry=d/2+.6;
    const g=walker(b,0,entry);
    const frames=Math.round(entry*60/4.8);
    advance(g,frames,1);
    assert.ok(Math.hypot(g.p.x-b.x,g.p.z-b.z)<.14,kind+' facing '+r);
    assert.equal(g.p.y,b.y);
    assert.equal(structureCollision(b,g.p,.15),false);
    advance(g,frames+11,-1);
    assert.ok(!inside(b,g.p,.2));
    assert.equal(g.p.y,b.y-.22);
    const flank=walker(b,w/2-.39,entry);
    advance(flank,35,1);
    assert.ok(!inside(b,flank.p),kind);
  }
  const wall=site('wall',1), g=walker(wall,0,1.4);
  advance(g,50,1);
  assert.ok(g.p.x>wall.x+.5);
});

test('stair approach, raised deck and underpass resolve at three different heights',()=>{
  const b={...site('cottage',3),posts:[6,6,6,6],steps:5};
  const g=walker(b,0,4.5,b.y-1.27);
  advance(g,60,1);
  assert.equal(g.p.y,b.y);
  assert.ok(inside(b,g.p));
  const under=walker(b,0,4.5,b.y-3.5);
  advance(under,113,1);
  assert.ok(under.p.x>b.x+3);
  assert.equal(under.p.y,b.y-3.5);
});

test('raised timber bays leave headroom underneath and stop players at a low soffit',()=>{
  for (const r of turns) {
    const b={...site('deck',r),posts:[5,5,5,5]};
    const low=walker(b,0,2,b.y-1.6);
    advance(low,35,1);
    assert.equal(inside(b,low.p),false);
    const high=walker(b,0,2,b.y-2.35);
    advance(high,49,1);
    const p=point(b,0,-1.9);
    assert.ok(Math.hypot(high.p.x-p.x,high.p.z-p.z)<.25);
    assert.equal(high.p.y,b.y-2.35);
  }
});

test('the harbour bell hangs over the street side only and leaves a clear walking route',()=>{
  const {z,clapper}=frame.bell;
  // Offset the ray a millimetre from the sphere's pole.
  const first=cast(makePiece('arch'),[.001,1.72,z],[0,1,0]);
  assert.ok(first && Math.abs(first.point.y-(clapper-.038))<.001);
  for (const r of turns) {
    const b=site('arch',r);
    for (const [v,dy,expected] of [[z,0,false],[z,.6,false],[z,.66,true],[-z,.66,false]]) {
      const p=point(b,0,v,dy);
      assert.equal(pieceCollision(b,p.x,p.y,p.z),expected);
    }
  }
});

test('a completed forge accepts a steel commission from inside the workroom',()=>{
  const game=new World(), p=game.add('smith','Larch');
  const b={...site('smithy',2),id:43,x:-21000,z:383,y:game.atlas.height(-21000,383)+.21};
  game.w.province.builds.push(b);
  Object.assign(p.travel,{x:b.x,y:b.y,z:b.z});
  assert.ok(!structureCollision(b,p.travel,.15));
  p.gold=6;
  game.action(p,{type:'craft',kind:'order'});
  assert.ok(p.gear.steel);
  assert.equal(p.gold,0);
});

test('courtyard pier bases and projecting forge stock match the walkable boundary',()=>{
  for (const kind of ['keep','smithy']) {
    const group = building(kind);
    const samples = kind==='keep' ? [[3.61,.915],[-3.61,.915]] : [[-1.7,.24],[-1.7,.41]];
    for (const [u,v] of samples) {
      const h = cast(group,[u,1.66,v],[0,-1,0],1.6);
      assert.ok(h && h.point.y>.8,kind);
      for (const r of turns) assert.ok(hit(site(kind,r),u,v));
    }
  }
  const b=site('keep',1);
  assert.equal(hit(b,1.265,5.28,1.24,.15),true);
  assert.equal(hit(b,0,5.28,1.24,.15),false);
});

test('one continuous circuit connects the gate to the well, stalls, tower alleys and council table',()=>{
  for (const r of turns) {
    const b=site('keep',r);
    const route=[[0,6.2],[0,4.27],[-4.67,4.27],[-5,1.42],[-5,-2.49],[-5,1.42],
      [0,1.42],[0,-2.68],[0,1.42],[4.91,1.42],[4.91,-2.49],[4.91,1.42],
      [1.58,1.42],[1.58,4.09],[0,4.09],[0,6.2]];
    for (let i=1;i<route.length;i++) {
      const [x,z]=route[i-1], [toX,toZ]=route[i];
      for (let k=0;k<=70;k++) {
        const u=x+(toX-x)*k/70, v=z+(toZ-z)*k/70;
        assert.ok(!hit(b,u,v,0,.15),'blocked at '+[u,v]);
      }
    }
  }
});
