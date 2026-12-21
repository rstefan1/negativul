import * as T from '../vendor/three/three.module.min.js'

export function buildStreet(scene,barriers){
  const cube=new T.BoxGeometry()
  function box(x,y,z,w,h,d,color,angle=0,solid=false){
    const mesh=new T.Mesh(cube,new T.MeshLambertMaterial({color}))
    mesh.scale.set(w,h,d)
    mesh.position.set(x,y,z)
    mesh.rotation.y=angle
    scene.add(mesh)
    if(solid)barriers.push({x,z,w,d,angle})
    return mesh
  }
  box(0,-.1,0,140,.2,140,0x787777)
  box(10.9,6,-13.6,12,12,24,0xb29975,0,true)
  box(-15,6,-20,12,12,56,0xb9a892,0,true)
  box(-10,1.5,21,14,3,2.4,0xc58b2a,.256,true)
}
