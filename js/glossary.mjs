// Period words are matched as whole words, in any case, longest form first.
export function matcher(entries,lang) {
  const forms=entries.flatMap(e=>e.forms[lang].map(f=>[f.toLocaleLowerCase(lang),e.id])).sort((a,b)=>b[0].length-a[0].length)
  const ids=Object.fromEntries(forms)
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const re=new RegExp('(?<![\\p{L}\\p{N}-])('+forms.map(f=>escape(f[0])).join('|')+')(?![\\p{L}\\p{N}-])','giu')
  return {re,id:word=>ids[word.toLocaleLowerCase(lang)]}
}
