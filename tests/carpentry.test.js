import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Raycaster, Vector3 } from 'three';
import { pieces, pieceHeight, pieceError, pieceFloor, pieceCollision } from '../shared/carpentry.js';
import { makePiece } from '../src/carpentry.js';
import { loadAtlas } from '../server/atlas.js';
import { realmLand } from '../shared/lakeside.js';

const flat = h => ({ height: () => h });
const build = (kind, r = 0) => ({ kind, x: 7.5, y: 4.13, z: -3, r });

test('shore modules match the harbour and step up over small variations in dry ground', () => {
  for (const kind of Object.keys(pieces)) {
    const b = build(kind);
    for (const h of [-4, -1, 0, .25]) {
      assert.equal(pieceError(flat(h), b), '');
      assert.equal(pieceHeight(flat(h), b), .33);
    }
    assert.equal(pieceHeight(flat(.26), b), .53);
    assert.equal(pieceHeight(flat(3), b), 3.13);
    assert.equal(pieceHeight(flat(3.04), b), 3.13);
    assert.match(pieceError(flat(-5), b), /bottom/);
    assert.ok(pieceError(flat(NaN), b));
  }
});

test('survey sees ridges between posts and follows the rotated plan', () => {
  const b = build('arch');
  const ridge = { height: (x, z) => x === b.x + .75 && z === b.z + .25 ? 3 : 1 };
  assert.match(pieceError(ridge, b), /steep/);
  assert.ok(pieceHeight(ridge, b) > 3);
  for (const r of [1, 3]) {
    assert.equal(pieceError(ridge, { ...b, r }), '');
    assert.equal(pieceHeight(ridge, { ...b, r }), 1.13);
  }
});

test('a half-grid pier joins dry land to deep water across both exact seams', () => {
  const t = realmLand(loadAtlas());
  const x = -21054.5;
  const pier = [['canopy', 381], ['arch', 383], ['deck', 385]].map(([kind, z]) => {
    const b = { kind, x, z, r: 0 };
    assert.equal(pieceError(t, b), '');
    return { ...b, y: pieceHeight(t, b) };
  });
  assert.equal(t.water(x, 379.4), false);
  assert.equal(t.water(x, 385), true);
  let feet = t.height(x, 379.4);
  for (let i = 0; i <= 56; i++) {
    const z = 379.5 + i / 8;
    const surface = Math.max(...pier.map(b => pieceFloor(b, x, z)));
    assert.ok(surface > Math.max(0, t.height(x, z)), `uncovered at ${z}`);
    assert.ok(Math.abs(surface - feet) < .53);
    assert.ok(pier.every(b => !pieceCollision(b, x, feet, z)));
    feet = surface;
  }
  assert.equal(feet, .33);
  assert.equal(pieceFloor(pier[2], x, 386.51), -Infinity);
});

test('posts, openings, boards and solid rails track the four Three.js quarter turns', () => {
  for (let r = 0; r < 4; r++) {
    const world = (b, u, v) => new Vector3(u, 0, v)
      .applyAxisAngle(new Vector3(0, 1, 0), r * Math.PI / 2).add(b);
    function blocked(kind, u, v, dy = 0) {
      const b = build(kind, r), p = world(b, u, v);
      return pieceCollision(b, p.x, p.y + dy, p.z);
    }
    for (const [kind, plan] of Object.entries(pieces)) {
      const b = build(kind, r);
      for (const gap of [-.01, .01]) {
        const p = world(b, plan.w / 2 + gap, plan.d / 2 + gap);
        assert.equal(pieceFloor(b, p.x, p.z), gap < 0 ? b.y : -Infinity);
      }
      assert.equal(blocked(kind, 0, 0, 5), false);
      assert.equal(blocked(kind, 0, 0, -6), false);
    }
    assert.equal(blocked('deck', 1.25, 1.25), false);
    assert.equal(blocked('deck', 1.25, 1.25, -1), true);
    assert.equal(blocked('canopy', 1.25, 1.25), true);
    assert.equal(blocked('canopy', 0, 1.25), false);
    assert.equal(blocked('arch', 1.34, 0), true);
    assert.equal(blocked('arch', 0, 0), false);
    assert.equal(blocked('arch', 0, 1.34), false);
    assert.equal(blocked('rail', 1, 0), true);
    assert.equal(blocked('rail', 1, 0, 1.1), false);
    assert.equal(blocked('rail', 0, 1), false);
    assert.equal(blocked('window', 0, 0), true);
    assert.equal(blocked('trophy', 0, 0), true);
  }
});

test('meshes stay within their plans, share buffers and allow independent blueprint materials', () => {
  for (const [kind, { w, d }] of Object.entries(pieces)) {
    const group = makePiece(kind), other = makePiece(kind);
    assert.ok(group.isGroup && group.children.length > 0 && group.children.length <= 3);
    const { min, max } = new Box3().setFromObject(group);
    assert.ok(min.x >= -w / 2 && max.x <= w / 2 && min.z >= -d / 2 && max.z <= d / 2, kind);
    assert.ok(min.y <= -4.6 && max.y >= 0);
    group.children.forEach((mesh, i) => {
      assert.ok(mesh.castShadow && mesh.receiveShadow);
      assert.equal(other.children[i].geometry, mesh.geometry);
      for (const attr of Object.values(mesh.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite));
      mesh.material = null;
      assert.ok(other.children[i].material.isMaterial);
    });
  }
});

test('raycasts confirm the floor height, clear sight through the shutters and headroom in the arch', () => {
  const cast = (kind, from, dir) => new Raycaster(new Vector3(...from), new Vector3(...dir))
    .intersectObject(makePiece(kind))[0];
  for (const kind of Object.keys(pieces)) {
    // A point on a board to the front of the centreline, clear of furniture.
    const hit = cast(kind, [.34, .5, .4], [0, -1, 0]);
    assert.ok(Math.abs(hit.point.y) < 1e-5, kind);
  }
  const front = [0, 0, -1];
  assert.ok(cast('window', [0, .6, 2], front));
  assert.equal(cast('window', [0, 1.63, 2], front), undefined);
  for (const x of [-.95, 0, .95]) {
    assert.equal(cast('arch', [x, 1.85, 2], front), undefined);
    assert.equal(cast('canopy', [x, 1.85, 2], front), undefined);
  }
  assert.ok(cast('arch', [1.34, 1.63, 2], front));
  assert.ok(cast('canopy', [0, 1.63, 0], [0, 1, 0]));
});
