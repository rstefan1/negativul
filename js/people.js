import * as T from '../vendor/three/three.module.min.js'

// Anonymous figures. The witness wears the same burgundy scarf as in the stills.
export function populate({scene,barriers,add,shadow,random,matte}){
  const wool=[0x4e4540,0x35373b,0x453533,0x2d3034,0x62584d,0x414544,0x373f4a]
  const ball=new T.SphereGeometry(.5,9,7)
  const coat=new T.CylinderGeometry(.42,.55,1,10)
  const book=new T.BoxGeometry()
  const walkers=[]
  function person(x,z,angle,role='group'){
    const moving=role==='walker',writing=role==='watch',woman=role==='witness'
    const tint=writing?0x303136:wool[Math.floor(random()*wool.length)]
    const scarf=woman?0x752634:random()>.5?0x312c2c:0x665c50
    const scale=woman?.94:.92+random()*.14
    const body=new T.Group()
    body.position.set(x,0,z)
    body.scale.setScalar(scale)
    body.rotation.y=angle
    body.updateMatrix()
    const block={x,z,w:.4,d:.4,angle:0}
    barriers.push(block)
    if(!moving)shadow(x,.015,z,1.45,1.1)
    const limbs=[]
    function part(shape,c,u,y,v,w,h,d,pitch=0){
      const o=new T.Object3D()
      o.position.set(u,y,v)
      o.scale.set(w,h,d)
      o.rotation.x=pitch
      o.updateMatrix()
      if(moving){
        const mesh=new T.Mesh(shape,new T.MeshLambertMaterial({color:c}))
        mesh.applyMatrix4(o.matrix)
        body.add(mesh)
        return mesh
      }
      o.applyMatrix4(body.matrix)
      add(shape,matte,c,...o.position.toArray(),...o.scale.toArray(),o.quaternion)
    }
    for(const dir of [-1,1]){
      const leg=part(coat,0x2e2e31,.103*dir,.31,0,.165,.58,.17)
      const foot=part(ball,0x252326,.103*dir,.07,.043,.19,.15,.32)
      const arm=part(ball,tint,.235*dir,1.1,writing?.11:.015,.16,.65,.19,writing?-.45:0)
      limbs.push({leg,foot,arm,dir})
      if(writing)part(ball,tint,.16*dir,1.02,.29,.145,.43,.145,1.3)
      part(ball,0x342c28,dir*(writing?.12:.235),writing?1.06:.8,writing?.43:.03,.115,.16,.13)
    }
    if(writing){
      part(book,0xd1c2a3,0,1.09,.43,.22,.025,.17,-.28)
      part(coat,0x242424,.04,1.16,.41,.013,.17,.013,-.6)
    }
    part(coat,tint,0,.94,0,.53,.9,.38)
    part(ball,tint,0,1.33,0,.59,.32,.4)
    part(ball,scarf,0,1.43,0,.4,.18,.39)
    part(ball,0x977662,0,1.58,writing?.09:.015,.26,.31,.26)
    part(ball,scarf,0,1.59,writing?.02:-.05,.29,.32,.24)
    part(ball,woman?scarf:0x302d2d,0,1.7,writing?.08:0,.32,.2,.34)
    if(woman)part(ball,scarf,0,1.28,-.175,.32,.44,.12)
    if(moving){
      scene.add(body)
      walkers.push({body,block,limbs,z})
    }
  }
  person(1.05,-15.6,2.1,'witness')
  for(let i=0;i<21;i++){
    person(1.98+(i%3)*.84+random()*.16,-16-Math.floor(i/3)*1.1-random()*.26,
      1.15+random()*.8)
  }
  person(1.6,-23.4,.64,'watch')
  person(2.42,-23.8,.4,'watch')
  person(-7.9,1,Math.PI,'walker')
  person(-7.8,-19,0,'walker')
  person(2.35,3,Math.PI,'walker')
  return (time,player)=>{
    for(const {body,block,limbs,z} of walkers){
      const travel=Math.min(11,time)
      const next=z+Math.cos(body.rotation.y)*travel
      if(Math.hypot(player.x-block.x,player.z-next)<.9)continue
      block.z=body.position.z=next
      const swing=travel<11?Math.sin(travel*5.8):0
      for(const {leg,foot,arm,dir} of limbs){
        leg.rotation.x=dir*swing*.36
        leg.position.z=-dir*swing*.1
        foot.position.z=.04-dir*swing*.2
        arm.rotation.x=-dir*swing*.22
      }
    }
  }
}
