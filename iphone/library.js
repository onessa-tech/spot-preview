// A saved place owns the visit state. Collections only reference the place.
icons.star='M12 2l3 6.3 7 1-5 5 .9 7-5.9-3.4-6.1 3.4 1.1-7-5-5 7-1z'
const metadata=id=>((s.meta??={})[id]??={})
const statusFor=id=>s.visited.includes(id)?'been':s.meta?.[id]?.status||(s.imported?.[id]?'':'want')
const statusText=id=>({been:'Been there',want:'Want to try'})[statusFor(id)]||'Saved'
const directions=p=>googleURL(s.meta?.[p.id]?.url)||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(llOK(p.lat,p.lng)?p.lat+','+p.lng:p.name+' '+p.city)
function firstLibrary(){
 sheet('Bring your places',`<div class="stack"><p>Keep your Google Maps lists. Spot organises the places by city and category.</p>${btn('import','Import my places','primary')}${btn('firstSuggestions','Choose places for my map','pill')}${btn('following','Find people','pill')}${btn('close','Skip for now','ghost')}</div>`)
}
function saveButtons(id,compact=false){
 const saved=s.saved.includes(id)
 if(compact&&saved)return btn('save:'+id,I('check')+' Saved','primary glass grow')
 return ['want','been'].map((key,i)=>{
  const checked=saved&&statusFor(id)===key
  return btn((checked?'save':key)+':'+id,(checked?I('check'):'')+(i?'Been there':'Want to try'),'saveState '+(checked?'on':'glass'))
 }).join('')
}
function setStatus(id,status){
 const wasSaved=s.saved.includes(id)
 if(!wasSaved)s.saved.unshift(id)
 metadata(id).status=status
 s.visited=s.visited.filter(i=>i!==id)
 if(status==='been')s.visited.push(id)
 update()
 toast(statusText(id)+' · '+place(id).name)
}
function spotControls(p){
 const id=p.id,m=s.meta?.[id]||{}
 return `<div class="spotTools">
 ${s.saved.includes(id)?btn('save:'+id,I('layers')+' Lists','pill'):''}
 ${btn('editSpot:'+id,I('edit')+(s.saved.includes(id)?'Edit spot':'Add tip'),'pill')}
 ${s.saved.includes(id)?btn('featureSpot:'+id,spotBrand.symbol+(m.spotlight?' Spotlighted':' Spotlight'),'pill'+(m.spotlight?' isLit':'')):''}
 </div>${m.tip?'<p class="myTip">Your tip · '+e(m.tip)+'</p>':''}
 ${m.received?.map(r=>'<p class="myTip">'+e(r.from)+' · '+e(r.tip||'Shared this place')+'</p>').join('')||''}`
}
function editSpot(id){
 const p=place(id),m=s.meta?.[id]||{}
 sheet('Edit spot',`<div class="stack"><h3>${e(p.name)}</h3>
 <label>City${field('spotTown','City',p.city==='Unsorted'?'':p.city,'pin')}</label>
 <label>Category<select id="spotKind">${Object.entries(kinds).map(([k,v])=>'<option value="'+k+'" '+(k===p.kind?'selected':'')+'>'+e(v)+'</option>').join('')}</select></label>
 <label>Private tags${field('spotTags','Good for work, quiet',m.tags,'layers')}</label>
 <label>Tip to include when sharing<div class="field"><textarea id="publicTip" maxlength="400" placeholder="What would you tell a friend?">${e(m.tip??(!p.author&&!s.imported?.[id]&&!s.external?.[id]?p.tip:''))}</textarea></div></label>
 ${spotlightChoice(m.spotlight)}
 ${s.photos?.[id]?.length?'<div>Choose a cover for sharing</div><div class="rail photoChoices"></div>':''}
 ${!llOK(p.lat,p.lng)?'<p class="mini">No map coordinates. Search for this place with Photon to set its pin.</p>'+btn('resolve:'+id,'Find location','pill')+'<div id="geoChoices"></div>':''}
 ${m.original?btn('restoreSource:'+id,'Restore imported city, category and tags','ghost'):''}${btn('saveEdit:'+id,'Save changes','primary')}</div>`)
 const box=$('.photoChoices')
 if(box){
  const radio=(key,title)=>'<label><input type="radio" name="cover" value="'+e(key)+'" '+((m.cover||'')===key?'checked':'')+'>'+title+'</label>'
  box.innerHTML=radio('','None')
  for(const key of s.photos[id])photoOp('get',key).then(url=>{if(url)box.insertAdjacentHTML('beforeend',radio(key,'<img alt="Spot cover" src="'+e(url)+'">'))})
 }
}
async function resolveLocation(id){
 const target=$('#geoChoices')
 target.innerHTML=busyLabel('Looking up places…')
 try{
  const results=await photon({q:place(id).name+' '+$('#spotTown').value})
  target.innerHTML=results.filter(p=>llOK(...p.geometry.coordinates.slice().reverse())).map(({properties:p,geometry:g})=>`<label class="item"><input type="radio" name="location" value="${e(g.coordinates.join(','))}" data-city="${e(p.city||p.town||'')}">${e([p.name,p.street,p.city,p.country].filter(Boolean).join(' · '))}</label>`).join('')||'No results. Try adding a city.'
 }catch{target.textContent='Search unavailable. Try again online.'}
}
function saveEdits(id){
 const m=metadata(id),loc=$('[name=location]:checked'),cover=$('[name=cover]:checked')
 if(cover)m.cover=cover.value
 const town=($('#spotTown').value.trim()||loc?.dataset.city||place(id).city).slice(0,55)
 if(Object.hasOwn(Object.prototype,town))return toast('Choose another city name')
 if(loc&&id>=data.length){
  const [lng,lat]=loc.value.split(',').map(Number)
  s.extra[id-data.length].splice(2,2,lat,lng)
  registerTown(town,lat,lng)
 }
 Object.assign(m,{spotlight:$('#spotlightChoice').checked,city:town,kind:$('#spotKind').value,tags:$('#spotTags').value.trim().slice(0,200),tip:$('#publicTip').value.trim()})
 if(!s.saved.includes(id))s.saved.unshift(id)
 update();toast('Saved to My Spots')
}

let lib,selection
function resetLibrary(){
 lib={query:'',city:'',kind:'',status:'',list:'',selecting:false}
 selection=new Set()
}
resetLibrary()
function openLibrary(){
 resetLibrary();pane='Places';go('library')
}
function startSelection(){
 if(!s.saved.length)return toast('Save a place first')
 if(page[0]!=='library')openLibrary()
 lib.selecting=true;redraw(true)
}
const libLists=()=>Array.from(new Set([...own().filter(i=>!guide(i).trip),...s.bookmarks,...s.unlocked]))
const selectBox=(k,title,options)=>`<select data-filter="${k}" aria-label="${title}"><option value="">${title}</option>${options.map(([v,t])=>`<option value="${e(v)}"${String(v)===lib[k]?' selected':''}>${e(t)}</option>`).join('')}</select>`
function library(){
 const ids=libLists(),towns=[...new Set(s.saved.map(i=>place(i).city))].sort()
 const controls=selectBox('city','All cities',towns.map(t=>[t,t]))+selectBox('kind','Category',Object.entries(kinds))+selectBox('status','Visit', [['want','Want to try'],['been','Been there'],['unknown','Unsorted']])+selectBox('list','List',ids.map(id=>[id,guide(id).title]))
 const actions=btn('import',I('plus')+' Import','pill')+btn('newGuide',I('layers')+' New list','pill')+btn('backup','Export JSON','pill')
 const head=`<div class="bar"><h1>My Spots</h1>${btn(lib.selecting?'cancelPick':'answer',lib.selecting?'Cancel':I('share')+' Send picks','pill')}</div>`
 const tools=`<div class="libraryTools">${field('libSearch','Search places, tips or tags',lib.query)}<div class="rail filters">${controls}</div></div>`
 const list=`<div class="spread groupTools">${lightSwitch(lib.lit)}<select class="groupChoice" aria-label="Group by"><option value="">Recent</option><option value="city" ${lib.group==='city'?'selected':''}>By city</option><option value="kind" ${lib.group==='kind'?'selected':''}>By type</option></select></div><div class="spread resultCount"><span class="mini" id="matches"></span>${btn('plotLibrary',I('map')+' Map','ghost')}${btn('clearFilters','Reset filters','ghost')}</div><div id="savedItems"></div>`
 const lists=ids.map(card).join('')||'<p class="emptyLists">Create a list from your saves, or import one from Google Maps.</p>'
 const main=lib.selecting||pane==='Places'?`${tools}${lib.selecting?'':'<div class="utilities">'+actions+'</div>'+(lib.report||'')}${list}`:pane==='Collections'?'<div class="utilities">'+actions+'</div><div class="column">'+lists+'</div>':pane==='Trips'?tripList():[...s.following,...[1,2,3,4].filter(i=>!s.following.includes(i))].map(person).join('')
 return scene(`<div class="deskHead"><span>My Spots</span>${btn('map',I('map')+' Open map','ghost')}${actions}</div>${head}
 <div class="libraryBody">${lib.selecting?'':tabs(['Places','Collections','Following'],pane,'pane')}
 <div class="deskLayout"><div class="libMain">${main}</div><aside class="deskPanel">
 ${printPhoto('milan','deskPhoto')}
 <h2>Lists</h2>${ids.map(id=>btn('guide:'+id,e(guide(id).title)+'<small>'+count(guide(id).ids.length)+'</small>','item')).join('')||'<p class="mini">Your saved lists will appear here.</p>'}
 <div class="mini">Data stays in this browser. Export a JSON copy to move your places to another device.</div></aside></div></div>
 ${lib.selecting?'<div class="pickFoot"></div>':''}`,3,lib.selecting?'':'library')
}
function bindLibrary(){
 if(!$('#savedItems'))return
 $('#libSearch').oninput=ev=>{lib.query=ev.target.value;renderRows()}
 for(const el of $$('[data-filter]'))el.onchange=()=>{lib[el.dataset.filter]=el.value;renderRows()}
 renderRows()
}
function renderRows(){
 const groupIds=lib.list?new Set(guide(lib.list)?.ids):null
 const refs=new Set(s.saved)
 const rows=(lib.importIds||s.saved).filter(id=>refs.has(id)).map(place).filter(p=>(!lib.lit||highlighted(p.id))&&(!groupIds||groupIds.has(p.id))&&(!lib.city||lib.city===p.city)&&(!lib.kind||p.kind===lib.kind)&&(!lib.status||lib.status===(statusFor(p.id)||'unknown'))&&match(p,lib.query))
 lib.visible=rows.map(p=>p.id)
 $('[data-a=plotLibrary]').hidden=!rows.some(p=>llOK(p.lat,p.lng))
 $('[data-a=clearFilters]').hidden=!(lib.lit||lib.group||lib.importIds||lib.query||lib.city||lib.status||lib.kind||lib.list)
 $('#matches').textContent=count(rows.length)
 const resultsHTML=groupPlaces(rows,lib.group,p=>{
  const id=p.id,m=s.meta?.[id]||{},selected=selection.has(id)
  const detail=[m.tip,m.tags,s.notes[id]].find(v=>v&&lib.query&&normalize(v).includes(normalize(lib.query)))
  const sub=detail||[p.city,kinds[p.kind],statusText(id)].join(' · ')
  return '<div class="savedRow" data-part="place-'+id+'">'+item(id,lib.selecting?'pickSpot':'detail',(highlighted(id)?spotlightBadge():'')+(lib.selecting?I(selected?'check':'plus'):I('next')),sub)+(lib.selecting?'':round('editSpot:'+id,'edit','Edit '+p.name))+'</div>'
 })||'<p>No places here yet. Try another filter or import a list.</p>'
 reconcile($('#savedItems'),htmlPart(resultsHTML))
 if(lib.selecting){
  $$('#savedItems [data-a]').forEach(el=>el.setAttribute('aria-pressed',selection.has(Number(el.dataset.a.split(':')[1]))))
  $('.pickFoot').innerHTML=btn('preview',selection.size?'Preview '+count(selection.size):'Choose places to share','primary')
  $('.pickFoot button').disabled=!selection.size
 }
}
function libraryAction(a,id,el){
 switch(a){
 case 'onlyLights':return toggleLights()
 case 'clearRecs':profiles.delete(Number($('.recList').dataset.owner));return refreshRecs()
 case 'featureSpot':{
  const m=metadata(id)
  m.spotlight=!m.spotlight
  update()
  return toast(m.spotlight?'Added to Spotlight · One of my top picks':'Removed from Spotlight')
 }
 case 'lookup':return lookup()
 case 'onlineSpot':return go('detail',record(onlineResults[id]))
 case 'plotLibrary':return plotLibrary()
 case 'restoreSource':return restoreSource(id)
 case 'suggestList':return suggestList()
 case 'firstSuggestions':return s.interests.length?startPicks():go('taste')
 case 'links':return importLinks()
 case 'files':return $('#takeoutFiles').click()
 case 'backup':return exportSpots()
 case 'clearFilters':{const selecting=lib.selecting;lib={query:'',city:'',kind:'',status:'',list:'',selecting};return redraw()}
 case 'cancelPick':selection.clear();lib.selecting=false;return redraw()
 case 'pickSpot':selection.has(id)?selection.delete(id):selection.add(id);return renderRows()
 case 'preview':return previewPicks([...selection])
 case 'dropPick':return removePick(id)
 case 'makeLink':return makeLink()
 case 'keepPicks':return keepPicks()
 case 'editSpot':return editSpot(id)
 case 'saveEdit':return saveEdits(id)
 case 'resolve':return resolveLocation(id)
 case 'want':case 'been':return setStatus(id,a)
 case 'thank':metadata(id).star=!metadata(id).star;update();return toast(metadata(id).star?'Tip starred':'Star removed')
 case 'activity':return sheet('Activity',`<p>Tips you’ve starred</p>${all().filter(p=>s.meta?.[p.id]?.star).map(p=>item(p.id)).join('')||'<p class="mini topspace">Star a recommendation to find it here.</p>'}${btn('following','People you follow','pill topspace')}`)
 }
}

// The catalog search stays local until a person explicitly chooses a web lookup.
let onlineResults=[]
function webLookup(q){
 return q.trim()?`<div class="webLookup">${btn('lookup',I('search')+' Search worldwide with Photon','pill')}<div id="outside"></div></div>`:''
}
async function lookup(){
 const q=($('#quickAdd')||$('#query')).value.trim()
 const target=$('#outside')
 target.innerHTML=busyLabel('Looking for places…')
 try{
  const c=map?.getCenter()||L.latLng(cities[city])
  const features=await photon({q,lat:c.lat.toFixed(2),lon:c.lng.toFixed(2)})
  if(!target.isConnected)return
  onlineResults=features.filter(f=>f.properties?.name&&llOK(f.geometry?.coordinates[1],f.geometry?.coordinates[0])).map(f=>{
   const v=f.properties,[lng,lat]=f.geometry.coordinates,name=v.name
   const kind=classifyPlace({name:name+' '+(v.osm_value||'').replaceAll('_',' ')})
   const town=v.city||v.town||v.village||v.locality||v.county||v.name
   return {name,lat,lng,kind,city:town,tip:[v.street,v.housenumber,town,v.country].filter(Boolean).join(' · ')}
  })
  target.innerHTML=onlineResults.map((p,i)=>btn('onlineSpot:'+i,thumb(p)+'<div class="grow"><h3>'+e(p.name)+'</h3><small>'+e(p.tip)+'</small></div>'+I('next'),'item')).join('')||'No places found. Add the city to your search.'
 }catch{target.textContent='Search unavailable. Try again online.'}
}
function plotLibrary(){
 const places=lib.visible.map(place).filter(p=>llOK(p.lat,p.lng))
 if(!places.length)return toast('Set a location first')
 const p=places[0]
 switchCity(registerTown(p.city,p.lat,p.lng)||city)
 showOnly=places.map(p=>p.id);askTerm=count(places.length)+' saved'
 showMap()
 map.fitBounds(places.map(p=>[p.lat,p.lng]),{paddingTopLeft:[32,170],paddingBottomRight:[50,220],maxZoom:16,animate:false})
}
function suggestionFor(ids){
 const groups=new Map()
 for(const id of ids){
  const k=place(id).kind
  if(k==='pin')continue
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(id)
 }
 return [...groups.values()].filter(g=>g.length>=3&&!own().some(i=>{
  const members=new Set(guide(i).ids)
  return g.every(id=>members.has(id))
 })).sort((a,b)=>b.length-a.length)[0]
}
function suggestList(){
 const ids=lib.suggestion
 if(!ids?.length)return
 guideForm()
 draft.ids=[...ids]
 $('#gtitle').value=kinds[place(ids[0]).kind]+' spots'
 $('#picked').textContent=count(ids.length)+' selected'
 $('#chooser').innerHTML=choices()
}
function restoreSource(id){
 const m=metadata(id)
 $('#spotTown').value=m.original.city
 $('#spotKind').value=m.original.kind
 $('#spotTags').value=m.original.tags
}

function offerImport(){
 const ribbon=$('.ribbon')
 if(!ribbon)return
 ribbon.insertAdjacentHTML('afterbegin',`<div class="firstOffer">${btn('bring',I('plus')+' Bring your places','ghost')}${round('dismissOffer','close','Dismiss import')}</div>`)
 ribbon.scrollLeft=0
}

// A Spotlight is the owner's pick. A star is the viewer's response to a tip.
// The sample curator choices are independent of this browser's saved metadata.
const sampleHighlights=new Set(['LùBar','Onibus Coffee','Tower Records','Luini','Ditta Artigianale',
 'Villa Necchi Campiglio','Pinacoteca di Brera','Giardino delle Rose','Bar Basso','Bar Termini','Cala Paura','Cantine Isola'])
const highlighted=id=>s.meta?.[id]?.spotlight===true
const spotlightBadge=()=>`<span class="lit" role="img" aria-label="Spotlight">${spotBrand.symbol}</span>`
const spotlightChoice=checked=>`<label class="setLight"><input type="checkbox" id="spotlightChoice" ${checked?'checked':''}>${spotlightBadge()}<span>Spotlight on my profile<small>A place I especially recommend</small></span></label>`
const groupField=()=>s.groupPicks==='kind'?'kind':'city'
function grouping(){
 return `<select class="groupChoice" aria-label="Group by"><option value="city">By city</option><option value="kind" ${groupField()==='kind'?'selected':''}>By type</option></select>`
}
const lightSwitch=active=>`<button class="lightSwitch" aria-pressed="${!!active}" data-a="onlyLights">${spotBrand.symbol} Spotlight</button>`
function groupPlaces(rows,groupBy,render){
 if(!groupBy)return rows.map(render).join('')
 const groups=new Map()
 for(const p of rows){
  const key=(groupBy==='city'?p.city:kinds[p.kind])||'Unsorted'
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(p)
 }
 return [...groups].sort(([a],[b])=>a.localeCompare(b)).map(([key,places])=>
  `<h3 class="placeGroup">${e(key)}<small>${places.length}</small></h3>${places.map(render).join('')}`).join('')
}
const profiles=new Map()
function pickFilters(owner){
 if(!profiles.has(owner))profiles.set(owner,{city:'',kind:'',lit:false})
 return profiles.get(owner)
}
function recSelect(key,label,values,current){
 return `<select data-rec="${key}" aria-label="${label}"><option value="">${label}</option>${values.map(v=>
  `<option value="${e(v)}" ${current===v?'selected':''}>${e(key==='kind'?kinds[v]:v)}</option>`).join('')}</select>`
}
// -1 combines recommendations from followed people. Zero is my own profile.
function recommendations(owner){
 const mine=owner===0,following=owner===-1
 const rows=mine?s.saved.filter(highlighted).map(place):all().filter(p=>p.author&&(following?s.following.includes(p.author):owner===p.author))
 const f=pickFilters(owner)
 const options=key=>[...new Set(rows.map(p=>p[key]))].sort()
 const citiesHere=options('city'),typesHere=options('kind')
 if(!citiesHere.includes(f.city))f.city=''
 if(!typesHere.includes(f.kind))f.kind=''
 const lit=p=>mine||sampleHighlights.has(p.name)
 const selected=rows.filter(p=>(!f.city||p.city===f.city)&&(!f.kind||p.kind===f.kind)&&(!f.lit||lit(p)))
 const sorted=selected.sort((a,b)=>Number(lit(b))-Number(lit(a)))
 const filters=rows.length?`<div class="recFilters">${recSelect('city','All cities',citiesHere,f.city)}${recSelect('kind','All types',typesHere,f.kind)}${mine?'':lightSwitch(f.lit)}</div>`:''
 const entries=groupPlaces(sorted,groupField(),p=>{
  const tip=mine?s.meta?.[p.id]?.tip:p.tip
  const label=[groupField()==='kind'?p.city:kinds[p.kind],following?who(p.author):'',tip].filter(Boolean).join(' · ')
  return item(p.id,'detail',(lit(p)?spotlightBadge():'')+I('next'),label)
 })
 const empty=rows.length?'No matches for these filters.':mine?'Choose Spotlight on a saved place to feature it here. Your other saves stay private.':'No recommendations yet.'
 return `<section class="recList" data-owner="${owner}">
 <div class="recControls"><div class="spread"><h2>${mine?'My Spotlight':'Recommendations'} <small aria-live="polite">${selected.length}</small></h2>${rows.length?grouping():''}</div>${filters}</div>
 ${entries||`<div class="noPicks"><p>${empty}</p>${rows.length?btn('clearRecs','Clear filters','pill'):mine?btn('myPlaces','Open My Spots','pill'):''}</div>`}
 </section>`
}
function refreshRecs(focus){
 const box=$('.recList')
 const scroller=box.closest('.scroll'),y=box.offsetTop
 const anchored=scroller.scrollTop>y-50
 reconcile(box,htmlPart(recommendations(Number(box.dataset.owner))).firstElementChild)
 if(anchored)scroller.scrollTop=Math.max(0,y-54)
 if(focus)$(focus)?.focus({preventScroll:true})
}
document.addEventListener('change',ev=>{
 const el=ev.target
 if(el.matches('[data-rec]')){
  pickFilters(Number(el.closest('.recList').dataset.owner))[el.dataset.rec]=el.value
  refreshRecs('[data-rec="'+el.dataset.rec+'"]')
 }
 if(el.matches('.groupChoice')){
  if(el.closest('.recList')){
   s.groupPicks=el.value;persist();refreshRecs('.recList .groupChoice')
  }else{lib.group=el.value;renderRows()}
 }
})
function toggleLights(){
 const box=$('.recList')
 if(box){
  const f=pickFilters(Number(box.dataset.owner))
  f.lit=!f.lit;refreshRecs('.recList .lightSwitch')
 }else{
  lib.lit=!lib.lit
  $('.lightSwitch').setAttribute('aria-pressed',String(lib.lit))
  renderRows()
 }
}
