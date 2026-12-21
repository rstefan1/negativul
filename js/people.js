import * as T from '../vendor/three/three.module.min.js'

// Revolve a tailor's profile around the vertical axis. The folds vary across
// the hem and fade out at the shoulders.
function profile(rows,folds=0){
  const shape=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),folds?24:12)
  const pos=shape.attributes.position
  for(let i=0;i<pos.count;i++){
    const angle=Math.atan2(pos.getX(i),pos.getZ(i))
    const k=1+folds*Math.sin(8*angle+pos.getY(i))*(1-pos.getY(i))
    pos.setXYZ(i,pos.getX(i)*k,pos.getY(i),pos.getZ(i)*k)
  }
  shape.computeVertexNormals()
  return shape
}

export function populate({scene,barriers,batch,shadow,random,matte,surface}){
  const wool=[0x554843,0x35373b,0x4b3835,0x2d3034,0x675c51,0x414544,0x394252]
  const weave=surface('detail-1',4,3)
  weave.map.colorSpace=T.NoColorSpace
  weave.color.setScalar(3.2)
  const ball=new T.SphereGeometry(.5,10,7)
  const coat=profile([[0,0],[0,.54],[.06,.53],[.43,.44],[.64,.411],[.89,.48],[.96,.415],[1,.25],[1,0]],.056)
  const cap=profile([[0,0],[0,.5],[.23,.52],[.71,.49],[.94,.39],[1,0]])
  const sleeve=profile([[0,0],[0,.43],[.38,.46],[.82,.54],[.94,.48],[1,0]])
  const box=new T.BoxGeometry()
  const pin=new T.CylinderGeometry(.5,.5,1,7)
  // Keep the entire vigil in place, but skip tailoring and facial detail
  // whenever the viewer is still on the other side of the junction.
  const near=new T.Group(),far=new T.Group()
  const detail=batch(near),silhouette=batch(far)
  const simpleCoat=new T.CylinderGeometry(.45,.55,1,7)
  const simpleHead=new T.SphereGeometry(.5,6,4)
  const walkers=[]
  const movingParts=new Map()
  function person(x,z,angle,role='group'){
    const moving=role==='walker',writing=role==='watch',woman=role==='witness'
    const shawl=woman||(!writing && random()<.32)
    const tint=writing?0x303136:woman?0x4b3b37:wool[Math.floor(random()*wool.length)]
    const scarf=woman?0x792439:[0x3f3430,0x51474a,0x80776b,0x373432][Math.floor(random()*4)]
    const scale=woman?.94:.92+random()*.14
    const body=new T.Group()
    body.position.set(x,0,z)
    body.scale.setScalar(scale)
    body.rotation.y=angle
    body.updateMatrix()
    const block={x,z,w:.4,d:.4,angle:0}
    barriers.push(block)
    if(!moving)shadow(x,.015,z,1.34,.97)
    function part(shape,c,u,y,v,w,h,d,pitch=0,roll=0,material=matte){
      const o=new T.Object3D()
      o.position.set(u,y,v)
      o.scale.set(w,h,d)
      o.rotation.set(pitch,0,roll)
      o.updateMatrix()
      if(moving){
        body.add(o)
        const key=shape.uuid+material.uuid
        if(!movingParts.has(key))movingParts.set(key,{shape,material,parts:[]})
        movingParts.get(key).parts.push({o,c})
      }else{
        o.applyMatrix4(body.matrix)
        const transform=[...o.position.toArray(),...o.scale.toArray(),o.quaternion]
        detail.add(shape,material,c,...transform)
        if(shape===coat || shape===sleeve || shape===cap){
          const center=new T.Vector3(0,.5,0).applyMatrix4(o.matrix)
          silhouette.add(simpleCoat,matte,c,...center.toArray(),...o.scale.toArray(),o.quaternion)
        }else if(shape===ball && w>.18){
          silhouette.add(simpleHead,matte,c,...transform)
        }else if(shape===pin && w>.1){
          silhouette.add(pin,matte,c,...transform)
        }
      }
      return o
    }
    const hem=shawl?.32:.44+random()*.19
    const width=.44+random()*.064
    part(coat,tint,0,hem,0,width,1.46-hem,.361,0,0,weave)
    // Double front lapels, back vent, belt and coat buttons.
    for(const dir of [-1,1]){
      part(box,tint,.078*dir,1.31,.155,.091,.26,.034,-.04,-dir*.37,weave)
      part(box,0x211e1d,.147*dir,.927,.145,.096,.018,.023,0,dir*.44)
    }
    part(box,0x262227,0,hem+.17,-.182,.007,.32,.01,.055)
    if(shawl||random()>.55)part(cap,tint,0,.996,0,width*.91,.06,.346,0,0,weave)
    for(let i=0;i<4;i++)part(ball,0x272424,.028,1.18-i*.129,.161,.032,.032,.024)
    const limbs=[]
    const offset=random()*.1
    for(const dir of [-1,1]){
      const leg=part(pin,0x2e2e31,.096*dir,.34,dir*offset,.139,.57,.172)
      const foot=part(ball,0x252326,.096*dir,.066,.049+dir*offset,.15,.13,.294)
      const u=dir*width*.47
      const arm=part(sleeve,tint,u,writing?1.06:.842,writing?.14:.05,.147,writing?.365:.593,.17,
        writing?-.36:-.085,dir*.023,weave)
      limbs.push({leg,foot,arm,dir})
      if(writing)part(sleeve,tint,.17*dir,1.06,.131,.132,.332,.14,1.38,dir*.18,weave)
      part(ball,0x342c28,dir*(writing?.12:width*.46),writing?1.126:.81,writing?.43:.063,.098,.159,.119)
    }
    if(writing){
      part(box,0xd1c2a3,0,1.134,.428,.216,.026,.172,-.28)
      part(pin,0x242424,.04,1.21,.416,.012,.159,.012,-.6,-.52)
    }
    const tilt=writing?.064:.006
    part(cap,scarf,0,1.398,0,.322,.104,.33,0,0,weave)
    part(ball,0xba8d73,0,1.571,.012+tilt,.217,.279,.232,tilt*7)
    part(ball,0x392f2c,0,1.609,-.039+tilt,.235,.251,.212)
    // Features are deliberately indistinct beneath the hat or headscarf.
    for(const dir of [-1,1]){
      part(ball,0xaa7c67,.104*dir,1.567,tilt,.036,.067,.039)
      part(ball,0x5b453f,.044*dir,1.596-tilt,.118+tilt,.039,.012,.017)
    }
    part(ball,0xae7e63,0,1.566-tilt,.124+tilt,.042,.063,.039)
    if(shawl){
      part(ball,scarf,0,1.631,-.031,.277,.289,.269,0,0,weave)
      part(coat,scarf,0,1.387,-.06,.335,.268,.272,0,0,weave)
      part(box,scarf,.044,1.279,-.19,.137,.35,.048,.045,-.21,weave)
      for(let j=0;j<7;j++)part(pin,scarf,.011+j*.021,1.093,-.194,.01,.08+random()*.044,.01,0,-.1)
    }else{
      const fur=random()<.6
      part(cap,0x302d2d,0,1.623,tilt,.256,fur?.149:.088,.264,tilt*6,0,weave)
      if(!fur)part(ball,0x2b292a,0,1.637-tilt,.108+tilt,.231,.034,.143,.1+tilt*5)
    }
    if(moving)walkers.push({body,block,limbs,z})
  }

  person(1.05,-15.6,2.1,'witness')
  for(let i=0;i<21;i++){
    const x=1.74+(i%3)*.95+random()*.37
    const z=-15.82-Math.floor(i/3)*1.1-random()*.51
    person(x,z,Math.atan2(4.9-x,-19.6-z)+random()*.94-.47)
  }
  person(1.6,-23.4,.64,'watch')
  person(2.42,-23.8,.4,'watch')
  person(-7.9,1,Math.PI,'walker')
  person(-7.8,-19,0,'walker')
  person(2.35,3,Math.PI,'walker')
  for(const group of movingParts.values()){
    const mesh=group.mesh=new T.InstancedMesh(group.shape,group.material,group.parts.length)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.parts.forEach(({c},i)=>mesh.setColorAt(i,new T.Color(c)))
    scene.add(mesh)
  }
  detail.finish()
  silhouette.finish()
  scene.add(near,far)
  let previous
  return (time,player)=>{
    near.visible=player.z<1
    far.visible=!near.visible
    const travel=Math.min(11,time)
    if(previous===travel)return
    previous=travel
    for(const {body,block,limbs,z} of walkers){
      const next=z+Math.cos(body.rotation.y)*travel
      if(Math.hypot(player.x-block.x,player.z-next)>.88)block.z=body.position.z=next
      const swing=travel<11?Math.sin(travel*5.8):0
      for(const {leg,foot,arm,dir} of limbs){
        leg.rotation.x=dir*swing*.36
        leg.position.z=-dir*swing*.1
        foot.position.z=.04-dir*swing*.2
        arm.rotation.x=-.085-dir*swing*.22
        arm.position.z=.05+dir*swing*.13
      }
      body.updateMatrixWorld()
    }
    for(const {mesh,parts} of movingParts.values()){
      parts.forEach(({o},i)=>mesh.setMatrixAt(i,o.matrixWorld))
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}
