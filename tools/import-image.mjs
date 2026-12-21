import {readFileSync} from 'node:fs'
import {images,convert} from './media.mjs'
const [id,path]=process.argv.slice(2)
const item=images.find(i=>i.id===id)
if(!item || !path) throw Error('Usage: node tools/import-image.mjs <id> <generated-file>')
if(!['placeholder','planned'].includes(item.status)) throw Error('Already imported: '+id)
item.status='generated'
convert(item,['-'],readFileSync(path))
