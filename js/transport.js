import * as T from '../vendor/three/three.module.min.js'

// Vehicles use local axes along the chassis, vertically and across the axles.
export function transport({add,box,beam,shadow,barriers,surface}){
  const enamel=surface('detail-2',4,1),glass=surface('detail-3',1,1)
  const metal=new T.MeshLambertMaterial()
  for(const mat of [metal,enamel,glass])mat.userData.reflect=true
  const iron=0x323336,chrome=0x99958c,cream=0xe6d9bb
  const windshield=new T.BoxGeometry()
  const tire=new T.CylinderGeometry(.5,.5,1,18).rotateX(Math.PI/2)
  const lens=new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2)
  const light=new T.MeshBasicMaterial()
  const pane=new T.MeshLambertMaterial({transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false})
  const barrier=(x,z,w,d,angle=0)=>barriers.push({x,z,w,d,angle})
  function frame(cx,cz,angle){
    const c=Math.cos(angle),s=Math.sin(angle)
    function point(u,y,v){return [cx+u*c+v*s,y,cz-u*s+v*c]}
    function part(u,y,v,w,h,d,color,material=metal){
      box(...point(u,y,v),w,h,d,color,angle,material)
    }
    function rod(a,b,size,color){beam(point(...a),point(...b),size,color)}
    function wheel(u,y,v,r){
      const dir=Math.sign(v)
      add(tire,metal,0x1d1d1d,...point(u,y,v),r,r,.19,angle)
      add(tire,metal,chrome,...point(u,y,v+dir*.102),r*.57,r*.57,.024,angle)
      add(tire,metal,0x595651,...point(u,y,v+dir*.12),r*.31,r*.31,.018,angle)
    }
    return {part,point,rod,wheel}
  }

  // Local tangent of the tram line through the projected square.
  const angle=.256,cx=-9,cz=20.65
  const {part:tram,point,rod,wheel}=frame(cx,cz,angle)
  for(const v of [0,-3.3]){
    for(const offset of [-.72,.72]){
      tram(0,-.064,v+offset,100,.02,.16,iron)
      tram(0,-.049,v+offset,100,.014,.072,0xbab9b8)
    }
    tram(0,5.6,v,100,.027,.027,iron)
    tram(0,6.1,v,100,.02,.02,iron)
    for(let i=-5;i<8;i++)tram(i*4,5.85,v,.015,.5,.015,iron)
  }
  for(const x of [-21,-12,-1.4,11,23]){
    barrier(x,25,.16,.16)
    beam([x,0,25],[x,7,25],.16,iron)
    beam([x,6.7,25],[x,5.6,15],.028,iron)
    beam([x,5.6,15],[x<0?-9:4.9,6.5,x<0?7:0],.028,iron)
    beam([x,5.95,25],[x,6.55,22],.05,iron)
    box(x,6.44,22,.29,.15,.86,0x605e59)
    box(x,6.35,22,.25,.07,.8,0xcac7b7)
  }
  barrier(cx,cz,14.4,2.6,angle)
  shadow(cx,-.06,cz,23,5.6,angle)
  tram(0,.41,0,13,.44,1.9,iron)
  tram(0,.97,0,14,1.02,2.4,0xe9e3db,enamel)
  tram(0,1.43,0,14.05,.05,2.45,0x655e52)
  tram(0,2.23,0,14,1.55,2.4,cream)
  tram(0,3,0,14.1,.14,2.45,0x706d63)
  tram(0,3.15,0,9,.2,1.8,0x88847b)
  for(const dir of [-1,1]){
    for(const u of [-5,-3.7,3.7,5])wheel(u,.29,dir*.87,.71)
    for(let i=-4;i<=4;i++){
      const doorPanel=Math.abs(i)===3||i===0
      const u=i*1.5
      if(doorPanel)tram(u,1.64,dir*1.21,1.38,2.36,.04,cream)
      tram(u,2.19,dir*1.236,1.32,1.11,.03,iron)
      tram(u,2.19,dir*1.26,1.22,1,.03,0xe2e1de,glass)
      tram(u,2.49,dir*1.28,1.3,.04,.02,chrome)
      if(doorPanel){
        for(const k of [-.64,0,.64])tram(u+k,1.65,dir*1.29,.033,2.42,.03,iron)
        tram(u,.49,dir*1.28,1.43,.07,.11,iron)
        for(const k of [-1,1])tram(u+k*.28,1.45,dir*1.28,.05,.22,.05,chrome)
      }else{
        tram(u,.98,dir*1.208,1.49,.018,.02,0x6a583b)
        for(let j=0;j<5;j++)tram(u,.64+j*.042,dir*1.21,.69,.018,.02,0x715929)
      }
    }
    tram(dir*7.02,2.21,0,.06,1.24,2.2,iron)
    tram(dir*7.06,2.21,0,.04,1.12,2.06,0xffffff,glass)
    tram(dir*7.1,2.21,0,.045,1.12,.06,iron)
    tram(dir*7.1,.56,0,.26,.23,2.45,iron)
    tram(dir*7.08,1.41,0,.04,.075,2.38,chrome)
    for(let i=0;i<6;i++)tram(dir*7.03,.85+i*.062,0,.06,.035,.73,iron)
    for(const v of [-.87,.87]){
      add(lens,metal,iron,...point(dir*7.05,1.06,v),.12,.32,.32,angle)
      add(lens,light,dir>0?0xffefc6:0x843622,...point(dir*7.12,1.06,v),.04,.22,.22,angle)
      rod([dir*7.12,1.68,v*.38],[dir*7.12,2.14,v],.025,iron)
      rod([dir*7.12,2.09,v*.67],[dir*7.12,2.25,v*1.14],.039,iron)
    }
    rod([0,3.24,0],[dir*1.25,4.42,0],.065,iron)
    rod([dir*1.25,4.42,0],[0,5.6,0],.065,iron)
  }
  tram(0,5.58,0,.08,.063,1.6,iron)

  // Narrow metal and glass shelter, open towards the platform.
  for(const x of [-5.6,-3.9,-2.2]){
    box(x,1.25,25.9,.082,2.5,.082,iron)
    box(x,1.21,25.9,.103,.08,.11,chrome)
  }
  barrier(-3.9,25.9,3.5,.13)
  box(-3.9,1.28,25.9,3.35,2.27,.03,0x91a6ae,0,pane)
  box(-3.9,2.54,25.19,3.81,.16,1.88,0x525654)
  box(-3.9,2.46,24.27,3.85,.055,.09,chrome)
  for(const x of [-5.6,-2.2]){
    beam([x,1.9,25.9],[x,2.5,24.58],.065,iron)
    for(const z of [25.35,25.66])box(x*.79-.82,.22,z,.09,.46,.08,iron)
  }
  for(let i=0;i<4;i++)box(-3.9,.48,25.35+i*.116,3.07,.064,.1,0x684d39)
  barrier(-3.9,25.55,3.1,.5)
  shadow(-3.9,.013,25.5,5.2,1.7)
  // Two parked period silhouettes, a saloon and a compact hatchback.
  function car(x,z,rot,paint,hatch){
    const {part,point,wheel,rod}=frame(x,z,rot)
    const length=hatch?3.72:4.29
    barrier(x,z,length,1.71,rot)
    shadow(x,-.063,z,length*1.56,2.8,rot)
    part(0,.55,0,length,.51,1.55,paint)
    part(0,.31,0,length-.1,.08,1.58,iron)
    part(0,.78,0,length-.12,.095,1.55,paint)
    part(-.21,1.326,0,1.81,.086,1.38,paint)
    for(const dir of [-1,1]){
      const axle=dir*(hatch?1.19:1.26)
      for(const v of [-.747,.747])wheel(axle,.23,v,.6)
      const nose=dir*length/2
      part(nose,.392,0,.13,.087,1.65,chrome)
      part(nose,.62,0,.036,.19,1.44,iron)
      for(const v of [-.58,.58])part(nose*1.016,.624,v,.065,.158,.29,dir>0?0xede4c9:0x9b4431)
      part(-.21,1.045,dir*.686,1.81,.48,.034,0xb6c1ca,glass)
      part(-.22,1.045,dir*.714,.067,.5,.043,iron)
      part(0,.68,dir*.785,length-.09,.026,.023,chrome)
      for(const u of [-.97,.1])part(u,.73,dir*.8,.16,.036,.03,chrome)
      const low=dir>0?1.25:hatch?-1.77:-1.45
      const high=dir>0?.69:-1.11
      const incline=Math.atan2(low-high,.51)
      add(windshield,glass,0xbac6cd,...point((high+low)/2,1.06,0),
        .05,Math.hypot(.51,low-high),1.38,new T.Quaternion().setFromEuler(new T.Euler(0,rot,incline,'YXZ')))
      for(const v of [-.7,.7]){
        rod([low,.8,v],[high,1.33,v],.064,paint)
        rod([high,.8,v],[high,1.33,v],.056,paint)
      }
    }
  }
  car(7,1.2,.06,0xc9c0a8,false)
  car(11.9,1.5,-.05,0x994436,true)
}
