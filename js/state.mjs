// The reporter has two rolls of 12 frames for the whole of December. Every photograph, and every frame the
// Securitate spoils or confiscates, comes out of the same supply.
export const FILM=24
const left=prev=>Math.max(0,(prev.film??12)-(prev.lost??0)-(prev.photos?.length??0))

// A new day keeps the reporter's eye, trust, the film left and the flags the chapter carries over.
// A day that ended above the Eye's threshold marks the next one `followed`.
// Its `enter` rules then apply the consequences of earlier choices once; a rule with text opens the day.
export function start(ch,prev) {
  const flags={}
  for(const k of ch.carry??[])if(prev?.flags[k]!==undefined)flags[k]=prev.flags[k]
  const s={chapter:ch.id,page:ch.notice?'notice':'context',node:ch.start,view:0,time:ch.times[0].fact,
    eye:prev?.eye??0,trust:prev?.trust??0,film:prev?left(prev):ch.frames??FILM,flags,cards:{},photos:[],order:[],alert:false}
  if(prev?.flags.watched)flags.followed=true
  for(const [i,rule] of (ch.enter??[]).entries()){
    if(!allows(s,rule.when))continue
    apply(ch,s,rule.effects)
    if(rule.text)s.consequence=i
  }
  if(s.consequence!==undefined)s.page='consequence'
  return s
}
// Frames available today: the film the day began with, less any lost to the Securitate.
// Saves from before the shared film kept a fresh roll each day.
export function frames(ch,s) {
  return Math.max(0,(s.film??ch.frames??12)-(s.lost??0))
}
// People's trust in the reporter: high from 6, low below 0.
export function trust(s) {
  return s.trust>=6 ? 'high' : s.trust<0 ? 'low' : 'mid'
}
// A wary witness may answer with fewer choices, or only a polite way out.
export function choicesFor(dialog,s) {
  return trust(s)==='low' && dialog.wary?.choices ? dialog.wary.choices : dialog.choices
}
export function allows(s,{flag,equals,unless,time,level,trust:band}={}) {
  return (!time || time===s.time) && (!unless || !s.flags[unless]) && (!level || level===s.mode) &&
    (!band || band===trust(s)) &&
    (!flag || (equals===undefined ? !!s.flags[flag] : s.flags[flag]===equals))
}
export function available(ch,s) {
  return ch.nodes[s.node].views[s.view].spots.filter(a=>allows(s,a.when))
}
export function imageAt(ch,s,node=s.node,view=s.view) {
  // Scenes set on the following morning keep their own light whatever the clock says.
  const period=ch.nodes[node].period??ch.times.find(t=>t.fact===s.time).period
  return ch.nodes[node].views[view].images[period]
}
export function apply(ch,s,effects) {
  for(const {op,value:v} of effects) {
    switch(op) {
      case 'setFlag': s.flags[v[0]]=v[1]; break
      case 'addClaim': s.cards[v]??=[]; break
      case 'addEvidence': {
        const [claim,source,against]=v
        const entries=s.cards[claim]??=[]
        // The node lets the epilogue show, place by place, what was noted there.
        if(!entries.some(x=>x.source===source)) entries.push({source,against,time:s.time,node:s.node})
        break
      }
      case 'changeEye':
        s.eye=Math.max(0,Math.min(100,s.eye+v))
        if(s.eye>=ch.threshold && !s.flags.checked) s.alert=s.flags.checked=true
        break
      case 'changeTrust': s.trust+=v; break
      case 'advanceTime': s.time=v; s.view=0; break
      case 'loseFrames': s.lost=(s.lost??0)+v; break
      case 'gotoNode': s.node=v; s.view=0; break
      // A day without events to order, such as the prologue, goes straight to the paper.
      case 'endChapter':
        s.page=ch.timeline.length?'quiz':'paper'
        if(s.eye>=ch.threshold)s.flags.watched=true
        break
      default: throw Error(op)
    }
  }
}
export function status(ch,entries) {
  const kinds=entries.map(e=>ch.sources[e.source].kind)
  if(entries.some(e=>e.against)) return 'conflict'
  // Hearsay repeats someone else's account, so it never counts as an independent source.
  const firsthand=new Set(entries.filter(e=>ch.sources[e.source].kind!=='hearsay').map(e=>e.source))
  if(kinds.includes('document') || firsthand.size>=2) return 'confirmed'
  return kinds.every(k=>k==='hearsay') ? 'rumour' : 'unconfirmed'
}
