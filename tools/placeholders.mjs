import {images,convert} from './media.mjs'
for(const item of images.filter(i=>i.status==='placeholder')){
  const color={morning:'#54696e',afternoon:'#84614c',evening:'#744635',night:'#253341',sketch:'#777264'}
  convert(item,['-size','2560x1440','gradient:'+color[item.timeOfDay]+'-#101618',
    '-font','assets/fonts/CourierPrime.ttf','-gravity','center','-fill','#ffdfab',
    '-pointsize','42','-annotate','+0-165','SUBSTITUT  /  PLACEHOLDER',
    '-fill','white','-pointsize','50','-annotate','+0-42',item.alt.ro,
    '-annotate','+0+42',item.alt.en,'-pointsize','36','-annotate','+0+165',item.id])
}
