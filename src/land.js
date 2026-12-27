import * as THREE from 'three';
import {forestFloor} from './wildFloor.js';
import {earthGLSL, earthUniforms} from './earth.js';
import {stoneMaps, geology, granite} from './wildStone.js';
import { CELL, LIMIT, SIZE, BED } from '../shared/terrain.js';

// Surface nets. A cell that straddles the boundary contributes one vertex
// at the centroid of its edge crossings. A sign-changing edge owns a quad
// between the four cells touching it. Neighbouring tiles duplicate only
// their border vertices, evaluating positions and normals in world space.
const TILE = 36;
const CELLS = SIZE - 1;
const OFFSET = (TILE - CELLS % TILE) % TILE / 2;
const edges = [];
for (let a = 0; a < 8; a++) {
  for (const axis of [1, 2, 4]) if (!(a & axis)) edges.push([a, a | axis]);
}
const crossings = Array.from({ length: 256 }, (_, mask) =>
  edges.filter(([a, b]) => ((mask >> a) ^ (mask >> b)) & 1));

export function buildTile(t, x0, z0, x1, z1, ids, layers, width = TILE) {
  const positions = [], normals = [], surface = [], indices = [];
  const corner = new Float64Array(8);
  const sx = layers, sz = sx * (width + 1);
  const left = Math.max(0, x0 - 1), back = Math.max(0, z0 - 1);

  function quad(p, u, v, outward) {
    const a = ids[p], c = ids[p - u - v];
    const b = ids[p - (outward ? u : v)], d = ids[p - (outward ? v : u)];
    // Split over the shorter diagonal on curved and saddle-shaped faces.
    if (distance2(a, c) < distance2(b, d)) indices.push(a, b, c, a, c, d);
    else indices.push(a, b, d, b, c, d);
  }

  function distance2(a, b) {
    a *= 3;
    b *= 3;
    return (positions[a] - positions[b]) ** 2 + (positions[a + 1] - positions[b + 1]) ** 2
      + (positions[a + 2] - positions[b + 2]) ** 2;
  }

  const { low, high, base, scale } = t;
  for (let z = back; z < z1; z++) {
    for (let x = left; x < x1; x++) {
      const i = z * SIZE + x;
      const end = Math.max(high[i], high[i + 1], high[i + SIZE], high[i + SIZE + 1]);
      const start = Math.min(low[i], low[i + 1], low[i + SIZE], low[i + SIZE + 1]);
      for (let k = start; k < end; k++) {
        corner[0] = t.sample(i, k);
        corner[1] = t.sample(i + 1, k);
        corner[2] = t.sample(i, k + 1);
        corner[3] = t.sample(i + 1, k + 1);
        corner[4] = t.sample(i + SIZE, k);
        corner[5] = t.sample(i + SIZE + 1, k);
        corner[6] = t.sample(i + SIZE, k + 1);
        corner[7] = t.sample(i + SIZE + 1, k + 1);
        let mask = 0;
        for (let c = 0; c < 8; c++) if (corner[c] <= 0) mask |= 1 << c;
        if (mask === 0 || mask === 255) continue;

        const cut = crossings[mask];
        let u = 0, v = 0, w = 0;
        for (let n = 0; n < cut.length; n++) {
          const a = cut[n][0], b = cut[n][1];
          const f = corner[a] / (corner[a] - corner[b]);
          u += a & 1 ? 1 : b & 1 ? f : 0;
          v += a & 2 ? 1 : b & 2 ? f : 0;
          w += a & 4 ? 1 : b & 4 ? f : 0;
        }
        u /= cut.length;
        v /= cut.length;
        w /= cut.length;
        const px = (x + u) * CELL - LIMIT, py = (k + v) * CELL, pz = (z + w) * CELL - LIMIT;
        const p = (z - back) * sz + (x - left) * sx + k - BED;
        ids[p] = positions.length / 3;
        positions.push(px, py, pz);
        if (t.border && (x === left || x === x1-1 || z === back || z === z1-1)) t.border(positions,x,z);

        // Symmetric gradients keep the lighting continuous across both
        // tile seams and the joins between overlapping excavations.
        const h = CELL * 0.72;
        let nx = t.density(px + h, py, pz) - t.density(px - h, py, pz);
        let ny = t.density(px, py + h, pz) - t.density(px, py - h, pz);
        let nz = t.density(px, py, pz + h) - t.density(px, py, pz - h);
        const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1);
        nx *= inv;
        ny *= inv;
        nz *= inv;
        normals.push(nx, ny, nz);

        // Signed distance below the old surface separates fresh cut stone
        // from lichens and turf, even when the tunnel still has a roof.
        const depth = (1 - w) * ((1 - u) * (base[i] - py) * scale[i]
          + u * (base[i + 1] - py) * scale[i + 1])
          + w * ((1 - u) * (base[i + SIZE] - py) * scale[i + SIZE]
          + u * (base[i + SIZE + 1] - py) * scale[i + SIZE + 1]);
        // Local horizon occlusion and skylight loss under unbroken rock.
        const reach = 1.15;
        const occlusion = Math.max(0, -t.density(px - reach, py + 0.3, pz))
          + Math.max(0, -t.density(px + reach, py + 0.3, pz))
          + Math.max(0, -t.density(px, py + 0.3, pz - reach))
          + Math.max(0, -t.density(px, py + 0.3, pz + reach));
        const ao = Math.max(0.32, 1 - Math.min(0.32, occlusion * 0.15)
          - Math.min(0.38, Math.max(0, depth) * 0.12) - Math.max(0, -ny) * 0.24);
        surface.push(depth, ao);

        if (x < x0 || z < z0) continue;
        const out = (mask & 1) !== 0;
        if (z && out !== !!(mask & 2)) quad(p, 1, sz, out);
        if (x && z && out !== !!(mask & 4)) quad(p, sz, sx, out);
        if (x && out !== !!(mask & 16)) quad(p, sx, 1, out);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('surface', new THREE.Float32BufferAttribute(surface, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

// World projections keep mineral veins continuous over cliffs, excavations
// and their ceilings. Use the standard material's lights, shadows and fog.
const varying = `
  varying vec3 vLandPosition;
  varying vec3 vLandNormal;
  varying vec2 vSurface;
`;

const groundColor = `
  vec3 p = vLandPosition;
  vec3 landN = normalize(vLandNormal);
  float range = length(vViewPosition);
  float fill = 1. - smoothstep(-.24,-.045,vSurface.x);
  float uncut = (1.-fill) * (1.-smoothstep(.055,.29,vSurface.x));
  ${granite}
  vec4 cover = texture2D(forest, p.xz/worldSpan+.5);
  vec4 turf = texture2D(minerals, vec2(p.x*.54 + p.z*.37, p.z*.5 - p.x*.29));
  float freckle = .41*turf.g + .32*grit.g + .27*grit.b - .5;
  float elevation = p.y + .37*(rock.a-.5) + .18*coarse;
  float level = landN.y + .22*(mottling-.5) + .13*freckle;
  float beach = smoothstep(.59,.98,level)*(1.-smoothstep(.21,.73,elevation))*uncut;
  float beds = smoothstep(.6,.86,level)*smoothstep(.14,.59,elevation)
    * (1.-smoothstep(.14,.81,vSurface.x));
  float canopy = smoothstep(.06,.97,cover.g + freckle*.83);
  float trail = smoothstep(.14,.86,cover.r + freckle*.94 + .27*(turf.r-.5));
  float meadow = smoothstep(.69,.91,level+freckle*.22)
    * smoothstep(.19,.62,elevation+.23*turf.r)*uncut;
  float moss = smoothstep(.37,.88,level)*smoothstep(.42,.67,mottling + .34*freckle)
    * smoothstep(.06,.45,elevation)*uncut;
  soilStart(p.xz,range);
  float soft = max(max(beach,fill),max(beds,meadow));
  float stone = 1.-soft;
  // The old veins and seams tint the scan, so each cliff keeps its strata.
  vec3 vein = clamp(granite/max(.02,dot(granite,vec3(.2126,.7152,.0722))),.6,1.5)
    * (.55+1.9*smoothstep(.02,.4,dot(granite,vec3(.2126,.7152,.0722))));
  vec3 cool = vec3(.66,.72,.86)*vein;
  face(L_CLIFF,p,landN,stone*(1.-.7*moss),cool);
  face(L_MOSS,p,landN,stone*moss,vec3(.86,.95,.8)*vein);
  float left = 1.-stone;
  float dug = min(left,fill);
  soil(L_MUD,p.xz,dug*.7,vec3(1.05,.86,.76));
  soil(L_GRAVEL,p.xz,dug*.45,vec3(1.));
  left -= dug;
  float shore = min(left,beach);
  float shingle = smoothstep(.35,.6,turf.r);
  soil(L_PEBBLES,p.xz,shore*shingle,vec3(1.));
  soil(L_SAND,p.xz,shore*(1.-shingle),vec3(2.3,2.1,1.75));
  left -= shore;
  float worn = left*trail;
  soil(L_TRAIL,p.xz,worn,vec3(.92,.86,.78));
  left -= worn;
  soil(L_LEAVES,p.xz,left*canopy*smoothstep(.36,.6,turf.r*.6+cover.b*.4),vec3(2.1,1.7,1.2));
  soil(L_FOREST,p.xz,left*canopy*.8,vec3(.9,.9,.66));
  float lush = smoothstep(.12,.8,cover.b);
  soil(L_GRASS,p.xz,left*(1.-canopy),mix(vec3(1.,.96,.6),vec3(.62,.82,.42),lush));
  soilEnd();
  float contact = 1.-uncut*(.6*cover.a+.12*canopy)*smoothstep(.22,.78,landN.y);
  diffuseColor.rgb *= soilC * contact * vSurface.y * (1.-.5*damp);
  float stoneAmount = stone;
`;

function landMaterial(terrain) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.88 });
  const maps = {
    ...stoneMaps(terrain),
    worldSpan: { value: LIMIT*2 },
    forest: { value: forestFloor(terrain).map }
  };
  material.addEventListener('dispose', () => Object.values(maps).forEach(m => m.value.dispose?.()));
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,maps,earthUniforms());
    shader.vertexShader = varying + 'attribute vec2 surface;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
        vLandPosition = position;
        vLandNormal = normal;
        vSurface = surface;`);
    shader.fragmentShader = varying + geology + earthGLSL + `
      uniform sampler2D forest;
      uniform float worldSpan;
    ` + shader.fragmentShader
      .replace('#include <color_fragment>', groundColor)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = mix(clamp(soilR*1.15,.3,1.), .28, damp*.8);`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(mat3(viewMatrix)*normalize(landN + soilN*1.1 - .8*stoneAmount*stoneSlope));`);
  };
  return material;
}

export function makeLand(terrain) {
  const group = new THREE.Group();
  group.name = 'Shield';
  const material = landMaterial(terrain);
  const tiles = [];
  // Live backfill can raise high[] well past the original skyline.
  const layers = terrain.high.reduce((a, b) => Math.max(a, b), 96) - BED + 1;
  const ids = new Uint32Array((TILE + 1) ** 2 * layers);
  const build = (x, z, endX, endZ) => buildTile(terrain, x, z, endX, endZ, ids, layers);
  for (let z = -OFFSET; z < CELLS; z += TILE) {
    for (let x = -OFFSET; x < CELLS; x += TILE) {
      const bounds = [Math.max(0, x), Math.max(0, z), Math.min(x + TILE, CELLS), Math.min(z + TILE, CELLS)];
      const mesh = new THREE.Mesh(build(...bounds), material);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      tiles.push({ mesh, bounds });
    }
  }
  function update(e) {
    // Include the distance-field band, border cell and AO sampling footprint.
    const margin = e.r + 2 * CELL + 2 * CELL + 1.15;
    for (const { mesh, bounds } of tiles) {
      const [x0, z0, x1, z1] = bounds;
      if (e.x + margin < x0 * CELL - LIMIT || e.x - margin > x1 * CELL - LIMIT
       || e.z + margin < z0 * CELL - LIMIT || e.z - margin > z1 * CELL - LIMIT) continue;
      const old = mesh.geometry;
      mesh.geometry = build(...bounds);
      old.dispose();
    }
  }
  return { group, update };
}
