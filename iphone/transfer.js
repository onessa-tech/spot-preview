// Files are parsed here in the browser. Never send the archive to a geocoder.
function importSheet(){
 sheet('Import places',`<div class="stack">
 <p>In <a target="_blank" rel="noopener" href="https://takeout.google.com/">Google Takeout ↗</a>, deselect all, then select Saved and Maps (your places). Download and unzip your export.</p>
 <input hidden type="file" id="takeoutFiles" multiple accept=".csv,.json,.geojson">
 ${btn('files',I('plus')+' Choose files','primary')}
 <p class="mini">Select one or more list CSVs, Saved Places JSON, GeoJSON or a Spot export. Files are read in this browser. Notes stay private.</p>
 <p id="fileStatus" role="status"></p>
 ${serverMode?btn('links','Use a public Google Maps list link','pill'):''}</div>`)
 $('#takeoutFiles').onchange=ev=>readFiles([...ev.target.files])
}
function csvRows(text){
 const rows=[]
 let quoted=false,row=[],cell=''
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){cell+='"';i++}
   else quoted=!quoted
  }else if(!quoted&&c===','){row.push(cell.trim());cell=''}
  else if(!quoted&&/[\r\n]/.test(c)){row.push(cell.trim());rows.push(row);row=[];cell=''}
  else cell+=c
 }
 if(quoted)throw Error('Incomplete CSV')
 if(cell||row.length)rows.push([...row,cell.trim()])
 const header=rows.findIndex(r=>r.some(h=>/^(title|name)$/i.test(h))&&r.some(h=>/^(url|note|item_content_url)$/i.test(h)))
 if(header<0)throw Error('Missing Title and URL columns')
 const cols=rows[header].map(h=>h.toLowerCase())
 return rows.slice(header+1).filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(cols.map((c,i)=>[c,r[i]])))
}
const cleanText=(v,n=250)=>typeof v==='string'?v.trim().slice(0,n):''
function googleURL(raw){
 try{
  const u=new URL(raw)
  if(u.protocol!=='https:'||u.username||u.password||u.port)return ''
  if(u.hostname==='maps.app.goo.gl'||(u.hostname==='goo.gl'&&u.pathname.startsWith('/maps/'))||(/^(?:www\.)?google\.com$/.test(u.hostname)&&u.pathname.startsWith('/maps'))||u.hostname==='maps.google.com')return u.href
 }catch{}
 return ''
}
function parsePlaces(text,title,csv){
 text=text.replace(/^\uFEFF/,'')
 const src=csv?csvRows(text):JSON.parse(text),backup=src.format==='Spot/1'
 const rows=backup?src.spots:Array.isArray(src)?src:src.features
 if(!Array.isArray(rows))throw Error('Expected Google Saved places or a Spot export')
 return rows.map(row=>{
  if(!row||typeof row!=='object')return null
  const p=row.properties||row,loc=p.location||{}
  const name=cleanText(loc.name||p.Title||p.title||p.name||p.Name)
  if(!name)return null
  const url=googleURL(p['Google Maps URL']||p.url||p.URL||p.item_content_url)
  const point=row.geometry?.type==='Point'?row.geometry.coordinates:null
  // @lat,lng in a Maps URL is a camera position and may be far from the place.
  const link=url.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)||url.match(/[?&](?:q|query)=(-?\d+\.?\d*)(?:,|%2C)(-?\d+\.?\d*)/i)
  const coord=v=>typeof v==='number'||(typeof v==='string'&&v.trim())?Number(v):null
  const lat=coord(point?.[1]??p.lat??p.latitude??link?.[1]),lng=coord(point?.[0]??p.lng??p.longitude??link?.[2])
  const lists=backup&&Array.isArray(p.lists)?p.lists.map(l=>cleanText(l)).filter(Boolean):[title]
  return {name,url,lat,lng,lists,city:cleanText(p.city||loc.city,55),address:cleanText(loc.address||p.address||p.Address),
   note:cleanText(p.note||p.Note,4000),tags:cleanText(p.tags||p.Tags,300),kind:p.kind,
   spotlight:backup&&p.spotlight===true,tip:backup?cleanText(p.tip,400):'',status:backup&&['want','been'].includes(p.status)?p.status:''}
 })
}
function classifyPlace(p){
 if(typeof p.kind==='string'&&Object.hasOwn(kinds,p.kind))return p.kind
 const q=normalize(p.name)
 return /coffee|kaffee|cafe|roast|espresso|torrefazione/.test(q)?'coffee':/ramen|osteria|chicken|forno|bakery|bistro|noodle/.test(q)?'eat':/enoteca|wine|brewery|pub\b/.test(q)?'drink':topics.find(t=>t[0].test(q))?.[1]||'pin'
}
function ingest(rows,from=''){
 const previous=structuredClone(s), saved=new Set(s.saved),seen=new Set(),byURL=new Map(),byName=new Map()
 const collections=new Map(own().filter(i=>guide(i).price===null&&!guide(i).trip).map(i=>[guide(i).title,i]))
 const groups=new Map()
 let added=0
 function index(id){
  const key=normalize(place(id).name)
  if(!byName.has(key))byName.set(key,[])
  byName.get(key).push(id)
  if(s.meta?.[id]?.url)byURL.set(s.meta[id].url,id)
 }
 all().forEach(p=>index(p.id))
 const towns=Object.keys(cities)
 for(const p of rows){
  const mapped=llOK(p.lat,p.lng)&&(p.lat!==0||p.lng!==0)
  const town=p.city||towns.find(k=>p.address&&normalize(p.address).split(/[ ,]+/).includes(normalize(k)))||
    (mapped&&towns.find(k=>L.latLng(p).distanceTo(cities[k])<20000))||'Unsorted'
  const matches=byName.get(normalize(p.name))||[]
  let id=(p.url&&byURL.has(p.url))?byURL.get(p.url):matches.find(i=>{
   const other=place(i)
   if(mapped&&llOK(other.lat,other.lng))return L.latLng(p).distanceTo(other)<45
   if(p.url&&s.meta?.[i]?.url)return false
   return town!=='Unsorted'&&normalize(other.city)===normalize(town)&&(!p.address||!other.tip||p.address===other.tip)
  })
  if(id==null){
   id=data.length+s.extra.length
   s.extra.push([p.name,classifyPlace(p),mapped?p.lat:null,mapped?p.lng:null,p.address||'',0,town])
   if(!from)(s.imported??={})[id]=true
   if(mapped&&town!=='Unsorted')registerTown(town,p.lat,p.lng)
   index(id)
  }
  const m=metadata(id)
  if(p.url){m.url??=p.url;byURL.set(p.url,id)}
  if(mapped&&!llOK(place(id).lat,place(id).lng)&&id>=data.length){
   s.extra[id-data.length].splice(2,2,p.lat,p.lng)
   if(place(id).city==='Unsorted')m.city=town
  }
  if(!saved.has(id)){
   saved.add(id);added++
   if(p.status==='been'&&!s.visited.includes(id))s.visited.push(id)
   if(p.status)m.status=p.status
  }
  if(from){
   m.received??=[]
   if(!m.received.some(r=>r.from===from&&r.tip===p.tip))m.received.push({from,tip:p.tip})
  }else{
   if(p.spotlight)m.spotlight=true
   if(p.note&&!s.notes[id])s.notes[id]=p.note
   if(p.tags&&!m.tags)m.tags=p.tags
   if(p.tip)m.tip??=p.tip
   m.original??={city:place(id).city==='Unsorted'?'':place(id).city,kind:place(id).kind,tags:m.tags||''}
  }
  seen.add(id)
  for(const title of p.lists||[]){
   if(!collections.has(title)){
    const i=s.guides.length
    collections.set(title,i)
    s.guides.push({title,ids:[],author:0,price:null,desc:'',art:i%mesh.length})
   }
   const i=collections.get(title)
   if(!groups.has(i))groups.set(i,new Set(guide(i).ids))
   groups.get(i).add(id)
  }
 }
 for(const [i,ids] of groups)guide(i).ids=[...ids]
 s.saved=[...seen,...s.saved.filter(id=>!seen.has(id))]
 if(!persist()){s=previous;throw Error('Storage full. Export your places before trying again.')}
 return {added,ids:[...seen],unmapped:[...seen].filter(id=>!llOK(place(id).lat,place(id).lng)).length}
}
async function readFiles(files){
 const target=$('#fileStatus'),errors=[],rows=[]
 if(!files.length)return
 target.innerHTML=busyLabel('Reading your places…')
 try{
  let skipped=0
  for(const file of files){
   try{
    if(file.size>25000000||!/\.(csv|geojson|json)$/i.test(file.name))throw Error('Choose an extracted list under 25 MB')
    const result=parsePlaces(await file.text(),file.name.replace(/\.[^.]+$/,'').slice(0,250),/\.csv$/i.test(file.name))
    for(const row of result)if(row)rows.push(row);else skipped++
   }catch{errors.push(file.name)}
  }
  if(!target.isConnected)return
  if(!rows.length)throw Error('No places found. Choose an extracted Saved list CSV or Saved Places JSON with named places.')
  showImport(ingest(rows),rows.length,skipped,errors)
 }catch(err){target.textContent=err.message;$('#takeoutFiles').value=''}
}
function showImport({added,ids,unmapped},total,skipped=0,errors=[]){
 openLibrary()
 lib.importIds=ids
 lib.suggestion=suggestionFor(ids)
 lib.report=`<div class="report"><div class="spread"><h3>${count(ids.length)} organised</h3>${round('clearFilters','close','Show all saved places')}</div>
 <p class="mini">${added} new · ${total-added} saved or repeated. Use the pencil to adjust a city or category.</p>
 ${unmapped?'<p class="mini">'+count(unmapped)+' without coordinates. Choose Find location in the editor to add a pin.</p>':''}
 ${skipped?'<p class="mini">'+skipped+' unnamed entries skipped.</p>':''}${errors.length?'<p class="mini">Couldn’t read '+e(errors.join(', '))+'</p>':''}
 ${lib.suggestion?btn('suggestList','Preview a '+kinds[place(lib.suggestion[0]).kind].toLowerCase()+' list · '+lib.suggestion.length,'pill'):''}</div>`
 redraw()
}
function exportSpots(){
 const spots=s.saved.map(id=>{
  const {name,city,kind,lat,lng}=place(id),m=s.meta?.[id]||{}
  return {name,city,kind,lat,lng,url:m.url,status:statusFor(id),spotlight:!!m.spotlight,tip:m.tip,tags:m.tags,note:s.notes[id],lists:own().filter(i=>!guide(i).trip&&guide(i).ids.includes(id)).map(i=>guide(i).title)}
 })
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'Spot/1',spots},null,2)],{type:'application/json'}))
 a.download='Spot-places.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 toast('Export includes private notes. Photos stay here.')
}

// Explicit allowlist for a shared snapshot. Private notes, tags and other photos
// never cross the boundary. The receiver can use the page before onboarding.
let incoming=null
async function previewPicks(ids,tips={}){
 if(!ids.length)return toast('Choose at least one place')
 sheet('Your picks',`<div class="stack"><p class="mini">Anyone with the link can see these picks and your name. Changes here apply to this send only.</p>
 ${ids.map(id=>{
  const p=place(id),m=s.meta?.[id]||{}
  return `<article class="sharePick" data-id="${id}"><div class="spread"><h3>${m.spotlight?spotlightBadge()+' ':''}${e(p.name)}</h3>${round('dropPick:'+id,'close','Remove '+p.name)}</div>
  <small>${e(p.city)} · ${kinds[p.kind]}</small>
  <div class="field"><textarea aria-label="Tip for ${e(p.name)}" maxlength="400" placeholder="Add a tip for your friend">${e(tips?.[id]??m.tip??(!p.author&&!s.imported?.[id]&&!s.external?.[id]?p.tip:''))}</textarea></div></article>`
 }).join('')}
 ${btn('makeLink','Create link '+I('arrow'),'primary')}</div>`)
 for(const article of $$('.sharePick')){
  const id=article.dataset.id,key=s.meta?.[id]?.cover
  if(!key||!s.photos?.[id]?.includes(key))continue
  try{
   const url=await photoOp('get',key)
   if(!url)continue
   const img=new Image()
   img.src=url;await img.decode()
   const c=document.createElement('canvas'),ratio=Math.min(1,200/Math.max(img.width,img.height))
   c.width=img.width*ratio;c.height=img.height*ratio;c.getContext('2d').drawImage(img,0,0,c.width,c.height)
   article.insertAdjacentHTML('beforeend',`<label class="row"><input type="checkbox" checked><img src="${c.toDataURL('image/jpeg',.65)}" alt="Cover">Include cover</label>`)
  }catch{article.insertAdjacentHTML('beforeend','<small>Cover unavailable</small>')}
 }
}
function removePick(id){
 $('.sharePick[data-id="'+id+'"]').remove()
 if(!$('.sharePick'))closeSheet()
}
function makeLink(){
 const places=$$('.sharePick').map(article=>{
  const {name,city,kind,lat,lng}=place(+article.dataset.id)
  return {name,city,kind,lat,lng,spotlight:highlighted(+article.dataset.id)||undefined,tip:article.querySelector('textarea').value.trim(),cover:article.querySelector('input:checked')?article.querySelector('img').src:undefined}
 })
 const u=new URL(location.href)
 u.search='';u.hash='picks='+encodeURIComponent(JSON.stringify({from:s.name,places}))
 if(u.href.length>100000)return toast('Choose fewer photos or places for this link')
 const local=u.protocol==='file:'||['localhost','127.0.0.1'].includes(u.hostname)
 sheet('Share your picks',`<div class="stack"><p>${count(places.length)} · ${e(s.name)}</p>
 <p class="mini">${local?'Local preview. This link opens on this computer only.':'Anyone with this link can forward it. It keeps this version of your picks.'}${u.href.length>2000?' This is a long link. If it gets cut off, share fewer places or omit the cover.':''}</p>
 <div class="field"><textarea id="shareCopy" aria-label="Link" readonly>${e(u.href)}</textarea></div>
 ${!local&&navigator.share?btn('send','Share','primary'):''}${btn('copy','Copy link','pill')}
 <a class="primary" target="_blank" rel="noopener" href="${e(u.href)}">Open guest preview ↗</a></div>`)
}
function readGuest(){
 incoming=null
 try{
  if(location.hash.length>100100)throw Error()
  const msg=JSON.parse(decodeURIComponent(location.hash.slice(7)))
  if(!Array.isArray(msg.places)||!msg.places.length)throw Error()
  const places=msg.places.map(p=>{
   const name=cleanText(p.name)
   if(!name)throw Error()
   return {name,spotlight:p.spotlight===true,kind:typeof p.kind==='string'&&Object.hasOwn(kinds,p.kind)?p.kind:'pin',city:cleanText(p.city,55)||'Unsorted',
    lat:llOK(p.lat,p.lng)?p.lat:null,lng:llOK(p.lat,p.lng)?p.lng:null,tip:cleanText(p.tip,400),
    cover:typeof p.cover==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(p.cover)?p.cover:''}
  })
  incoming={from:cleanText(msg.from,65)||'A friend',places}
 }catch{}
 go('guest',null,true)
}
function guestPage(){
 if(!incoming)return scene(logo+'<h2>This link looks incomplete.</h2><p>Ask your friend to resend their picks.</p>'+btn('browse','Open Spot','primary'))
 return scene(`<div class="guest stack">${logo}<h1>${e(incoming.from)}’s picks</h1>
 ${incoming.places.some(p=>p.spotlight)?'<small>'+spotlightBadge()+' Especially recommended</small>':''}
 ${incoming.places.map((p,i)=>`<article class="tile stack">
 <label class="row">${badge(p.kind,p.name)}<div class="grow"><h3>${p.spotlight?spotlightBadge()+' ':''}${e(p.name)}</h3><small>${e(p.city)} · ${kinds[p.kind]}</small></div><input checked type="checkbox" value="${i}"></label>
 ${p.cover?'<img alt="Chosen cover" src="'+p.cover+'">':''}${p.tip?'<p>'+e(p.tip)+'</p>':''}
 <a class="pill" href="${e(directions(p))}" target="_blank" rel="noopener">${I('go')} Directions</a></article>`).join('')}
 ${btn('keepPicks','Save to My Spots','primary')}<p class="mini">Choose the places you want to keep. Your friend’s tips come with them.</p></div>`,3)
}
let pendingPicks=null
function keepPicks(){
 const rows=$$('.guest input:checked').map(el=>incoming.places[el.value])
 if(!rows.length)return toast('Choose a place to save')
 pendingPicks={from:incoming.from,rows}
 if(!s.onboarded||!s.portrait||tasteKeys().length<3)return requireProfile()
 finishPicks()
}
async function finishPicks(){
 const {from,rows}=pendingPicks
 try{
  const {ids}=ingest(rows,from)
  pendingPicks=null
  history.replaceState(null,'',location.pathname+location.search)
  openLibrary()
  toast(count(ids.length)+' saved from '+from)
 }catch(err){toast(err.message)}
}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#picks='))readGuest()})
function inviteFriend(){
 const u=new URL(location.href)
 u.search='';u.hash='welcome'
 sheet('Invite a friend',`<div class="stack"><div class="field"><textarea id="shareCopy" aria-label="Invitation" readonly>Join me on Spot and send me your favourite places. ${e(u.href)}</textarea></div>
 <p class="mini">An invitation to try Spot. Your places stay private. ${u.protocol==='file:'||u.hostname==='127.0.0.1'?'This preview link only works on this computer.':''}</p>
 ${navigator.share?btn('send','Share invitation','primary'):''}${btn('copy','Copy invitation','pill')}${btn('askFriend','Ask for recommendations','pill')}</div>`)
}
