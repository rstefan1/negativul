import {readFileSync,readdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start,available,allows,apply,imageAt,trust,choicesFor} from '../js/state.mjs'
import {review,notes} from '../js/epilogue.mjs'
import {matcher} from '../js/glossary.mjs'
import {needs} from '../js/audio.js'
import {sources,licences} from '../js/credits.mjs'

const read=file=>readFileSync(file,'utf8')
function schema(v,r,path){
  const type=v===null?'null':Array.isArray(v)?'array':typeof v
  if(r.type)assert([r.type].flat().includes(type),path+' expected '+r.type)
  if(r.enum)assert(r.enum.includes(v),path+' invalid '+v)
  if(type==='object'){
    for(const k of r.required??[])assert(Object.hasOwn(v,k),path+' missing '+k)
    // A translated pair is two texts, or two lists such as a glossary word's forms.
    if('ro' in v||'en' in v)assert(Array.isArray(v.ro)&&Array.isArray(v.en)||v.ro?.trim?.()&&v.en?.trim?.(),path+' translation')
    for(const [k,item] of Object.entries(v))schema(item,r.properties?.[k]??r.additionalProperties??{},path+'.'+k)
  }
  if(type==='array'){
    assert(v.length>=(r.minItems??0),path+' empty')
    v.forEach((item,i)=>schema(item,r.items??{},path+'['+i+']'))
  }
  if(type==='string'){
    assert(v.trim().length>=(r.minLength??0),path+' empty text')
    assert(!/[şŞŢţ<>]|(?:https?:|mailto:|javascript:|www\.|\/\/)/i.test(v),path+' unsafe text or cedilla')
  }
}
function load(file,kind){
  const value=JSON.parse(read(file+'.json'))
  schema(value,kind?JSON.parse(read('content/schemas/'+kind+'.json')):{},file)
  return value
}
function unique(list){
  const map=Object.fromEntries(list.map(item=>[item.id,item]))
  assert.equal(Object.keys(map).length,list.length)
  return map
}
const {scenes,actions}=load('content/audio')
// Every sound a scene or an action names exists, stays small and has its source credited; no file is left unused.
const heard=new Set(Object.values(actions)),scenesUsed=new Set(['silence'])
for(const [name,scene] of Object.entries(scenes)){
  assert(scene.loops.length,name)
  for(const l of scene.loops)assert(l.gain>0&&l.gain<=1&&(!l.to||l.to>(l.from??0)),name+' '+l.sound)
  for(const e of scene.events??[])assert(e.sounds.length&&e.gain>0&&e.gain<=1&&e.every.length===2&&e.every[0]>0&&e.every[0]<=e.every[1],name+' '+e.sounds)
  needs(scene).forEach(n=>heard.add(n))
}
function plays(name,where){assert(scenes[name],where+' has no sound scene '+name);scenesUsed.add(name)}
const facts=unique(load('content/history/facts','facts'))
const places=unique(load('content/history/places','places'))
const images=unique(load('content/images.manifest','images'))
const ids=load('content/chapters/index')
const plan=read('assets/map/timisoara.svg')
// The drawing is inserted inline. References must stay within the SVG.
assert(!/<(script|foreignObject)\b|\son\w+=|(?:href=["']|url\()(?!#)/i.test(plan),'unexpected active or external map content')
const [,width,height]=plan.match(/viewBox="0 0 (\d+) (\d+)"/)
const points=new Set()
for(const p of Object.values(places)){
  for(const id of p.factIds)assert(facts[id],id)
  const {x,y}=p.point
  assert(x>0&&x<width&&y>0&&y<height,p.id+' outside map')
  assert(!points.has(x+','+y),p.id+' duplicate map position')
  points.add(x+','+y)
}
// Lists shown to the player run by day and hour. Rumours (Z) follow the facts; facts without an hour are skipped.
const hour=f=>f.date+' '+f.time.match(/^\d+:\d+/)[0].padStart(5,'0')
const chronological=(ids,where)=>ids.map(id=>facts[id]).filter(f=>f.id.startsWith('F')&&f.date&&f.time)
  .reduce((prev,f)=>{assert(!prev||hour(prev)<=hour(f),where+' '+f.id+' out of order');return f},null)
for(const p of Object.values(places))chronological(p.factIds,p.id)
for(const f of Object.values(facts))if(f.place)assert(places[f.place],f.id)
for(const img of Object.values(images)){
  assert(img.id.startsWith(img.chapter+'_'),img.id+' needs its chapter')
  assert.equal(img.path,'assets/images/'+img.id+'.webp')
  assert(statSync(img.path).size<=350000,img.id)
  assert(ids.includes(img.chapter) && img.width===2560 && img.height===1440,img.id)
}
assert.deepEqual(readdirSync('assets/images').filter(f=>f.endsWith('.webp')).map(f=>'assets/images/'+f).sort(),
  Object.values(images).map(img=>img.path).sort(),'unused images')
const ro=load('i18n/ro'),en=load('i18n/en')
assert.deepEqual(Object.keys(ro).sort(),Object.keys(en).sort())
for(const key of Object.keys(ro))assert(ro[key].trim()&&en[key].trim(),key)
// The page loads nothing from other sites.
for(const file of ['index.html','js/game.js','js/epilogue.mjs','js/glossary.mjs','js/credits.mjs','js/walk.js','js/street.js','js/people.js','js/transport.js','js/pavement.js','js/map.js','js/state.mjs','js/audio.js','style.css']){
  assert(!/[şŞţŢ]|https?:\/\/|(?:href|src)=["']\/|mailto:/i.test(read(file)),file)
}
function validate(ch){
  const times=ch.times.map(t=>t.fact)
  if(ch.walk){
    assert(times.includes(ch.walk.time))
    assert.equal(ch.walk.route.length,3)
    for(const id of ch.walk.route)assert(ch.nodes[id],id)
  }
  const a=ch.archive
  chronological(a.facts,ch.id)
  for(const id of [...ch.context,...a.facts,...times,...(a.annotation?[a.annotation]:[])])assert(facts[id],id)
  for(const id of a.places)assert(places[id],id)
  for(const [id,n] of Object.entries(ch.nodes))if(n.place)assert(places[n.place],id)
  assert(images[a.sketch]?.type==='sketch'&&(a.note||places[facts[a.annotation]?.place]),a.sketch)
  for(const m of ch.times){plays(m.audio,m.fact);assert(facts[m.fact].time||m.clock,m.fact)}
  for(const [i,event] of ch.timeline.entries()){
    assert(times.includes(event.fact)&&(!i||times.indexOf(event.fact)>times.indexOf(ch.timeline[i-1].fact)),event.fact)
  }
  for(const p of Object.values(ch.photos))if(p.claim)assert(ch.claims[p.claim])
  const flags=new Set([...(ch.carry??[]),'followed']),conditions=[...ch.paper.variants]
  function action(item){
    conditions.push(item)
    for(const {op,value:v} of item.effects){
      if(op==='setFlag')flags.add(v[0])
      if(op==='gotoNode')assert(ch.nodes[v],v)
      if(op==='advanceTime')assert(times.includes(v),v)
      if(op==='addClaim')assert(ch.claims[v],v)
      if(op==='addEvidence')assert(ch.claims[v[0]]&&ch.sources[v[1]],String(v))
      if(op.startsWith('change'))assert(Number.isFinite(v))
    }
  }
  for(const d of Object.values(ch.dialogs))[...d.choices,...(d.wary?.choices??[])].forEach(action)
  for(const rule of ch.enter??[])action(rule)
  for(const [id,n] of Object.entries(ch.nodes)){
    if(n.audio)plays(n.audio,ch.id+' '+id)
    assert(n.views.length<=4)
    for(const [i,v] of n.views.entries()){
      for(const [period,ref] of Object.entries(v.images)){
        const img=images[ref]
        assert(img?.node===id&&img.view===i&&img.timeOfDay===period&&img.chapter===ch.id,ref)
      }
      for(const item of v.spots){
        if(item.sound)heard.add(item.sound)
        if(item.kind==='talk')assert(ch.dialogs[item.dialog],item.dialog)
        if(item.kind==='photograph')assert(ch.photos[item.photo],item.photo)
        assert(item.polygon.length>=3&&item.polygon.every(pair=>pair.length===2&&pair.every(x=>x>=0&&x<=100)))
        action(item)
      }
    }
  }
  for(const {when:w} of conditions){
    if(w?.time)assert(times.includes(w.time),w.time)
    for(const k of [w?.flag,w?.unless])if(k)assert(flags.has(k),k)
  }
  // Conditions depend only on time and flags. Ignore counters when closing cycles.
  // School level can change mid-chapter, so explore both.
  // Explore the day both as a fresh start and as one that follows a day ended under the Eye.
  // Explore the day as a fresh start, as one that follows a day ended under the Eye, and at low and high trust.
  const days=[undefined,{flags:{watched:true},eye:0,trust:0},{flags:{},eye:0,trust:-3},{flags:{},eye:0,trust:8}]
  const queue=['junior','senior'].flatMap(mode=>days.map(prev=>({...start(ch,prev),mode}))),visited=new Set()
  for(const rule of ch.enter??[])if(rule.text)assert(rule.summary,ch.id+' consequence without summary')
  // Photographs are not explored: every ending must stay reachable once the film has run out.
  let won=false
  for(const s of queue){
    if(s.page==='quiz'||s.page==='paper'){won=true;continue}
    const key=JSON.stringify([s.mode,s.node,s.time,s.flags,trust(s)])
    if(visited.has(key))continue
    visited.add(key)
    for(const mode of ['junior','senior'])if(mode!==s.mode)queue.push({...structuredClone(s),mode})
    for(let i=0;i<ch.nodes[s.node].views.length;i++){
      s.view=i
      if(!ch.nodes[s.node].dark)assert(images[imageAt(ch,s)],s.node+' '+s.time)
      for(const spot of available(ch,s)){
        const options=spot.dialog?choicesFor(ch.dialogs[spot.dialog],s):[spot]
        for(const opt of options.filter(o=>allows(s,o.when))){
          const next=structuredClone(s)
          apply(ch,next,opt.effects)
          queue.push(next)
        }
      }
    }
  }
  assert(won,ch.id+' has no reachable ending')
  console.log(ch.id,visited.size,'reachable states')
}
for(const id of ids){
  const ch=load('content/chapters/'+id,'chapter')
  assert.equal(ch.id,id)
  validate(ch)
}
assert.deepEqual(Object.keys(scenes).filter(n=>!scenesUsed.has(n)),[],'unused sound scenes')
const credits=read('assets/audio/CREDITS.md')
for(const name of heard){
  assert(statSync('assets/audio/'+name+'.mp3').size<=400000,name)
  assert(credits.includes('`'+name+'.mp3`'),name+' has no credit')
}
assert.deepEqual(readdirSync('assets/audio').filter(f=>f.endsWith('.mp3')&&!heard.has(f.slice(0,-4))),[],'unused sounds')
// The credits page in the game shows every recording and reference photograph, with the terms of its licence.
const photographs=read('assets/images/CREDITS.md'),terms=licences(photographs+credits)
for(const text of [credits,photographs]){
  const listed=sources(text)
  const cited=new Set([...text.matchAll(/\]\((https:\/\/(?:freesound|commons\.wikimedia)\S+?)\)[,. ]/g)].map(m=>m[1]))
  assert.deepEqual(listed.map(r=>r.url).sort(),[...cited].sort(),'sources missing from the credits page')
  for(const r of listed)assert(terms[r.licence],r.licence)
}
for(const t of [ro,en])for(const id of ['CC BY-NC-SA 4.0','CC BY 4.0'])
  assert(terms[id]&&Object.values(t).some(text=>text.includes(id)),id+' missing from the credits page')
// The epilogue: facts exist, each question has one right answer and every ending can be reached.
const chapters={}
for(const id of ids)chapters[id]=JSON.parse(read('content/chapters/'+id+'.json'))
const epi=load('content/epilogue')
for(const r of [...epi.rules,...epi.removed,...epi.faces.photos])assert(chapters[r.chapter],r.chapter)
for(const r of epi.rules)assert(epi.base[r.score]!==undefined&&Number.isFinite(r.points),r.flag)
for(const days of Object.values(epi.pictures.days))for(const id of days)assert(chapters[id],id)
for(const id of Object.values(epi.lesson.facts).flat())assert(facts[id],id)
for(const q of epi.quiz){
  assert.equal(q.options.filter(o=>o.correct).length,1,q.question.ro)
  if(q.fact)assert(facts[q.fact],q.fact)
}
const run=(flags={},trust=0)=>({flags,trust,cards:{},photos:[]})
const picked={cards:[],photos:[]}
for(const [ending,runs] of Object.entries({
  sensational:{ch7:run({rumour:'published'})},
  silent:{ch2:run({followed:true}),ch3:run({followed:true}),ch5:run({followed:true}),ch6:run({followed:true})},
  burned:{ch2:run({faces:'kept'}),ch7:run({rumour:'refused'})},
  silent:{ch5:run({statement:'signed'})},
  witness:{ch5:run({statement:'refused',found:'safe'}),ch7:run({rumour:'refused',quotes:'consent'},8)}
}))assert.equal(review(epi,chapters,runs,picked).ending.id,ending)
// Returning to a place: evidence and photographs land where they were gathered, also in saves without nodes.
const nodeAt=place=>Object.keys(chapters.ch1.nodes).find(k=>chapters.ch1.nodes[k].place===place)
const visited={ch1:{cards:{vigil:[{source:'woman',time:'F-1.1'}],watch:[{source:'self',node:nodeAt('square')}]},
  photos:[{id:'men',image:chapters.ch1.nodes.parish_house.views[0].images.morning}]}}
assert.deepEqual(notes(chapters,visited,'house'),[{chapter:'ch1',claims:[{claim:'vigil',verdict:'unconfirmed',sources:['woman']}],
  photos:visited.ch1.photos}])
assert.deepEqual(notes(chapters,visited,'square')[0].claims.map(c=>c.claim),['watch'])
assert.deepEqual(notes(chapters,visited,'opera'),[])
assert.deepEqual(notes(chapters,{ch1:{cards:{vigil:[{source:'woman',node:'newsroom'}]},photos:[]}},null)[0].claims[0].claim,'vigil')
const context=load('content/background')
for(const item of context.items)assert(facts[item.fact]&&item.junior&&item.senior,item.fact)
// The glossary: each word explains itself, cites what it states and appears somewhere in the game.
const glossary=unique(load('content/history/glossary'))
for(const g of Object.values(glossary)){
  for(const id of g.facts)assert(facts[id],id)
  for(const lang of ['ro','en'])assert(g.forms[lang].length&&g.term[lang]&&g.text[lang],g.id)
}
const corpus={ro:[],en:[]}
function collect(v){
  if(Array.isArray(v))v.forEach(collect)
  else if(v&&typeof v==='object'){
    if(typeof v.ro==='string'&&typeof v.en==='string'){corpus.ro.push(v.ro);corpus.en.push(v.en)}
    Object.values(v).forEach(collect)
  }
}
collect([Object.values(facts),Object.values(chapters),epi,context])
for(const lang of ['ro','en']){
  const {re,id}=matcher(Object.values(glossary),lang),found=new Set()
  for(const text of corpus[lang])for(const m of text.matchAll(re))found.add(id(m[0]))
  for(const g of Object.keys(glossary))assert(found.has(g),'glossary word never shown: '+g+' ('+lang+')')
}
console.log('glossary',Object.keys(glossary).length,'words')
for(const x of epi.development.sections){
  assert(x.facts.length&&x.junior&&x.senior,'development section without records')
  for(const id of x.facts)assert(facts[id],id)
}
console.log('epilogue',epi.endings.length,'endings,',epi.quiz.length,'questions')
console.log(Object.keys(facts).length,'facts,',Object.keys(images).length,'images. OK')
