// With `notes`, a selected place shows what the reporter noted there before what the archive records.
// `when` labels a fact with its day and hour, as far as they are known.
export function mountMap(root,{places,cityPlan,facts,local,t,shown,notes,when}) {
  const points=places.map(p=>p.point)
  const name=p=>local(p.name1989)+(p.nameToday?' ('+t.today+' '+local(p.nameToday)+')':'')
  root.innerHTML=`<div class="map-title">${t.mapTitle}</div>
    <div class="plan" tabindex="0" role="group" aria-label="${t.mapTitle}">
      ${cityPlan}
      ${places.map((p,i)=>`<button class="pin" aria-label="${i+1} · ${name(p)}">${i+1}</button>`).join('')}
    </div>
    <div class="row"><button>+</button><button>−</button><button>${t.center}</button></div>
    <div class="legend">${places.map((p,i)=>`<button>${i+1} · ${name(p)}</button>`).join('')}</div>
    <div aria-live="polite"></div>`
  const plan=root.querySelector('.plan')
  const drawing=plan.querySelector('svg')
  const {width,height}=drawing.viewBox.baseVal
  const pins=[...plan.querySelectorAll('button')]
  const labels=[...root.querySelectorAll('.legend button')]
  let x,y,z
  // The SVG and the marks use the same drawing coordinates. Keep the buttons
  // at finger size while changing the part of the drawing visible on paper.
  const fit=(w=width,h=height)=>Math.min(plan.clientWidth/w,plan.clientHeight/h)
  function draw(){
    const w=plan.clientWidth/z,h=plan.clientHeight/z
    x=w>=width?width/2:Math.max(w/2,Math.min(width-w/2,x))
    y=h>=height?height/2:Math.max(h/2,Math.min(height-h/2,y))
    drawing.setAttribute('viewBox',`${x-w/2} ${y-h/2} ${w} ${h}`)
    plan.style.setProperty('--mark',Math.min(1,Math.max(.66,z*2)))
    pins.forEach((b,i)=>{
      const dx=(points[i].x-x)*z,dy=(points[i].y-y)*z
      b.style.transform=`translate(${dx-22}px,${dy-22}px)`
      b.hidden=Math.abs(dx)>plan.clientWidth/2 || Math.abs(dy)>plan.clientHeight/2
    })
  }
  function reset(){
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
    const spanX=Math.max(...xs)-Math.min(...xs),spanY=Math.max(...ys)-Math.min(...ys)
    x=Math.min(...xs)+spanX/2;y=Math.min(...ys)+spanY/2
    // Include the handwritten captions beside the marks and the skyline above.
    z=Math.max(fit(),fit(Math.max(620,spanX+500),Math.max(420,spanY+360)))
    draw()
  }
  function select(i,center){
    if(center){x=points[i].x;y=points[i].y;draw()}
    pins.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    labels.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    const archive=places[i].factIds.filter(id=>!shown||shown.has(id)).map(id=>{
      const fact=facts[id]
      const label=when(fact)
      return `<p>${label?'<b>'+label+'</b> · ':''}${local(fact.text)}</p>`
    }).join('')
    root.lastElementChild.innerHTML=notes?`<div class="compare"><section><h3>${t.notedThen}</h3>
      ${notes(places[i].id)||'<p>'+t.notedNothing+'</p>'}</section><section><h3>${t.archiveShows}</h3>${archive}</section></div>`:archive
  }
  pins.forEach((b,i)=>{
    b.onclick=()=>select(i,false)
    labels[i].onclick=()=>select(i,true)
  })
  function zoom(factor,dx=0,dy=0){
    const next=Math.max(fit(),Math.min(5,z*factor))
    x+=dx*(1/z-1/next);y+=dy*(1/z-1/next)
    z=next;draw()
  }
  const controls=root.querySelectorAll('.row button')
  controls[0].onclick=()=>zoom(1.5)
  controls[1].onclick=()=>zoom(1/1.5)
  controls[2].onclick=reset
  plan.onwheel=e=>{
    e.preventDefault()
    const box=plan.getBoundingClientRect()
    zoom(e.deltaY<0?1.2:1/1.2,e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2)
  }
  plan.onkeydown=e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(delta){e.preventDefault();x+=delta[0]*45/z;y+=delta[1]*45/z;draw()}
    if(e.key==='+'||e.key==='-') zoom(e.key==='+'?1.5:1/1.5)
  }
  let drag
  plan.onpointerdown=e=>{
    if(e.target.closest('button')) return
    plan.setPointerCapture(e.pointerId)
    drag=[x,y,e.clientX,e.clientY]
  }
  plan.onpointermove=e=>{
    if(!drag)return
    x=drag[0]-(e.clientX-drag[2])/z
    y=drag[1]-(e.clientY-drag[3])/z
    draw()
  }
  plan.onlostpointercapture=()=>drag=null
  reset();select(0,false)
  const resize=new ResizeObserver(reset)
  resize.observe(plan)
  return ()=>resize.disconnect()
}
