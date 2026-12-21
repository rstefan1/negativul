import * as T from '../vendor/three/three.module.min.js'
import {wetStone} from './pavement.js'
import {populate} from './people.js'

// Bake repeated details into one draw call per geometry and surface.
function batch(scene){
  const groups=new Map(), dummy=new T.Object3D()
  function add(shape,material,color,x,y,z,w,h,d,rotation){
    if(!groups.has(material))groups.set(material,new Map())
    const meshes=groups.get(material)
    if(!meshes.has(shape))meshes.set(shape,[])
    dummy.position.set(x,y,z)
    dummy.scale.set(w,h,d)
    if(typeof rotation==='number')dummy.rotation.set(0,rotation,0)
    else dummy.quaternion.copy(rotation)
    dummy.updateMatrix()
    meshes.get(shape).push([dummy.matrix.clone(),new T.Color(color)])
  }
  function finish(){
    for(const [material,meshes] of groups)for(const [shape,parts] of meshes){
      const mesh=new T.InstancedMesh(shape,material,parts.length)
      parts.forEach(([matrix,color],i)=>{
        mesh.setMatrixAt(i,matrix)
        mesh.setColorAt(i,color)
      })
      if(material.userData.reflect)mesh.layers.enable(1)
      scene.add(mesh)
    }
  }
  return {add,finish}
}

// Soft contact shading for diffuse winter light, without a shadow-map pass.
function shadows(add,plane){
  const pixels=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const radius=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
    pixels[i*4+3]=185*Math.max(0,1-radius)**1.4
  }
  const map=new T.DataTexture(pixels,64,64)
  map.needsUpdate=true
  const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  return (x,y,z,w,d,angle=0)=>add(plane,shade,0xffffff,x,y,z,w,d,1,
    new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,angle,0,'YXZ')))
}

export function buildStreet(scene,barriers,redraw){
  const {add,finish}=batch(scene)
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const pole=new T.CylinderGeometry(.42,.55,1,7)
  const matte=new T.MeshLambertMaterial()
  const loader=new T.TextureLoader()
  function surface(id,u,v,wet=false){
    const map=loader.load('assets/materials/maria-'+id+'.webp',redraw)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(u,v)
    map.anisotropy=2
    return wet?new T.MeshPhongMaterial({map,specular:0x57595b,shininess:9})
      :new T.MeshLambertMaterial({map})
  }
  const plaster=surface(0,3,2),stone=surface(1,36,36,true)
  const reflect=wetStone(stone)
  const box=(x,y,z,w,h,d,c,angle=0,material=matte)=>add(cube,material,c,x,y,z,w,h,d,angle)
  const vector=(...v)=>new T.Vector3(...v)
  function beam(a,b,size,c){
    const delta=vector(...b).sub(vector(...a))
    const center=vector(...a).addScaledVector(delta,.5)
    const rotation=new T.Quaternion().setFromUnitVectors(vector(0,1,0),delta.clone().normalize())
    add(pole,matte,c,...center.toArray(),size,delta.length(),size,rotation)
  }
  const shadow=shadows(add,plane)
  const slabs=surface('detail-0',2,.5)
  const paint=surface(0,2,1)
  const iron=0x343338
  box(0,-.17,0,124,.2,124,0xb7bac3,0,stone)
  for(const [x,w] of [[2.3,5.2],[-7.8,2.4]]){
    box(x,-.06,-24,w,.12,57,0x6a6865)
    const edge=x>0?-.3:-6.6
    for(let i=0;i<57;i++){
      box(edge,-.035,4-i,.23,.09,.986,i%3?0x989590:0x858280)
      box(x,.002,4-i,w-.24,.006,.985,i%4?0xeeeae4:0xd9d7d4,0,slabs)
    }
  }
  box(0,-.04,30,120,.08,13,0xdddada,0,surface('detail-0',48,5))
  for(let i=-22;i<22;i++)box(i,-.03,23.5,.98,.08,.28,0xaaa49c)

  // Cornices, window ledges, pilasters and downpipes project from the
  // plaster. Local u follows the street, out points towards the viewer.
  const fronts=['facade-0','facade-1','church'].map(id=>surface(id,1,1))
  const column=surface(0,.14,1.3)
  const roof=new T.CylinderGeometry(.63,1,1,4,1,false,Math.PI/4)
  const side=Math.PI/2
  function facade(x,z,angle,width,height,tint,style){
    const sin=Math.sin(angle),cos=Math.cos(angle)
    function part(u,y,out,w,h,d,c,material){
      box(x+u*cos+out*sin,y,z-u*sin+out*cos,w,h,d,c,angle,material)
    }
    function pipe(u,y,out,h,w){
      add(pole,matte,0x514b44,x+u*cos+out*sin,y,z-u*sin+out*cos,w,h,w,angle)
    }
    const church=style===2
    const front=fronts[style]
    const ledge=0x938879
    add(plane,front,tint,x,height/2,z,width,height,1,angle)
    // Keep side walls inset behind the decorative face at corners.
    part(0,height/2,-4.04,width-.06,height,8,tint,plaster)
    part(0,height+.01,0,width+.1,.17,.48,0x62584f)
    add(roof,matte,0x654e49,x-4*sin,height+1.23,z-4*cos,width*.72,2.4,5.86,angle)
    for(const dir of [-1,1]){
      const u=dir*width*.47
      pipe(u,height*.5,.087,height,.118)
      for(let y=.4;y<height;y+=2)pipe(u,y,.087,.11,.158)
      part(dir*width*.27,height+1.3,-4,.56,3,.6,0x907264,plaster)
      part(dir*width*.27,height+2.8,-4,.69,.18,.72,0x564744)
    }
    if(church){
      for(const dir of [-1,1]){
        const u=dir*width*.24
        part(u,height*.32,.12,.59,height*.64,.42,0xbfc4cd,column)
        for(const y of [.45,height*.57,height*.635])
          part(u,y,.18,.76,.15,.49,ledge)
        part(dir*width*.37,height*.25,.09,1.8,.14,.31,ledge)
      }
      part(0,.067,.29,3.8,.13,.61,0x766e66)
      part(0,.18,.14,3.6,.1,.32,ledge)
      return
    }
    part(0,height*.467,.055,width,.13,.19,ledge)
    for(let i=0;i<4;i++){
      const u=width*(i-1.5)*.238
      part(u,height*.567,.07,width*.166,.107,.24,ledge)
      part(u,height*.85,.055,width*.174,.12,.22,ledge)
      if(!style && i)part(u,height*.123,.065,width*.17,.12,.22,ledge)
    }
    if(style===1){
      part(0,height*.482,.37,width*.53,.16,.85,0x60584e)
      part(0,height*.6,.77,width*.51,.056,.055,iron)
      for(let i=-13;i<=13;i++)part(i*width*.019,height*.54,.77,.033,height*.12,.035,iron)
      for(const dir of [-1,1])part(dir*width*.25,height*.6,.39,.04,.05,.79,iron)
    }
  }
  facade(4.9,-7.6,-side,12,8.6,0xf2e8de,0)
  facade(4.9,-19.6,-side,12,9.5,0xf7ece1,2)
  facade(10.9,-1.6,0,12,8.6,0xe9e0d9,0)
  facade(-15,8,0,12,9.1,0xeee7db,0)
  for(let i=0;i<5;i++){
    const tint=[0xecdfd5,0xeaccc4,0xd7e2eb,0xe2dbcd,0xcdc6c1][i]
    facade(-9,2-12*i,side,12,9.1+i*.7,tint,i%2)
    facade(4.9,-31.6-12*i,-side,12,10+i%2,tint,1-i%2)
  }
  for(let i=-2;i<=2;i++){
    facade(i*12,-51,0,12,12+i%2,0xd7dadb,i%2?0:1)
    facade(i*12,34,Math.PI,12,9.8+i%2,0xe4dbd0,i%2?1:0)
  }
  for(let i=0;i<3;i++){
    facade(22.9+12*i,-1.6,0,12,10+i,0xdfd7c6,(i+1)%2)
    facade(-27-12*i,8,0,12,10+i,0xe2d7cd,i%2)
  }
  facade(32,16,-side,36,13,0xcccbc5,0)
  facade(-33,21,side,26,10,0xdfd3cb,1)

  // Local tangent of the tram line through the projected square.
  const angle=.256,cos=Math.cos(angle),sin=Math.sin(angle)
  const cx=-9,cz=20.65
  function tram(u,y,v,w,h,d,c){
    box(cx+u*cos+v*sin,y,cz-u*sin+v*cos,w,h,d,c,angle)
  }
  for(const v of [0,-3.3]){
    for(const offset of [-.72,.72]){
      tram(0,-.064,v+offset,100,.02,.16,iron)
      tram(0,-.049,v+offset,100,.014,.072,0xbab9b8)
    }
    tram(0,5.6,v,100,.027,.027,iron)
    tram(0,6.1,v,100,.02,.02,iron)
  }
  for(let x=-32;x<=32;x+=12){
    beam([x,0,25],[x,7,25],.14,iron)
    beam([x,6.7,25],[x,5.4,4],.028,iron)
  }
  const cream=0xd4cbb2,yellow=0xbd8327,glass=0x374047
  barriers.push({x:cx,z:cz,w:14,d:2.4,angle})
  tram(0,.36,0,13,.75,2,iron)
  shadow(cx,-.06,cz,23,5.6,angle)
  box(cx,1,cz,14,1,2.4,0xffdca0,angle,paint)
  tram(0,1.45,0,14.05,.05,2.45,yellow)
  tram(0,2.23,0,14,1.5,2.4,cream)
  tram(0,3,0,14.1,.14,2.45,0x706d63)
  tram(0,3.15,0,9,.2,1.8,0x88847b)
  for(const dir of [-1,1]){
    for(let i=-4;i<=4;i++){
      const doorPanel=Math.abs(i)===3||i===0
      const u=i*1.5
      if(doorPanel)tram(u,1.64,dir*1.21,1.38,2.36,.04,cream)
      tram(u,2.19,dir*1.236,1.32,1.11,.03,iron)
      tram(u,2.19,dir*1.26,1.22,1,.03,glass)
      tram(u,2.49,dir*1.28,1.3,.04,.02,cream)
      if(doorPanel)for(const k of [-.64,0,.64])tram(u+k,1.65,dir*1.29,.033,2.42,.03,iron)
    }
    tram(dir*7.02,2.21,0,.06,1.24,2.2,iron)
    tram(dir*7.06,2.21,0,.04,1.12,2.06,glass)
    tram(dir*7.1,2.21,0,.045,1.12,.06,iron)
    tram(dir*7.1,.56,0,.26,.23,2.45,iron)
    for(const v of [-.87,.87])tram(dir*7.04,1.05,v,.13,.21,.23,0xffefbf)
    beam([cx,3.24,cz],[cx+dir*1.25,4.42,cz],.065,iron)
    beam([cx+dir*1.25,4.42,cz],[cx,5.6,cz],.065,iron)
  }
  let seed=1989
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  function branch(base,heading,length,depth){
    const end=base.clone().addScaledVector(heading,length)
    beam(base.toArray(),end.toArray(),.018*1.82**depth,0x453e39)
    if(depth)for(let i=0;i<(depth>2?3:2);i++){
      const next=heading.clone().add(vector(random()-.5,random()-.62,random()-.5)).normalize()
      branch(end,next,length*(.63+random()*.23),depth-1)
    }
  }
  for(const [x,z] of [[-7,4],[-7,-9],[-7,-22],[3,25],[4,2],[-6,26],[8,9]]){
    barriers.push({x,z,w:.44,d:.44,angle:0})
    shadow(x,.012,z,2.6,2.3)
    branch(vector(x,0,z),vector(.03,1,.02),3.1,5)
  }
  const animate=populate({scene,barriers,add,shadow,random,matte})
  for(const mat of [...fronts,plaster,paint])mat.userData.reflect=true
  finish()
  return {animate,reflect}
}
