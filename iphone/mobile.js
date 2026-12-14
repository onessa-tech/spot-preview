
// First-run profile and appearance
let services={sms:false,ai:false},phone='',demo='',profileName='',portrait='',verified=false
const serverMode=false
async function callService(path,input){
 const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(22000)})
 const result=await res.json()
 if(result.error)throw Error(result.error)
 return result
}
const catalog={
 listening:['Vinyl bars','vinyl'],coffee:['Specialty coffee','coffee'],roast:['Coffee roasteries','coffee'],gallery:['Modern art galleries','culture'],wine:['Natural wine','drink'],bakery:['Bakeries','eat'],jazz:['Live jazz','culture'],vintage:['Vintage shops','shop'],records:['Record stores','vinyl'],bar:['Cocktail bars','drink'],eat:['Local trattorias','eat'],book:['Indie bookshops','shop'],pizza:['Pizza','eat'],architecture:['Architecture','culture'],dance:['Late nights','drink'],ceramic:['Design studios','shop'],ramen:['Ramen','eat'],market:['Food markets','eat'],garden:['Botanical gardens','nature'],rooftop:['Rooftop bars','drink'],nature:['Lakes & hikes','nature'],beach:['Quiet beaches','nature'],view:['City views','view'],lounge:['Aperitivo','drink']
}
const photos=Object.fromEntries([...Object.keys(catalog),'film','photoset','friends','milan','florence','tokyo','rome','paris','berlin','lisbon','london','vinyl','shop','culture','drink'].map(k=>[k,'photos/'+k+'.jpg']))
const aliases={milano:'milan',firenze:'florence',roma:'rome',lisboa:'lisbon',parigi:'paris',londra:'london',berlino:'berlin'}
function photoFor(title,city,kind){
 const q=normalize(title)
 for(const [re,k] of [[/vinyl|listening/,'listening'],[/record/,'records'],[/jazz/,'jazz'],[/roast/,'roast'],[/coffee|caff|cafe/,'coffee'],[/bakery|pastry/,'bakery'],[/pizza/,'pizza'],[/ramen/,'ramen'],[/wine|vino/,'wine'],[/cocktail|after six|bars|aperitivo/,'lounge'],[/gallery|gallerie|modern art/,'gallery'],[/book/,'book'],[/table|trattoria|dining/,'eat']])if(re.test(q))return k
 const c=normalize(city||'')
 for(const k of ['milan','florence','tokyo','rome','berlin','paris','lisbon','london',...Object.keys(aliases)])if(new RegExp('\\b'+k+'\\b').test(q))return aliases[k]||k
 return aliases[c]||(photos[c]?c:null)||({vinyl:'records',drink:'bar',coffee:'coffee',eat:'eat',nature:'nature',culture:'gallery',shop:'vintage',view:'rooftop'}[kind]||'market')
}
function guidePhoto(g){
 const index={'A slow Sunday in Brera':3,'Tokyo on vinyl':1,'Milan after six':32,'A table in Milan':5}[g.title]
 if(!g.image&&!g.trip&&typeof index==='number')return index
 if(!g.image&&!g.trip&&g.title==='Firenze')return 'florence'
 if(!g.author&&!g.image&&!g.trip&&g.ids.length)return photoKey(place(g.ids[0]))
 if(g.trip)return photoFor(g.title,g.trip.dest,g.ids.length?place(g.ids[0]).kind:'view')
 const p=place(g.ids[0])
 return photos[g.image]?g.image:photoFor(g.title,p.city,p.kind)
}
function photoCover(key){
 return `<div class="art photograph">${printPhoto(key)}</div><div class="wash"></div>`
}
function coverPicker(){
 return `<span>Cover photo</span><div class="rail covers">${['auto','tokyo','florence','milan',...Object.keys(catalog),'rome','paris','lisbon','london','berlin'].map(k=>`<button data-a="coverPhoto:${k}" aria-label="${e(catalog[k]?.[0]||k)}" aria-pressed="${(draft.image||'auto')===k}">${k==='auto'?'Auto':printPhoto(k)}</button>`).join('')}</div>`
}
let creating=false
function entryHeader(step){
 if(!creating)return `<div class="spread">${round('back','back','Back')}<small>Edit interests</small></div>`
 const left=step===0?logo:step===2&&s.onboarded?'<span></span>':round('authBack','back','Previous step')
 return `<div class="entryHead">${left}<div class="steps" aria-label="Step ${step+1} of 5">${Array.from({length:5},(_,i)=>'<i class="'+(i<=step?'done':'')+'"></i>').join('')}</div><small>${step+1} / 5</small></div>`
}
function previousEntry(){
 if(page[0]==='starter')return go('taste',null,true)
 if(page[0]==='taste')return go('auth',2,true)
 if(page[1]===2)profileName=$('#displayName').value.trim()
 return go('auth',page[1]-1,true)
}
function onboarding(step){
 const stage=['phone','code','profile'][step]
 const action=(id,label)=>btn(id,label+I('arrow'),'primary')
 const body=[
 welcome(),
 `<h1>Enter your code</h1><p>${services.sms?'Check your messages at':'Demo message for'} ${e(phone)}</p>
 ${services.sms?'':`<button type="button" class="demoMessage" data-a="fillCode"><span>Spot · Messages<small>Tap to fill the code</small></span><strong>${demo}</strong></button>`}
 <input aria-label="Verification code" id="verify" type="text" inputmode="numeric" maxlength="10" autocomplete="one-time-code" placeholder="000000">${action('verify','Verify')}${btn('requestCode','Resend code','ghost')}`,
 `<h1>Your profile</h1><p>Add your name and photo. You can edit both later.</p>${portraitButton()}<input aria-label="Your name" id="displayName" autocomplete="name" maxlength="32" placeholder="First name or nickname" value="${e(profileName)}">${action('profileNext',portrait?'Continue':'Add profile photo')}`
 ][step]
 return `<div class="scroll"><div class="entryCard">${entryHeader(step)}<form class="authBody" data-step="${stage}">${body}<div class="mini" id="authError" role="status"></div></form></div></div>`
}
// One persistent map while the card changes. Attribution stays outside the veil.
function renderEntry(k,id,y){
 let panel=$('#entry')
 if(!panel){
  view.innerHTML=mapHTML()+'<section id="entry" class="scene" aria-label="Set up Spot"></section>'
  panel=$('#entry')
  $('.mapWrap').classList.add('lockedMap')
  setupMap()
  map.on('moveend',updateRibbon)
  lockEntryMap(true)
 }
 if(k==='taste'&&city!==panel.dataset.city)map.setView(cities[city],spotToken?15:14,{animate:false})
 panel.dataset.city=city
 panel.className='scene entry '+(k==='auth'?'auth':'interestPage')
 panel.innerHTML=k==='auth'?onboarding(id):k==='starter'?starterCard():tasteCard()
 setupEdition(k)
 panel.querySelectorAll('.authBody button:not(.primary)').forEach(b=>b.type='button')
 const scroll=panel.querySelector('.scroll')
 scroll.scrollTop=y
 if(!y){
  const title=panel.querySelector('h1')
  title.tabIndex=-1;title.focus({preventScroll:true})
 }
}
function lockEntryMap(locked){
 $('.mapWrap').classList.toggle('lockedMap',locked)
 for(const node of $$('.mapTop,.mapCtrl,.setup,.ribbon,.mapWrap nav,#map .leaflet-map-pane'))node.inert=locked
 for(const key of ['dragging','touchZoom','doubleClickZoom','scrollWheelZoom','keyboard','boxZoom']){
  if(locked)map[key].disable();else map[key].enable()
 }
}
function portraitButton(){
 const face=portrait?`<img alt="Profile photo" src="${e(portrait)}">`:I('user')
 const pick=btn('portrait',`<div class="portrait">${face}<i>${I(portrait?'edit':'plus')}</i></div>${portrait?'Change photo':''}`,'photoButton',portrait?'Change photo':'Choose a profile photo')
 const controls=`<details class="crop"><summary>Adjust crop</summary>${[['zoom','Zoom',1,3,1],['x','Horizontal',0,1,.5],['y','Vertical',0,1,.5]].map(([key,title,min,max,value])=>`<label>${title}<input type="range" min="${min}" max="${max}" step=".01" value="${value}" data-crop="${key}"></label>`).join('')}</details>`
 return '<div class="portraitEdit">'+pick+(portrait?controls:'')+'</div>'
}
// The editor owns a temporary image. Commit only the square crop, never the source file.
function cropPortrait(img,box){
 const range=k=>Number(box?.querySelector('[data-crop='+k+']')?.value??(k==='zoom'?1:.5))
 const side=Math.min(img.naturalWidth,img.naturalHeight)/range('zoom')
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=320
 canvas.getContext('2d').drawImage(img,(img.naturalWidth-side)*range('x'),(img.naturalHeight-side)*range('y'),side,side,0,0,320,320)
 return canvas.toDataURL('image/jpeg',.84)
}
document.addEventListener('input',ev=>{
 if(!ev.target.matches('[data-crop]'))return
 const box=ev.target.closest('.portraitEdit'),pic=box.querySelector('img')
 if(!box.source&&pic.naturalWidth)box.source=pic.cloneNode()
 const source=box.source
 if(!source)return
 function paint(){
  if(!box.isConnected)return
  portrait=cropPortrait(source,box)
  pic.src=portrait
 }
 if(source.naturalWidth)paint();else source.onload=paint
})
function choosePortrait(){
 const target=$('.portraitEdit')
 const input=document.createElement('input');input.type='file';input.accept='image/*'
 input.onchange=async()=>{
  if(!input.files.length)return
  const url=URL.createObjectURL(input.files[0])
  try{
   const img=new Image();img.src=url
   await img.decode()
   if(!target?.isConnected)return
   portrait=cropPortrait(img)
   const wrapper=document.createElement('template')
   wrapper.innerHTML=portraitButton()
   const replacement=wrapper.content.firstElementChild
   replacement.querySelector('button').type='button'
   replacement.source=img
   target.replaceWith(replacement)
   const next=$('[data-a="profileNext"]')
   if(next)next.innerHTML='Continue'+I('arrow')
  }catch{toast('Try a JPEG or PNG photo')}
  finally{URL.revokeObjectURL(url)}
 }
 input.click()
}
document.addEventListener('submit',ev=>{if(ev.target.matches('.authBody')){ev.preventDefault();ev.target.querySelector('.primary').click()}})
async function verifyAction(a,el){
 const error=$('#authError')
 error.textContent='';el.disabled=true
 const label=el.innerHTML
 if(services.sms)el.innerHTML=busyLabel(a==='requestCode'?'Sending code…':'Checking code…')
 try{
  if(a==='requestCode'){
   if($('#mobile'))phone=$('#mobile').value.replace(/[\s()-]/g,'')
   if(!/^\+[1-9]\d{6,14}$/.test(phone))throw Error('Include your country code, starting with +.')
   if(services.sms){
    if(!(await callService('send',{phone})).ok)throw Error('Could not send code.')
   }else demo=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
   verified=false;if(error.isConnected)go('auth',1,true)
  }else{
   const code=$('#verify').value.trim()
   if(!code||!(services.sms?(await callService('check',{phone,code})).ok:code===demo))throw Error('That code didn’t match. Try again.')
   verified=true;if(error.isConnected)go('auth',2,true)
  }
 }catch(err){error.textContent=err.message}finally{el.disabled=false;if(services.sms)el.innerHTML=label}
}
function startProfile(){
 profileName=$('#displayName').value.trim()
 if(!portrait)return choosePortrait()
 if(!profileName){$('#authError').textContent='Enter your name to continue.';$('#displayName').focus();return}
 if(!verified&&!s.onboarded)return go('auth',0,true)
 if(!pick.length)pick=[...tasteKeys()]
 go('taste',null,true)
}
function tasteKeys(){return s.tastes||Object.entries(catalog).filter(([,v])=>s.interests.includes(v[1])).map(([k])=>k)}
const signals={listening:/vinyl|listening|jazz|records/,roast:/roast|torrefaz/,gallery:/modern|contemporary|gallery|galleri|art/,wine:/wine|enoteca|vino|cantine|de vin/,bakery:/bakery|croissant|bread|forno/,jazz:/jazz|live music/,vintage:/vintage|second hand/,records:/vinyl|record|vinili|dischi/,bar:/cocktail|bar|sbagliato/,eat:/trattoria|osteria|pasta/,book:/book|libreri/,pizza:/pizza/,architecture:/architect|design/,dance:/club|dance/,ceramic:/ceramic|design/,ramen:/ramen/,market:/market|mercato/,garden:/garden|giardino/,rooftop:/rooftop|terrace/,nature:/lake|park/,beach:/beach/,view:/view|sunset/,lounge:/aperitiv|bar/,coffee:/coffee|espresso|caffe/}
function tasteScore(p,keys=tasteKeys()){
 const q=normalize(p.name+' '+p.tip)
 return keys.reduce((n,k)=>Math.max(n,signals[k]?.test(q)?5:catalog[k]?.[1]===p.kind?2:0),0)
}
async function aiChoice(){
 const el=$('#askAnswers'),token=++activeQuery,c=map.getCenter()
 const options=all().filter(p=>p.id<data.length&&c.distanceTo(p)<14000).sort((a,b)=>tasteScore(b)-tasteScore(a)).slice(0,24)
 if(!options.length){toast('Using nearby listings for this area');return pickOne()}
 el.innerHTML=busyLabel('Matching your interests…')
 try{
  const result=await callService('rank',{interests:tasteKeys().map(k=>catalog[k]?.[0]),options:options.map(p=>({name:p.name,category:kinds[p.kind],tip:p.tip}))})
  if(token!==activeQuery||!el.isConnected)return
  const p=options[result.index];matchesFound=[p]
  el.innerHTML=`<p class="mini">AI pick · ${e(result.reason)}</p>`+item(p.id,'result',I('pin'),p.tip)+btn('result:0','See on map','primary')
  el.querySelector('.item').dataset.a='result:0'
 }catch{if(token===activeQuery&&el.isConnected){toast('AI unavailable · Using local picks');pickOne()}}
}


people.push(['Atlas Editions','Independent publisher · Demo','Sample publisher profile. Original city walks by local editors.',2],['Florence City Desk','Destination partner · Demo','A sample tourism board with public walking guides.',3])
const partnerExamples=[
 {title:'Tokyo in a day',ids:[20,23,25,24],price:3,art:2,author:5,desc:'A slow route from a coffee counter to the roof of Shibuya.',image:'tokyo'},
 {title:'Florence on foot',ids:[19,17,18,16],price:0,art:3,author:6,desc:'Follow the river south, then climb into the rose garden for sunset.',image:'florence'}
]
function seedPartners(){
 if(!s.guides.some(g=>g.author===5))s.guides.push(...structuredClone(partnerExamples))
}
const visits={Milan:[3,4],Florence:[2,3],Tokyo:[1,4]}
function tripForm(source=null,pid=null){
 const g=source===null?null:guide(source),p=pid!==null?place(pid):g?place(g.ids[0]):null
 sheet('Plan a trip',`<form class="stack tripFields" id="tripForm">
 <label>Destination${field('dest','City or region',p?.city||city,'pin')}</label>
 <div class="datePair"><label>Arrive<input type="date" id="arrive" required></label><label>Leave<input type="date" id="leave" required></label></div>
 <label>Travelling with<select id="party">${['Solo','Partner','Friends','Family','Group'].map(k=>`<option>${k}</option>`).join('')}</select></label>
 <label>Companions · optional${field('companions','Names, separated by commas','','user')}</label>
 ${g?`<p>Start with ${count(g.ids.length)} from ${e(g.title)}.</p>`:''}<p class="mini">Private to this device. Adding a name won’t send an invitation.</p><button class="primary">Create trip</button></form>`)
 $('#arrive').onchange=()=>{$('#leave').min=$('#arrive').value;if($('#leave').value<$('#arrive').value)$('#leave').value=$('#arrive').value}
 $('#tripForm').onsubmit=ev=>{
  ev.preventDefault()
  const input=$('#dest').value.trim().slice(0,55),dest=Object.keys(cities).find(k=>normalize(k)===(aliases[normalize(input)]||normalize(input)))||input,start=$('#arrive').value,end=$('#leave').value
  if(!dest||!start||!end||start>end)return toast('Check the destination and dates')
  const ids=g?[...g.ids]:p?[pid]:[],trip={dest,start,end,party:$('#party').value,companions:$('#companions').value.slice(0,120),days:Object.fromEntries(ids.map(i=>[i,start]))}
  const i=s.guides.length
  s.guides.push({title:dest,ids,trip,price:null,desc:start+' – '+end,author:0,art:0})
  persist();pane='Trips';go('library');go('guide',i)
 }
}
function tripList(){
 const ids=own().filter(i=>guide(i).trip).sort((a,b)=>guide(a).trip.start.localeCompare(guide(b).trip.start))
 return btn('planTrip',I('plus')+' Plan a trip','primary')+(ids.map(card).join('')||'<p class="muted">Pick a destination and dates, or start with a guide in Explore.</p>')
}
function tripChooser(pid){
 sheet('Add to trip',own().filter(i=>guide(i).trip).map(i=>btn(`schedule:${i}:${pid}`,e(guide(i).title)+`<small>${guide(i).trip.start}</small>`,'item')).join('')+btn('planWith:'+pid,'Plan a new trip','primary'))
}
function schedule(i,pid){
 const g=guide(i),t=g.trip
 sheet(place(pid).name,`<div class="stack"><p>${e(g.title)} · Choose a day</p><input class="tripDate" aria-label="Day of visit" type="date" id="visitDate" min="${t.start}" max="${t.end}" value="${t.days[pid]||t.start}">${btn('dayDone:'+i+':'+pid,'Save to itinerary','primary')}${g.ids.includes(pid)?btn('unplan:'+i+':'+pid,'Remove from trip','ghost'):''}</div>`)
}
function planStop(i,pid,remove){
 const g=guide(i),t=g.trip,d=$('#visitDate').value
 if(!remove&&(!d||d<t.start||d>t.end))return toast('Choose a day within your trip')
 if(remove){g.ids=g.ids.filter(n=>n!==pid);delete t.days[pid]}
 else{if(!g.ids.includes(pid))g.ids.push(pid);t.days[pid]=d;g.ids.sort((a,b)=>t.days[a].localeCompare(t.days[b]))}
 update();toast(remove?'Removed from trip':'Added to '+t.dest)
}
function tripSuggestions(i){
 const g=guide(i),dest=normalize(g.trip.dest)
 const candidates=all().filter(p=>!g.ids.includes(p.id)&&(normalize(p.city)===dest||s.saved.includes(p.id)))
 candidates.sort((a,b)=>Number(normalize(b.city)===dest)-Number(normalize(a.city)===dest)||tasteScore(b)-tasteScore(a))
 sheet('Choose a stop',`<div class="stack"><p class="mini">Matches in ${e(g.trip.dest)} first, then your other saved places.</p>${candidates.map(p=>item(p.id,'schedule:'+i,I('plus'))).join('')}${btn('map','Browse the map','primary')}</div>`)
}
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{month:'short',day:'numeric',weekday:'short'})
function tripPage(i){
 const g=guide(i),t=g.trip
 const dest=Object.keys(visits).find(k=>normalize(k)===normalize(t.dest))
 const friends=visits[dest]||[]
 const tips=all().filter(p=>s.following.includes(p.author)&&normalize(p.city)===normalize(t.dest)&&!g.ids.includes(p.id)).sort((a,b)=>tasteScore(b)-tasteScore(a)).slice(0,3)
 const guides=s.guides.flatMap((v,n)=>v.author!==0&&v.price!==null&&normalize(place(v.ids[0]).city)===normalize(t.dest)?[n]:[])
 return scene(`${header('My trip',round('shareGuide:'+i,'share','Share trip'))}<div class="column topspace">
 ${tripBanner(g)}<div class="spread"><p>${e(t.party)}${t.companions?' · '+e(t.companions):''}</p>${g.ids.length?btn('guideMap:'+i,I('map')+' Map','pill'):''}</div>
 ${btn('tripStops:'+i,I('plus')+' Add a stop','primary')}
 ${[...new Set(Object.values(t.days))].sort().map(day=>group(dateLabel(day))+g.ids.filter(n=>t.days[n]===day).map(n=>`<div class="spread stop">${item(n)}${round('schedule:'+i+':'+n,'edit','Change day')}</div>`).join('')).join('')||'<p class="muted">Add a stop here or open any spot and choose Add to trip.</p>'}
 ${friends.length?group('Friends who’ve been')+'<p class="mini">Sample visits · Open a profile to see their tips.</p>'+friends.map(person).join(''):''}
 ${tips.length?group('From people you follow')+tips.map(p=>item(p.id,'schedule:'+i,I('plus'),who(p.author)+' · '+p.tip)).join(''):''}
 ${guides.length?group('Guides for this trip')+guides.map(card).join(''):''}</div>`,2)
}
function tripBanner(g){return `<div class="cover banner">${photoCover(guidePhoto(g))}<div class="tag">${g.trip?count(g.ids.length):e(who(g.author))}</div><div><h2>${e(g.title)}</h2>${g.trip?`<p>${dateLabel(g.trip.start)} – ${dateLabel(g.trip.end)}</p>`:''}</div></div>`}
function partnerDesk(){
 const published=own().filter(i=>!guide(i).trip&&guide(i).price!==null)
 sheet('Creator studio',`<div class="stack"><p>Turn a private collection into a free or paid guide. Your notes and photos stay private.</p>${btn('newGuide','Create a collection','primary')}${group('Your guides')}${own().filter(i=>!guide(i).trip).map(i=>btn('publish:'+i,`${e(guide(i).title)}<small>${money(guide(i))}</small>`,'item')).join('')}${group('Partner profiles')}${person(5)}${person(6)}<p class="mini">Demo publisher and destination accounts. ${published.length} guides published locally. No real sales or partnerships.</p></div>`)
}
async function boot(){
 samplePlaces()
 seedPartners()
 fillRoutes()
 if(serverMode){
  const reveal=setTimeout(()=>{view.innerHTML='<div class="duoLaunch" role="status" aria-label="Opening Spot">'+logo+'</div>'},180)
  try{services=await (await fetch('config',{signal:AbortSignal.timeout(6000)})).json()}catch{}
  finally{clearTimeout(reveal)}
 }
 if(!spotToken&&validPK(services.mapbox||'')&&!pref('spot.map.off'))spotToken=services.mapbox
 delete services.mapbox
 if(location.hash.startsWith('#picks='))return readGuest()
 if(location.hash==='#web'||new URLSearchParams(location.search).has('web'))document.body.classList.add('web')
 if(!s.onboarded||!s.portrait||tasteKeys().length<3)return requireProfile()
 if(document.body.classList.contains('web'))return openLibrary()
 if(location.hash==='#explore')return go('discover',null,true)
 go('map',null,true)
 if(location.hash==='#mapbox')mapOptions()
}
function requireProfile(){
 creating=true;pick=[...tasteKeys()];portrait=s.portrait||''
 profileName=s.onboarded?s.name:''
 return s.onboarded?(portrait?go('taste',null,true):go('auth',2,true)):go('auth',0,true)
}
boot()
