import test from 'node:test';
import assert from 'node:assert/strict';
import { Raycaster, Vector3 } from 'three';
import { Terrain } from '../shared/terrain.js';
import { makeLand } from '../src/land.js';

const drill = z => ({ x: 0, y: 0.35, z, r: 2.15 });
const near = (actual, expected, tolerance = 0.05) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

test('meadows, shorelines, harbor and a narrow, tall ridge', () => {
  const t = new Terrain();
  near(t.height(0, 34), 4);
  for (const x of [-13, 13]) {
    for (const dx of [-3, 0, 3]) for (const z of [25, 28, 31]) {
      near(t.height(x + dx, z), t.height(x, 28), 0.15);
    }
  }
  assert.ok(t.height(2, -40) > 2);
  near(t.height(0, 14), 0);
  near(t.height(0, -26), 0);
  assert.ok(t.height(0, 0) > 6);
  assert.ok(t.height(-13, 0) > 10 && t.height(20, 0) > 10);
  for (const sign of [-1, 1]) {
    assert.equal(t.water(0, 3.5 * sign), false);
    assert.equal(t.water(0, 4.5 * sign), true);
    assert.equal(t.canBoat(0, 6 * sign), true);
    assert.equal(t.canBoat(70 * sign, 0), true);
  }
  assert.equal(t.canBoat(0, 12), true);
  assert.equal(t.water(0, 13.8), true);
  assert.equal(t.canBoat(0, 13.8), false);
});

test('a sealed excavation has a dry floor, walls and an intact roof', () => {
  const t = new Terrain();
  const oldRoof = t.height(0, 0);
  assert.equal(t.edit(drill(0)), true);
  assert.equal(t.edit(drill(0)), false);
  assert.equal(t.edit({ ...drill(0), y: 50 }), false);
  assert.equal(t.edit({ ...drill(0), z: NaN }), false);
  assert.equal(t.solid(0, -0.8, 0), false);
  assert.equal(t.solid(0, -2, 0), true);
  assert.equal(t.solid(0, 3, 0), true);
  assert.equal(t.height(0, 0), oldRoof);
  near(t.floor(0, 0, 0), -1.8);
  near(t.floor(0, oldRoof - 0.2, 0), oldRoof);
  assert.equal(t.wet(0, -0.8, 0), false);
  assert.equal(t.water(0, 0), false);
  assert.equal(t.canBoat(0, 0), false);
  const origin = { x: 0, y: 0, z: 0 };
  assert.equal(t.ray(origin, { x: 0, y: 2, z: 0 }, 2.3), null);
  near(t.ray(origin, { x: 0, y: 2, z: 0 }, 3).y, 2.5);
  near(t.ray(origin, { x: 0, y: -1, z: 0 }, 3).y, -1.8);
});

test('one breach floods prior cuts, then a second opens a skiff route that survives restore', () => {
  const edits = [0, -1.8, 1.8, 3.8, -3.8].map(drill);
  const t = new Terrain(edits.slice(0, 3));
  assert.equal(t.wet(0, -0.2, -1.8), false);
  assert.equal(t.edit(edits[3]), true);
  assert.equal(t.water(0, -1.8), true);
  assert.equal(t.wet(0, -0.2, -1.8), true);
  assert.equal(t.wet(0, 0.01, -1.8), false);
  assert.equal(t.wet(0, -2.3, -1.8), false);
  assert.equal(t.canBoat(0, -4.1), false);
  assert.equal(t.edit(edits[4]), true);

  const restored = new Terrain(JSON.parse(JSON.stringify(edits)));
  for (let z = -6; z <= 6; z += 0.125) {
    assert.ok(t.canBoat(0, z), `blocked at ${z}`);
    assert.ok(restored.canBoat(0, z));
    for (const x of [0, 0.81, 1.91, 2.43]) {
      assert.equal(restored.floor(x, 0, z), t.floor(x, 0, z));
      assert.equal(restored.height(x, z), t.height(x, z));
      assert.equal(restored.water(x, z), t.water(x, z));
      assert.equal(restored.wet(x, -0.45, z), t.wet(x, -0.45, z));
    }
  }
  assert.ok(restored.solid(0, 4, 0));
  assert.equal(new Terrain().water(0, 0), false);
});

test('submerged connections carry water under solid roofs without inventing a surface', () => {
  const t = new Terrain();
  for (const z of [0, 1.7, 3.4]) t.edit({ x: 0, y: -2.25, z, r: 1.45 });
  assert.equal(t.wet(0, -2.25, 0), false);
  t.edit({ x: 0, y: -2.25, z: 5.1, r: 1.45 });
  assert.equal(t.wet(0, -2.25, 0), true);
  assert.equal(t.solid(0, 0, 0), true);
  assert.equal(t.water(0, 0), false);
  assert.equal(t.canBoat(0, 0), false);
  t.edit({ x: 0, y: -0.8, z: 0, r: 1.45 });
  assert.equal(t.water(0, 0), true);
  assert.equal(t.canBoat(0, 0), false, 'low ceiling');
});

test('level drilling from a skiff can clear both entrances without beaching', () => {
  const t = new Terrain();
  let z = 8;
  for (let i = 0; i < 4; i++) {
    const hit = t.ray({ x: 0, y: 1.18, z }, { x: 0, y: 0, z: -1 }, 5.7);
    assert.ok(hit);
    assert.ok(t.edit(drill(hit.z - 0.46)));
    while (z > -6 && t.canBoat(0, z - 0.05)) z -= 0.05;
  }
  assert.ok(z <= -6);
  assert.equal(t.ray({ x: 0, y: 1, z: 6 }, { x: 0, y: 0, z: -1 }, 12), null);
});

test('local mesh refresh exposes the cavity floor and ceiling, preserving distant geometry', () => {
  const t = new Terrain();
  const { group, update } = makeLand(t);
  const before = group.children.map(m => m.geometry);
  const e = drill(0);
  assert.ok(t.edit(e));
  update(e);
  const changed = group.children.filter((m, i) => m.geometry !== before[i]);
  assert.ok(changed.length > 0 && changed.length <= 4);
  for (const dy of [-1, 1]) {
    const ray = new Raycaster(new Vector3(), new Vector3(0, dy, 0), 0, 3);
    const hit = ray.intersectObjects(changed)[0];
    assert.ok(hit);
    near(hit.point.y, t.ray(ray.ray.origin, ray.ray.direction, 3).y, 0.08);
    assert.ok(hit.face.normal.y * dy < -0.9);
  }
  for (const mesh of group.children) mesh.geometry.dispose();
  group.children[0].material.dispose();
});
