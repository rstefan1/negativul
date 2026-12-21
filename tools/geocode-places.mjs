import {readFileSync,writeFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'

const file = 'content/history/places.json'
const places = JSON.parse(readFileSync(file))
for (const place of places) {
  const name = place.nameToday ?? place.name1989
  const query = encodeURIComponent(name.ro + ', Timișoara, Romania')
  const response = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&q=' + query,
    {headers:{'User-Agent':'NegativulEducation/1.0'}})
  if (!response.ok) throw Error(response.statusText)
  const [hit] = await response.json()
  console.log(place.id, hit?.display_name)
  Object.assign(place,{lat: hit ? +hit.lat : null, lon: hit ? +hit.lon : null, status:'needs_verification'})
  await wait(1100)
}
writeFileSync(file, JSON.stringify(places,null,2)+'\n')
