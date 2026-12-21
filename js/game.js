import {start,allows,available,imageAt,apply,status} from './state.mjs'
import {mountMap} from './map.js'
import {typeset} from './type.js'

const app=document.querySelector('#app')
const json=async path=>(await fetch(path+'.json')).json()
const index=rows=>Object.fromEntries(rows.map(row=>[row.id,row]))
const [ro,en,ids,history,locations,manifest,meta]=await Promise.all([
  'i18n/ro','i18n/en','content/chapters/index','content/history/facts',
  'content/history/places','content/images.manifest','assets/map/map-meta'
].map(json))
const chapters=index(await Promise.all(ids.map(id=>json('content/chapters/'+id))))
const facts=index(history),places=index(locations),images=index(manifest)
const query=new URLSearchParams(location.search)
const testing=['1','true'].includes(query.get('dev'))
const dev=testing && query.get('places')==='1'
const requested=!dev && query.get('explore')!=='photo'
let walk,unmount
if(requested){
  try{
    const {createWalk}=await import('./walk.js')
    walk=createWalk(()=>{walk=null;render()})
  }catch(error){console.warn(error)}
}
// Testing shortcut: ?dev=true&chapter=3 opens a chapter directly, on a separate save; chapter=0 is the prologue.
const jump=testing ? ids.find(id=>id==='ch'+query.get('chapter')) : null
const key=jump?'negative.dev':'negative.save'
const defaults={lang:'ro',mode:'junior',size:17,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,
  points:true,film:'on',volume:50,captions:true}
let stored,volatile=false
try { stored=JSON.parse(localStorage.getItem(key)) } catch { volatile=true }
const data=stored?.version===1 && chapters[stored.active] ? stored :
  {version:1,active:ids[0],runs:{},settings:defaults,person:'Andrei'}
if(jump){
  data.active=jump
  // Earlier days count as finished. Carried choices can be set in the address, e.g. &article=write.
  for(const id of ids.slice(0,ids.indexOf(jump))){
    const run=data.runs[id]??={...start(chapters[id]),page:'end'}
    run.unlocked=true
    for(const k of chapters[jump].carry??[])if(query.has(k))run.flags[k]=query.get(k)
  }
}
const prefs=data.settings
let ch=chapters[data.active], s=data.runs[ch.id]
let screen=dev?'dev':'language',panel='',back='',tab='cards',dialog,reply,message,report,wrong
let t,handlers=[],hint=0,timer,focusBefore,lastFlash=0,lastTransition=0
const ambient=new Audio(),shutter=new Audio('assets/audio/shutter.wav')
ambient.loop=true
const local=value=>value[prefs.lang]
const junior=()=>prefs.mode==='junior'
// Chapter ids carry their number: ch0 is the prologue, ch1 is the first day.
const heading=(c=ch)=>c.id==='ch0'?t.prologue:t.chapter+' '+c.id.slice(2)
const moment=()=>ch.times.find(m=>m.fact===s.time)
const node=()=>ch.nodes[s.node]
// Facts without an attested hour use the moment's own label, such as “Evening”.
const clock=id=>facts[id].time??(ch.times.find(m=>m.fact===id)?.clock?local(ch.times.find(m=>m.fact===id).clock):'')
function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{volatile=true}
}
function button(label,fn,cls='',attrs=''){
  return `<button class="${cls}" data-action="${handlers.push(fn)-1}" ${attrs}>${label}</button>`
}
const primary=(label,fn)=>button(label+' →',fn,'primary')
const pressed=value=>'aria-pressed="'+value+'"'
const stamp=label=>`<span class="stamp">${label}</span>`
// Text struck on a typewriter the first time it is shown; without a key it is shown whole.
const typed=(text,key='',tag='span',cls='')=>`<${tag} class="typed ${cls}" data-typed="${key}">${text}</${tag}>`
const head=(label,extra='')=>`<header><span class="eyebrow">${label}</span>${extra}</header>`
const foot=(left,right)=>`<footer>${left}${right}</footer>`
const page=(html,wide=false)=>`<section class="sheet ${wide?'':'narrow'}">${html}</section>`
const title=()=>heading()+' · '+local(ch.date)
// The first page of a chapter strikes its date.
const opening=()=>heading()+' · '+typed(local(ch.date),ch.id+':date')
const menu=()=>button(t.menu,()=>openPanel('menu'))
const book=()=>button('▤ '+t.book,()=>openPanel('book'))
const close=()=>button(t.close+' ×',dismiss)
const pathFor=img=>img.status==='placeholder' && prefs.lang==='en'?img.path.replace('.webp','.en.webp'):img.path
const mark=img=>img.status==='generated'?t[img.type]:t[img.status]
// A planned scene has no file yet: show its description on a blank card instead.
const picture=(img,attrs='',cls='')=>img.status==='planned'?
  `<div class="planned ${cls}" role="img" aria-label="${local(img.alt)}" ${attrs}><p>${local(img.alt)}</p></div>`:
  `<img class="${cls}" src="${pathFor(img)}" alt="${local(img.alt)}" ${attrs}>`
const name=()=>data.person+' Mureșan'
// A fact without an attested hour shows its day; one with neither shows no label.
const day=iso=>new Date(iso+'T12:00').toLocaleDateString(prefs.lang==='en'?'en-GB':'ro',{day:'numeric',month:'long'})
function openPanel(id){
  if(!panel) focusBefore=document.activeElement?.dataset.action
  back=panel
  panel=id
  render()
}
function dismiss(){
  panel=back
  back=''
  render()
  if(!panel && focusBefore!==undefined) app.querySelector('[data-action="'+focusBefore+'"]')?.focus()
}
function enter(id=ch.id){
  ch=chapters[id]
  data.active=id
  s=data.runs[id]??=start(ch,data.runs[ids[ids.indexOf(id)-1]])
  screen='run';panel=back='';dialog=reply=message=report=null
  render()
}
function advance(id){s.page=id;render()}
const following=()=>ids[ids.indexOf(ch.id)+1]
// A chapter opens once the previous day has reached its archive file, or once it has been started.
const open=id=>!ids.indexOf(id)||data.runs[id]||data.runs[ids[ids.indexOf(id)-1]]?.unlocked
function choice(prop,values){
  return '<div class="row">'+values.map(v=>button(t[v]??v,()=>{
    if(prop==='person')data.person=v
    else prefs[prop]=v
    if(prop==='mode')prefs.points=junior()
    render(true)
  },'',pressed((prop==='person'?data.person:prefs[prop])===v))).join('')+'</div>'
}
function language(){
  return page(head('Timișoara · XII / 1989',stamp('01'))+
    `<h1 class="hero">${t.title}</h1><div class="eyebrow">${t.subtitle}</div>
    <footer>${['ro','en'].map(lang=>button(lang==='ro'?'Română':'English',()=>{
      prefs.lang=lang;screen='warning';render()
    },lang===prefs.lang?'primary':'','lang="'+lang+'"')).join('')}</footer>`)
}
function warning(){
  return page(head(t.subtitle,stamp(t.notice))+
    `<h1 class="hero">${t.title}</h1><div class="warning"><p class="lead">${t.warning}</p></div>`+
    foot(heading(),primary(t.next,()=>{screen=s?'resume':'setup';render()})))
}
function setup(){
  return page(head(t.subtitle,menu())+`<h1>${t.title}</h1>
    <fieldset><legend>${t.mode}</legend>${choice('mode',['junior','senior'])}</fieldset>
    <fieldset><legend>${t.character} · Mureșan</legend>${choice('person',['Andrei','Ana'])}</fieldset>`+
    foot(heading(),primary(t.next,()=>enter())))
}
function notice(){
  return page(head(opening(),menu())+`<h1>${local(ch.title)}</h1>
    <div class="warning"><p class="lead">${t.warning}</p><p>${local(ch.notice)}</p></div>`+
    foot(stamp(name()),primary(t.next,()=>advance('context'))))
}
function context(){
  return page(head(opening(),menu())+`<h1>${local(ch.title)}</h1>
    ${ch.context.map((id,i)=>typed(local(facts[id].text),ch.id+':context:'+id,'p',i?'':'lead')).join('')}
    <p class="${ch.context.length?'':'lead'}" data-after>${local(ch.intro)}</p>`+
    foot(stamp(name()),primary(t.start,()=>advance('play'))))
}
function setting(id,type='checkbox',limits=''){
  return `<label><input type="${type}" data-setting="${id}" ${limits} ${prefs[id]===true?'checked':''} value="${prefs[id]}">${t[id]}</label>`
}
function settings(){
  return `<h2>${t.language}</h2><div class="row">${['ro','en'].map(lang=>button(lang==='ro'?'Română':'English',()=>{
    prefs.lang=lang;render(true)
  },'',pressed(lang===prefs.lang))).join('')}</div>
  <h2>${t.mode}</h2>${choice('mode',['junior','senior'])}
  <h2>${t.film}</h2>${choice('film',['on','reduced','off'])}
  ${setting('size','range','min="16" max="23"')}${setting('volume','range','min="0" max="100"')}
  ${walk?setting('photoOnly'):''}
  ${setting('motion')}${setting('points')}${setting('captions')}
  ${document.fullscreenEnabled?button(t.full,()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})):''}`
}
function about(){
  return `<p>${t.fiction}</p><p>${t.scene} · ${t.sketch}</p><p>${t.credits}</p>
  <small>${t.credit}</small><h2>${t.sources}</h2>`+
  [...new Set([...ch.context,...ch.archive.facts].flatMap(id=>facts[id].sources))].map(src=>'<p>'+src+'</p>').join('')
}
function menuPage(){
  const resume=screen==='resume'
  return page(head(t.subtitle,stamp(t.title))+`<h1>${resume?local(ch.title):t.menu}</h1>
    ${s?'<p>'+name()+' · '+local(ch.date)+'</p>':''}
    <nav>${primary(t.next,resume?()=>enter():dismiss)}
    ${['settings','chapters','archives','about',...(s?['reset']:[])].map(id=>button(t[id],()=>openPanel(id))).join('')}</nav>`)
}
function panelPage(){
  if(panel==='menu')return menuPage()
  if(panel==='book')return notebook()
  if(panel==='archive')return archive(true)
  const contents={
    settings,about,
    reset:()=>`<p class="lead">${t.sure}</p>${button(t.cancel,dismiss)} ${button(t.reset,()=>{
      data.runs={};data.active=ids[0];ch=chapters[data.active];s=null
      screen='setup';panel=back='';hint=0;tab='cards';wrong=false;render()
    },'primary')}`,
    chapters:()=>ids.filter(open).map(id=>button(heading(chapters[id])+' · '+local(chapters[id].title),
      ()=>{if(s)enter(id);else dismiss()})).join(''),
    archives:()=>ids.filter(id=>data.runs[id]?.unlocked).map(id=>button(local(chapters[id].date),()=>{
      archiveChapter=chapters[id];panel='archive';back='archives';render()
    })).join('')||t.empty
  }
  return page(head(t[panel],close())+contents[panel]())
}
let archiveChapter
function sound(){
  ambient.volume=shutter.volume=prefs.volume/100
  if(screen!=='run'||s.page!=='play'||panel){ambient.pause();return}
  const track=node().audio??moment().audio
  if(ambient.dataset.track!==track){
    ambient.dataset.track=track
    ambient.src='assets/audio/'+track+'.wav'
  }
  if(ambient.paused && prefs.volume)ambient.play().catch(()=>{})
}
function perform(a){
  if(a.dialog){dialog=ch.dialogs[a.dialog];render();return}
  if(a.photo){
    if(s.photos.length>=ch.frames){message={ro:ro.roll,en:en.roll};render();return}
    const p=ch.photos[a.photo]
    s.photos.push({id:a.photo,image:imageAt(ch,s),polygon:a.polygon,time:s.time})
    if(p.claim)apply(ch,s,[{op:'addEvidence',value:[p.claim,'self',false]}])
    shutter.currentTime=0;shutter.play().catch(()=>{})
    message=Object.fromEntries(['ro','en'].map(l=>[l,({ro,en})[l].frame+' '+s.photos.length+' · '+p.title[l]]))
  }else if(a.message)message=a.message
  const moving=a.effects.some(e=>e.op==='advanceTime'||e.op==='gotoNode')
  apply(ch,s,a.effects)
  if(moving && node().report && moment().report)report=s.time
  render()
  if(a.photo && !prefs.motion && prefs.film!=='off' && Date.now()-lastFlash>1100){
    lastFlash=Date.now()
    app.querySelector('.flash')?.animate([{opacity:.78},{opacity:0}],320)
  }
}
function choose(option){
  apply(ch,s,option.effects)
  reply=option.reply
  render()
}
function overlay(){
  if(dialog){
    const choices=dialog.choices.filter(c=>allows(s,c.when))
    return `<section class="dialog"><strong>${local(dialog.name)}</strong>
    <p>${local(reply??dialog.line)} ${!reply&&!junior()&&dialog.extra?local(dialog.extra):''}</p>
    <div class="row">${reply?primary(t.next,()=>{dialog=reply=null;render()}):
      choices.map((a,i)=>button((i+1)+'. '+local(a.label),()=>choose(a),'','data-option="'+(i+1)+'"')).join('')}</div></section>`
  }
  if(s.alert||message||report)return `<section class="dialog" role="status">${s.alert?local(ch.warning):report?local(facts[report].text):local(message)}
    ${primary(t.next,()=>{if(s.alert)s.alert=false;else message=report=null;render()})}</section>`
  return ''
}
function turn(delta){
  const n=node().views.length
  if(n>1){s.view=(s.view+delta+n)%n;render()}
}
function spot(a){
  const xs=a.polygon.map(p=>p[0]),ys=a.polygon.map(p=>p[1])
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
  const path=a.polygon.map(([u,v])=>(u-x)*100/w+'% '+(v-y)*100/h+'%').join(',')
  return button('<span>'+local(a.label)+'</span>',()=>perform(a),'spot',
    `data-kind="${a.kind}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--shape:polygon(${path})"`)
}
function hybrid(){
  return walk && !prefs.photoOnly && ch.walk && ch.walk.time===s?.time
}
function walking(){
  return hybrid() && !s.walk?.board && !overlayVisible()
}
function inspectStreet(){
  if(!s.walk.board){
    if(app.querySelector('.inspect')?.hidden)return
    apply(ch,s,[{op:'gotoNode',value:ch.walk.route[2]}])
  }
  s.walk.board=!s.walk.board
  render()
}
function hud(line,place){
  const step=Math.floor(s.eye/25),show=prefs.points
  return `    <header class="hud"><b>${line} · ${place}</b><div class="row">
    <span title="${t.eye}" aria-label="${t.eye} ${s.eye}"><i style="--open:${6+step*3}px"></i> ${s.eye}</span>
    <span title="${t.frames}" aria-label="${t.frames} ${ch.frames-s.photos.length}">▣ ${ch.frames-s.photos.length}</span>
    ${walking()?'':button('◎',()=>{prefs.points=!show;render(true)},'',pressed(show)+' aria-label="'+t.points+'" title="'+t.points+'"')}
    ${book()}${menu()}</div></header>
`
}
function street(){
  const pad=['w','a','s','d'].map((k,i)=>
    `<button data-step="${k}" aria-label="${[t.forward,t.left,t.backward,t.right][i]}">${'↑←↓→'[i]}</button>`).join('')
  const edge=62-Math.floor(s.eye/25)*10
  return `<div class="scene street ${prefs.film} still" style="--edge:${edge}%">
    <div class="shade"></div><div class="grain"></div>
    ${hud(clock(s.time),'<span data-place></span>')}
    <small class="tag">${t.walkTag}</small>
    ${button('E · '+t.inspectStreet,inspectStreet,'inspect','hidden')}
    <div class="pad">${pad}</div>
    <div class="bar"><span data-guide role="status"></span></div></div>`
}
function play(){
  if(walking())return street()
  const img=images[imageAt(ch,s)]??{},n=node(),m=moment(),layer=overlay()
  const spots=available(ch,s).filter(a=>!hybrid() || a.kind!=='navigate')
  const neighbors=[...n.views.map((_,v)=>imageAt(ch,s,s.node,v))]
  for(const a of spots){
    // An action may move the clock and the place at once: preload the place at its new hour.
    const time=a.effects.find(fx=>fx.op==='advanceTime')?.value??s.time
    for(const fx of a.effects){
      if(fx.op==='gotoNode')neighbors.push(imageAt(ch,{...s,time},fx.value,0))
    }
  }
  for(const id of new Set(neighbors))if(id&&id!==img.id&&images[id].status!=='planned')new Image().src=pathFor(images[id])
  const show=prefs.points
  const step=Math.floor(s.eye/25)
  const active=prefs.film!=='off'
  const leak=active&&!prefs.motion&&prefs.film==='on'&&Date.now()-lastTransition>1300
  if(leak)lastTransition=Date.now()
  const line=n.clock?local(n.clock):n.noClock?t.night:clock(s.time)
  return `<div class="scene ${show?'show':''} ${prefs.film} ${prefs.motion?'still':''}" style="--sat:${.83-step*.12};--edge:${54-step*10}%">
    ${n.dark?`<div class="view dark"><p>${local(n.text)}</p></div>`:picture(img,'','view')}<div class="shade"></div><div class="grain"></div>
    ${leak?'<div class="leak"></div>':''}<div class="flash"></div>
    ${hud(line,local(n.name))}
    <small class="tag">${requested&&!walk&&ch.walk?.time===s.time?t.noGL+' · ':''}${n.dark?t.darkTag:mark(img)}</small>
    ${!layer && hybrid()?button('E · '+t.resumeWalk,inspectStreet,'inspect'):''}
    ${!layer?`<div class="targets">${spots.map(spot).join('')}</div>`:''}
    ${!layer&&n.views.length>1?[-1,1].map(d=>button(d<0?'‹':'›',()=>turn(d),'turn '+(d<0?'prev':'next'),'aria-label="'+(d<0?t.left:t.right)+'"')).join(''):''}
    ${layer||`<div class="bar"><span id="hint">${hybrid()?t.boardHint:hint<4?t['hint'+hint]:junior()?t.guide:''}</span>
    <span>${n.views.length>1?s.view+1+' / '+n.views.length:''}</span></div>`}
    </div>`
}
function cards(short=false){
  return Object.entries(s.cards).map(([id,entries])=>{
    const verdict=status(ch,entries)
    return `<article><b class="red">${t[verdict]}</b><h3>${local(ch.claims[id])}</h3>`+
      (short&&verdict!=='conflict'?'':entries.map(e=>{
        const src=ch.sources[e.source]
        return `<p>${clock(e.time)} · ${local(src.name)} · ${t[src.kind]} · ${t[e.against?'against':'support']}</p>
          ${verdict==='conflict'?'<p>'+local(facts[e.time].text)+'</p>':''}
          ${!junior()?'<small>'+t.interest+' · '+local(src.interest)+'</small>':''}`
      }).join(''))+'</article>'
  }).join('')||t.empty
}
function sketch(c){
  const img=images[c.archive.sketch],fact=facts[c.archive.annotation]
  // A sketch of a place that is not on the map carries its own margin note.
  const note=c.archive.note?local(c.archive.note):local(places[fact.place].name1989)+(fact.time?' · '+fact.time:'')
  return `<figure class="sketch">${picture(img)}
    <i>${note}</i>
    <figcaption>${mark(img)}</figcaption></figure>`
}
function prints(){
  return s.photos.map(({id,image,polygon,time},i)=>{
    const img=images[image]
    const [x,y]=[0,1].map(k=>polygon.reduce((sum,p)=>sum+p[k],0)/polygon.length)
    return `<figure class="print"><div>${picture(img,`style="transform-origin:${x}% ${y}%"`)}</div><figcaption>${t.frame} ${i+1} · ${clock(time)} · ${local(ch.photos[id].title)}
      <br><small>${mark(img)}</small></figcaption></figure>`
  }).join('')||t.empty
}
const mapHTML='<div id="map"></div>'
function notebook(){
  const tabs=['cards','timeline','photos','map']
  const content={
    cards:()=>'<h2>'+t.board+'</h2><p>'+t.rule+'</p>'+cards(),
    timeline:()=>ch.times.slice(0,ch.times.indexOf(moment())+1).map(m=>
      '<p><time>'+clock(m.fact)+'</time> · '+local(facts[m.fact].text)+'</p>').join('')+sketch(ch),
    photos:()=>'<div class="columns">'+prints()+'</div>',
    map:()=>mapHTML
  }
  return page(head(t.book+' · '+name(),close())+'<nav>'+
    tabs.map(id=>button(t[id],()=>{tab=id;render(true)},'',pressed(tab===id))).join('')+'</nav>'+content[tab](),true)
}
function quiz(){
  const events=ch.timeline
  const rest=events.map((_,i)=>i).filter(i=>!s.order.includes(i)).reverse()
  return page(head(title(),book())+'<h1>'+t.quiz+'</h1><p>'+t.choose+'</p>'+
    '<ol>'+s.order.map(i=>'<li>'+local(events[i].label)+'</li>').join('')+'</ol><div class="row">'+
    rest.map(i=>button((junior()?clock(events[i].fact)+' · ':'')+local(events[i].label),()=>{
      s.order.push(i);wrong=false;render()
    })).join('')+'</div>'+(wrong?'<p role="alert">'+t.retry+'</p>':'')+
    foot(menu(),(s.order.length?button(t.undo,()=>{s.order.pop();wrong=false;render()}):'')+
      (!rest.length?primary(t.check,()=>{
        if(s.order.every((v,i)=>v===i))advance('paper')
        else{wrong=true;s.order=[];render()}
      }):'')))
}
function paper(){
  const p=ch.paper
  return page(head(t.paper,menu())+`<div class="columns"><div class="press">
    <h2>${p.name}</h2><hr><h3>${local(p.headline)}</h3><p>${local(p.body)}</p>
    ${p.variants.filter(v=>allows(s,v.when)).map((v,i)=>typed(local(v.text),ch.id+':paper:'+i,'p')).join('')}</div>
    <div><h2>${t.notes}</h2>${cards(true)}</div></div>`+
    foot(book(),primary(t.archive,()=>{s.unlocked=true;advance('archive')})),true)
}
function archive(review=false){
  const c=review?archiveChapter:ch
  return page(head(t.archive,review?close():menu())+stamp(local(c.date))+'<h1>'+local(c.title)+'</h1>'+
    c.archive.facts.map(id=>{
      const f=facts[id]
      const when=f.time??(f.date?day(f.date):'')
      return `<article>${when?typed(when,review?'':c.id+':archive:'+id,'time'):''}<p>${local(f.text)}</p><small>${f.sources.join(' · ')}</small></article>`
    }).join('')+'<h2>'+t.map+'</h2>'+mapHTML+sketch(c)+
    (review?'':foot(local(c.date),primary(t.next,()=>advance('end')))),true)
}
function end(){
  // The day's record is typed first; the lesson follows once it is done.
  return page(head(t.subtitle,menu())+`<h1>${ch.id==='ch0'?t.prologueEnd:t.end+' '+ch.id.slice(2)}</h1>
    ${Object.entries(ch.summary).filter(([k,v])=>v[s.flags[k]]).map(([k,v])=>typed(local(v[s.flags[k]]),ch.id+':end:'+k,'p')).join('')}
    ${typed(t.photos+' · '+s.photos.length+' / '+ch.frames,ch.id+':end:photos','p')}
    <div data-after><p class="lead">${local(ch.lesson)}</p>${following()?'':'<p class="red">'+t.demo+'</p>'}</div>`+
    foot(book()+button(t.archive,()=>advance('archive')),following()?primary(t.nextChapter,()=>enter(following())):''))
}
function render(keep=false){
  const focused=document.activeElement?.dataset.action,scroll=window.scrollY
  unmount?.();unmount=null
  handlers=[]
  t={ro,en}[prefs.lang]
  if(s)s.mode=prefs.mode
  document.documentElement.lang=prefs.lang
  document.documentElement.style.fontSize=prefs.size+'px'
  document.title=t.title+' — '+t.subtitle
  document.querySelector('#rotate').textContent=t.rotate
  const explore=screen==='run' && s.page==='play' && !panel
  app.className=explore?'explore':''
  const pages={warning,language,setup,resume:menuPage,notice,context,play,quiz,paper,archive,end,dev:()=>page(mapHTML,true)}
  app.innerHTML=(panel?panelPage():pages[screen==='run'?s.page:screen]())+(volatile?'<p role="alert">'+t.volatile+'</p>':'')
  const road=app.querySelector('.street')
  if(road){
    const labels=ch.walk.route.map(id=>local(ch.nodes[id].name))
    const hints=[navigator.maxTouchPoints?t.touchHint:t.walkHint,t.streetHint,
      s.cards.vigil?(s.cards.watch?t.sourcesHint:t.observeHint):t.vigilHint]
    unmount=walk(road,s,{labels,hints,save,still:prefs.motion,start:ch.walk.route.indexOf(s.node)})
  }
  const map=app.querySelector('#map')
  if(map){
    const c=panel==='archive'?archiveChapter:ch
    mountMap(map,{places:dev?locations:c.archive.places.map(id=>places[id]),meta,facts,local,t,dev,
      shown:dev?null:new Set(c.archive.facts)})
  }
  if(explore && !road && prefs.captions && !overlayVisible()){
    const n=node()
    const caption=n.caption??(!n.noClock?moment().caption:null)
    if(caption)app.querySelector('.bar').insertAdjacentHTML('beforeend','<small>'+local(caption)+'</small>')
  }
  if(explore && !hybrid() && hint<4 && !timer){
    timer=setInterval(()=>{
      const el=app.querySelector('#hint')
      if(el && !hybrid() && ++hint<=4) el.textContent=t['hint'+hint]??(junior()?t.guide:'')
      if(hint>=4){clearInterval(timer);timer=null}
    },9000)
  }
  const target=keep&&focused!==undefined?app.querySelector('[data-action="'+focused+'"]'):null
  ;(target??app.querySelector('.dialog button')??app).focus({preventScroll:true})
  window.scrollTo(0,keep?scroll:0)
  typeset(app,{still:prefs.motion,volume:prefs.volume})
  sound();save()
}
function overlayVisible(){return dialog||message||report||s?.alert}
app.onclick=e=>{
  const b=e.target.closest('[data-action]')
  if(b)handlers[b.dataset.action]()
}
app.oninput=e=>{
  const field=e.target.dataset.setting
  if(!field)return
  prefs[field]=e.target.type==='checkbox'?e.target.checked:+e.target.value
  document.documentElement.style.fontSize=prefs.size+'px'
  sound();save()
}
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key==='Escape'){
    if(panel)dismiss()
    else if(screen==='run'&&s.page==='play'&&overlayVisible()){
      if(dialog){dialog=reply=null;render()}
      else app.querySelector('.dialog button').click()
    }
    else if(screen==='run'&&s.page==='play'&&hybrid()&&s.walk?.board)inspectStreet()
    else if(screen==='run'||screen==='setup')openPanel('menu')
    return
  }
  if(!app.classList.contains('explore'))return
  if(/^[1-4]$/.test(e.key))app.querySelector('[data-option="'+e.key+'"]')?.click()
  if(overlayVisible())return
  if(hybrid() && e.key.toLowerCase()==='e' && !e.repeat){
    e.preventDefault()
    inspectStreet()
    return
  }
  if(walking())return
  const d={ArrowLeft:-1,a:-1,ArrowRight:1,d:1}[e.key]
  if(d){e.preventDefault();turn(d)}
})
let swipe
app.onpointerdown=e=>{
  if(e.pointerType==='touch' && e.target.closest('.scene:not(.street)')&&!overlayVisible())swipe=e.clientX
}
app.onpointercancel=()=>swipe=null
app.onpointerup=e=>{
  if(swipe!=null && Math.abs(e.clientX-swipe)>65)turn(e.clientX<swipe?1:-1)
  swipe=null
}
app.onpointermove=e=>{
  if(prefs.motion || e.pointerType!=='mouse')return
  const view=app.querySelector('.view')
  if(view)view.style.transform='translate('+((.5-e.clientX/innerWidth)*10)+'px,'+((.5-e.clientY/innerHeight)*8)+'px)'
}
render()
