import {status} from './state.mjs'

// A condition names a chapter and a flag, as in {chapter:'ch7',flag:'rumour',equals:'published'}.
function met(runs,{chapter,flag,equals}) {
  const value=runs[chapter]?.flags[flag]
  return equals===undefined ? !!value : value===equals
}
// Every notebook card from every day played, with its verdict on that day.
export function cards(chapters,runs) {
  return Object.keys(chapters).flatMap(id=>Object.entries(runs[id]?.cards??{}).map(([claim,entries])=>
    ({key:id+'/'+claim,chapter:id,claim,verdict:status(chapters[id],entries)})))
}
// The photographs that reach the desk follow the choice made in Chapter 7.
export function photos(epi,runs) {
  const days=epi.pictures.days[runs[epi.pictures.chapter]?.flags[epi.pictures.flag]]??[]
  return days.flatMap(id=>(runs[id]?.photos??[]).map((p,i)=>({...p,key:id+'/'+i,chapter:id})))
    .filter(p=>!epi.removed.some(r=>r.chapter===p.chapter&&r.photo===p.id&&met(runs,r)))
}
const exposes=(epi,p)=>epi.faces.photos.some(f=>f.chapter===p.chapter&&f.photo===p.id)
const clamp=n=>Math.max(0,Math.min(10,n))
// Scores out of ten, the reasons behind them and the ending they lead to.
export function review(epi,chapters,runs,picked) {
  const total={...epi.base},lines={accuracy:[],protection:[],courage:[]}
  const add=(score,points,text)=>{total[score]+=points;lines[score].push({points,text})}
  for(const r of epi.rules)if(met(runs,r))add(r.score,r.points,r.text)
  const chosen=cards(chapters,runs).filter(c=>picked.cards.includes(c.key))
  for(const [verdict,r] of Object.entries(epi.verdicts)){
    const n=chosen.filter(c=>c.verdict===verdict).length
    if(n)add('accuracy',n*r.points,Object.fromEntries(Object.entries(r.text).map(([l,s])=>[l,s.replace('{n}',n)])))
  }
  const followed=Object.keys(chapters).filter(id=>runs[id]?.flags.followed).length
  if(followed)add(epi.followed.score,followed*epi.followed.points,
    Object.fromEntries(Object.entries(epi.followed.text).map(([l,t])=>[l,t.replace('{n}',followed)])))
  const faces=photos(epi,runs).filter(p=>picked.photos.includes(p.key)&&exposes(epi,p)).length
  if(faces)add('protection',faces*epi.faces.points,epi.faces.text)
  const trust=runs[Object.keys(chapters).filter(id=>runs[id]).at(-1)]?.trust??0
  const band=epi.trust.find(b=>(b.atLeast===undefined||trust>=b.atLeast)&&(b.below===undefined||trust<b.below))
  if(band)add('protection',band.points,band.text)
  for(const k in total)total[k]=clamp(total[k])
  const test=c=>c.all?c.all.every(test):c.any?c.any.some(test):c.verdict?chosen.some(x=>x.verdict===c.verdict):
    c.faces?faces>0:c.score?total[c.score]<c.below:met(runs,c)
  return {total,lines,ending:epi.endings.find(e=>test(e.when))}
}
