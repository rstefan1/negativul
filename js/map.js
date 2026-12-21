// With `notes`, a selected place shows what the reporter noted there before what the archive records.
// `when` labels a fact with its day and hour, as far as they are known.
export function mountMap(root,{places,meta,facts,local,t,dev,shown,notes,when}) {
  // Places still waiting for coordinates stay off the plan until they are checked.
  places=places.filter(p=>p.lat!=null&&p.lon!=null)
  const {west,north}=meta.bbox
  const {kx,scale}=meta.projection
  const points=places.map(p=>({x:(p.lon-west)*kx*scale,y:(north-p.lat)*scale}))
  const name=p=>local(p.name1989)+(p.nameToday?' ('+t.today+' '+local(p.nameToday)+')':'')
  root.innerHTML=`<div class="plan" tabindex="0" role="group" aria-label="${t.map}">
    <img draggable="false" alt="" src="assets/map/timisoara-base.svg">
    ${places.map((p,i)=>`<button class="pin" aria-label="${i+1} · ${name(p)}">${i+1}</button>`).join('')}
</div>
    <div class="row"><button>+</button><button>−</button><button>${t.center}</button></div>
    <div class="legend">${places.map((p,i)=>`<button>${i+1} · ${name(p)} ${dev?t[p.status==='verified'?'verified':'pending']:''}</button>`).join('')}</div>
    <div aria-live="polite"></div>`
  const plan=root.firstElementChild
  const pins=[...plan.querySelectorAll('button')]
  const labels=[...root.querySelectorAll('.legend button')]
  let x,y,z
  // The plan is drawn at the zoomed size, not scaled up, so the vector lines stay sharp.
  function draw(){
    const img=plan.firstElementChild
    img.style.width=meta.svg.width*z+'px';img.style.height=meta.svg.height*z+'px'
    img.style.transform=`translate(${-x*z}px,${-y*z}px)`
    pins.forEach((b,i)=>{
      const dx=(points[i].x-x)*z,dy=(points[i].y-y)*z
      b.style.transform=`translate(${dx-22}px,${dy-22}px)`
      b.hidden=Math.abs(dx)>plan.clientWidth/2 || Math.abs(dy)>plan.clientHeight/2
    })
  }
  // Start with every place in view, with room for the pins at the edges.
  function reset(){
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y),pad=90
    x=(Math.min(...xs)+Math.max(...xs))/2;y=(Math.min(...ys)+Math.max(...ys))/2
    z=Math.min(plan.clientWidth/(Math.max(...xs)-Math.min(...xs)+2*pad),plan.clientHeight/(Math.max(...ys)-Math.min(...ys)+2*pad))
    draw()
  }
  function select(i,center){
    if(center){x=points[i].x;y=points[i].y;draw()}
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
  function zoom(factor){z=Math.max(.1,Math.min(8,z*factor));draw()}
  const controls=root.querySelectorAll('.row button')
  controls[0].onclick=()=>zoom(1.5)
  controls[1].onclick=()=>zoom(1/1.5)
  controls[2].onclick=reset
  plan.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2)}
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
}
