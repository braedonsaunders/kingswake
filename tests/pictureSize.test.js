import test from 'node:test'
import assert from 'node:assert/strict'
import {pictureSize,strongChip} from '../src/pictureSize.js'
const tv=3840*2160,laptop=2880*1800
// A graphics chip on a screen that shows a new picture sixty times a second: a
// frame that is not ready waits for the next.
const play=(pick,cost,secs=120)=>{let late=0,n=0,changes=0,was=pick.scale;for(let t=0;t<secs;){const ms=cost(pick.scale*pick.scale*(pick.have||tv)),dt=Math.max(1,Math.ceil(ms/16.7-.02))*.0167;t+=dt;n++;if(dt>.0225)late++;pick.step(dt);if(pick.scale!==was){changes++;was=pick.scale}}return {late:late/n,changes}}
const points=p=>p.pixels
test('a television starts with as many points as a laptop, whatever share of its screen that is',()=>{
 const a=pictureSize({have:tv}),b=pictureSize({have:laptop});assert.ok(Math.abs(points(a)-points(b))<1e4);assert.ok(points(a)>2.1e6)
 assert.ok(points(pictureSize({have:tv,strong:true}))>4.5e6);assert.equal(pictureSize({have:tv,strong:true,quality:'high'}).scale,1);assert.ok(points(pictureSize({have:1300000,quality:'low'}))<=835000)
})
test('it goes up while every frame is in time, and no further than it is allowed',()=>{
 const p=pictureSize({have:tv});assert.ok(play(p,n=>4+n/1e6).late<.01);assert.ok(Math.abs(points(p)-4.6e6)<5e4);assert.ok(p.easy)
 const q=pictureSize({have:tv,quality:'high'});play(q,n=>4+n/1e6);assert.equal(q.scale,1)
})
test('a step too far is taken back once and not tried again straight away',()=>{
 const p=pictureSize({have:tv}),r=play(p,n=>5+n/2.6e5,200);assert.ok(points(p)<3.06e6&&points(p)>2.4e6,points(p));assert.ok(r.late<.03,'late '+r.late);assert.ok(r.changes<8,'changes '+r.changes)
})
test('a chip that cannot keep up gets fewer points until it can',()=>{
 const p=pictureSize({have:tv}),r=play(p,n=>4+n/1e5,60);assert.ok(points(p)<1.3e6&&points(p)>=9e5-1,points(p));play(p,n=>4+n/1e5,20)
})
test('when the points are not what it is waiting for, it keeps them',()=>{
 const p=pictureSize({have:tv}),was=p.scale;play(p,()=>30,60);assert.equal(p.scale,was)
})
test('which chips are strong',()=>{
 for(const n of ['Apple M5 Max','Apple M2 Pro','GeForce RTX 4080','GeForce RTX 3060 Laptop GPU'])assert.ok(strongChip(n),n)
 for(const n of ['Apple M1','Apple M5','GeForce GTX 1650','GeForce RTX 2050','Intel Iris Xe Graphics',''])assert.ok(!strongChip(n),n)
})
