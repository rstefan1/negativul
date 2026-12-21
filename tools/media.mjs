import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const file='content/images.manifest.json'
export const images=JSON.parse(readFileSync(file))
export function convert(item,args,input){
  mkdirSync('assets/images',{recursive:true})
  const size=item.width+'x'+item.height
  const buffer=execFileSync(process.env.MAGICK || 'convert',[
    ...args,'-resize',size+'^','-gravity','center','-extent',size,
    '-strip','-quality','83','-define','webp:target-size=320000','webp:-'
  ],{input})
  if(buffer.length>350000) throw Error('Oversized: '+item.id)
  writeFileSync(item.path,buffer)
  if(item.status==='generated')writeFileSync(file,JSON.stringify(images,null,2)+'\n')
}
