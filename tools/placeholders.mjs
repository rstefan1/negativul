import {images,convert} from './media.mjs'
import {readFileSync} from 'node:fs'

const colors={morning:'#54696e',afternoon:'#84614c',evening:'#744635',night:'#253341',sketch:'#777264'}
for(const lang of ['ro','en']){
  const label=JSON.parse(readFileSync('i18n/'+lang+'.json')).placeholder
  for(const item of images.filter(i=>i.status==='placeholder')){
    const path=lang==='en'?item.path.replace('.webp','.en.webp'):item.path
    convert({...item,path},['-size','2560x1440','gradient:'+colors[item.timeOfDay]+'-#101618',
      '-font','assets/fonts/CourierPrime.ttf','-gravity','center','-fill','#ffdfab',
      '-pointsize','42','-annotate','+0-320',label.toUpperCase(),
      '-fill','white','-pointsize','39','-annotate','+0-230',item.alt[lang],
      '-pointsize','32','-annotate','+0+240',item.id])
  }
}
