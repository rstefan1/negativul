// The sound credits live in one place, assets/audio/CREDITS.md. The game shows every recording listed there once.
const entry=/\[([^\[\]]+)\]\((\S+?)\), (.+?), (CC0 1\.0|CC BY \d\.\d)(?=<br>| \|)/g
export function recordings(text){
  const rows=new Map()
  for(const [,title,url,author,licence] of text.matchAll(entry))rows.set(url,{title,url,author,licence})
  return [...rows.values()].sort((a,b)=>a.author.localeCompare(b.author)||a.title.localeCompare(b.title))
}
// The address of each licence, from the same file.
export const licences=text=>Object.fromEntries([...text.matchAll(/\[(CC(?:0| BY) \d\.\d)\]\((\S+?)\)/g)].map(m=>[m[1],m[2]]))
