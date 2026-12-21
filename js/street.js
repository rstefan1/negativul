import * as T from '../vendor/three/three.module.min.js'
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
  const windowFrame=surface(2,1,1),door=surface(3,1,1)
  const box=(x,y,z,w,h,d,c,angle=0,material=matte)=>add(cube,material,c,x,y,z,w,h,d,angle)
  const vector=(...v)=>new T.Vector3(...v)
  function beam(a,b,size,c){
    const delta=vector(...b).sub(vector(...a))
    const center=vector(...a).addScaledVector(delta,.5)
    const rotation=new T.Quaternion().setFromUnitVectors(vector(0,1,0),delta.clone().normalize())
    add(pole,matte,c,...center.toArray(),size,delta.length(),size,rotation)
  }
  const shadow=shadows(add,plane)
  const slabs=surface(1,1.8,.33)
  slabs.map.offset.y=.3
  const paint=surface(0,2,1)
  const iron=0x343338,trim=0xb6ab99
  box(0,-.17,0,124,.2,124,0xb7bac3,0,stone)
  for(const [x,w] of [[2.3,5.2],[-7.8,2.4]]){
    box(x,-.06,-24,w,.12,57,0x6a6865)
    const edge=x>0?-.3:-6.6
    for(let i=0;i<57;i++){
      box(edge,-.035,4-i,.23,.09,.986,i%3?0x989590:0x858280)
      box(x,.002,4-i,w-.24,.006,.985,i%4?0xefefed:0xd9d9db,0,slabs)
    }
  }
  box(0,-.04,30,120,.08,13,0xcfcccc,0,surface(1,34,4))
  for(let i=-22;i<22;i++)box(i,-.03,23.5,.98,.08,.28,0xaaa49c)

  // Each facade is authored left to right, looking at its front.
  function facade(x,z,angle,width,height,tint,church=false){
    const sin=Math.sin(angle),cos=Math.cos(angle)
    function part(u,y,out,w,h,d,c,material){
      box(x+u*cos+out*sin,y,z-u*sin+out*cos,w,h,d,c,angle,material)
    }
    function panel(u,y,w,h,material){
      add(plane,material,tint,x+u*cos+.1*sin,y,z-u*sin+.1*cos,w,h,1,angle)
    }
    part(0,height/2,-5,width,height,10,tint,plaster)
    part(0,.35,.01,width,.7,.13,0x686460)
    for(const y of [.72,4.35,height-.44,height-.15])part(0,y,.07,width+.1,.12,.19,trim)
    part(0,height+.5,-4,width+.25,1,9,0x5c4944)
    for(let u=-width/2+.24;u<width/2;u+=width-.48)
      part(u,height/2,.045,.36,height,.16,0xa29280)
    const count=Math.floor(width/3)
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*width/count
      const entry=i===Math.floor(count/2)
      if(entry)panel(u,2.1,2.85,4.2,door)
      if(church){
        const bottom=entry?4.5:1.6
        const top=7.6
        part(u,(top+bottom)/2,.05,1.58,top-bottom,.09,0x34373a)
        for(const offset of [-.84,-.27,.27,.84])
          part(u+offset,(top+bottom)/2,.13,.09,top-bottom,.1,trim)
        for(let y=bottom;y<=top;y+=.66)part(u,y,.14,1.6,.04,.05,0x827a6a)
        for(let j=0;j<13;j++)
          part(u,top+j*.1,.05,1.6-j*.12,.11,.08,0x34373a)
        for(const dir of [-1,1]){
          beam([x+.16*sin,9,z+.16*cos-u*sin],[x+.16*sin,top,z+.16*cos-(u+.87*dir)*sin],.17,trim)
          part(u+dir*1.35,4.6,.15,.25,9.2,.36,0xab9883)
        }
      }else{
        for(let y=2.42;y<height-1;y+=3.8){
          if(entry && y<4)continue
          panel(u,y,2.1,2.95,windowFrame)
          part(u,y-1.42,.15,1.66,.14,.3,trim)
          part(u,y+1.47,.11,1.77,.09,.19,trim)
        }
      }
    }
  }
  const side=Math.PI/2
  facade(4.9,-7.6,-side,12,8.6,0xcac9c8)
  facade(4.9,-19.6,-side,12,11.4,0xd5ccbc,true)
  facade(14.9,-1.6,0,20,8.6,0xcac9c8)
  for(let i=0;i<3;i++){
    facade(-9,-2-20*i,side,20,9+i*1.8,[0xcacfd5,0xe0b6a5,0xc2cbcc][i])
    facade(4.9,-35.6-20*i,-side,20,12,0xb7bec7)
  }
  facade(-19,8,0,20,9,0xcacfd5)
  facade(-1,-51,0,28,16,0xadafb4)
  for(let i=-2;i<=2;i++){
    facade(i*20,34,Math.PI,20,9+(i%2)*.5,0xc2bfc1)
    if(Math.abs(i)===2)facade(i*22,0,0,20,10,0xb4b6bb)
  }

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
  finish()
  return animate
}
