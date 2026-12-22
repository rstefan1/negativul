// Living sound: each scene layers recorded loops with single sounds that come and go at irregular times.
// Everything is described in content/audio.json; a file that cannot be played leaves the scene silent.
const files=new Map()
let ctx,master,volume=0,current=null,wanted=null

const url=name=>'assets/audio/'+name+'.mp3'
const between=(a,b)=>a+Math.random()*(b-a)

function wake(){
  if(!volume)return null
  try{
    if(!ctx){
      ctx=new AudioContext()
      master=ctx.createGain()
      const comp=ctx.createDynamicsCompressor()
      comp.threshold.value=-12;comp.ratio.value=8
      master.connect(comp);comp.connect(ctx.destination)
      master.gain.value=volume
      document.addEventListener('visibilitychange',()=>document.hidden?ctx.suspend():ctx.resume())
    }
    if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{})
    return ctx
  }catch{return null}
}
function load(name){
  if(!files.has(name))files.set(name,fetch(url(name)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(name)))
    .then(b=>ctx.decodeAudioData(b)).catch(()=>{files.delete(name);return null}))
  return files.get(name)
}
// One playing file: source, optional muffling (walls, distance), its own level and place in the stereo field.
function voice(buffer,out,{gain=1,muffle,pan=0,rate=1}){
  const src=ctx.createBufferSource(),level=ctx.createGain(),side=ctx.createStereoPanner()
  src.buffer=buffer;src.playbackRate.value=rate;level.gain.value=gain;side.pan.value=pan
  let last=src
  if(muffle){
    const walls=ctx.createBiquadFilter()
    walls.type='lowpass';walls.frequency.value=muffle
    last.connect(walls);last=walls
  }
  last.connect(level);level.connect(side);side.connect(out)
  src.onended=()=>side.disconnect()
  return {src,level:level.gain}
}
// A loop file holds a whole number of seconds plus a short copy of its beginning, so the seam is never heard
// even when a browser keeps the silence an MP3 encoder adds.
function bed(scene,{sound,gain,muffle,from=0,to},buffer){
  const now=ctx.currentTime,seconds=Math.floor(buffer.duration-.2)
  const {src,level}=voice(buffer,scene.out,{gain:0,muffle})
  src.loop=true;src.loopStart=.1;src.loopEnd=.1+seconds
  const at=now+from
  level.setValueAtTime(0,at);level.linearRampToValueAtTime(gain,at+(from?2.5:.05))
  src.start(at,.1+Math.random()*(seconds-.2))
  if(to){level.setValueAtTime(gain,now+to);level.linearRampToValueAtTime(0,now+to+4);src.stop(now+to+4.1)}
  scene.playing.push(src)
}
function chance(scene,event){
  let left=event.count??Infinity,previous
  const later=(a,b)=>scene.timers.add(setTimeout(ring,between(a,b)*1000))
  async function ring(){
    if(scene!==current)return
    if(!document.hidden&&ctx.state==='running'){
      const pool=event.sounds.filter(n=>n!==previous||event.sounds.length===1)
      previous=pool[Math.floor(Math.random()*pool.length)]
      const buffer=await load(previous)
      if(scene!==current)return
      if(buffer){
        const {src}=voice(buffer,scene.out,{gain:event.gain*between(.75,1),muffle:event.muffle,pan:between(-.45,.45),rate:between(.96,1.04)})
        src.start();scene.playing.push(src)
        src.addEventListener('ended',()=>scene.playing.splice(scene.playing.indexOf(src),1))
      }
      left--
    }
    if(left>0)later(...event.every)
  }
  const first=event.first??between(event.every[0]*.3,event.every[1]*.6)
  later(first,first)
}
function leave(scene,seconds){
  for(const id of scene.timers)clearTimeout(id)
  const g=scene.out.gain,now=ctx.currentTime
  g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+seconds)
  setTimeout(()=>{for(const src of scene.playing)try{src.stop()}catch{}
    scene.out.disconnect()},seconds*1000+200)
}
// The names of every file a scene needs.
export const needs=scene=>[...new Set([...(scene.loops??[]).map(l=>l.sound),...(scene.events??[]).flatMap(e=>e.sounds)])]

export function createAudio({scenes}){
  return {
    // Follows the volume slider; at zero nothing is downloaded.
    level(percent){
      volume=percent/100
      if(ctx)master.gain.setTargetAtTime(volume,ctx.currentTime,.05)
    },
    async scene(name){
      if(!volume)name=null
      if(name===wanted)return wake()
      wanted=name
      if(current){leave(current,name?1.4:.5);current=null}
      if(!name||!wake())return
      const plan=scenes[name],scene=current={name,out:ctx.createGain(),timers:new Set(),playing:[]}
      scene.out.gain.value=0;scene.out.connect(master)
      // Decoded sound is large: keep only what this scene and the short effects use.
      const keep=new Set([...needs(plan),...effects])
      for(const key of files.keys())if(!keep.has(key))files.delete(key)
      needs(plan).forEach(load)
      const beds=await Promise.all((plan.loops??[]).map(l=>load(l.sound)))
      if(scene!==current)return
      const now=ctx.currentTime
      scene.out.gain.setValueAtTime(0,now);scene.out.gain.linearRampToValueAtTime(1,now+1.6)
      beds.forEach((buffer,i)=>{if(buffer)bed(scene,plan.loops[i],buffer)})
      for(const event of plan.events??[])chance(scene,event)
    },
    // A short answer to something the player did.
    async play(name,gain=.8){
      if(!name||!wake())return
      effects.add(name)
      const buffer=await load(name)
      if(buffer)voice(buffer,master,{gain}).src.start()
    }
  }
}
const effects=new Set()
