import {Matrix4} from 'three/webgpu'
import {uniform,vec3,vec4,context,highpModelViewMatrix,highpModelNormalViewMatrix} from 'three/tsl'
import {centreView} from './eyeSpace.js'

export const eyeContext=common=>context({...common.value,modelViewMatrix:highpModelViewMatrix,modelNormalViewMatrix:highpModelNormalViewMatrix})

export const instanced=o=>o.isInstancedMesh||o.isBatchedMesh
export const centred=uniform(new Matrix4()).onObjectUpdate(({object,camera},self)=>
 centreView(self.value.multiplyMatrices(camera.matrixWorldInverse,object.matrixWorld)))
export function nearPoint(matrix,p){
 const anchor=vec3(matrix.element(0).w,0,matrix.element(2).w)
 return vec4(matrix.mul(vec4(p.sub(anchor),1)).xyz,1)
}
