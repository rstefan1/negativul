import {images,convert} from './media.mjs'
import {parseArgs} from 'node:util'
const {values}=parseArgs({options:{only:{type:'string'},'dry-run':{type:'boolean'}}})
const selection=images.filter(i=>values.only ? i.id===values.only : ['placeholder','planned'].includes(i.status))
if(values.only && !selection.length) throw Error('Unknown image')
for (const item of selection) {
  const prompt=item.prompt+' Negative: '+item.negative
  console.log(item.id,prompt)
  if(values['dry-run']) continue
  const key=process.env.OPENAI_API_KEY
  if(!key) throw Error('Set OPENAI_API_KEY')
  const result=await fetch('https://api.openai.com/v1/images/generations',{
    method:'POST', headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({model:'gpt-image-1',size:'1536x1024',prompt})
  })
  if(!result.ok) throw Error('Generation failed: HTTP '+result.status)
  const {data}=await result.json()
  item.status='generated'
  convert(item,['-'],Buffer.from(data[0].b64_json,'base64'))
}
