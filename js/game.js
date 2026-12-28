import {start,allows,available,imageAt,apply,status,frames,trust,choicesFor} from './state.mjs'
import {mountMap} from './map.js'
import {cards as allCards,photos as allPhotos,review as reviewArticle,notes as notesAt} from './epilogue.mjs'
import {matcher} from './glossary.mjs'
import {typeset} from './type.js'
import {createAudio} from './audio.js'
import {sources,licences,mentions} from './credits.mjs'

const app=document.querySelector('#app')
const json=async path=>(await fetch(path+'.json')).json()
const index=rows=>Object.fromEntries(rows.map(row=>[row.id,row]))
const resources=[
  'i18n/ro','i18n/en','content/chapters/index','content/history/facts',
  'content/history/places','content/images.manifest','content/epilogue','content/background',
  'content/history/glossary','content/audio'
]
const [ro,en,ids,history,locations,manifest,epilogue,background,words,soundtrack,cityPlan]=await Promise.all([
  ...resources.map(json),fetch('assets/map/timisoara.svg').then(r=>r.text())
])
const chapters=index(await Promise.all(ids.map(id=>json('content/chapters/'+id))))
const facts=index(history),places=index(locations),images=index(manifest)
const query=new URLSearchParams(location.search)
const testing=['1','true'].includes(query.get('dev'))
const dev=testing && query.get('places')==='1'
// The game is 2D by default. The 3D walk in Chapter 1 is a prototype, loaded only with ?explore=3d.
const requested=!dev && query.get('explore')==='3d'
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
const data=stored?.version===1 && (chapters[stored.active]||stored.active==='epilogue') ? stored :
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
// The epilogue is not a day of its own: it reads every run and keeps the last day loaded.
let ch=chapters[data.active]??chapters[ids.at(-1)], s=data.runs[ch.id]
// A returning player with a saved day goes straight to the resume screen, with the language already chosen.
let screen=dev?'dev':!jump&&(s||data.active==='epilogue')?'resume':'language',panel='',back='',tab='cards',dialog,reply,message,report,wrong,silence,term,chosen
let t,handlers=[],hint=0,timer,focusBefore,lastFlash=0,lastTransition=0
const audio=createAudio(soundtrack)
const local=value=>value[prefs.lang]
const junior=()=>prefs.mode==='junior'
// Chapter ids carry their number: ch0 is the prologue, ch1 is the first day.
const heading=(c=ch)=>c.id==='ch0'?t.prologue:t.chapter+' '+c.id.slice(2)
const moment=()=>ch.times.find(m=>m.fact===s.time)
const node=()=>ch.nodes[s.node]
// Facts without an attested hour use the moment's own label, such as “Evening”.
// A chapter that covers several days shows the day too: 19:30 on the 21st comes before 10:30 on the 22nd.
const several=c=>new Set(c.times.map(m=>facts[m.fact].date).filter(Boolean)).size>1
const clock=id=>{
  const own=ch.times.find(m=>m.fact===id)?.clock,label=facts[id].time??(own?local(own):'')
  return label&&facts[id].date&&several(ch)?day(facts[id].date)+', '+label.toLowerCase():label
}
// After “Delete all progress” nothing is written again, not even by the street view as the page unloads.
let wiped=false
function save(){
  if(wiped)return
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
// Options to choose from, one under the other.
const stack=buttons=>`<nav class="menu">${buttons}</nav>`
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
// Period words are underlined once per text; selecting one explains it without closing what is open.
const glossary=index(words),matchers={ro:matcher(words,'ro'),en:matcher(words,'en')}
function gloss(text){
  const {re,id}=matchers[prefs.lang],used=new Set()
  return text.replace(re,word=>{
    const k=id(word)
    if(used.has(k))return word
    used.add(k)
    return button(word,()=>{term=k;render(true)},'term','aria-haspopup="dialog"')
  })
}
// Sources stay in the content files for teachers; the game itself does not list them.
function explain(g){
  return `<h3>${local(g.term)}</h3><p>${local(g.text)}</p>`
}
function glossBox(){
  return `<aside class="gloss" role="dialog" aria-label="${local(glossary[term].term)}">${explain(glossary[term])}
    ${button(t.close+' ×',()=>{term=null;render(true)})}</aside>`
}
// A fact without an attested hour shows its day; one with neither shows no label.
const day=iso=>new Date(iso+'T12:00').toLocaleDateString(prefs.lang==='en'?'en-GB':'ro',{day:'numeric',month:'long'})
// On the map facts from several days sit together, so each shows its day before its hour.
const dated=f=>[f.date&&day(f.date),f.time].filter(Boolean).join(', ')
function openPanel(id){
  if(!panel) focusBefore=document.activeElement?.dataset.action
  back=panel
  panel=id
  audio.play(soundtrack.actions[id])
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
function advance(id){s.page=id;audio.play(soundtrack.actions[id]);render()}
const finale=()=>data.active==='epilogue'
function enterEpilogue(){
  data.active='epilogue'
  data.epilogue??={page:'intro',cards:[],photos:[],answers:[]}
  screen='epilogue';panel=back='';render()
}
function go(page){data.epilogue.page=page;quiet(false)}
// The minute of silence ends by itself after sixty seconds.
let silenceTimer
function quiet(on){
  clearTimeout(silenceTimer)
  silence=on
  if(on)silenceTimer=setTimeout(()=>quiet(false),60000)
  render()
}
// A finished day stays on its last page. Choosing it again offers to play it from the start or to see how it ended.
const finished=id=>id==='epilogue'?['final','development'].includes(data.epilogue?.page):
  !!data.runs[id]?.unlocked&&['archive','end'].includes(data.runs[id].page)
const resume=id=>id==='epilogue'?enterEpilogue():enter(id)
function visit(id){
  if(finished(id)){chosen=id;openPanel('finished')}
  else resume(id)
}
// Only the chosen day starts over; its archive and the days after it stay open.
function replay(id){
  // The article quotes the notebook of every day, so it is written again.
  delete data.epilogue
  if(id!=='epilogue')data.runs[id]={...start(chapters[id],data.runs[ids[ids.indexOf(id)-1]]),unlocked:true}
  resume(id)
}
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
    foot(heading(),primary(t.next,()=>{if(jump)enter();else{screen='background';render()}})))
}
// “Timișoara, 1989”: everyday life before the prologue, at the chosen school level. It can be skipped and reopened from About.
function backgroundText(){
  const level=junior()?'junior':'senior'
  return `<p class="lead">${local(background.intro)}</p>`+background.items.map(item=>
    `<h2>${local(item.heading)}</h2><p>${gloss(local(item[level]))}</p>`).join('')+
    `<p class="lead">${local(background.closing)}</p>`
}
function backgroundPage(){
  return page(head(t.subtitle,menu())+`<h1>${local(background.title)}</h1>`+backgroundText()+
    foot(button(t.skip,()=>enter()),primary(t.next,()=>enter())))
}
function notice(){
  return page(head(opening(),menu())+`<h1>${local(ch.title)}</h1>
    <div class="warning"><p class="lead">${t.warning}</p><p>${local(ch.notice)}</p></div>`+
    foot(stamp(name()),primary(t.next,()=>advance('context'))))
}
// A day that follows one ended under the Eye opens with what it cost the reporter.
function consequence(){
  return page(head(opening(),menu())+`<h1>${local(ch.title)}</h1>
    <div class="warning" data-consequence>${typed(local(ch.enter[s.consequence].text),ch.id+':consequence','p','lead')}</div>`+
    foot(stamp(name()),primary(t.next,()=>advance(ch.notice?'notice':'context'))))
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
  ${setting('motion')}${setting('points')}${setting('captions')}
  ${document.fullscreenEnabled?button(t.full,()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})):''}`
}
function about(){
  return `<p class="lead">${t.aboutLead}</p>
  ${['Story','History','Images'].map(k=>`<h2>${t['about'+k+'Title']}</h2><p>${t['about'+k]}</p>`).join('')}
  ${button(local(background.title),()=>openPanel('background'))}`
}
const escaped=text=>text.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`)
const link=(url,text)=>`<a href="${escaped(url)}" target="_blank" rel="noopener">${escaped(text)}</a>`
// The lists of photographs and recordings are loaded the first time the page is opened.
const creditFiles=['assets/images/CREDITS.md','assets/audio/CREDITS.md']
let credited
function credits(){
  credited??=Promise.all(creditFiles.map(file=>fetch(file).then(r=>r.ok?r.text():'').catch(()=>''))).then(texts=>{
    credited={lists:texts.map(sources),terms:licences(texts.join('\n'))}
    if(panel==='credits')render(true)
  })
  const {lists=[],terms={}}=credited
  const licence=id=>terms[id]?link(terms[id],id):id
  const section=id=>`<h2>${t['credits'+id+'Title']}</h2><p>${mentions(t['credits'+id]).map(licence).join('')}</p>`
  const list=i=>lists[i]?.length?`<ul class="credits">${lists[i].map(r=>
    `<li>${escaped(r.author)} · ${link(r.url,r.title)} · ${licence(r.licence)}</li>`).join('')}</ul>`:''
  return section('Game')+section('Images')+list(0)+section('Map')+section('Sound')+list(1)+section('Fonts')+section('Code')
}
function menuPage(){
  const resume=screen==='resume',last=finale()?epilogue:ch
  return page(head(t.subtitle,stamp(t.title))+`<h1>${resume?local(last.title):t.menu}</h1>
    ${s?'<p>'+name()+' · '+local(last.date)+'</p>':''}
    ${stack(primary(t.next,resume?(finale()?enterEpilogue:()=>enter()):dismiss)+
      ['chapters','archives','settings','about','reset'].map(id=>button(t[id],()=>openPanel(id))).join(''))}`+
    foot('',button(t.credits,()=>openPanel('credits'))))
}
function panelPage(){
  if(panel==='menu')return menuPage()
  if(panel==='book')return notebook()
  if(panel==='archive')return archive(true)
  const contents={
    settings,about,credits,background:backgroundText,
    // Deletes everything the game keeps in this browser, the test save included, and starts again from the language choice.
    reset:()=>`<p class="lead">${t.sure}</p>${button(t.cancel,dismiss)} ${button(t.reset,()=>{
      wiped=true
      try{localStorage.removeItem('negative.save');localStorage.removeItem('negative.dev')}catch{}
      location.replace(location.pathname)
    },'primary')}`,
    chapters:()=>stack(ids.filter(open).map(id=>button((finished(id)?'✓ ':'')+heading(chapters[id])+' · '+local(chapters[id].title),
      ()=>{if(s)visit(id);else dismiss()})).join('')+
      (finished(ids.at(-1))?button((finished('epilogue')?'✓ ':'')+t.epilogue+' · '+local(epilogue.title),()=>visit('epilogue')):'')),
    finished:()=>{
      const last=chosen==='epilogue',c=last?epilogue:chapters[chosen]
      return `<h1>${last?t.epilogue:heading(c)} · ${local(c.title)}</h1>
        <p class="lead">${last?t.replayEpilogue:t.replayDay+(data.epilogue?' '+t.replayArticle:'')}</p>
        <nav>${primary(t.again,()=>replay(chosen))}${button(t.seeEnd,()=>resume(chosen))}</nav>`
    },
    archives:()=>{
      const days=ids.filter(id=>data.runs[id]?.unlocked)
      return days.length?stack(days.map(id=>button(local(chapters[id].date),()=>{
        archiveChapter=chapters[id];panel='archive';back='archives';render()
      })).join('')):t.empty
    }
  }
  return page(head(t[panel],close())+contents[panel]())
}
let archiveChapter
// The place's own sound comes first, then the sound of the hour. The minute of silence has a distant bell.
function sound(){
  audio.level(prefs.volume)
  audio.scene(panel?null:screen==='run'&&s.page==='play'?node().audio??moment().audio:
    screen==='epilogue'&&silence?'silence':null)
}
function perform(a){
  if(a.dialog){dialog=ch.dialogs[a.dialog];render();return}
  if(a.photo){
    if(s.photos.length>=frames(ch,s)){message={ro:ro.roll,en:en.roll};render();return}
    const p=ch.photos[a.photo]
    s.photos.push({id:a.photo,image:imageAt(ch,s),polygon:a.polygon,time:s.time,node:s.node})
    if(p.claim)apply(ch,s,[{op:'addEvidence',value:[p.claim,'self',false]}])
    message=Object.fromEntries(['ro','en'].map(l=>[l,({ro,en})[l].frame+' '+s.photos.length+' · '+p.title[l]]))
  }else if(a.message)message=a.message
  audio.play(a.sound??soundtrack.actions[a.kind])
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
    const choices=choicesFor(dialog,s).filter(c=>allows(s,c.when))
    // Trust changes what people say: a wary opening when it is low, a confidence when it is high.
    const band=trust(s),wary=band==='low'&&dialog.wary,confide=band==='high'&&dialog.trusted
    return `<section class="dialog"><strong>${local(dialog.name)}</strong>
    <p>${gloss(local(reply??(wary?dialog.wary.line:dialog.line))+' '+(!reply&&!junior()&&dialog.extra&&!wary?local(dialog.extra):'')+
      ' '+(!reply&&confide?local(dialog.trusted):''))}</p>
    ${!reply&&(wary||confide)?`<small class="trust">${t[wary?'lowTrust':'highTrust']}</small>`:''}
    ${reply&&node().safelight&&s.flags.review?negatives():''}
    <div class="row">${reply?primary(t.next,()=>{dialog=reply=null;render()}):
      choices.map((a,i)=>button((i+1)+'. '+local(a.label),()=>choose(a),'','data-option="'+(i+1)+'"')).join('')}</div></section>`
  }
  if(s.alert||message||report)return `<section class="dialog" role="status">${gloss(s.alert?local(ch.warning):report?local(facts[report].text):local(message))}
    ${primary(t.next,()=>{if(s.alert)s.alert=false;else message=report=null;render()})}</section>`
  return ''
}
// Under the safelight the day's frames come up on the film one after another, as negatives.
function negatives(){
  return s.photos.length?`<div class="negatives">${s.photos.map(({id,image,polygon},i)=>{
    const [x,y]=centre(polygon)
    return `<div style="--i:${i}"><img src="${pathFor(images[image])}" alt="${local(ch.photos[id].title)}" style="transform-origin:${x}% ${y}%"></div>`
  }).join('')}</div>`:''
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
  return walk && ch.walk && ch.walk.time===s?.time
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
    <span title="${t.frames}" aria-label="${t.frames} ${frames(ch,s)-s.photos.length}">▣ ${frames(ch,s)-s.photos.length}</span>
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
  return `<div class="scene ${show?'show':''} ${prefs.film} ${prefs.motion?'still':''} ${n.safelight?'safelight':''}" style="--sat:${.83-step*.12};--edge:${54-step*10}%">
    ${n.dark?`<div class="view dark"><p>${local(n.text)}</p></div>`:picture(img,'','view')}<div class="shade"></div>${n.safelight?'<div class="glow"></div>':''}<div class="grain"></div>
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
    return `<article><b class="red">${t[verdict]}</b><h3>${gloss(local(ch.claims[id]))}</h3>`+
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
  const note=c.archive.note?local(c.archive.note):local(places[fact.place].name1989)+(fact.time?' · '+(several(c)?dated(fact):fact.time):'')
  return `<figure class="sketch">${picture(img)}
    <i>${note}</i>${img.status==='generated'?'':`
    <figcaption>${mark(img)}</figcaption>`}</figure>`
}
const centre=polygon=>[0,1].map(k=>polygon.reduce((sum,p)=>sum+p[k],0)/polygon.length)
function prints(){
  return s.photos.map(({id,image,polygon,time},i)=>{
    const img=images[image]
    const [x,y]=centre(polygon)
    return `<figure class="print"><div>${picture(img,`style="transform-origin:${x}% ${y}%"`)}</div><figcaption>${t.frame} ${i+1} · ${clock(time)} · ${local(ch.photos[id].title)}
      <br><small>${mark(img)}</small></figcaption></figure>`
  }).join('')||t.empty
}
const mapHTML='<div id="map"></div>'
function notebook(){
  const tabs=['cards','timeline','photos','map','words']
  const content={
    cards:()=>'<h2>'+t.board+'</h2><p>'+t.rule+'</p>'+cards(),
    timeline:()=>ch.times.slice(0,ch.times.indexOf(moment())+1).map(m=>
      '<p><time>'+clock(m.fact)+'</time> · '+gloss(local(facts[m.fact].text))+'</p>').join('')+sketch(ch),
    words:()=>'<div class="words">'+[...words].sort((a,b)=>local(a.term).localeCompare(local(b.term),prefs.lang))
      .map(g=>'<article>'+explain(g)+'</article>').join('')+'</div>',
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
      const when=several(c)?dated(f):f.time??(f.date?day(f.date):'')
      return `<article>${when?typed(when,review?'':c.id+':archive:'+id,'time'):''}<p>${gloss(local(f.text))}</p></article>`
    }).join('')+'<h2>'+t.map+'</h2>'+mapHTML+sketch(c)+
    (review?'':foot(local(c.date),primary(t.next,()=>advance('end')))),true)
}
function end(){
  // The day's record is typed first; the lesson follows once it is done.
  return page(head(t.subtitle,menu())+`<h1>${ch.id==='ch0'?t.prologueEnd:t.end+' '+ch.id.slice(2)}</h1>
    ${Object.entries(ch.summary).filter(([k,v])=>v[s.flags[k]]).map(([k,v])=>typed(local(v[s.flags[k]]),ch.id+':end:'+k,'p')).join('')}
    ${s.consequence!==undefined?typed(local(ch.enter[s.consequence].summary),ch.id+':end:followed','p'):''}
    ${typed(t.photos+' · '+s.photos.length+' · '+t.filmLeft+' '+(frames(ch,s)-s.photos.length),ch.id+':end:photos','p')}
    <div data-after><p class="lead">${local(ch.lesson)}</p></div>`+
    foot(book()+button(t.archive,()=>advance('archive')),
      following()?primary(t.nextChapter,()=>visit(following())):primary(t.epilogue,()=>visit('epilogue'))))
}
// The epilogue reads every day played: the article, its review, the lesson, the places and a short quiz.
const fill=(text,values)=>text.replace(/\{(\w+)\}/g,(_,k)=>values[k])
function pool(){
  const keys=new Set(allCards(chapters,data.runs).map(c=>c.key)),shots=allPhotos(epilogue,data.runs)
  const e=data.epilogue,photoKeys=new Set(shots.map(p=>p.key))
  e.cards=e.cards.filter(k=>keys.has(k));e.photos=e.photos.filter(k=>photoKeys.has(k))
  return {cards:allCards(chapters,data.runs),shots}
}
function toggle(list,key,max){
  const i=list.indexOf(key)
  if(i>=0)list.splice(i,1)
  else if(list.length<max)list.push(key)
  render(true)
}
function headline(){
  const h=epilogue.headline
  return local(h.values[data.runs[h.chapter]?.flags[h.flag]]??h.fallback)
}
const claimText=c=>local(chapters[c.chapter].claims[c.claim])
const shotTitle=p=>local(chapters[p.chapter].photos[p.id].title)
function epilogueHead(){
  return head(t.epilogue+' · '+typed(local(epilogue.date),'epilogue:date'),menu())
}
function epilogueIntro(){
  return page(epilogueHead()+`<h1>${local(epilogue.title)}</h1><p class="lead">${local(epilogue.intro)}</p>`+
    foot(stamp(name()),primary(t.next,()=>go('article'))))
}
function epilogueArticle(){
  const {cards:all,shots}=pool(),e=data.epilogue,[cmin,cmax]=epilogue.limits.cards,[pmin,pmax]=epilogue.limits.photos
  const least=Math.min(cmin,all.length),ready=e.cards.length>=least&&e.cards.length<=cmax&&(!shots.length||e.photos.length>=pmin)
  const days=ids.filter(id=>all.some(c=>c.chapter===id))
  return page(epilogueHead()+`<h1>${t.article}</h1><p class="lead">${fill(t.pickCards,{min:least,max:cmax})}</p>
    <p role="status">${t.chosen} · ${e.cards.length} / ${cmax}</p>`+
    days.map(id=>`<h2>${local(chapters[id].date)}</h2><div class="picks">`+all.filter(c=>c.chapter===id).map(c=>
      button(`<b class="red">${t[c.verdict]}</b> ${claimText(c)}`,()=>toggle(e.cards,c.key,cmax),'',pressed(e.cards.includes(c.key)))).join('')+'</div>').join('')+
    `<h2>${t.photos}</h2>`+(shots.length?`<p>${fill(t.pickPhotos,{min:pmin,max:pmax})} · ${e.photos.length} / ${pmax}</p><div class="columns">`+
      shots.map(p=>button(`<figure class="print"><div>${picture(images[p.image])}</div><figcaption>${local(chapters[p.chapter].date)} · ${shotTitle(p)}</figcaption></figure>`,
        ()=>toggle(e.photos,p.key,pmax),'shot',pressed(e.photos.includes(p.key)))).join('')+'</div>':`<p>${t.noPhotos}</p>`)+
    foot(book(),ready?primary(t.submit,()=>go('review')):`<small>${fill(t.pickCards,{min:least,max:cmax})}</small>`),true)
}
function epilogueReview(){
  const {cards:all,shots}=pool(),e=data.epilogue
  const {total,lines,ending}=reviewArticle(epilogue,chapters,data.runs,e)
  const chosen=all.filter(c=>e.cards.includes(c.key)),prints=shots.filter(p=>e.photos.includes(p.key))
  return page(epilogueHead()+`<div class="columns"><div class="press edition"><h2>${t.freeEdition}</h2><hr><h3>${headline()}</h3>
    ${chosen.map(c=>'<p>'+claimText(c)+'</p>').join('')}
    ${prints.map(p=>`<figure class="print"><div>${picture(images[p.image])}</div><figcaption>${shotTitle(p)}</figcaption></figure>`).join('')}</div>
    <div><h2>${t.verdict}</h2>`+Object.keys(epilogue.scores).map(k=>`<h3>${local(epilogue.scores[k])} · ${total[k]} / 10</h3>
      <ul>${lines[k].map(l=>`<li>${l.points>0?'+':''}${l.points} · ${local(l.text)}</li>`).join('')}</ul>`).join('')+`</div></div>
    <h2>${t.ending} · ${stamp(local(ending.title))}</h2><p class="lead" data-ending="${ending.id}">${local(ending.text)}</p>`+
    foot(button(t.change,()=>go('article')),primary(t.next,()=>go('lesson'))),true)
}
function epilogueLesson(){
  const l=epilogue.lesson,level=junior()?'junior':'senior'
  const printed=['published','flagged'].includes(data.runs.ch7?.flags.rumour)
  return page(epilogueHead()+`<h1>${local(l.title)}</h1><p class="lead">${local(l[level])}</p>`+
    l.facts[level].map(id=>{
      const f=facts[id],when=dated(f)
      return `<article>${when?'<time>'+when+'</time>':''}<p>${gloss(local(f.text))}</p></article>`
    }).join('')+
    `<h2>${local(l.rumour[printed?'published':'avoided'])}</h2><div class="press edition"><h2>${ch.paper.name}</h2><hr>
    <h3>${local(l.rumour.headline)}</h3></div><p>${local(l.rumour.note)}</p>`+
    foot(menu(),primary(t.next,()=>go('present'))),true)
}
// Returning to a place: the claims noted there, with their verdict and the sources heard there, and the photographs.
function placeNotes(place){
  return notesAt(chapters,data.runs,place).map(({chapter,claims,photos})=>{
    const c=chapters[chapter]
    return `<h4>${heading(c)} · ${local(c.date)}</h4><ul>`+claims.map(x=>`<li><b class="red">${t[x.verdict]}</b> ${claimText({chapter,claim:x.claim})}
      <small>· ${x.sources.map(k=>local(c.sources[k].name)).join(', ')}</small></li>`).join('')+
      (photos.length?`<li>${t.photos} · ${photos.map(p=>local(c.photos[p.id].title)).join(', ')}</li>`:'')+'</ul>'
  }).join('')
}
function epiloguePresent(){
  const p=epilogue.present
  const other=placeNotes(null)
  return page(epilogueHead()+`<h1>${local(p.title)}</h1><p class="lead">${local(p.text)}</p>${mapHTML}`+
    (other?`<section class="compare elsewhere"><div><h2>${t.otherNotes}</h2><p>${t.otherNotesLead}</p>${other}</div></section>`:'')+`
    <p>${local(p.silence)}</p>${button(t.silence,()=>quiet(true))}`+
    (silence?`<div class="silence" role="dialog" aria-label="${t.silence}"><div class="candle ${prefs.motion?'still':''}"><i></i></div><p>${local(p.silence)}</p>
      ${button(t.close,()=>quiet(false))}</div>`:'')+
    foot(menu(),primary(t.next,()=>go('quiz'))),true)
}
function epilogueQuiz(){
  const e=data.epilogue,done=epilogue.quiz.every((_,i)=>e.answers[i]!==undefined)
  const right=epilogue.quiz.filter((q,i)=>q.options[e.answers[i]]?.correct).length
  return page(epilogueHead()+`<h1>${t.learned}</h1>`+epilogue.quiz.map((q,i)=>{
    const a=e.answers[i]
    return `<fieldset><legend>${i+1}. ${local(q.question)}</legend><div class="row">`+q.options.map((o,j)=>
      button((a!==undefined&&o.correct?'✓ ':'')+local(o.text),()=>{if(a===undefined){e.answers[i]=j;render(true)}},'',pressed(a===j)+(a!==undefined?' aria-disabled="true"':''))).join('')+
      '</div>'+(a===undefined?'':`<p role="status"><b class="red">${q.options[a].correct?t.right:t.wrong}</b> ${local(q.why)}</p>`)+'</fieldset>'
  }).join('')+(done?`<p class="lead">${t.score} · ${right} / ${epilogue.quiz.length}</p>`:'')+
    foot(menu(),done?primary(t.next,()=>go('final')):''),true)
}
function epilogueFinal(){
  return page(epilogueHead()+`<h1>${local(epilogue.title)}</h1><p class="lead">${local(epilogue.final)}</p>
    ${stack(button(t.archives,()=>openPanel('archives'))+button(t.chapters,()=>openPanel('chapters'))+button(t.restart,()=>openPanel('reset')))}`+
    foot(stamp(name()),primary(local(epilogue.development.title),()=>go('development'))))
}
// “Developing”: what came to light after 22 December.
function epilogueDevelopment(){
  const d=epilogue.development,level=junior()?'junior':'senior'
  return page(epilogueHead()+`<h1>${local(d.title)}</h1><p class="lead">${local(d.lead)}</p>`+
    d.sections.map(x=>`<section class="developed"><h2>${local(x.heading)}</h2><p>${gloss(local(x[level]))}</p></section>`).join('')+
    `<p class="lead">${local(d.closing)}</p>`+
    foot(button(t.back,()=>go('final')),button(t.archives,()=>openPanel('archives'))))
}
function epiloguePage(){
  return {intro:epilogueIntro,article:epilogueArticle,review:epilogueReview,lesson:epilogueLesson,
    present:epiloguePresent,quiz:epilogueQuiz,final:epilogueFinal,development:epilogueDevelopment}[data.epilogue.page]()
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
  const pages={warning,language,setup,background:backgroundPage,resume:menuPage,consequence,notice,context,play,quiz,paper,archive,end,epilogue:epiloguePage,dev:()=>page(mapHTML,true)}
  app.innerHTML=(panel?panelPage():pages[screen==='run'?s.page:screen]())+(term?glossBox():'')+(volatile?'<p role="alert">'+t.volatile+'</p>':'')
  const road=app.querySelector('.street')
  if(road){
    const labels=ch.walk.route.map(id=>local(ch.nodes[id].name))
    const hints=[navigator.maxTouchPoints?t.touchHint:t.walkHint,t.streetHint,
      s.cards.vigil?(s.cards.watch?t.sourcesHint:t.observeHint):t.vigilHint]
    unmount=walk(road,s,{labels,hints,save,still:prefs.motion,start:ch.walk.route.indexOf(s.node)})
  }
  const map=app.querySelector('#map')
  if(map){
    const c=panel==='archive'?archiveChapter:ch,all=dev||(screen==='epilogue'&&!panel)
    unmount=mountMap(map,{places:all?locations:c.archive.places.map(id=>places[id]),cityPlan,facts,local,t,when:dated,
      shown:all?null:new Set(c.archive.facts),notes:screen==='epilogue'&&!panel?placeNotes:null})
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
  ;(app.querySelector('.gloss button')??target??app.querySelector('.dialog [data-option],.dialog .primary')??app).focus({preventScroll:true})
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
    if(term){term=null;render(true)}
    else if(panel)dismiss()
    else if(screen==='run'&&s.page==='play'&&overlayVisible()){
      if(dialog){dialog=reply=null;render()}
      else app.querySelector('.dialog .primary').click()
    }
    else if(screen==='run'&&s.page==='play'&&hybrid()&&s.walk?.board)inspectStreet()
    else if(silence)quiet(false)
    else if(screen==='run'||screen==='setup'||screen==='background'||screen==='epilogue')openPanel('menu')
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
