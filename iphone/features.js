
// World map and local-first place discovery
const presets={Vienna:[48.208,16.373],Munich:[48.137,11.575],Venice:[45.437,12.335],'San Francisco':[37.775,-122.42],Toronto:[43.65,-79.385],Rome:[41.899,12.477],Lisbon:[38.712,-9.141],London:[51.514,-.125],Paris:[48.861,2.351],Berlin:[52.52,13.405],Barcelona:[41.386,2.17],'New York':[40.727,-73.997],Amsterdam:[52.373,4.895],Seoul:[37.56,126.98],Sydney:[-33.868,151.21],'São Paulo':[-23.55,-46.635],'Cape Town':[-33.924,18.424]}
Object.assign(cities,presets,s.towns||{})
const llOK=(y,x)=>Number.isFinite(y)&&Number.isFinite(x)&&Math.abs(y)<85.05&&Math.abs(x)<=180
function registerTown(t,y,x){
 t=String(t||'Dropped pin').slice(0,55)
 if(t in Object.prototype||!llOK(y,x))return
 if(!Object.hasOwn(cities,t)){cities[t]=[y,x];s.towns??={};s.towns[t]=[y,x]}
 return t
}
const framed=new URLSearchParams(location.search).has('frame')
document.body.classList.toggle('framed',framed)
function frame(){
 const d=framed||matchMedia('(min-width:551px)').matches
 const factor=d?Math.min(1.07,(innerHeight-62)/874,(innerWidth-62)/402):1
 document.body.style.setProperty('--scale',factor)
 $('#clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
}
frame();addEventListener('resize',frame);setInterval(frame,30000)
let cityOptions=[],activeQuery=0,showOnly=null,askTerm='',matchesFound=[],openShared=null
const normalize=x=>String(x).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').trim()
function viewName(){
 let ll=map?.getCenter()||position?.c||L.latLng(cities[city])
 return L.latLng(ll).distanceTo(cities[city])<24000?city:'Map area'
}
function labelCity(){
 const n=$('#cityName');if(n)n.textContent=viewName()
}
let resumeAsk=null
function fly(t){
 if(!Object.hasOwn(cities,t))return
 if(page?.[0]==='starter'){closeSheet();return startPicks(t)}
 showOnly=null;switchCity(t);showMap()
 if(resumeAsk!==null){const q=resumeAsk;resumeAsk=null;ask(q,!!q)}
}
function chooseCity(){
 const returning=$('#askText')?.value
 if(returning!==undefined)resumeAsk=returning;else resumeAsk=null
 cityOptions=Object.keys(cities)
 sheet('Go anywhere',`<form id="cityForm" class="row">${field('citySearch','City or neighbourhood')}${btn('cityLookup',I('arrow'),'round','Search cities')}</form>
 <div class="stack" id="cityOptions">${localTowns('')}</div>`)
 $('#cityForm').onsubmit=ev=>{ev.preventDefault();cityLookup()}
 $('#cityForm button').type='button'
 $('#citySearch').oninput=ev=>{activeQuery++;$('#cityOptions').innerHTML=localTowns(ev.target.value)}
 $('#citySearch').focus()
}
function localTowns(q){
 return cityOptions.map((t,i)=>normalize(t).includes(normalize(q))?btn('town:'+i,I('pin')+`<div class="grow">${e(t)}</div>`+I('next'),'item'):'').filter(Boolean).slice(0,8).join('')||'<p class="topspace mini">Press Enter to search worldwide.</p>'
}
async function photon(params){
 const res=await fetch('https://photon.komoot.io/api/?'+new URLSearchParams({lang:'en',limit:9,...params}),{signal:AbortSignal.timeout(8500)})
 if(!res.ok)throw Error('Search unavailable')
 return (await res.json()).features
}
let townResults=[]
async function cityLookup(){
 const q=$('#citySearch').value.trim(),target=$('#cityOptions'),token=++activeQuery
 if(!q)return
 const known=Object.keys(cities).find(t=>normalize(t)===normalize(q));if(known)return fly(known)
 target.innerHTML=busyLabel('Searching the world…')
 try{
  const a=await photon({q})
  if(token!==activeQuery)return
  townResults=a.filter(f=>f.properties.name&&llOK(...f.geometry.coordinates.slice().reverse()))
  target.innerHTML=townResults.map(({properties:p},i)=>btn('jump:'+i,`${I('pin')}<div class="grow">${e(p.name)}<small>${e([p.city,p.state,p.country].filter(Boolean).join(' · '))}</small></div>${I('next')}`,'item')).join('')||'<p>No results. Try adding a country.</p>'
 }catch{if(token===activeQuery)target.textContent='City search is offline. Try a saved city.'}
}
function jumpTown(i){
 const f=townResults[i], [x,y]=f.geometry.coordinates,p=f.properties
 let t=p.name
 if(cities[t]&&L.latLng(cities[t]).distanceTo([y,x])>40000)t+=", "+(p.state||p.country)
 t=registerTown(t,y,x);if(!t)return
 fly(t);if(page[0]!=='starter')map?.setView([y,x],14)
}
function locateUser(){
 resumeAsk=null
 if(!navigator.geolocation)return toast('Location unavailable. Choose a city instead.')
 clearTimeout(flashTimer)
 $('#notice').innerHTML=busyLabel('Finding your position…')
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
  const t=registerTown('My area',+c.latitude.toFixed(3),+c.longitude.toFixed(3))
  if(!t)return toast('Choose a city instead.')
  $('#notice').textContent=''
  cities[t]=[+c.latitude.toFixed(3),+c.longitude.toFixed(3)];s.towns??={};s.towns[t]=cities[t];fly(t)
  L.circleMarker(cities[t],{radius:8,color:'white',fillColor:'#3974ef',fillOpacity:1,weight:3}).addTo(map)
 },()=>toast('Location unavailable. Choose a city instead.'),{timeout:8000})
}
const topics=[
 [/vinyl|record shop|record store|records|dischi|vinili|negozi di musica/,'vinyl','Records',/vinyl|records|vinili|dischi|record shop|jazz section/],
 [/aperitiv|cocktail|spritz|wine bar|drinks?|bars?\b|happy hour/,'drink','Bar'],
 [/coffee|cafe|espresso|caffe|latte/,'coffee','Coffee'],
 [/lunch|dinner|eat|food|restaurant|pizza|sushi|trattori|ristorant/,'eat','Restaurant'],
 [/museum|art\b|gallery|gallerie|museo/,'culture','Museum'],
 [/park|garden|outdoors|parco/,'nature','Park'],
 [/views?|sunset|tramonto|lookout/,'view','Viewpoint'],
 [/bookshops?|bookstores?|books|libreri/,'shop','Books',/books|libreri/],
 [/shop|boutique|shopping/,'shop','Shop']
]
function ask(term='',run=false){
 askTerm=term
 sheet('Ask Spot',`<div class="stack"><form id="askForm" class="field">${spotBrand.symbol}<input aria-label="Ask Spot" placeholder="What are you looking for?" id="askText" value="${e(term)}" maxlength="160" autocomplete="off"><button type="submit" class="sendAsk" aria-label="Find places">${I('arrow')}</button></form>
 <div class="spread"><small>${I('pin')} ${e(viewName())}</small>${btn('city','Change area','ghost')}</div>
 <div id="askAnswers" class="stack">${['Find me record shops','Aperitivo spots','Coffee nearby'].map(q=>btn('suggest:'+q,q+I('arrow'),'suggest')).join('')}
 ${btn('pickOne',spotBrand.symbol+' Find me a spot','primary')}${services.ai?btn('aiChoice','AI pick · Share interests and sample venues with OpenAI','pill aiButton'):''}${btn('taste','Personalise my picks','ghost')}
 <p class="mini">Matches your interests, saved tips and nearby categories. Live searches send a search term and approximate map centre to OpenStreetMap services.</p></div></div>`)
 $('#askForm').onsubmit=ev=>{ev.preventDefault();findPlaces($('#askText').value)}
 if(run)findPlaces(term)
 $('#askText').oninput=()=>{activeQuery++;$('#askAnswers .duoBusy')?.remove()}
}
let previousPick
function pickOne(){
 activeQuery++
 const center=map.getCenter(),near=all().filter(p=>llOK(p.lat,p.lng)&&center.distanceTo([p.lat,p.lng])<14000)
 let shortlist=near.filter(p=>s.interests.includes(p.kind))
 if(!shortlist.length&&s.interests.length)return findPlaces(kinds[s.interests[Math.floor(Math.random()*s.interests.length)]],true)
 if(!near.length)return findPlaces('Coffee nearby',true)
 if(!shortlist.length)shortlist=near
 const score=p=>tasteScore(p)+Number(s.following.includes(p.author))*2+Number(!s.visited.includes(p.id))+Math.random()*.9-(previousPick===p.id?5:0)
 const p=shortlist.map(p=>[p,score(p)]).sort((a,b)=>b[1]-a[1])[0][0]
 previousPick=p.id;matchesFound=[p]
 $('#askAnswers').innerHTML=`<p class="mini">${s.interests.includes(p.kind)?'Picked for you · '+kinds[p.kind]:'In this area'}${s.following.includes(p.author)?' · From '+e(who(p.author)):''}</p>`+item(p.id,'result',I('pin'),p.tip)+btn('result:0','See on map','primary')+btn('pickOne','Another pick','pill')
 $('#askAnswers .item').dataset.a='result:0'
}
async function nearbyLive(topic,query,c){
 const lat=c.lat.toFixed(3),lon=c.lng.toFixed(3)
 if(topic){
  const found=await nearbyPOI(c,topic)
  if(found.length)return found
 }
 const bbox=[Math.max(-180,+lon-.14),Math.max(-85,+lat-.1),Math.min(180,+lon+.14),Math.min(85,+lat+.1)].join(',')
 const clean=query.replace(/^(find me|show me|where can i find|find|looking for)\s*/i,'').trim()
 const fs=await photon({q:topic?.[2]||clean,lat,lon,bbox})
 return fs.filter(f=>f.properties.name&&(!topic||['shop','amenity','tourism','leisure'].includes(f.properties.osm_key))).map(f=>({name:f.properties.name,lat:f.geometry.coordinates[1],lng:f.geometry.coordinates[0],tip:f.properties.street,city:f.properties.city,kind:topic?.[1]||'shop'}))
}
async function findPlaces(term,single=false){
 const q=normalize(term);if(!q)return
 askTerm=term;$('#askText').value=term;$('#askText').blur()
 const target=$('#askAnswers'),token=++activeQuery
 const topic=topics.find(t=>t[0].test(q)),c=map.getCenter()
 const local=all().filter(p=>llOK(p.lat,p.lng)&&c.distanceTo([p.lat,p.lng])<15000&&(topic?topic[3]?topic[3].test(normalize(p.name+' '+p.tip)):p.kind===topic[1]:match(p,q)))
 const dist=p=>c.distanceTo([p.lat,p.lng])
 function results(rows,loading=false,error=false){
  if(token!==activeQuery||!target.isConnected)return
  matchesFound=rows.sort((a,b)=>(single?tasteScore(b)-tasteScore(a):0)||dist(a)-dist(b)).slice(0,15)
  if(single&&rows.length){
   const p=matchesFound.find(p=>p.name!==previousPick)||matchesFound[0];previousPick=p.name;matchesFound=[p]
   target.innerHTML='<p class="mini">Nearby · '+e(kinds[p.kind])+' · OpenStreetMap</p>'+btn('result:0',thumb(p)+'<div class="grow">'+e(p.name)+'</div>'+I('pin'),'item')+btn('result:0','See on map','primary')+btn('pickOne','Another pick','pill')
   return
  }
  target.innerHTML=(rows.length?btn('resultsMap','Show '+count(matchesFound.length)+' on map','white'):'')+matchesFound.map((p,i)=>btn('result:'+i,thumb(p)+`<div class="grow"><h3>${e(p.name)}</h3><small>${(dist(p)/1000).toFixed(1)} km · ${s.imported?.[p.id]?'Google Maps':p.id==null||s.external?.[p.id]?'OpenStreetMap':e(who(p.author))}</small></div>`+I('pin'),'item')).join('')+`<p class="mini">${loading?busyLabel('Checking nearby places…'):error?'Live search unavailable. Showing local matches only.':rows.length?'Distances from map centre · OpenStreetMap contributors':'No matches here. Move the map or try another search.'}</p>`
 }
 results(local,true)
 try{
  const live=await nearbyLive(topic,term,c)
  const list=local.slice(),town=viewName()
  for(let p of live)if(llOK(p.lat,p.lng)&&!list.some(x=>normalize(p.name)===normalize(x.name)&&L.latLng(p.lat,p.lng).distanceTo([x.lat,x.lng])<150)){
   p.city=p.city||(town==='Map area'?'Map area '+c.lat.toFixed(2)+', '+c.lng.toFixed(2):town)
   p.tip=p.tip||'OpenStreetMap listing';list.push(p)
  }
  results(list)
 }catch{results(local,false,true)}
}
function record(p){
 if(p.id!=null)return p.id
 const old=all().find(x=>x.name===p.name&&Math.abs(x.lat-p.lat)<.0001&&Math.abs(x.lng-p.lng)<.0001)
 if(old)return old.id
 const id=all().length,t=registerTown(p.city,p.lat,p.lng)||city
 s.extra.push([p.name,p.kind,p.lat,p.lng,p.tip,0,t]);s.external??={};s.external[id]=true
 persist();return id
}
function hit(i){
 if(i!=null){const id=record(matchesFound[i]);showMap(id);return}
 const ids=matchesFound.map(record);closeSheet();filter='All';mapKind='';guideMap=null;showOnly=ids;select(null)
 map.fitBounds(ids.map(i=>[place(i).lat,place(i).lng]),{paddingTopLeft:[32,170],paddingBottomRight:[50,191],maxZoom:16,animate:false})
}


const tilesCache=new Map()
let planetURL,planetRequest
const fetching=new Map()
async function nearbyPOI(c,topic,browse=false){
 try{
 const pt=L.CRS.EPSG3857.latLngToPoint(c,14).divideBy(256).round(),jobs=[]
 async function read(x,y){
  const key=x+':'+y
  if(tilesCache.has(key))return tilesCache.get(key)
  if(fetching.has(key))return fetching.get(key)
  const task=(async()=>{
  const places=readPOIs(await tileData(x,y,14),x,y)
  if(tilesCache.size>=12)tilesCache.delete(tilesCache.keys().next().value)
  tilesCache.set(key,places);return places
  })().finally(()=>fetching.delete(key))
  fetching.set(key,task);return task
 }
 for(let x=pt.x-1;x<=pt.x;x++)for(let y=pt.y-1;y<=pt.y;y++)jobs.push(read(x,y))
 const rules={drink:/^(bar|pub|biergarten|wine_bar)$/,coffee:/^cafe$/,eat:/^(restaurant|fast_food|food_court)$/,culture:/^(gallery|museum|arts_centre)$/,nature:/^(park|garden|nature_reserve)$/,view:/^viewpoint$/,shop:/^(shop|clothes|boutique|gift|books|music)$/}
 const kind=topic[1]
 return (await Promise.allSettled(jobs)).flatMap(job=>job.value||[]).filter(p=>{
 const type=p.type||p.cat
 if(topic[3])return topic[3].test(normalize(p.name))||(topic[2]==='Records'?/record_store/.test(type)||/discantica|serendeepity|massive music|records|vinyl|vinili|dischi/i.test(p.name):type==='books')
 return rules[kind].test(type)
 }).sort((a,b)=>c.distanceTo(a)-c.distanceTo(b)).slice(0,browse?240:20).map(p=>({...p,kind,tip:`${(p.type||p.cat).replaceAll('_',' ')} · OpenStreetMap listing`}))
 }catch{return []}
}
function flip(direction){
 const old=$('#deck')
 if(!old||guidePool().length<2){if(old)old.style.transform='';return}
 deckIndex+=direction
 const t=document.createElement('template');t.innerHTML=discover()
 const next=t.content.querySelector('.deck'),artwork=t.content.querySelector('.scene>.art')
 const speed=matchMedia('(prefers-reduced-motion:reduce)').matches?0:390
 $('#view .scene>.art').replaceWith(artwork)
 artwork.animate([{opacity:.25},{opacity:1}],{duration:speed})
 $('.pager').replaceWith(t.content.querySelector('.pager'))
 old.removeAttribute('id');old.inert=true
 Object.assign(old.style,{position:'absolute',inset:'0',zIndex:3})
 old.before(next)
 old.animate([{transform:old.style.transform||'none'},{transform:`translateX(${-direction*124}%) rotate(${-direction*17}deg)`,opacity:0}],{duration:speed,easing:'ease-out'}).onfinish=()=>old.remove()
 next.animate([{transform:`rotate(${direction*6}deg) scale(.91)`},{transform:'none'}],{duration:speed+speed*.25,easing:'cubic-bezier(.18,.84,.26,1.12)'})
}
let drag
document.addEventListener('pointerdown',ev=>{
 const el=ev.target.closest('#deck')
 if(!el||ev.target.closest('button'))return
 el.setPointerCapture(ev.pointerId);drag={el,x:ev.clientX,y:ev.clientY}
})
document.addEventListener('pointermove',ev=>{
 if(!drag)return
 const dx=ev.clientX-drag.x
 if(Math.abs(dx)>Math.abs(ev.clientY-drag.y))drag.el.style.transform=`translateX(${dx}px) rotate(${dx/21}deg)`
})
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,ev=>{
 if(!drag)return
 const {x,y,el}=drag;drag=null
 const dx=ev.clientX-x
 if(event==='pointerup'&&Math.abs(dx)>Math.max(50,Math.abs(ev.clientY-y))&&el.isConnected)flip(dx<0?1:-1)
 else el.style.transform=''
})
let pendingPhotos=[],photoDB
function photosDB(){
 return photoDB??=new Promise((resolve,reject)=>{
  const req=indexedDB.open('spot-photos',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
}
async function photoOp(op,...args){
 const db=await photosDB()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos',op==='get'?'readonly':'readwrite'),req=tx.objectStore('photos')[op](...args)
  tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 })
}
function gallery(id){
 return `<div class="stack"><div id="pictures" class="rail">${id==='new'?pendingPhotos.map((url,i)=>picture(url,id,i)).join(''):''}</div>${btn('photos:'+id,I('plus')+' Add photos','pill')}</div>`
}
function picture(url,id,key){
 return `<div class="photo">${btn(`enlarge:${id}:${key}`,`<img alt="Spot photo" src="${url}">`,'zoomPhoto','View photo')}${round(`removePhoto:${id}:${key}`,'close','Remove photo')}</div>`
}
async function loadPhotos(id){
 const box=$('#pictures')
 if(!box)return
 if(id==='new'){box.innerHTML=pendingPhotos.map((url,i)=>picture(url,id,i)).join('');return}
 const key=JSON.stringify([id,s.photos?.[id]])
 if(box.dataset.loaded===key)return
 box.dataset.loaded=key
 try{const markup=(await Promise.all((s.photos?.[id]||[]).map(async key=>picture(await photoOp('get',key),id,key)))).join('')
  if(box.isConnected&&box.dataset.loaded===key)box.innerHTML=markup
 }catch{delete box.dataset.loaded;toast('Unable to load photos')}
}
async function storePhotos(id,photos){
 try{
 s.photos??={};s.photos[id]??=[]
 for(const img of photos){
  const key=Date.now()+'-'+Math.random()
  await photoOp('put',img,key);s.photos[id].push(key);persist()
 }
 if(page[0]==='detail'&&page[1]==id)loadPhotos(id)
 }catch{toast('Photo storage unavailable')}
}
async function removePhoto(id,key){
 if(id==='new')pendingPhotos.splice(+key,1)
 else{await photoOp('delete',key);s.photos[id]=s.photos[id].filter(k=>k!==key);persist()}
 loadPhotos(id)
}
async function enlarge(id,key){
 const src=id==='new'?pendingPhotos[key]:await photoOp('get',key)
 const button=document.createElement('button');button.className='viewer';button.ariaLabel='Close photo'
 button.innerHTML=`<img alt="Spot photo" src="${src}">`;$('#phone').append(button);button.onclick=()=>button.remove();button.focus()
}
function choosePhotos(id){
 const input=document.createElement('input');input.type='file';input.multiple=true;input.accept='image/*'
 input.onchange=async()=>{
  const save=$('[data-a="addDone"]');if(save)save.disabled=true
  try{
   for(const file of input.files){
    const bitmap=await createImageBitmap(file),ratio=Math.min(1,1400/Math.max(bitmap.width,bitmap.height))
    const c=document.createElement('canvas');c.width=bitmap.width*ratio;c.height=bitmap.height*ratio;c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
    const src=c.toDataURL('image/jpeg',.84)
    if(id==='new'){pendingPhotos.push(src);loadPhotos(id)}
    else await storePhotos(id,[src])
   }
  }catch{toast('Try a JPEG or PNG photo.')}finally{if(save)save.disabled=false}
 }
 input.click()
}
function exportList(id){
 const g=guide(id),ids=g.price>0?g.ids.slice(0,1):g.ids
 const doc=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(g.title)}</title><style>body{background:#121220;color:#fff;max-width:560px;margin:0 auto;padding:24px;font:17px/1.5 Helvetica,Arial}header{background:radial-gradient(at 95% 0%,${mesh[g.art][1]},${mesh[g.art][0]} 74%);border-radius:24px;padding:24px}h1,h2{letter-spacing:-.045em;line-height:1.04}article{padding:10px 12px 26px;border-bottom:1px solid #fff3}a{color:#ffd799}p{white-space:pre-wrap;overflow-wrap:anywhere}</style><header>Spot · ${e(who(g.author))}<h1>${e(g.title)}</h1><p>${e(g.desc)}</p>${g.price>0?'Preview · First place only':count(ids.length)}</header>${ids.map(i=>{const p=place(i);return `<article><h2>${g.trip?dateLabel(g.trip.days[i])+' · ':''}${e(p.name)}</h2>${e(p.city)} · ${kinds[p.kind]}<p>${e(g.tips?.[i]||(g.author===0?'':p.tip))}</p><a href="${e(directions(p))}">Open map ↗</a></article>`}).join('')}`
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([doc],{type:'text/html'}));a.download='Spot - '+g.title+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}



// Use a temporary layer so panning through a new area doesn't populate the library.
function exploreArea(host){
 const live=L.layerGroup().addTo(host)
 let timer,epoch=0
 function queue(){
  clearTimeout(timer);const version=++epoch
  const badge=host.getContainer().parentElement?.querySelector('.mapTop .city')
  badge?.classList.remove('searching')
  live.clearLayers();host.suggestions=[]
  if(host.getZoom()<13||showOnly!==null||guideMap!==null||!['All','For you'].includes(filter)||!$('nav')?.offsetWidth)return
  const plotted=mapSpots(),projected=plotted.map(p=>host.latLngToContainerPoint(p))
  if(projected.filter(pt=>host.getSize().contains(pt)&&pt.x>0&&pt.y>0).length>=6)return
  timer=setTimeout(async()=>{
   const center=host.getCenter()
   const kindsWanted=mapKind==='pin'?[]:mapKind?[mapKind]:filter==='For you'?s.interests:[...new Set([...s.interests,'culture','coffee','drink','nature','eat','shop','view'])]
   badge?.classList.add('searching')
   const groups=await Promise.all(kindsWanted.map(k=>nearbyPOI(center,topics.find(t=>t[1]===k&&(!t[3]||k==='vinyl')),true)))
    .finally(()=>{if(version===epoch)badge?.classList.remove('searching')})
   if(host!==map||version!==epoch||!$('nav')?.offsetWidth)return
   const size=host.getSize()
   for(let i=0;i<240&&host.suggestions.length<10;i++)for(const group of groups){
    const p=group[i];if(!p||host.suggestions.length>=10)continue
    if([...plotted,...host.suggestions].some(q=>normalize(q.name)===normalize(p.name)&&L.latLng(q).distanceTo(p)<350))continue
    const point=host.latLngToContainerPoint(p)
    if(point.y<155||point.x<22||point.y>size.y-181||point.x>size.x-22||projected.some(pt=>pt.distanceTo(point)<76))continue
    if(host.suggestions.filter(o=>o.kind===p.kind).length>=Math.ceil(10/kindsWanted.length)+1)continue
    projected.push(point)
    p.city=viewName()==='Map area'?`Area ${center.lat.toFixed(2)}, ${center.lng.toFixed(2)}`:city
    host.suggestions.push(p)
    const icon=L.divIcon({className:'marker',iconSize:[40,40],iconAnchor:[20,40],html:`<span class="pin nearby">${badge(p.kind,p.name)}</span>`})
    const marker=L.marker(p,{icon,title:p.name}).addTo(live).on('click',()=>select(record(p),true))
    marker.getElement().dataset.name=p.name;marker.getElement().setAttribute('aria-label',p.name)
   }
   host.fire("labelchange")
  },400)
 }
 host.on('moveend explore',queue);host.on('unload',()=>{epoch++;clearTimeout(timer)})
 queue()
}



