// Spot 2.0. Image indexes use the same contact sheets as the website.
const frames={listening:1,coffee:0,roast:15,gallery:3,wine:2,bakery:8,vintage:13,records:6,bar:30,eat:5,book:29,pizza:11,architecture:14,dance:12,ramen:10,beach:16,rooftop:19,lounge:32,vinyl:6,drink:7,shop:13,culture:3,milan:4,tokyo:9,london:24,puglia:33}
const cityScenes=[
 ['Milan','Milan.',[3,32,1]],['Puglia','summer in Puglia.',[17,33,20]],
 ['Tokyo','trip to Tokyo.',[9,34,10]],['London','London favourites.',[26,35,25]]
]
function printPhoto(key,classes=''){
 const index=typeof key==='number'?key:frames[key]
 if(index==null)return `<span class="print ${classes}"><img alt="" src="${photos[key]||photos.market}"></span>`
 const src=index<16?photos.film:index<32?photos.photoset:photos.friends
 const n=index<32?4:2,i=index%16
 return `<span class="print ${classes}"><img alt="" src="${src}" style="--width:${n*103};--x:${(i%n+.5)*100/n}%;--y:${(Math.floor(i/n)+.5)*100/n}%"></span>`
}
const placeFrames=[32,3,15,'garden',11,'milan',8,7,29,5,'culture','architecture',0,'garden',2,5,'florence',15,'nature','market',15,6,9,'garden','tokyo',29]
const photoKey=p=>placeFrames[p.id]??s.samples?.[p.id]??photoFor(p.name,'',p.kind)
function samplePlaces(){
 cities.Puglia=[40.992,17.222]
 if(s.samples)return
 s.samples={}
 const entries=[
 ['Puglia','Cala Paura','nature',40.998,17.213,'Walk down to the little harbour for a swim before breakfast.',33],
 ['Puglia','Lama Monachile','view',40.996,17.218,'Take the steps down from the bridge. Bring shoes for the pebbles.',16],
 ['Puglia','Super Mago del Gelo','eat',40.995,17.219,'Get a pistachio cone for the walk back to the water.',21],
 ['London','Bistro Freddie','eat',51.5245,-.081,'Go with a friend and order for the middle of the table.',35],
 ['London','The Toucan','drink',51.5146,-.132,'A pint of Guinness before dinner. Head downstairs if there’s space.',25],
 ['London','Bar Termini','drink',51.5132,-.1303,'Two seats at the bar before a show. Try the house Negroni.',30],
 ['Milan','Orsonero Coffee','coffee',45.478,9.209,'Take an iced coffee for a walk down Via Morgagni.',0],
 ['Milan','Serendeepity','vinyl',45.457,9.181,'Make time for the Italian disco section.',6],
 ['Milan','Cantine Isola','drink',45.4814,9.1755,'Ask which bottles they just opened, then take your glass outside.',2],
 ['Tokyo','Omoide Yokocho','eat',35.693,139.699,'Find a counter with room for two. Start with negima skewers.',34]]
 for(const [town,name,kind,y,x,tip,photo] of entries){
  if(all().some(p=>p.name===name&&p.city===town))continue
  s.samples[data.length+s.extra.length]=photo
  s.extra.push([name,kind,y,x,tip,town==='Tokyo'?1:4,town])
 }
}
function postcard(index){
 const [cityName,title,images]=cityScenes[index]
 return `<span class="roll">${e(title)}</span><div class="fan" aria-hidden="true">${images.map(i=>printPhoto(i)).join('')}</div>`
}
function welcome(){
 return `<div class="scene welcome"><div class="scroll">
 <div class="bar">${logo}${btn('browse','Try the map','ghost')}</div>
 <div class="pitch"><div class="metal"><canvas width="288" height="288" aria-hidden="true"></canvas></div>
 <h1>Send me your</h1><div id="postcard">${postcard(0)}</div>
 <div class="destinations">${cityScenes.map(([cityName],i)=>btn('sample:'+i,spotBrand.city(cityName)+cityName,i?'':'active')).join('')}</div></div>
 <form class="authBody" data-step="phone">
 <label>Mobile number<input id="mobile" type="tel" autocomplete="${services.sms?'tel':'off'}" value="${e(phone||(services.sms?'+39 ':'+1 202 555 0146'))}" placeholder="+39 333 123 4567"></label>
 ${btn('requestCode',(services.sms?'Send code':'Get demo code')+I('arrow'),'primary')}
 <div class="mini" id="authError" role="status"></div>
 <small>${services.sms?'We’ll send you a one-time code by text.':'Demo only · Use the sample number above.'}</small>
 </form></div></div>`
}
let reelTimer,miniature
function present(index,manual){
 if(manual)clearInterval(reelTimer)
 if(!$('#postcard'))return
 miniature?.show(cityScenes[index][0].toLowerCase())
 $('#postcard').innerHTML=postcard(index)
 $$('.destinations button').forEach((el,i)=>{el.classList.toggle('active',i===index);el.setAttribute('aria-pressed',i===index)})
}
function setupEdition(k){
 clearInterval(reelTimer)
 miniature?.destroy()
 miniature=null
 $('#phone').dataset.screen=k
 if($('.welcome')){
  miniature=souvenirs.mount($('.pitch .metal canvas'))
  miniature.show('milan')
  let i=0
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   reelTimer=setInterval(()=>{if(!document.hidden&&!$('#mobile').matches(':focus'))present(++i%4)},5400)
 }

}
function updateRibbon(){
 const ribbon=$('.ribbon')
 if(!ribbon||!map)return
 let candidates=mapSpots().filter(p=>map.getBounds().contains(p)&&!s.external?.[p.id]&&!s.imported?.[p.id])
 const center=map.getCenter()
 candidates.sort((a,b)=>tasteScore(b)-tasteScore(a)||center.distanceTo(a)-center.distanceTo(b))
 const ids=candidates.slice(0,8).map(p=>p.id)
 const key=ids.join()
 if(ribbon.dataset.ids===key)return
 ribbon.dataset.ids=key
 ribbon.innerHTML=ids.map(id=>{
  const p=place(id)
  return btn('ribbon:'+id,printPhoto(photoKey(p))+`<span><small>${e(kinds[p.kind])}</small><b>${e(p.name)}</b></span>`+I('next'),'spotChip')
 }).join('')
 ribbon.scrollLeft=0
}
function requestPicks(){
 const town=viewName()==='Map area'?city:viewName()
 sheet('Ask a friend',`<div class="stack"><div id="requestImage">${printPhoto(frames[normalize(town)]??32)}</div>
 <label>Where are you going?${field('where','City or region',town,'pin')}</label>
 <label>What are you after?${field('looking','Aperitivo, galleries, vinyl…','','search')}</label>
 <div class="field"><textarea readonly aria-label="Message preview" id="shareCopy"></textarea></div>
 ${btn('copy','Copy request','primary')}${navigator.share?btn('send',I('share')+' Share request','pill'):''}</div>`)
 const refresh=()=>{
   const dest=$('#where').value.trim(),interest=$('#looking').value.trim()
   $('#shareCopy').value=`Send me your ${dest||'favourite places'}? ${interest?'I’m looking for '+interest+'. ':''}What are the three places you’d take me to?`
 }
 $('#where').oninput=$('#looking').oninput=refresh
 refresh()
}
function answerFriend(){
 const grouped=[...new Set(s.saved.map(i=>place(i).city))]
 if(!grouped.length)return sheet('Make a list',`<p>Save your first place to start a list.</p>${btn('map','Find a place','primary')}`)
 const options=grouped.map((town,i)=>btn('answerTown:'+i,printPhoto(frames[normalize(town)]??photoKey(place(s.saved.find(j=>place(j).city===town))))+`<div class="grow"><h3>${e(town)}</h3><small>${count(s.saved.filter(j=>place(j).city===town).length)} saved</small></div>`+I('next'),'item townChoice')).join('')
 sheet('Send your favourites',`<p>Choose a destination, then pick the places you’d send.</p>${options}${btn('newGuide','Mix destinations','pill topspace')}`)
 $$('.townChoice').forEach((el,i)=>el.dataset.town=grouped[i])
}
function fromSaved(town){
 guideForm()
 $('#gtitle').value='My '+town
 $('#chooser').innerHTML=s.saved.filter(i=>place(i).city===town).map(i=>item(i,'choose',I('plus'))).join('')
 draft.town=town
 $('#guideInfo')?.remove()
}
function personalExplore(){
 const ids=all().filter(p=>p.city===city&&p.author&&!s.external?.[p.id]).sort((a,b)=>tasteScore(b)-tasteScore(a))
 const picks=ids.length?ids:all().filter(p=>p.author&&p.id<data.length)
 const chosen=[...new Set([...picks.filter(p=>s.following.includes(p.author)),...picks])].slice(0,12)
 const shortlist=guidePool().filter(({g})=>!g.price&&g.author<5).slice(0,4)
 return scene(`<div class="bar">${logo}${round('search','search','Search Spot')}</div>
 <div class="edHead"><h1>${ids.length?'In '+e(city):'For you'}</h1>${btn('askFriend',I('share')+' Ask a friend','pill')}</div>
 <div class="rail filmstrip">${chosen.map(p=>`<div class="snap">${btn('detail:'+p.id,printPhoto(photoKey(p))+`<span class="caption"><small>${e(who(p.author))} · ${kinds[p.kind]}</small><b>${e(p.name)}</b></span>`,'snapOpen')}${btn('save:'+p.id,I('save',s.saved.includes(p.id)),'round','Save '+p.name)}</div>`).join('')}</div>
 <div class="spread group"><h3>From people you follow</h3>${btn('following','People','ghost')}</div>
 ${s.following.length?chosen.slice(2).concat(chosen.slice(0,2)).filter(p=>s.following.includes(p.author)).concat(all().filter(p=>!chosen.includes(p)&&p.id<data.length&&s.following.includes(p.author)&&p.city!==city)).slice(0,3).map(p=>item(p.id,'detail',I('next'),who(p.author)+' · '+p.tip)).join('')||'<p>New picks will appear here.</p>':btn('following','Find someone to follow','pill')}
 ${group('Lists',btn('market','All lists '+I('next'),'ghost'))}
 <div class="column">${shortlist.map(x=>card(x.id)).join('')}${btn('market','Explore all curators','primary')}</div>`,0,'discover')
}
