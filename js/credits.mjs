// The credits live in assets/audio/CREDITS.md and assets/images/CREDITS.md. The game shows every recording and
// reference photograph listed there once.
const name=String.raw`CC(?:0| BY(?:-NC)?(?:-SA)?) \d\.\d(?: DE)?`
const entry=new RegExp(String.raw`\[([^\[\]]+)\]\((\S+?)\), (.+?), (${name})(?=<br>| \|)`,'g')
export function sources(text){
  const rows=new Map()
  for(const [,title,url,author,licence] of text.matchAll(entry))rows.set(url,{title,url,author,licence})
  return [...rows.values()].sort((a,b)=>a.author.localeCompare(b.author)||a.title.localeCompare(b.title))
}
// The address of each licence, from the same files.
export const licences=text=>Object.fromEntries([...text.matchAll(new RegExp(String.raw`\[(${name})\]\((\S+?)\)`,'g'))].map(m=>[m[1],m[2]]))
// Splits a sentence so that the names of the licences can become links.
export const mentions=text=>text.split(new RegExp(`(${name})`))
