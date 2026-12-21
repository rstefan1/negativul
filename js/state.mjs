// A new day keeps the reporter's eye, trust and the flags the chapter carries over.
// Its `enter` rules then apply the consequences of earlier choices once.
export function start(ch,prev) {
  const flags={}
  for(const k of ch.carry??[])if(prev?.flags[k]!==undefined)flags[k]=prev.flags[k]
  const s={chapter:ch.id,page:ch.notice?'notice':'context',node:ch.start,view:0,time:ch.times[0].fact,
    eye:prev?.eye??0,trust:prev?.trust??0,flags,cards:{},photos:[],order:[],alert:false}
  for(const rule of ch.enter??[])if(allows(s,rule.when))apply(ch,s,rule.effects)
  return s
}
export function allows(s,{flag,equals,unless,time,level}={}) {
  return (!time || time===s.time) && (!unless || !s.flags[unless]) && (!level || level===s.mode) &&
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
        if(!entries.some(x=>x.source===source)) entries.push({source,against,time:s.time})
        break
      }
      case 'changeEye':
        s.eye=Math.max(0,Math.min(100,s.eye+v))
        if(s.eye>=ch.threshold && !s.flags.checked) s.alert=s.flags.checked=true
        break
      case 'changeTrust': s.trust+=v; break
      case 'advanceTime': s.time=v; s.view=0; break
      case 'gotoNode': s.node=v; s.view=0; break
      // A day without events to order, such as the prologue, goes straight to the paper.
      case 'endChapter': s.page=ch.timeline.length?'quiz':'paper'; break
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
