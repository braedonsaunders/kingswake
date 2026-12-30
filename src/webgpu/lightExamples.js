// Small examples for the material owners. Maps keep their own UV
// transforms. Hook positions and normals are in the world except in place.
import {MeshStandardMaterial,MeshLambertMaterial,DoubleSide} from 'three/webgpu'
import {uniform,mix,smoothstep} from 'three/tsl'

export function masonry(map,normalMap){
 const m=new MeshStandardMaterial({map,normalMap,roughness:.94})
 m.defines.KW_PACKED=1
 // The shared stain crosses many tiles. Damp rises only a little way up.
 const damp=uniform(.66)
 m.kw={key:'masonry',colour:({colour,at})=>colour.mul(mix(damp,1,smoothstep(.04,.78,at.y)))}
 return m
}

export function leaf(map){
 const m=new MeshLambertMaterial({map,side:DoubleSide,alphaTest:.42})
 m.defines={KW_LEAF:1}
 // Keep a little more green at the tip facing the sky.
 m.kw={key:'leaf',colour:({colour,uv})=>colour.mul(uv.y.mul(.3).add(.78))}
 return m
}

export function cloth(map,color){
 const m=new MeshStandardMaterial({map,color})
 m.defines.KW_FIGURE=1
 // A dyed cloth with the gloss worn off it near the hem.
 const gloss=uniform(.32)
 m.kw={key:'cloth',
  colour:({colour,uv})=>colour.mul(smoothstep(.02,.1,uv.y).mul(.18).add(.82)),
  rough:({at})=>mix(.9,.52,gloss.mul(smoothstep(.55,1,at.y)))}
 return m
}
