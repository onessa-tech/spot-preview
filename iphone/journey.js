
const tastes={
 vinyl:['Vinyl & listening','photos/vinyl.jpg'],drink:['Aperitivo','photos/drink.jpg'],coffee:['Coffee','photos/coffee.jpg'],eat:['Good food','photos/eat.jpg'],culture:['Art & design','photos/culture.jpg'],shop:['Shopping','photos/shop.jpg'],nature:['Outdoors','photos/nature.jpg'],view:['City views','photos/view.jpg']
}
const markers={vinyl:'🎧',coffee:'☕️',eat:'🍝',drink:'🍸',culture:'🏛️',nature:'🌳',shop:'🛍️',view:'🌇',pin:'📍'}
function badge(kind,name=''){
 const match=[[/pizza/i,'🍕'],[/gelato|gelo/i,'🍨'],[/ramen/i,'🍜'],[/sushi/i,'🍣'],[/vino|wine|enoteca|cantine|de vin/i,'🍷'],[/bakery|forno|marchesi/i,'🥐'],[/teatro|theatre/i,'🎭'],[/books|libreria/i,'📚']].find(([pattern])=>pattern.test(name))
 return '<span class="glyph" aria-hidden="true">'+(match?.[1]||markers[kind]||markers.pin)+'</span>'
}
function bindScroll(){
 for(const el of $$('.scroll,.hero')){
  el.onscroll=()=>el.classList.toggle('scrolled',el.scrollTop>8)
 }
}
document.addEventListener('scroll',ev=>{if(ev.target.matches?.('.sheet'))ev.target.classList.toggle('scrolled',ev.target.scrollTop>12)},true)
function credits(){
 sheet('Map & data',`<div class="stack"><p>Map style by Spot</p>${spotToken?'<p><a href="https://www.mapbox.com/about/maps/" target="_blank">© Mapbox</a> · <a href="https://apps.mapbox.com/feedback/" target="_blank">Improve this map</a></p>':''}<p><a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a> (ODbL)</p><p>Search by Photon · Map by Leaflet</p><p class="mini">The check on a pin means you’ve saved it. Tap a group to see the spots inside.</p></div>`)
}
// Full-bleed contact sheets are shared with the web preview.
function tastePhoto(key){return printPhoto(key,'interestArt')}
function tasteCard(){
 return `<div class="entryCard tasteCard">${entryHeader(3)}
 <h1>What do you like?</h1><p>Choose at least three interests.</p>
 <div class="scroll taste"><div class="tasteGrid">${Object.entries(catalog).map(([k,[name]])=>`<button data-a="tasteToggle:${k}" aria-pressed="${pick.includes(k)}">${tastePhoto(k)}<b>${I('check')}</b><span>${name}</span></button>`).join('')}</div></div>
 <div class="tasteFoot"><button class="primary" data-a="finish" ${pick.length<3?'disabled':''}>${interestLabel()}</button></div></div>`
}
function interestLabel(){
 const n=3-pick.length
 return n>0?'Choose '+n+(pick.length?' more':' interests'):(creating?'Find my first spots':'Save interests')+I('arrow')
}
function updateInterests(){
 const button=$('[data-a=finish]')
 button.disabled=pick.length<3;button.innerHTML=interestLabel()
}
function createMenu(){
 sheet('Add to Spot',`${field('quickAdd','Search spots by name or city')}<div id="quickResults"></div><div class="stack">${[['add','pin','Add a missing spot','Drop a pin, add a tip or attach a photo'],['newGuide','layers','Create a collection','Group your saved places into a list'],['import','go','Import from Google Maps','Bring your saved lists from Takeout']].map(([a,i,t,d])=>btn(a,I(i)+`<div class="grow">${t}<small>${d}</small></div>`+I('next'),'item')).join('')}</div>`)
 const input=$('#quickAdd')
 input.addEventListener('input',()=>{
  const q=input.value.trim()
  const matches=q?all().filter(p=>match(p,q)).sort((a,b)=>Number(b.city===city)-Number(a.city===city)).slice(0,6):[]
  $('#quickResults').innerHTML=webLookup(q)+matches.map(p=>item(p.id,s.saved.includes(p.id)?'detail':'save',I(s.saved.includes(p.id)?'check':'plus'))).join('')
 })
 input.focus({preventScroll:true})
}
let importBatch=[]
function importLinks(){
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
  status.innerHTML=busyLabel(`Reading list ${batch.length+1} of ${links.length}…`)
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
 sheet('Review places',`<p class="mini">Each list becomes a private collection. Google may show only part of a list. For a complete import, use Takeout.</p>${batch.map((b,i)=>b.error?`<p>List ${i+1} · ${e(b.error)}</p>`:`${group(e(b.title))}<p class="mini">${count(b.places.length)}${b.skipped?' · '+b.skipped+' missing locations':''}${b.places.length+b.skipped>=500?' · May be incomplete':''}</p>${b.places.map((p,j)=>`<label class="item"><input type="checkbox" checked value="${i}-${j}"><span class="grow">${e(p.name)}<small>${e(p.address)}</small></span></label>`).join('')}`).join('')}
 <div class="importFooter">${btn('links','Edit links','ghost')}${btn('importDone','Save privately','primary')}</div>`)
}
function importDone(){
 const rows=[]
 for(const el of $$('.sheet input:checked')){
  const [i,j]=el.value.split('-'),b=importBatch[i],p=b?.places?.[j]
  if(p&&llOK(p.lat,p.lng))rows.push({...p,lists:[b.title]})
 }
 if(!rows.length)return toast('Select at least one place')
 try{const result=ingest(rows);importBatch=[];showImport(result,rows.length)}catch(err){toast(err.message)}
}
