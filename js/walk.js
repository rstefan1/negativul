import * as T from '../vendor/three/three.module.min.js'
import {buildStreet} from './street.js'

// Local metres from the square. -Z follows the east wall towards the parish.
const clamp=T.MathUtils.clamp
export function createWalk(lost){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false})
  if(!context)return
  const renderer=new T.WebGLRenderer({canvas,context})
  const camera=new T.PerspectiveCamera(58,1,.06,110)
  const scene=new T.Scene()
  scene.background=new T.Color(0xc8ced6)
  scene.fog=new T.FogExp2(0xc4cad3,.017)
  const sun=new T.DirectionalLight(0xffefd9,1.3)
  sun.position.set(-5,9,3)
  scene.add(new T.HemisphereLight(0xe4eeff,0xa59a95,2.1),sun)
  const barriers=[]
  let redraw=()=>{}
  const {animate,reflect}=buildStreet(scene,barriers,()=>redraw())
  canvas.addEventListener('webglcontextlost',lost)

  function clear(x,z){
    if(x < -8 || x > 4.45 || z < -25 || z > 28)return false
    return !barriers.some(b=>{
      const dx=x-b.x,dz=z-b.z
      const u=dx*Math.cos(b.angle)-dz*Math.sin(b.angle)
      const v=dz*Math.cos(b.angle)+dx*Math.sin(b.angle)
      return Math.abs(u)<b.w/2+.32 && Math.abs(v)<b.d/2+.32
    })
  }
  return function mount(root,state,{labels,hints,save,still,start}){
    const p=state.walk??={x:0,z:[24,1,-14][start]??24,yaw:start===2?-.62:0,pitch:-.025}
    p.elapsed??=0
    root.prepend(canvas)
    const abort=new AbortController()
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal})
    const keys=new Set()
    let frame,settle,last=performance.now(),drag,slow=0,quality=1
    const location=root.querySelector('[data-place]')
    const action=root.querySelector('.inspect')
    const guide=root.querySelector('[data-guide]')
    function draw(){
      animate(p.elapsed,p)
      camera.position.set(p.x,1.64,p.z)
      camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
      reflect(renderer,scene,camera)
      renderer.render(scene,camera)
      const place=p.z>19?0:p.z>-11.5?1:2
      if(location.textContent!==labels[place])location.textContent=labels[place]
      const hidden=Math.hypot(p.x-1.05,p.z-clamp(p.z,-23.4,-15.6))>4
      if(action.hidden!==hidden)action.hidden=hidden
      const hint=hints[hidden?Math.min(place,1):2]
      if(guide.textContent!==hint)guide.textContent=hint
    }
    redraw=draw
    function resize(render=true){
      const w=root.clientWidth,h=root.clientHeight
      camera.aspect=w/h
      camera.updateProjectionMatrix()
      const scale=Math.min(1,Math.sqrt((navigator.maxTouchPoints?460000:940000)/(w*h)))
      renderer.setSize(w*scale*quality,h*scale*quality,false)
      if(render)draw()
    }
    function tick(now){
      frame=null
      const dt=clamp((now-last)/1000,0,.25)
      if(dt>.06 && quality>.55 && ++slow===6){
        slow=0
        quality*=.72
        resize(false)
      }
      last=now
      if(!still)p.elapsed+=dt
      const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
      p.yaw+=axis('arrowleft','arrowright')*1.85*dt
      p.pitch=clamp(p.pitch+axis('arrowup','arrowdown')*dt,-1,1)
      const f=axis('w','s'),r=axis('d','a')
      const count=Math.ceil(dt/.05)||1
      const step=dt*3.25/count/Math.max(1,Math.hypot(f,r))
      for(let i=0;i<count;i++){
        const x=p.x+(r*Math.cos(p.yaw)-f*Math.sin(p.yaw))*step
        const z=p.z-(f*Math.cos(p.yaw)+r*Math.sin(p.yaw))*step
        if(clear(x,p.z))p.x=x
        if(clear(p.x,z))p.z=z
      }
      draw()
      if(keys.size)frame=requestAnimationFrame(tick)
    }
    function hold(k){
      clearTimeout(settle)
      keys.add(k)
      if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
    }
    function release(k){keys.delete(k);if(!keys.size)stop()}
    function stop(){
      keys.clear();drag=null
      clearTimeout(settle)
      if(quality<1)settle=setTimeout(()=>{quality=1;slow=0;resize()},180)
      cancelAnimationFrame(frame);frame=null
      save()
    }
    on(window,'blur',stop)
    on(window,'pagehide',stop)
    on(window,'resize',resize)
    on(document,'keydown',e=>{
      const k=e.key.toLowerCase()
      if(e.altKey||e.ctrlKey||e.metaKey||!['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k))return
      if(e.cancelable)e.preventDefault()
      hold(k)
    })
    on(document,'keyup',e=>{if(keys.has(e.key.toLowerCase()))release(e.key.toLowerCase())})
    for(const el of root.querySelectorAll('[data-step]')){
      on(el,'pointerdown',e=>{el.setPointerCapture(e.pointerId);hold(el.dataset.step)})
      on(el,'lostpointercapture',()=>release(el.dataset.step))
    }
    on(action,'touchend',e=>{
      if(e.cancelable)e.preventDefault()
      const touch=e.changedTouches[0]
      if(document.elementFromPoint(touch.clientX,touch.clientY)===action)action.click()
    })
    on(canvas,'pointerdown',e=>{
      canvas.setPointerCapture(e.pointerId)
      drag=e
    })
    on(canvas,'pointermove',e=>{
      if(drag?.pointerId!==e.pointerId)return
      p.yaw-=(e.clientX-drag.clientX)*.005
      p.pitch=clamp(p.pitch-(e.clientY-drag.clientY)*.004,-1,1)
      drag=e
      draw()
    })
    on(canvas,'lostpointercapture',()=>{drag=null;save()})
    resize()
    return ()=>{abort.abort();stop();clearTimeout(settle);redraw=()=>{}}
  }
}
