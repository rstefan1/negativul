// Typewriter text: short documentary lines are struck letter by letter, with synthesized sound.
// The full text stays in the page for screen readers; the struck letters are decoration.

const seen=new Set()
let run=null,ctx=null,bus=null,noise=null

function seed(text){
  let h=2166136261
  for(const c of text)h=Math.imul(h^c.codePointAt(0),16777619)
  return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}
}

// Each glyph is pressed a little differently: lighter or heavier ink, slightly off the line.
function ink(el){
  const text=el.textContent,rand=seed(el.dataset.typed+text)
  const visible=document.createElement('span'),copy=document.createElement('span')
  visible.setAttribute('aria-hidden','true');visible.className='ink'
  copy.className='sr';copy.textContent=text
  const keys=[]
  const key=c=>{
    const k=document.createElement('span')
    k.className='k';k.textContent=c
    const light=rand()<.08
    k.style.cssText=`--o:${(light?.55+rand()*.15:.8+rand()*.2).toFixed(2)};--y:${((rand()-.5)*1.2).toFixed(2)}px;--r:${((rand()-.5)*2).toFixed(2)}deg`
    keys.push(k)
    return k
  }
  // Words stay whole when the line wraps; the spaces between them are where it may break.
  for(const part of text.match(/\s+|\S+/g)??[]){
    if(/\s/.test(part)){visible.append(...Array.from(part,key));continue}
    const word=document.createElement('span')
    word.className='w';word.append(...Array.from(part,key))
    visible.append(word)
  }
  el.replaceChildren(visible,copy)
  return keys
}

function audio(volume){
  if(!volume)return null
  try{
    if(!ctx){
      ctx=new AudioContext()
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      const d=noise.getChannelData(0)
      for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
      // A small room: the desk and the walls of the newsroom.
      const room=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*.35,ctx.sampleRate)
      for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*Math.pow(1-i/b.length,3.2)}
      room.buffer=ir
      const wet=ctx.createGain();wet.gain.value=.16
      bus=ctx.createGain()
      const comp=ctx.createDynamicsCompressor()
      bus.connect(comp);bus.connect(room);room.connect(wet);wet.connect(comp);comp.connect(ctx.destination)
    }
    if(ctx.state==='suspended')ctx.resume()
    bus.gain.value=volume/100*.7
    return ctx
  }catch{return null}
}
function burst(t,{type='bandpass',f=2000,q=1,peak=.5,decay=.02,at=.001,end}){
  const src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),g=ctx.createGain()
  src.buffer=noise;src.playbackRate.value=.8+Math.random()*.4
  flt.type=type;flt.frequency.setValueAtTime(f,t);flt.Q.value=q
  if(end)flt.frequency.exponentialRampToValueAtTime(end,t+decay)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+decay)
  src.connect(flt);flt.connect(g);g.connect(bus)
  src.start(t,Math.random()*.8);src.stop(t+at+decay+.05)
}
function tone(t,{f,peak=.2,decay=.05,drop=1,at=.001}){
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.setValueAtTime(f,t);if(drop!==1)o.frequency.exponentialRampToValueAtTime(f*drop,t+decay)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+decay)
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+at+decay+.05)
}
const vary=(v,by=.08)=>v*(1+(Math.random()*2-1)*by)

// One letter: the key goes down, the typebar hits the platen, the escapement lets the carriage step.
function strike(c){
  const t=ctx.currentTime+.005,hard=.75+Math.random()*.35
  if(c===' '){
    burst(t,{type:'lowpass',f:1100,peak:.25,decay:.035})
    tone(t,{f:vary(105),peak:.18,decay:.05,drop:.7})
    burst(t+.03,{type:'highpass',f:4200,peak:.12,decay:.008})
    return
  }
  if(/\p{Lu}/u.test(c)){
    // Shift lifts the whole basket of typebars: a duller clunk just before the letter.
    burst(t-.004,{type:'lowpass',f:520,peak:.22,decay:.06})
    tone(t-.004,{f:vary(78),peak:.16,decay:.07,drop:.8})
  }
  burst(t,{type:'highpass',f:2600,peak:.06,decay:.01})
  const hit=t+vary(.019,.2)
  burst(hit,{f:vary(1900,.2),q:1.3,peak:.9*hard,decay:vary(.028,.25)})
  for(const [f,g,d] of [[2350,.07,.05],[3720,.05,.04],[5240,.03,.03]])tone(hit,{f:vary(f,.05),peak:g*hard,decay:vary(d,.3)})
  tone(hit,{f:vary(150,.15),peak:.42*hard,decay:.05,drop:.6})
  burst(hit+vary(.045,.25),{type:'highpass',f:4300,peak:.2,decay:.007})
  tone(hit+vary(.047,.25),{f:vary(6100),peak:.03,decay:.012})
}
function bell(){
  const t=ctx.currentTime+.005
  burst(t,{type:'highpass',f:5000,peak:.08,decay:.006})
  for(const [f,g,d] of [[2093,.2,1.3],[5650,.07,.55],[9120,.025,.25]])tone(t,{f,peak:g,decay:d,at:.002})
}
// The return lever: the platen turns one line, then the carriage slides back to the margin and stops.
function carriage(){
  const t=ctx.currentTime+.005
  burst(t,{f:900,q:1.5,peak:.35,decay:.04})
  for(const dt of [.035,.07])burst(t+dt,{type:'highpass',f:3500,peak:.16,decay:.006})
  burst(t+.08,{f:650,q:2,peak:.14,decay:.28,end:1500,at:.03})
  for(let i=0;i<9;i++)burst(t+.1+i*.026,{type:'highpass',f:5200,peak:.035,decay:.004})
  burst(t+.36,{f:1400,q:1.2,peak:.5,decay:.035})
  tone(t+.36,{f:120,peak:.3,decay:.07,drop:.6})
}

// A human rhythm: uneven, quicker inside words, slower after punctuation and before capitals.
function gap(prev,c){
  let ms=34+Math.random()*44+(Math.random()<.12?70*Math.random():0)
  if(prev===' ')ms+=25*Math.random()
  if(/[.,;:!?…–—]/.test(prev))ms+=140+Math.random()*160
  if(/\p{Lu}/u.test(c))ms+=55
  return ms
}

function stop(finish=true){
  if(!run)return
  clearTimeout(run.timer)
  if(finish)for(const k of run.keys)k.classList.remove('wait')
  removeEventListener('keydown',run.skip,true)
  removeEventListener('pointerdown',run.skip,true)
  run=null
}

// Mark text with data-typed="key": it is struck once per session; a later render shows it whole.
export function typeset(root,{still=false,volume=0}={}){
  stop()
  const queue=[]
  for(const el of root.querySelectorAll('[data-typed]')){
    const keys=ink(el),key=el.dataset.typed
    if(!key||still||seen.has(key)||document.hidden)continue
    seen.add(key)
    for(const k of keys)k.classList.add('wait')
    queue.push(keys)
  }
  if(!queue.length)return
  const sound=audio(volume)
  // Lines as they wrap on screen: the bell rings a few letters before the margin.
  const steps=[]
  queue.forEach((keys,n)=>{
    if(n)steps.push({cr:true})
    const top=keys.map(k=>k.offsetTop),wraps=(a,b)=>top[b]>top[a]+2
    keys.forEach((k,i)=>{
      if(i&&wraps(i-1,i))steps.push({cr:true})
      if(wraps(i,i+7)&&!wraps(i,i+6))steps.push({bell:true})
      steps.push({k})
    })
  })
  const keys=queue.flat()
  run={keys,timer:0,skip:()=>stop()}
  addEventListener('keydown',run.skip,true)
  addEventListener('pointerdown',run.skip,true)
  let i=0
  const tick=()=>{
    if(!run)return
    const step=steps[i++]
    if(!step){stop();return}
    if(step.cr){
      if(sound)carriage()
      run.timer=setTimeout(tick,420+Math.random()*120)
      return
    }
    if(step.bell){
      if(sound)bell()
      tick()
      return
    }
    const c=step.k.textContent
    step.k.classList.remove('wait')
    step.k.classList.add('hit')
    if(sound)strike(c)
    run.timer=setTimeout(tick,steps[i]?.k?gap(c,steps[i].k.textContent):60)
  }
  run.timer=setTimeout(tick,350)
}
