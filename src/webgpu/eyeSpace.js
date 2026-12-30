// A power of two is exact at both ends of the lake. Keep this origin
// between the sun and colour passes, including the camera on a ship.
export function eyeOrigin(out,camera){
 const m=(camera.sunEye||camera).matrixWorld.elements
 return out.set(Math.round(m[12]/64)*64,0,Math.round(m[14]/64)*64)
}

// Move the translation before the matrix goes into a float32 buffer.
// Leave the skeleton and the scene graph in survey coordinates.
export function writeLocal(array,offset,matrix,origin){
 matrix.toArray(array,offset)
 const m=matrix.elements
 array[offset+12]=m[12]-origin.x
 array[offset+14]=m[14]-origin.z
}

// A decal or a footprint can use lake coordinates inside the instance
// buffer itself. Carry the local origin in the last row of the affine
// transform so subtraction happens before rotation, in both frames.
export function centreView(matrix){
 const m=matrix.elements
 const sx=m[0]**2+m[1]**2+m[2]**2,sz=m[8]**2+m[9]**2+m[10]**2
 const x=sx?Math.round(-(m[0]*m[12]+m[1]*m[13]+m[2]*m[14])/(64*sx))*64:0
 const z=sz?Math.round(-(m[8]*m[12]+m[9]*m[13]+m[10]*m[14])/(64*sz))*64:0
 m[3]=x;m[11]=z
 m[12]+=m[0]*x+m[8]*z
 m[13]+=m[1]*x+m[9]*z
 m[14]+=m[2]*x+m[10]*z
 return matrix
}
