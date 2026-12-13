
const tastes={
 vinyl:['Vinyl & listening','photos/vinyl.jpg'],drink:['Aperitivo','photos/drink.jpg'],coffee:['Coffee','photos/coffee.jpg'],eat:['Good food','photos/eat.jpg'],culture:['Art & design','photos/culture.jpg'],shop:['Shopping','photos/shop.jpg'],nature:['Outdoors','photos/nature.jpg'],view:['City views','photos/view.jpg']
}
const badgeArt={
 vinyl:'<circle cx="16" cy="16" r="13" fill="#343247"/><circle cx="16" cy="16" r="6" fill="#ff8956"/><circle cx="16" cy="16" r="1.7" fill="white"/><path d="M6 15Q7 7 15 6M26 17Q25 25 17 26" stroke="#ada9bc" fill="none"/>',
 drink:'<path d="M16 17v11m-6 0h12M4 6l12 14L28 6Z" fill="#ffd7b1" stroke="#783431" stroke-width="1.7"/><path d="M8 9h16l-8 9Z" fill="#f45330"/><circle cx="23" cy="6" r="4" fill="#fcae37"/><path d="m22 3 6-2" stroke="#337941" stroke-width="2"/>',
 coffee:'<path d="M21 13q12-3 6 6l-6 1M4 11h19q0 14-9 14T4 11" fill="#da8342" stroke="#733f2e" stroke-width="1.8"/><ellipse cx="13.5" cy="11" rx="8" ry="2" fill="#724026"/><path d="M4 27h21M11 6l-1-3m6 3 1-3" stroke="#733f2e" stroke-width="2"/>',
 eat:'<path d="M3 15Q6 28 16 28T29 15" fill="#ea6445" stroke="#913633" stroke-width="1.6"/><path d="M6 14q2-9 7 0 0-13 6 0 3-10 6 0" fill="#ffcf64" stroke="#da8420" stroke-width="2"/><path d="m17 9 10-7m-6 9 10-5" stroke="#5d4334" stroke-width="2"/>',
 nature:'<path d="M9 22Q-4 5 28 4Q27 30 9 22" fill="#57af7d" stroke="#24684b" stroke-width="1.5"/><path d="M4 29 22 11m-9 9 1-8m3 5h6" stroke="#205e47" fill="none" stroke-width="2"/>',
 view:'<circle cx="20" cy="9" r="6" fill="#ffaa43"/><path d="M1 26 11 8l12 18" fill="#5b7fbc"/><path d="M12 26 22 14l9 12" fill="#33466d"/><path d="m8 14 3-6 4 6-4-1" fill="#fff"/>',
 shop:'<path d="M6 11h20l2 17H4z" fill="#cd81ac" stroke="#763658" stroke-width="1.6"/><path d="M11 14V9a5 5 0 1 1 10 0v5" fill="none" stroke="#603554" stroke-width="2"/>',
 culture:'<rect x="3" y="5" width="26" height="22" rx="2" fill="#6452a4"/><path fill="#f3d9b2" d="M6 8h20v16H6z"/><circle cx="19" cy="13" r="4" fill="#ff734c"/><path fill="#8675cb" d="M6 24V11l9 8 11-2v7Z"/>'
}
function badge(kind){return badgeArt[kind]?`<svg aria-hidden="true" viewBox="0 0 32 32" stroke-linecap="round" stroke-linejoin="round">${badgeArt[kind]}</svg>`:I(kind)}
function bindScroll(){
 for(const el of $$('.scroll,.hero')){
  el.onscroll=()=>el.classList.toggle('scrolled',el.scrollTop>8)
 }
}
document.addEventListener('scroll',ev=>{if(ev.target.matches?.('.sheet'))ev.target.classList.toggle('scrolled',ev.target.scrollTop>12)},true)
function credits(){
 sheet('Map & data',`<div class="stack"><p>Map style by Spot</p>${spotToken?'<p><a href="https://www.mapbox.com/about/maps/" target="_blank">© Mapbox</a> · <a href="https://apps.mapbox.com/feedback/" target="_blank">Improve this map</a></p>':''}<p><a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a> (ODbL)</p><p>Search by Photon · Map by Leaflet</p><p class="mini">The check on a pin means you’ve saved it. Tap a group to see the spots inside.</p></div>`)
}
function intro(){
 const citiesCount=new Set(data.map((_,i)=>place(i).city)).size
 return `<div class="scene">${art(0)}<div class="scroll" style="padding:0"><div class="intro"><div class="bar">${logo}${btn('skip','Skip','pill')}</div><div class="introStack">${['coffee','vinyl','eat'].map(k=>`<img alt="" src="${tastes[k][1]}">`).join('')}</div>
 <div><h1>Keep the places<br>you love.</h1><p>Save a spot with the dish to order, the best table or the time to catch the sunset.</p></div>
 <div class="statsLine">${[1,2,3].map(i=>avatar(i)).join('')}<span>${data.length} spots across ${citiesCount} cities<small>From Spot’s sample curators</small></span></div>
 ${btn('taste','Choose my interests '+I('arrow'),'primary')}${btn('import','Bring my Google Maps lists','ghost')}</div></div></div>`
}
// Full-bleed contact sheets are shared with the web preview.
function tastePhoto(key){
 const frame={listening:1,coffee:0,roast:15,gallery:3,wine:2,bakery:8,vintage:13,records:6,bar:30,eat:5,book:29,pizza:11,architecture:14,dance:12,ramen:10,beach:16,rooftop:19,lounge:32}[key]
 if(frame===undefined)return `<img alt="" src="${photos[key]}">`
 const src=frame<16?photos.film:frame<32?photos.photoset:photos.friends
 const n=frame<32?4:2,i=frame%16
 const left=50-103*(i%n+.5),top=50-103*(Math.floor(i/n)+.5)*1.35
 return `<img alt="" src="${src}" style="width:${103*n}%;height:auto;inset:${top}% auto auto ${left}%">`
}
function taste(){
 return `<div class="scene interestPage">${art(6,'sky')}<div class="scroll taste">${stack.length?header('Your taste',btn('skip','Skip','ghost')):'<div class="bar">'+logo+btn('skip','Skip','ghost')+'</div>'}
 <h1>What catches<br>your eye?</h1><p class="muted">Choose your favourites, ${e(s.name.split(' ')[0])}. Then pick your first spots.</p>
 <div class="tasteGrid">${Object.entries(catalog).map(([k,[name]])=>`<button data-a="tasteToggle:${k}" aria-pressed="${pick.includes(k)}">${tastePhoto(k)}<b>${I('check')}</b><span>${name}</span></button>`).join('')}</div></div>
 <div class="tasteFoot">${btn('startCity',I('pin')+e(city)+I('down'),'ghost')}${btn('finish',`<span id="tasteDone">${pick.length?'Choose spots':'Show everything'}</span>`,'primary')}</div></div>`
}
function createMenu(){
 sheet('Add to Spot',`<div class="stack">${[['add','pin','Save a spot','Drop a pin, add a tip or attach a photo'],['planTrip','go','Plan a trip','Choose dates and build your itinerary'],['newGuide','layers','Create a collection','Group your saved places into a list'],['import','go','Import from Google Maps','Paste one or more shared list links']].map(([a,i,t,d])=>btn(a,I(i)+`<div class="grow">${t}<small>${d}</small></div>`+I('next'),'item')).join('')}</div>`)
}
let importBatch=[]
function importSheet(){
 if(!serverMode)return sheet('Import from Google Maps',`<p>Reading Google Maps lists needs the local Spot server. In this browser demo you can make a list from saved places.</p>${btn('answer','Use saved places','primary')}`)

 sheet('Bring your lists',`<div class="stack"><p>In Google Maps, open a saved list and tap Share, then Copy link.</p>
 <div class="field"><textarea id="links" aria-label="Google Maps list links" placeholder="https://maps.app.goo.gl/…&#10;One link per line"></textarea></div>
 ${btn('pasteLinks','Paste from clipboard','pill')}<p class="mini">Anyone with the link must be able to view the list. Spot reads public names and locations via Google. Your copy stays private.</p><div id="importStatus" role="status"></div>
 ${btn('readLists','Review places '+I('arrow'),'primary')}</div>`)
 $('#links').value=importBatch.map(b=>b.link).join('\n')
}
async function pasteLinks(){
 const el=$('#links')
 try{el.value=[el.value.trim(),await navigator.clipboard.readText()].filter(Boolean).join('\n')}
 catch{el.focus();toast('Paste your links in the field above.')}
}
async function readLists(){
 const links=[...new Set($('#links').value.trim().split(/\s+/).filter(Boolean))]
 const status=$('#importStatus'),button=$('[data-a="readLists"]')
 if(!links.length){status.textContent='Paste a list link first.';return}
 if(location.protocol==='file:'){status.innerHTML='<a href="./studio/">Open the local preview to import lists</a>';return}
 button.disabled=true
 const batch=[]
 for(const link of links){
  if(!status.isConnected)return
  status.textContent=`Reading list ${batch.length+1} of ${links.length}…`
  try{
   if(!/^https:\/\/(maps\.app\.goo\.gl\/|((www|maps)\.)?google\.com\/maps\/(placelists\/list\/|@))/.test(link)){batch.push({link,error:'Use a Google Maps shared list link.'});continue}
   const r=await fetch(serverMode?'import':'./import',{method:'POST',body:link,signal:AbortSignal.timeout(33000)})
   const result=await r.json();batch.push({...result,link})
  }catch{batch.push({link,error:'The local importer is unavailable. Reopen the Spot preview and try again.'})}
 }
 if(!status.isConnected)return
 button.disabled=false
 importBatch=batch
 if(!batch.some(b=>b.places?.length)){status.textContent=batch[0].error;return}
 sheet('Review places',`<p class="mini">Each list becomes a private collection. Existing spots are reused. Untick any you want to leave out.</p>${batch.map((b,i)=>b.error?`<p>List ${i+1} · ${e(b.error)}</p>`:`${group(b.title)}<p class="mini">${count(b.places.length)}${b.skipped?' · '+b.skipped+' missing locations':''}${b.places.length+b.skipped>=500?' · May be incomplete':''}</p>${b.places.map((p,j)=>`<label class="item"><input type="checkbox" checked value="${i}-${j}"><span class="grow">${e(p.name)}<small>${e(p.address)}</small></span></label>`).join('')}`).join('')}
 <div class="importFooter">${btn('import','Edit links','ghost')}${btn('importDone','Save privately','primary')}</div>`)
}
function importDone(){
 let last,created=0
 const selected=new Set($$('.sheet input:checked').map(i=>i.value))
 if(!selected.size)return toast('Select at least one place')
 const known=all()
 importBatch.forEach((b,i)=>{
  const ids=[]
  b.places?.forEach((p,j)=>{
   if(!selected.has(`${i}-${j}`)||!llOK(p.lat,p.lng))return
   let id=known.find(o=>L.latLng(p).distanceTo(o)<45&&normalize(o.name)===normalize(p.name))?.id
   if(id==null){
    const kind=/ramen|pizzeria|ristorante|trattoria|sushi/i.test(p.name)?'eat':topics.find(t=>t[0].test(normalize(p.name)))?.[1]||'pin'
    const town=Object.keys(cities).find(k=>L.latLng(p).distanceTo(cities[k])<22000)||registerTown(`Area ${p.lat.toFixed(1)}, ${p.lng.toFixed(1)}`,p.lat,p.lng)
    id=known.length;s.extra.push([p.name,kind,p.lat,p.lng,p.address,0,town])
    s.imported??={};s.imported[id]=true;known.push({...p,id})
   }
   if(!ids.includes(id))ids.push(id)
   if(!s.saved.includes(id))s.saved.push(id)
  })
  if(!ids.length)return
  last=s.guides.length;created++
  s.guides.push({title:b.title,ids,author:0,price:null,desc:'',art:last%mesh.length})
 })
 if(!created)return toast('No mapped spots selected')
 importBatch=[];s.first=false;persist();pane='Collections';go('library')
 if(created===1)go('guide',last)
 toast(`${created} private ${created===1?'collection':'collections'} saved`)
}
