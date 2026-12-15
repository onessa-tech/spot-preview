
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)),view=$('#view'),layers=$('#layers')
const e=s=>String(s??'').replace(/[<>"'&]/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[x])
const icons={
search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
map:'M2.5 5.5l6-3 7 3 6-3v16l-6 3-7-3-6 3z M8.5 2.5v16m7-13v16',
save:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z',
pin:'M12 22S4 14.5 4 9a8 8 0 1 1 16 0c0 5.5-8 13-8 13z M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
coffee:'M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z M17 10h1a3 3 0 0 1 0 6h-1 M7 3v2m4-3v3m4-2v2',
eat:'M4 3v5a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-3 2-4 6-4 10h4',
drink:'M3 4h18l-9 10zM12 14v7m-5 0h10M7 8h10',
culture:'M2 9l10-6 10 6zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
nature:'M4 20c1-5 6-8 10-11M6 17C0 5 15 7 20 3c0 13-5 18-14 14Z',
shop:'M5 8h14l2 13H3zM9 10V6a3 3 0 0 1 6 0v4',
view:'M2 18l6-9 4 5 3-4 7 10H2zM16 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
guide:'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',
plus:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5L5 19',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',arrow:'M3 12h17M13 5l7 7-7 7',share:'M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2',
go:'M21 3L3 11l8 2 2 8z',check:'M4 12l5 5L20 6',
locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2.5 5.5L8 16l2.5-5.5z',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
lock:'M5 10h14v11H5zM8 10V6a4 4 0 1 1 8 0v4M12 14v3',
tune:'M3 7h8m4 0h6M3 17h3m4 0h11M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',edit:'M15 5l4 4M4 20l5-1L22 6l-4-4L5 15z',link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-5-6l-3 3M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 5 6l3-3'
}
const I=(k,fill=false)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const btn=(a,t,c='pill',label='')=>`<button class="${c}" data-a="${e(a)}" ${label?`aria-label="${e(label)}"`:''}>${t}</button>`
const round=(a,k,label)=>btn(a,I(k),'round',label)
const logo=`<div class="brand" role="img" aria-label="Spot">${spotBrand.type}</div>`
const busyLabel=message=>`<span class="duoBusy" role="status">${spotBrand.symbol}${e(message)}</span>`
const mesh=[
['#0b1021','#e86b30','#3153a0','#641d23','#ffbe55'],['#260919','#f54725','#802048','#54142f','#ffae4f'],['#100f27','#5866c9','#233853','#522352','#ffa09b'],['#071923','#0b857f','#15263b','#774337','#fec27b'],['#170d19','#d84936','#140d24','#361054','#f79776'],['#17101d','#8853ae','#45274c','#942728','#f8ca83']]
mesh[2]=['#100f27','#5377f1','#183955','#612855','#b8edff']
mesh[4]=['#191020','#c94971','#130f27','#4730bd','#ffcdac']
mesh[5]=['#151726','#929734','#163736','#3f284e','#fdec81']
mesh.push(['#111621','#813ac1','#275884','#281849','#f7a3ff'],['#18222b','#139aad','#192939','#473485','#adffcc'])
function art(i=0,mode=''){
 const [base,a,b,c,d]=mesh[i%mesh.length],x=[76,22,93,15,68,31,53,4][i%8],y=mode==='sky'?6:[34,28,44,13,22,42,38,33][i%8]
 return `<div class="art" style="--art:radial-gradient(ellipse ${i%2?54:31}% ${i%3?21:40}% at ${x}% ${y}%,${d},transparent 95%),radial-gradient(ellipse 66% 52% at ${x+8}% ${y+6}%,${a} 9%,transparent 93%),radial-gradient(ellipse 57% 63% at ${96-x}% ${i%2?63:4}%,${b},transparent),radial-gradient(ellipse 63% 55% at ${100-x}% 44%,${c},transparent),${base}"></div><div class="wash"></div>`
}
const noise=document.createElement('canvas');noise.width=noise.height=190
const ctx=noise.getContext('2d'),img=ctx.createImageData(190,190)
for(let i=0;i<img.data.length;i+=4){img.data[i]=img.data[i+1]=img.data[i+2]=Math.random()*255;img.data[i+3]=255}
ctx.putImageData(img,0,0);document.body.style.setProperty('--noise',`url(${noise.toDataURL()})`)
const breathingRoom=()=>'<div class="orbit" aria-hidden="true"></div>'
const cities={Milan:[45.4697,9.1864],Florence:[43.7705,11.255],Tokyo:[35.6617,139.701]}
const people=[['Alex','Milan','Aperitivo, architecture and long lunches.',0],['Sofia','Tokyo','Quiet cafés, noisy records. Four years in Tokyo.',1],['Luca','Florence','I plan my walks around bakeries.',3],['Amara','Milan','Design, small galleries and the slow way home.',2],['Marco','Milan','I always take the window seat.',4]]
const avatar=(i,big=false)=>!i&&s.portrait?`<img class="avatar ${big?'big':''}" alt="Profile" src="${e(s.portrait)}">`:`<span class="avatar ${big?'big':''}" style="background:radial-gradient(ellipse at 85% 10%,${mesh[people[i][3]][4]},${mesh[people[i][3]][1]} 37%,${mesh[people[i][3]][0]})">${e(who(i)[0])}</span>`
icons.vinyl='M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 11q1-5 6-6m8 8q-1 5-6 6'
const kinds={pin:'Place',vinyl:'Vinyl',coffee:'Coffee',eat:'Food',drink:'Drinks',culture:'Art',nature:'Outdoors',shop:'Shops',view:'Views'}
const data=[
['Bar Basso','drink',45.4754,9.218,'Ask for the Sbagliato in the enormous glass. Split it with a friend.',4],
['Pinacoteca di Brera','culture',45.472,9.1881,'Cross the courtyard and look up. The upstairs arcade is my favourite part.',3],
['Caffè Fernanda','coffee',45.4722,9.1879,'Go after the gallery rush. Order an espresso and sit by the blue wall.',3],
['Parco Sempione','nature',45.473,9.177,'Enter from the castle, then take the little bridge by the pond.',4],
['Luini','eat',45.4656,9.1915,'Tomato and mozzarella panzerotto, eaten standing up. Mind the first bite.',2],
['Terrazze del Duomo','view',45.4641,9.1919,'Book the last rooftop entry and watch the marble turn pink.',3],
['Marchesi 1824','coffee',45.4658,9.18,'Take your coffee at the counter. Get a few gianduiotti for the walk.',4],
['Bar Jamaica','drink',45.4733,9.1867,'Get the table facing the street, just before the art students spill out.',4],
['10 Corso Como','shop',45.4816,9.1873,'Go through the courtyard and head up to the bookshop.',3],
['Fioraio Bianchi','eat',45.476,9.184,'An early lunch among the flowers. Ask for the window table.',2],
['Teatro alla Scala','culture',45.4675,9.1898,'Look for a lunchtime concert, then walk north into Brera.',3],
['Basilica di Sant’Ambrogio','culture',45.4626,9.1755,'Take five minutes in the cloister before you leave.',2],
['LùBar','coffee',45.4725,9.1999,'Ask for the winter garden. Start with a granita and brioche.',1],
['Villa Necchi Campiglio','culture',45.4681,9.2019,'Leave time for the garden and the little pool out back.',3],
['N’Ombra de Vin','drink',45.4738,9.1896,'Follow the steps down into the old cellar and try a local red.',4],
['Buca Mario','eat',43.7715,11.249,'Share a bistecca and ask for the roast potatoes.',2],
['Piazzale Michelangelo','view',43.7629,11.2652,'Bring a picnic and stay until the first lights come on along the Arno.',2],
['Ditta Artigianale','coffee',43.7678,11.2588,'Sit at the bar and ask which single origin is on today.',2],
['Giardino delle Rose','nature',43.7624,11.263,'Walk up through the roses for a quieter view of the rooftops.',3],
['Mercato Centrale','eat',43.7764,11.2531,'Go downstairs first. Leave room for the slow cooked beef roll.',2],
['Onibus Coffee','coffee',35.643,139.699,'Upstairs by the window, you can watch the trains pass.',1],
['Tower Records','vinyl',35.6619,139.701,'Start in the Japanese jazz section. Bring headphones for the walk home.',1],
['Nonbei Yokocho','drink',35.66,139.7014,'Come early with one friend. Some bars have only a handful of seats.',1],
['Yoyogi Park','nature',35.6715,139.695,'Walk past the first lawn and look for the musicians under the trees.',1],
['Shibuya Sky','view',35.6584,139.702,'Choose a slot just before sunset and stay for the crossing after dark.',1],
['Daikanyama T-Site','shop',35.6489,139.6995,'Browse the photography shelves and take the long way back along the river.',1]
]
const initial={city:'Milan',saved:[1,3,6,9,15,16],following:[3,4],notes:{},visited:[],extra:[],interests:[],unlocked:[],guides:[
{title:'A slow Sunday in Brera',author:3,ids:[1,2,7,9],art:1,price:0,desc:'A gallery, a long lunch and nowhere to rush off to.'},
{title:'Tokyo on vinyl',author:1,ids:[21,20,25,22],art:2,price:4,desc:'A record collector’s day, from first coffee to last train.'},
{title:'Florence at dusk',author:2,ids:[17,18,16,15],art:0,price:3,desc:'My favourite walk from the centre to the best light in town.'},
{title:'Milan after six',author:4,ids:[14,7,0],art:4,price:0,desc:'Three bars, one evening. Take a friend and make it your own.'},
{title:'A table in Milan',author:0,ids:[6,9],art:3,price:null,desc:'My favourite places to linger.'},
{title:'Firenze',author:0,ids:[15,16],art:5,price:null,desc:'Places for a long weekend.'}
],bookmarks:[0],name:'Alex',bio:people[0][2],first:true}
let s=structuredClone(initial)
// Sample recommendations stay on the map. A new member's own library starts clean.
function newMember(){
 const model=structuredClone(initial)
 model.saved=[];model.bookmarks=[];model.guides=model.guides.filter(g=>g.author)
 return model
}
try{s=JSON.parse(localStorage.getItem('spotStudy4'))||newMember()}catch{s=newMember()}
function persist(){try{localStorage.setItem('spotStudy4',JSON.stringify(s));return true}catch{toast('Storage full. Export your library before closing.');return false}}
let map,city=s.city,selected=null,filter='All',mapKind='',section='map',stack=[],page=null,pane='Places',sort='Recent',guideFilter='All',pick=[],draft,flashTimer
const place=id=>{
 id=+id
 const [name,kind,lat,lng,tip,author,town]=id<data.length?data[id]:s.extra[id-data.length]
 return {name,kind:s.meta?.[id]?.kind||kind,lat,lng,tip,author,id,city:s.meta?.[id]?.city||town||(id<15?'Milan':id<20?'Florence':'Tokyo')}
}
const all=()=>Array.from({length:data.length+s.extra.length},(_,id)=>place(id))
const who=id=>id?people[id][0]:s.name,guide=id=>s.guides[+id],count=n=>n+' '+(n===1?'place':'places')
const money=g=>g.price===null?'Private':g.price?'€'+g.price.toFixed(2):'Free'
const locked=id=>guide(id).price>0&&guide(id).author!==0&&!s.unlocked.includes(+id)
const own=()=>s.guides.map((g,i)=>g.author===0?i:-1).filter(i=>i>=0)
function toggle(a,id){const i=a.indexOf(id);if(i<0)a.unshift(id);else a.splice(i,1);persist()}
function toast(t){clearTimeout(flashTimer);$('#notice').textContent=t;flashTimer=setTimeout(()=>$('#notice').textContent='',2250)}
function closeSheet(){layers.innerHTML='';view.inert=false}
function sheet(title,body){$('#notice').textContent='';layers.innerHTML=`<div class="veil" data-a="close"></div><section role="dialog" aria-modal="true" aria-label="${e(title)}" class="sheet"><div class="handle"></div><div class="bar"><h2>${e(title)}</h2>${round('close','close','Close')}</div>${body}</section>`;view.inert=true;$('.sheet .bar button').focus({preventScroll:true})}
const header=(title,right='')=>`<div class="bar">${round('back','back','Back')}<span>${e(title)}</span>${right||'<div style="width:46px"></div>'}</div>`
function group(t,a=''){return `<div class="group spread"><h3>${e(t)}</h3>${a}</div>`}
function field(id,ph,v='',icon='search'){return `<div class="field">${I(icon)}<input autocomplete="off" aria-label="${e(ph)}" placeholder="${e(ph)}" id="${id}" value="${e(v)}"></div>`}
function tabs(list,value,a){return `<div class="switcher tabs row">${list.map(t=>btn(a+':'+t,t==='Collections'?'Lists':t,value===t?'on':'')).join('')}</div>`}
const tone=k=>({vinyl:6,coffee:0,drink:1,shop:5,culture:2,view:4,nature:3,eat:1})[k]||0
const thumb=p=>p.id!=null&&(p.id<data.length||s.samples?.[p.id]!=null)?printPhoto(photoKey(p),'thumb'):`<span class="thumb">${badge(p.kind,p.name)}</span>`
function item(id,a='detail',suffix='',sub=''){const p=place(id);return btn(a+':'+id,`${thumb(p)}<div class="grow"><h3>${e(p.name)}</h3><small>${e(sub||p.city+' · '+kinds[p.kind]+' · '+(s.imported?.[p.id]?'Google Maps':s.external?.[p.id]?'OpenStreetMap':who(p.author)))}</small></div>${suffix||I('next')}`,'item')}
function person(i){return `<div class="item">${btn('user:'+i,avatar(i)+`<div class="grow"><h3>${e(who(i))}</h3><small>${people[i][1]}</small></div>`,'grow row')}${btn('follow:'+i,s.following.includes(i)?'Following':'Follow',s.following.includes(i)?'pill':'white')}</div>`}
const labels={
 Milan:[['Brera',45.4707,9.183],['Duomo',45.463,9.1865],['Sempione',45.4747,9.175],['San Babila',45.4664,9.198],['Moscova',45.4784,9.181],['Porta Nuova',45.4808,9.194],['Cadorna',45.4681,9.176],['Guastalla',45.459,9.2],['Ticinese',45.456,9.178],['Porta Venezia',45.4759,9.203],['Isola',45.489,9.19],['Navigli',45.449,9.172]],
 Florence:[['Santa Croce',43.769,11.263],['Duomo',43.7732,11.254],['San Lorenzo',43.778,11.251],['Oltrarno',43.765,11.247],['San Niccolò',43.765,11.265],['Santa Maria Novella',43.774,11.24],['Arno',43.768,11.246]],
 Tokyo:[['Shibuya',35.6593,139.695],['Harajuku',35.668,139.704],['Aoyama',35.665,139.713],['Yoyogi',35.674,139.689],['Daikanyama',35.649,139.705],['Ebisu',35.646,139.71],['Shinsen',35.655,139.69]]
}
const Cartography=L.GridLayer.extend({createTile(coords){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 let a=canvas.getContext('2d'),n=2**(coords.z-13),x=Math.floor(coords.x/n),y=Math.floor(coords.y/n),paths=ATLAS.tiles[x+'-'+y]
 a.fillStyle='#e7e6e5';a.fillRect(0,0,512,512)
 if(!paths)return canvas
 a.translate(-512*(coords.x%n),-512*(coords.y%n));a.scale(n/8,n/8)
 a.lineJoin=a.lineCap='round'
 function draw(key,color,width=0){
  if(!paths[key])return
  const p=new Path2D(paths[key])
  if(width){a.strokeStyle=color;a.lineWidth=width*16/n;a.stroke(p)}
  else{a.fillStyle=color;a.fill(p,'evenodd')}
 }
 draw('landuse','#dedde0');draw('building','#dbdadd');draw('landcover','#afd8c3');draw('park','#badfc7');draw('water','#9ccbe7');draw('waterway','#9ccbe7',3);draw('rail','#c6c6ca',1.2)
 const scale=1+(coords.z-14)*.23
 draw('path','#f8f7f5',1*scale);draw('road','#fff',2.4*scale);draw('medium','#fff',3.3*scale);draw('major','#d7d2c9',6*scale);draw('major','#fffdf8',5*scale)
 return canvas
}})
let position,layer,guideMap=null
const mapSpots=()=>all().filter(p=>llOK(p.lat,p.lng)&&(!s.external?.[p.id]||p.id===selected||s.saved.includes(p.id)||showOnly!==null||guideMap!==null)&&(showOnly===null||showOnly.includes(p.id))&&(!mapKind||p.kind===mapKind)&&(guideMap!==null?guide(guideMap).ids.includes(p.id):filter==='Saved'?s.saved.includes(p.id):filter==='Friends'?s.following.includes(p.author):filter==='For you'?s.interests.includes(p.kind):true))
const mapFilters=()=>guideMap!==null?btn('endGuide',e(guide(guideMap).title)+I('close'),'pill on')+Array.from(new Set(guide(guideMap).ids.map(i=>place(i).city))).filter(c=>c!==city).map(c=>btn('nextCity:'+c,e(c),'pill')).join(''):showOnly!==null?btn('resetfilters',e(askTerm.slice(0,27))+I('close'),'pill on'):btn('filters',I('tune')+(mapKind?kinds[mapKind]:filter==='All'?'Filter':filter==='Friends'?'Following':filter),'pill '+(mapKind||filter!=='All'?'on':''))

function mapHTML(){return `<div class="scene mapWrap"><div id="map"></div>
<div class="mapTop"><div class="spread">${btn('city',spotBrand.symbol+'<span id="cityName">'+e(city)+'</span>'+I('down'),'city')}<div id="filters">${mapFilters()}</div></div></div>
<div class="ribbon" aria-label="Places on this map"></div><div class="setup">${btn('ask',spotBrand.symbol+' Ask Spot','askPill')}${btn('askFriend',I('share'),'round liquid','Ask a friend')}</div>
<div class="mapCtrl">${round('list','list','Places in view')}${round('locate','go','My location')}</div>
<div id="peeks"></div>${nav('map')}${btn('credits','ⓘ','information','Map credits')}<div class="credit"><a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a></div></div>`
}
function setupMap(){
 map=L.map('map',{trackResize:false,attributionControl:false,zoomControl:false,minZoom:2,maxZoom:20,maxBounds:[[-85,-180],[85,180]],zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView(position?.c||cities[city],position?.z||(spotToken?15:14))
 worldwide(map);map.on('moveend',labelCity);labelCity()
 const host=map
 let idle
 host.on('moveend explore labelchange',()=>{
   clearTimeout(idle);$('.emptyArea')?.remove()
   if(selected!==null||guideMap!==null||showOnly!==null||filter==='All'&&!mapKind)return
   idle=setTimeout(()=>{
    if(host!==map||!$('nav')?.offsetWidth||host.suggestions?.length||mapSpots().some(p=>host.getBounds().contains(p)))return
    $('#peeks').insertAdjacentHTML('beforeend',btn('resetfilters','No matches here · Clear filters','emptyArea pill liquid'))
   },1500)
 })
 host.on('unload',()=>clearTimeout(idle))
 layer=L.layerGroup().addTo(map)
 exploreArea(map)
 map.on('moveend',drawPins);map.on('click',()=>select(null));map.on('moveend',()=>{if(host===map)position={c:host.getCenter(),z:host.getZoom()}})
 drawPins()
}
function drawPins(ev){
 if(!map||(ev?.target&&ev.target!==map))return
 layer.clearLayers();map.fire("explore")
 const colors={pin:"#343547",vinyl:"#5240a7",eat:'#d74a32',drink:'#863956',nature:'#28775e',view:'#c95838',culture:'#5456a3',shop:'#89538b',coffee:'#ad5a27'}
 const clusters=[]
 const extent=map.getBounds().pad(.15)
 for(const p of mapSpots().sort((a,b)=>Number(b.id===selected)-Number(a.id===selected))){
  if(!extent.contains(p))continue
  const pt=map.project([p.lat,p.lng])
  const group=clusters.find(g=>g.pt.distanceTo(pt)<49)
  if(group) group.members.push(p)
  else clusters.push({pt,members:[p]})
 }
 clusters.forEach(({members})=>{
 const p=members[0]
 if(members.length>1&&p.id!==selected){
   const saves=members.filter(n=>s.saved.includes(n.id)).length
   const icon=L.divIcon({className:'marker',iconSize:[40,40],iconAnchor:[20,40],html:'<span class="pin cluster"><b>'+members.length+'</b>'+(saves?'<span class="tick">'+I('check')+'</span>':'')+'</span>'})
   const marker=L.marker([p.lat,p.lng],{icon,title:count(members.length)}).addTo(layer)
   marker.getElement().setAttribute('aria-label',count(members.length)+(saves?', '+saves+' saved':''))
   if(map.getZoom()<11)marker.getElement().dataset.name=p.city
   marker.on('click',()=>sheet(count(members.length)+' here',members.map(n=>item(n.id,'pin')).join('')+btn('zoom:'+p.id,'Zoom in','primary')))
   return
 }

 const saved=s.saved.includes(p.id),topPick=saved&&highlighted(p.id),coord=[p.lat,p.lng]
 const icon=L.divIcon({className:(selected===p.id?'chosen ':'')+'marker',iconSize:[40,40],iconAnchor:[20,40],html:`<span class="pin ${saved?'saved':''}" style="--ink:${colors[p.kind]}">${badge(p.kind,p.name)}${saved?`<span class="tick${topPick?' topPick':''}">${topPick?spotBrand.symbol:I('check')}</span>`:''}</span>`})
 let marker=L.marker(coord,{icon,title:p.name,zIndexOffset:selected===p.id?500:0}).addTo(layer).on('click',()=>select(p.id,true))
 marker.getElement().dataset.name=p.name;marker.getElement().setAttribute('aria-label',p.name+', '+kinds[p.kind]+(topPick?', Spotlight':saved?', saved':''))
 })
 $('#filters').innerHTML=mapFilters()
 const p=selected!==null?place(selected):null
 const gt=guideMap!==null&&p?guide(guideMap).tips?.[p.id]:null
 $('#peeks').innerHTML=p?`<div class="peek"><div class="spread"><div><small>${kinds[p.kind]} · ${!gt&&s.imported?.[p.id]?'Google Maps':!gt&&s.external?.[p.id]?'OpenStreetMap':e(who(gt?guide(guideMap).author:p.author))+'’s tip'}</small><h3>${e(p.name)}</h3></div>${round('dismiss','close','Dismiss place')}</div><p>${e(gt||s.meta?.[p.id]?.tip||s.meta?.[p.id]?.received?.at(-1)?.tip||p.tip)}</p><div class="row">${btn('detail:'+p.id,'View spot '+I('arrow'),'primary grow ink')}${saveButtons(p.id,true)}</div></div>`:''
 updateRibbon()
 const head=$('.peek .spread'),key=p&&s.photos?.[p.id]?.[0]
 if(head&&!key&&(p.id<data.length||s.samples?.[p.id]!=null))head.insertAdjacentHTML('afterbegin',printPhoto(photoKey(p),'thumb'))
 if(head&&key)photoOp('get',key).then(url=>{if(url&&head.isConnected){const img=new Image();img.src=url;img.alt='Spot photo';head.prepend(img)}}).catch(()=>{})
 $('.mapCtrl').hidden=!!p;$('.mapCtrl').style.display=p?'none':'flex'
}
function select(id,pan=false){
 selected=id;drawPins()
 if(pan&&id!==null){const p=place(id),pt=map.project([p.lat,p.lng]);map.panTo(map.unproject(pt.add([0,44])))}
}
function switchCity(c){showOnly=null;city=s.city=c;position=null;filter='All';mapKind='';selected=null;guideMap=null;persist()}
function showMap(id=null,gid=null,town=null){
 if(id!==null){let p=place(id);if(!llOK(p.lat,p.lng))return editSpot(id);switchCity(registerTown(p.city,p.lat,p.lng)||city);position={c:[p.lat-.0016,p.lng],z:15}}
 const plotted=gid===null?[]:guide(gid).ids.map(place).filter(p=>llOK(p.lat,p.lng)&&(!town||town===p.city))
 if(gid!==null){if(!plotted.length)return toast('Add a location to see these places on the map');const p=plotted[0];switchCity(registerTown(p.city,p.lat,p.lng)||city);guideMap=gid}
 selected=id;stack=[];go('map',null,true)
 if(gid!==null)map.fitBounds(plotted.map(p=>[p.lat,p.lng]),{paddingTopLeft:[32,170],paddingBottomRight:[50,191],maxZoom:16,animate:false})
}
const nav=active=>`<nav aria-label="Main"><div class="railLogo">${logo}</div><div class="dock">${[['discover','compass','Explore'],['search','search','Search'],['map','map','Map'],['library','save','My Spots'],['profile','user','Profile']].map(([a,k,t])=>btn(a,I(k)+t,active===a?'on':'' )).join('')}</div>${btn('create',I('plus'),'fab','Add to Spot')}</nav>`
function scene(content,i=2,active='',mode='sky'){return `<div class="scene">${art(i,mode)}<div class="scroll">${content}</div>${active?nav(active):''}</div>`}
function card(id){
 const g=guide(id)
 const location=g.trip?dateLabel(g.trip.start)+' – '+dateLabel(g.trip.end):place(g.ids[0]).city
 const meta=[location,count(g.ids.length),g.author?who(g.author):''].filter(Boolean).map(e).join(' · ')
 return btn('guide:'+id,`${printPhoto(guidePhoto(g),'listThumb')}<span class="grow"><b>${e(g.title)}</b><small>${meta}</small></span><span class="listPrice">${g.price===null?I('lock'):''}${money(g)}</span>${I('next')}`,'listRow')
}
function detail(id){
 const p=place(id),saved=s.saved.includes(id),m=s.meta?.[id]||{}
 const related=s.guides.flatMap((g,i)=>g.ids.includes(id)&&(!locked(i)||g.ids[0]===id)?[i]:[])
 const photo=p.id<data.length||s.samples?.[p.id]!=null
 const credit=s.imported?.[id]?'Google Maps':s.external?.[id]?'OpenStreetMap':m.received?.length&&!p.author?'Shared with you':''
 const author=credit?`<small>${credit}</small>`:btn(p.author?'user:'+p.author:'profile',avatar(p.author)+`<span>${e(who(p.author))}’s tip</span>`,'tipAuthor','View author')
 const star=p.author?btn('thank:'+id,I('star',!!m.star)+(m.star?' Starred':' Star tip'),'tipStar'+(m.star?' active':'')):''
 const tip=p.tip&&(p.author||(!credit&&!m.tip))?`<p>${e(p.tip)}</p>`:''
 const note=saved?btn('note:'+id,`${I('lock')}<span class="grow">Private note${s.notes[id]?'<small>'+e(s.notes[id])+'</small>':''}</span>${I('edit')}`,'noteRow','Edit private note'):''
 return scene(`${header(p.city,round('sharePlace:'+id,'share','Share place'))}
 <div class="placeBody">
 <section class="placeSummary">
 <div class="photoLead ${photo?'withPhoto':''}">${photo?printPhoto(photoKey(p),'featurePhoto'):''}
 <span>${I(p.kind)}${e(kinds[p.kind])}</span>${btn('photos:'+id,I('plus')+' Photos','addPhoto','Add photos')}</div>
 <div id="pictures" class="rail"></div>
 <h1>${e(p.name)}</h1>
 <div class="visitBar">${saveButtons(id)}${round('pin:'+id,'pin',llOK(p.lat,p.lng)?'Show on map':'Set map location')}</div>
 </section>
 <section class="placeInfo">
 ${tip||star?`<div class="tipBox"><div class="spread">${author}${star}</div>${tip}</div>`:credit?'<small>'+credit+'</small>':''}
 ${spotControls(p)}
 <a class="directions" target="_blank" rel="noopener" href="${e(directions(p))}">${I('go')} Open directions</a>
 ${note}
 ${related.length?group('In these lists')+related.map(card).join(''):''}
 </section></div>`,tone(p.kind),'','cover')
}
function guideItem(g,id){
 const p=place(id),index=s.guides.indexOf(g),mine=!g.author
 const note=g.tips?.[id]??(mine?s.meta?.[id]?.tip:'')
 const meta=[g.route?.times[id],kinds[p.kind],p.city].filter(Boolean).join(' · ')
 const edit=round('guideTip:'+index+':'+id,'edit',(note?'Edit':'Add')+' tip for '+p.name)
 const save=round('save:'+id,s.saved.includes(id)?'check':'save',(s.saved.includes(id)?'Saved · ':'Save ')+p.name)
 return `<article class="listEntry" data-part="stop-${id}">${btn('detail:'+id,thumb(p)+'<span class="grow"><b>'+e(p.name)+'</b><small>'+e(meta)+'</small></span>','item')}${mine?edit:save}${note?'<p>'+e(note)+'</p>':''}</article>`
}
function filterCollection(q){
 const g=guide(page[1])
 const ids=g.ids.filter(i=>match(place(i),q)||g.tips?.[i]?.toLowerCase().includes(q.toLowerCase()))
 reconcile($('#withinItems'),htmlPart(ids.map(i=>guideItem(g,i)).join('')||'<p class="topspace">No matching places</p>'))
}
function guidePage(id){
 const g=guide(id)
 if(g.trip)return tripPage(id)
 const pay=locked(id),mine=g.author===0
 const manage=mine?btn('editGuide:'+id,I('edit')+' Edit','pill','Edit list'):btn('bookmark:'+id,I('save',s.bookmarks.includes(id))+(s.bookmarks.includes(id)?' Saved':' Save'),'pill','Save guide')
 return scene(`${header(mine?'Your list':'List',round('shareGuide:'+id,'share','Share list'))}
 <div class="collectionBody"><section class="listOverview">
 <div class="listIntro">${printPhoto(guidePhoto(g),'listThumb')}<div class="grow"><h1>${e(g.title)}</h1>
 <small>${[count(g.ids.length),money(g),g.route?.duration].filter(Boolean).map(e).join(' · ')}</small>
 ${mine?'':btn('user:'+g.author,avatar(g.author)+e(who(g.author))+I('next'),'tipAuthor','View curator')}</div></div>
 ${g.desc?'<p class="listDescription">'+e(g.desc)+'</p>':''}
 ${pay?'':`<div class="listActions">${btn('guideMap:'+id,I('map')+' Map','white','View on map')}${manage}${mine?btn('publish:'+id,g.price===null?'Publish':'Manage','pill'):''}</div>`}
 </section>
 ${pay?`<section class="sampleBox"><small>Free sample</small><h3>${e(place(g.ids[0]).name)}</h3><p>${e(g.tips?.[g.ids[0]]||place(g.ids[0]).tip)}</p>${btn('unlock:'+id,I('lock')+' Unlock guide · '+money(g),'primary')}<p class="mini">Includes all ${g.ids.length} places, tips and map access. Simulated purchase.</p></section>`:
 `<section class="listContents"><div class="listSearch">${field('within','Search this list',screenState.get('guide:'+id)?.within||'')}</div><div id="withinItems">${g.ids.map(p=>guideItem(g,p)).join('')}</div></section>`}
 </div>`,g.art,'','cover')
}

function profile(i=0){
 const lists=s.guides.flatMap((g,id)=>g.author===i&&!g.trip?[id]:[])
 const bio=i?people[i][2]:s.bio
 const name=`<h1>${e(who(i))}</h1>`
 const stat=(action,n,label)=>btn(action,`<strong>${n}</strong> ${label}`,'')
 const heading=i?`<div class="bar personRow">${round('back','back','Back')}${avatar(i)}
   <div class="grow">${name}<small>Curator · ${e(people[i][1])}</small></div>
   ${btn('follow:'+i,s.following.includes(i)?'Following':'Follow','white')}</div>`:
  `<div class="bar">${logo}${round('settings','tune','Settings')}</div>
   <div class="personRow selfRow">${avatar(i)}
    <div class="grow">${name}<div class="statRow">${stat('myPlaces',s.saved.length,'Saved')}${stat('myLists',lists.length,'Lists')}${stat('following',s.following.length,'Following')}</div></div>
   </div>`
 const actions=i?'':`<div class="profileTools">${btn('editProfile','Edit profile')+btn('mapOptions',I('map')+' Map style')+btn('invite',I('share')+' Invite a friend')}</div>`
 const recent=i?[]:s.saved.filter(id=>!highlighted(id)).slice(0,3)
 const privateSaves=recent.length?`<section class="mineRecent">${group('Recent saves',btn('myPlaces','View all '+I('next'),'ghost'))}<small class="privateNote">Only you can see these</small>${recent.map(id=>{
  const p=place(id)
  return item(id,'detail',I('next'),[p.city,kinds[p.kind],statusText(id)].join(' · '))
 }).join('')}</section>`:''
 const collections=i&&!lists.length?'':group(i?'Lists':'Your lists',i?'':btn('newGuide',I('plus')+' Create',''))+`<div class="column">${lists.map(card).join('')}</div>`
 return scene(heading+(bio?`<p class="personBio">${e(bio)}</p>`:'')+actions+recommendations(i)+privateSaves+collections,people[i][3],i?'':'profile')
}


let deckIndex=0,editId=null,addPoint=null,searchText='',beforeMap
const guidePool=()=>s.guides.map((g,id)=>({g,id})).filter(({g})=>g.price!==null&&(guideFilter==='All'||guideFilter==='Partners'&&g.author>=5||guideFilter==='Free'&&!g.price||guideFilter==='Paid'&&g.price||guideFilter==='Following'&&s.following.includes(g.author))).sort((a,b)=>Number(place(b.g.ids[0]).city===city)-Number(place(a.g.ids[0]).city===city))
function discover(){
 const pool=guidePool();deckIndex=(deckIndex+pool.length)%pool.length||0
 let g=pool[deckIndex]?.g,id=pool[deckIndex]?.id
 return `<div class="scene">${art(g?(g.art+4)%mesh.length:3)}<div class="hero"><div class="bar">${logo}<div class="row">${round('search','search','Search Spot')}${round('studio','guide','Creator studio')}</div></div><h1>Curated lists</h1>
 <div class="rail">${['All','Partners','Following','Free','Paid'].map(t=>btn('filterGuide:'+t,t==='All'?'All lists':t,'pill '+(guideFilter===t?'on':''))).join('')}</div>
 ${g?`<div class="stage"><div class="deck" id="deck">${photoCover(guidePhoto(g))}<div class="spread"><span class="tag">${I('pin')}${e(place(g.ids[0]).city)} · ${count(g.ids.length)}</span>${btn('bookmark:'+id,I('save',s.bookmarks.includes(id)),'round','Save guide')}</div>
 ${breathingRoom()}<div class="eyebrow">By ${e(who(g.author))} · ${money(g)}</div><h2>${e(g.title)}</h2><p class="tip">${e(g.desc)}</p><div class="herofoot">${btn('guide:'+id,(locked(id)?'Preview guide':'Open guide')+I('arrow'),'white')}${btn('user:'+g.author,avatar(g.author),'','View curator')}</div></div></div><div class="pager">${btn('prev',I('back'),'','Previous guide')}${pool.map((_,i)=>`<i class="${i===deckIndex?'done':''}"></i>`).join('')}${btn('next',I('next'),'','Next guide')}</div>`:`<div class="tile stack"><p>Follow a curator to see their guides here.</p>${btn('following','Find people','white')}</div>`}</div>${nav('discover')}</div>`
}
const match=(p,q)=>[p.name,p.tip,p.city,who(p.author),kinds[p.kind],s.notes[p.id],s.meta?.[p.id]?.tip,s.meta?.[p.id]?.tags,...(s.meta?.[p.id]?.received||[]).flatMap(r=>[r.from,r.tip])].some(x=>x?.toLowerCase().includes(q.trim().toLowerCase()))
function results(q){
 const p=all().filter(p=>match(p,q)).sort((a,b)=>Number(b.city===city)-Number(a.city===city))
 const gs=s.guides.map((g,i)=>[g,i]).filter(([g])=>[g.title,g.desc,g.trip?.dest||place(g.ids[0])?.city].join(' ').toLowerCase().includes(q.toLowerCase()))
 const users=[1,2,3,4,5,6].filter(i=>who(i).toLowerCase().includes(q.toLowerCase().replace(/^@/,'')))
 return webLookup(q)+((p.length?group('Places')+p.slice(0,q?35:4).map(p=>item(p.id)).join(''):'')+(gs.length?group('Lists')+`<div class="stack">${gs.slice(0,q?12:2).map(([,id])=>card(id)).join('')}</div>`:'')+(users.length?group('People')+users.map(person).join(''):'')||`<p class="topspace">No matches yet.</p>${btn('add','Add a place','white topspace')}`)
}
function search(){return scene(`${header('Search')}<div class="topspace listSearch">${field('query','Places, people, lists or tips',searchText)}</div><div id="results">${results(searchText)}</div>`,2,'search')}
function go(k,id=null,replace=false){closeSheet();if(['profile','library','discover'].includes(k)){stack=[];replace=true}$('#notice').textContent='';if(!replace&&page)stack.push([...page,$('.scroll')?.scrollTop||0]);page=[k,id];redraw()}
function update(){persist();closeSheet();if(map)drawPins();else redraw(true)}
function savePlace(id){
 if(!s.saved.includes(id)){s.saved.unshift(id);metadata(id).status='want';persist();if(map)drawPins();else redraw(true)}
 sheet('Saved privately',`<div class="stack">${item(id,'detail',I('check'))}<p class="mini">Your notes stay private, even when you share a collection.</p>
 ${btn('note:'+id,I('edit')+' Add a private note','pill')}${btn('editSpot:'+id,'Edit spot & tip','pill')}${group('Add to a collection')}${own().filter(i=>!guide(i).trip).map(i=>{let g=guide(i);return btn('collect:'+i+':'+id,`<div class="grow">${e(g.title)}<small>${money(g)} · ${count(g.ids.length)}</small></div>`+I(g.ids.includes(id)?'check':'plus'),'item')}).join('')}
 ${btn('newGuide:'+id,I('plus')+' New list','pill')}${btn('close','Done','primary')}${btn('unsave:'+id,'Remove from saved places','ghost')}</div>`)
}
function note(id){sheet('Private note',`<div class="stack"><p>${e(place(id).name)}</p><div class="field"><textarea id="note" aria-label="Private note" placeholder="What should you remember?" maxlength="300">${e(s.notes[id])}</textarea></div>${btn('noteDone:'+id,'Save note','primary')}</div>`)}
function tipForm(id,pid){
 let g=guide(id)
 sheet('Your guide tip', '<div class="stack"><h3>'+e(place(pid).name)+'</h3><div class="field"><textarea id="ownTip" aria-label="Tip for readers" maxlength="1600" placeholder="When should they go? What should they ask for? What would you skip?">'+e(g.tips?.[pid]??s.meta?.[pid]?.tip)+'</textarea></div><p class="mini">Only for this collection. Your private notes stay separate.</p>'+btn('tipDone:'+id+':'+pid,'Save guide tip','primary')+'</div>')
}
function guideForm(id=null,pid=null){
 editId=id
 draft=id===null?{ids:pid===null?[]:[pid],title:'',desc:'',art:0,price:null,author:0}:structuredClone(guide(id))
 sheet(id===null?'New list':'Edit list',`<div class="stack">
 ${field('gtitle','List name',draft.title,'layers')}<div class="field"><textarea aria-label="Guide description" id="gdesc" placeholder="What makes these places special?" maxlength="1200">${e(draft.desc)}</textarea></div>
 ${coverPicker()}
 <div class="spread"><span id="picked">${count(draft.ids.length)} selected</span>${btn('selectAll','Select saved','ghost')}</div>
 <div style="max-height:27dvh;overflow:auto" class="listChooser" id="chooser">${choices()}</div>
 <p class="mini">${draft.price===null?'Private until you choose to share or publish.':'Edits will update your published demo guide.'} Private notes are excluded.</p>
 ${btn('guideDone',id===null?'Create list':'Save changes','primary')}</div>`)
}
const choices=()=>Array.from(new Set([...s.saved,...draft.ids])).filter(i=>!draft.town||place(i).city===draft.town).map(i=>item(i,'choose',I(draft.ids.includes(i)?'check':'plus'))).join('')||'<p>Save a place on the map first.</p>'
function publish(id){
 const g=guide(id)
 sheet('Publish your guide',`<div class="stack">${card(id)}<p class="mini">Set a one-time price or make the whole guide free.</p>
 <label for="sample">Free sample for a paid guide</label>
 <div class="field"><select id="sample">${g.ids.map(i=>'<option value="'+i+'">'+e(place(i).name)+'</option>').join('')}</select></div>
 <p class="mini" id="sampleTip">${e(g.tips?.[g.ids[0]]||'Place name and location only')}</p>
 <label for="price">Price in euros · 0 for free</label>${field('price','0',g.price??0,'guide')}
 <p class="mini">Preview only. No real sales or payments. Your private notes stay hidden.</p>
 ${btn('published:'+id,'Publish in demo','primary')}${g.price!==null?btn('unpublish:'+id,'Make private','ghost'):''}</div>`)
 $('#price').inputMode='decimal'
 $('#sample').onchange=()=>$('#sampleTip').textContent=g.tips?.[$('#sample').value]||'Place name and location only'
}
function share(id,isGuide){
 const g=isGuide?guide(id):null,p=!g?place(id):null
 let text=g?`${g.title} · by ${who(g.author)}\n${g.desc}\n\n`:''
 const ids=g?(g.price>0?g.ids.slice(0,1):g.ids):[id]
 text+=ids.map(i=>{const p=place(i);return `${g?.trip?dateLabel(g.trip.days[i])+' · ':''}${p.name} · ${p.city}\n${g?.tips?.[i]||(g?.author===0?'':p.tip)}\n${directions(p)}`}).join('\n\n')
 if(g?.price>0)text+=`\n\nPreview · ${count(g.ids.length)} in the full guide · ${money(g)}`
 sheet('Share a copy',`<div class="stack"><p class="mini">Anyone who receives this copy can forward it. ${g?.price>0?'Only the first tip is included. ':''}Photos and private notes stay on your device.</p><div class="field"><textarea id="shareCopy" aria-label="Message" style="height:30dvh" readonly>${e(text)}</textarea></div>${btn('copy','Copy message','primary')}${g?btn('export:'+id,I('share')+' Save shareable list (.html)','pill'):''}${navigator.share?btn('send',I('share')+' Share…','pill'):''}</div>`)
}
let addKind="coffee"
function add(){
 addKind=draftPlace.kind||"coffee"
 const ll=addPoint||map?.getCenter()||position?.c||L.latLng(cities[city])
 addPoint=L.latLng(ll)
 sheet('Add a spot',`<div class="stack"><p>Where in ${e(viewName())}?</p><p class="mini">The pin starts at the map centre. Move it to the exact place before saving.</p>
 ${btn('movePin',I('pin')+' Adjust pin on map','pill')}${field('spotName','Name of the place',draftPlace.name,'pin')}
 <div class="rail">${Object.entries(kinds).map(([k,t])=>btn('kind:'+k,I(k)+t,'pill '+(k===addKind?'on':''))).join('')}</div>
 <div class="field"><textarea id="spotTip" aria-label="Recommendation" placeholder="What would you tell a friend?" maxlength="280">${e(draftPlace.tip)}</textarea></div>${gallery('new')}${spotlightChoice(draftPlace.spotlight)}<p class="mini">Only Spotlight picks appear on your profile.</p>${btn('addDone','Save to my map','primary')}</div>`)
}
let draftPlace={}
function dropPin(){
 if(map)select(null);showMap()
 $('.mapTop').innerHTML=`<div class="row">${btn('cancelPin','Cancel','pill')}${btn('usePin','Use this point','pill on')}</div>`
 $('nav').style.display='none'
 $('#peeks').innerHTML=`<div style="position:absolute;z-index:4;top:50%;left:50%;transform:translate(-50%,-100%);pointer-events:none"><div class="pin saved">${I('plus')}</div></div><div class="peek" style="text-align:center;pointer-events:none">Move the map under the pin</div>`
 layer.clearLayers();map.off('click');map.off('moveend',drawPins);$('.setup')?.remove();$('.mapCtrl').style.display='none'
}
function list(){
 sheet('Places in view',`<div class="stack">${guideMap!==null||showOnly!==null?'':quickKinds()}${btn('ask',spotBrand.symbol+' Ask Spot','pill askPill')}${btn('search',I('search')+' Search all spots, guides and people','pill')}<div>${mapSpots().filter(p=>map.getBounds().contains([p.lat,p.lng])).map(p=>item(p.id,'pin')).join('')+(map.suggestions||[]).map((p,i)=>btn('nearby:'+i,thumb(p)+'<div class="grow">'+e(p.name)+'<small>OpenStreetMap</small></div>'+I('pin'),'item')).join('')||btn('ask','Search this area','pill')}</div></div>`)
}
function settings(){sheet('Preferences',`<div class="stack">${btn('mapOptions','Map style','pill')+btn('taste','Change interests','pill')}${btn('import','Import Google Maps lists','pill')}${btn('credits','Map credits','pill')}${btn('firstSuggestions','Find more places','pill')}<p class="mini">Spot design prototype. Places, tips and profiles are examples. Map browsing and nearby search use online services. Three city centres have offline map previews. Photos stay local and are excluded from shared copies. Changes stay in this browser.</p>${btn('reset','Reset demo data','ghost')}</div>`)}


function act(action,el){
 const [a,t,u]=action.split(':'),id=Number(t),pid=Number(u)
 switch(a){
 case 'browse':return s.onboarded&&s.portrait&&tasteKeys().length>=3?showMap():requireProfile()
 case 'ribbon':return select(id,true)
 case 'myLists':resetLibrary();pane='Collections';return go('library')
 case 'invite':return inviteFriend()
 case 'market':guideFilter='All';deckIndex=0;return go('market')
 case 'askFriend':return requestPicks()
 case 'answer':return startSelection()
 case 'answerTown':return fromSaved(el.dataset.town)
 case 'close':return closeSheet()
 case 'authBack':return previousEntry()
 case 'requestCode':case 'verify':return verifyAction(a,el)
 case 'fillCode':$('#verify').value=demo;return
 case 'nearMe':return starterLocation()
 case 'portrait':return choosePortrait()
 case 'profileNext':return startProfile()
 case 'coverPhoto':draft.image=t;document.querySelectorAll('.covers button').forEach(n=>n.setAttribute('aria-pressed',n===el));return
 case 'aiChoice':return aiChoice()
 case 'studio':return partnerDesk()
 case 'planTrip':return tripForm()
 case 'tripFrom':if(!locked(id))return tripForm(id);return
 case 'planWith':return tripForm(null,id)
 case 'toTrip':return tripChooser(id)
 case 'tripStops':return tripSuggestions(id)
 case 'schedule':return schedule(id,pid)
 case 'dayDone':case 'unplan':return planStop(id,pid,a==='unplan')
 case 'back':return back()
 case 'taste':creating=false;pick=[...tasteKeys()];return go('taste')
 case 'dismissOffer':return $('.firstOffer')?.remove()
 case 'bring':$('.firstOffer')?.remove();return firstLibrary()
 case 'firstPin':return toggleFirst(id,el)
 case 'startMap':return buildMap()
 case 'tasteToggle':if(pick.includes(t))pick=pick.filter(x=>x!==t);else pick.push(t);el.setAttribute('aria-pressed',pick.includes(t));return updateInterests()
 case 'startCity':return chooseCity()
 case 'finish':
   if(pick.length<3)return toast('Pick at least three interests')
   if(creating)return startPicks()
   s.tastes=[...pick];s.interests=[...new Set(pick.map(k=>catalog[k][1]))];persist()
   return back()
 case 'map':if(map)return list();return showMap()
 case 'list':return list()
 case 'dismiss':return select(null)
 case 'center':select(null);return map.setView(cities[city],14)
 case 'zoom':{let p=place(id);closeSheet();map.setView([p.lat,p.lng],Math.min(17,map.getZoom()+2));return}
 case 'pin':return showMap(id)
 case 'city':return chooseCity()
 case 'town':return fly(cityOptions[id])
 case 'cityLookup':return cityLookup()
 case 'jump':return jumpTown(id)
 case 'ask':return ask()
 case 'suggest':return ask(t,true)
 case 'pickOne':return pickOne()
 case 'resultsMap':return hit()
 case 'result':return hit(id)
 case 'nearby':if(map.suggestions[id]){closeSheet();select(record(map.suggestions[id]),true)}return
 case 'locate':return locateUser()
 case 'export':return exportList(id)
 case 'photos':return choosePhotos(t)
 case 'removePhoto':return removePhoto(t,u)
 case 'enlarge':return enlarge(t,u)
 case 'citySet':switchCity(t);return showMap()
 case 'listKind':mapKind=t;select(null);return list()
 case 'filter':closeSheet();filter=t;if(t==='All')mapKind='';return select(null)
 case 'filters':return sheet('Show on map',`<div class="choices">${['All','Saved','Friends',...(s.interests.length?['For you']:[])].map(k=>btn('filter:'+k,k==='Friends'?'Following':k,'pill '+(filter===k?'on':''))).join('')}</div>${group('Category')}<div class="choices">${[['','All kinds'],...Object.entries(kinds).filter(([k])=>k!=='pin'||s.imported)].map(([k,v])=>btn('mapKind:'+k,(k?badge(k):'')+v,'pill '+(k===mapKind?'on':''))).join('')}</div>${btn('resetfilters','Reset filters','ghost topspace')}`)
 case 'mapKind':showOnly=null;guideMap=null;mapKind=t;closeSheet();return select(null)
 case 'endGuide':case 'resetfilters':showOnly=null;filter='All';mapKind='';guideMap=null;closeSheet();return select(null)
 case 'search':if(page[0]==='search')return $('#query').focus();return go('search')
 case 'detail':case 'user':case 'guide':return go(a,id)
 case 'profile':return go('profile')
 case 'library':if(page[0]!=='library')go('library');return
 case 'myPlaces':return openLibrary()
 case 'followingPicks':return go('followingPicks')
 case 'following':resetLibrary();pane='Following';return go('library')
 case 'pane':pane=t;return redraw()
 case 'sort':return sheet('Sort or filter', ['Recent','City','Name','Visited'].map(n=>btn('sortBy:'+n,n+(sort===n?' ✓':''),'item')).join(''))
 case 'sortBy':sort=t;return update()
 case 'save':return savePlace(id)
 case 'unsave':s.saved=s.saved.filter(i=>i!==id);s.visited=s.visited.filter(i=>i!==id);if(s.meta?.[id]){delete s.meta[id].status;delete s.meta[id].spotlight}update();return toast('Removed from saved · Collections unchanged')
 case 'note':return note(id)
 case 'noteDone':s.notes[id]=$('#note').value.trim();update();return toast('Private note saved')
 case 'collect':{
  const g=guide(id)
  if(g.ids.length===1&&g.ids.includes(pid))return toast('Keep at least one place')
  if(g.price!==null)return sheet('Published guide',`<p>Review your changes in the guide editor.</p>${btn('editGuide:'+id,'Edit guide','primary')}`)
  toggle(g.ids,pid);return savePlace(pid)}
 case 'visited':return setStatus(id,s.visited.includes(id)?'want':'been')
 case 'discover':if(page[0]==='discover')return;guideFilter='All';deckIndex=0;return go('discover')
 case 'filterGuide':guideFilter=t;deckIndex=0;return redraw()
 case 'next':case 'prev':return flip(a==='next'?1:-1)
 case 'follow':toggle(s.following,id);update();return toast((s.following.includes(id)?'Following ':'Unfollowed ')+who(id))
 case 'bookmark':toggle(s.bookmarks,id);update();return toast(s.bookmarks.includes(id)?'Guide saved to Library':'Removed from bookmarks')
 case 'nextCity':return showMap(null,guideMap,action.slice(9))
 case 'guideMap':return showMap(null,id)
 case 'unlock':return sheet('Unlock guide',`<div class="stack"><h3>${e(guide(id).title)}</h3><p>${count(guide(id).ids.length)} · ${money(guide(id))}</p><p class="mini">Simulated checkout. You won’t be charged.</p>${btn('pay:'+id,'Try unlock · '+money(guide(id)),'primary')}</div>`)
 case 'pay':if(!s.unlocked.includes(id))s.unlocked.unshift(id);update();return toast('Unlocked · Added to Library')
 case 'newGuide':return guideForm(null,t===undefined?null:id)
 case 'editGuide':return guideForm(id)
 case 'choose':if(draft.ids.includes(id))draft.ids=draft.ids.filter(x=>x!==id);else draft.ids.push(id);break
 case 'selectAll':draft.ids=[...new Set([...draft.ids,...s.saved])].filter(i=>!draft.town||place(i).city===draft.town);break
 case 'art':draft.art=id;$$('.swatch span').forEach((n,i)=>n.innerHTML=i===id?I('check'):'');return
 case 'guideDone':{
  draft.title=$('#gtitle').value.trim().slice(0,55);draft.desc=$('#gdesc').value.trim()
  if(!draft.title||!draft.ids.length)return toast('Name it and pick at least one place')
  if(draft.price>0&&draft.ids.length<2)return toast('Paid guides need at least two places')
  delete draft.town;let i=editId??s.guides.length;s.guides[i]=draft;persist();return go('guide',i,editId!==null&&page[0]==='guide')}
 case 'guideTip':return tipForm(id,pid)
 case 'tipDone':{
  const g=guide(id);g.tips??={};g.tips[pid]=$('#ownTip').value.trim();update();return toast('Guide tip saved')}
 case 'publish':return publish(id)
 case 'published':case 'unpublish':{
  let v=$('#price').value.trim().replace(',','.')
  if(a==='published'&&!/^[0-9]{1,3}([.][0-9]{1,2})?$/.test(v))return toast('Enter a price from 0 to 999.99')
  if(a==='published'&&+v>0&&guide(id).ids.length<2)return toast('Add a second place for a paid guide')
  if(a==='published'&&+v>0){const chosen=Number($('#sample').value);guide(id).ids=[chosen,...guide(id).ids.filter(i=>i!==chosen)]}
  guide(id).price=a==='unpublish'?null:+v;update();return toast(a==='unpublish'?'Collection is private':'Published in Explore')}
 case 'sharePlace':return previewPicks([id])
 case 'shareGuide':return guide(id).author===0&&guide(id).price===null?previewPicks(guide(id).ids,guide(id).tips):share(id,true)
 case 'copy':{const text=$('#shareCopy');text.select();const fallback=()=>toast(document.execCommand('copy')?'Copied':'Select the message and copy it');if(navigator.clipboard)navigator.clipboard.writeText(text.value).then(()=>toast('Message copied'),fallback);else fallback();return}
 case 'send':return navigator.share({text:$('#shareCopy').value}).catch(()=>{})
 case 'mapOptions':return mapOptions()
 case 'scheme':case 'usePK':case 'clearPK':return applyStyle(a,t)
 case 'settings':return settings()
 case 'editProfile':portrait=s.portrait||'';profileName=s.name;return sheet('Your profile',`<div class="stack">${portraitButton()}${field('name','Name',s.name,'user')}<div class="field"><textarea id="bio" aria-label="Bio" maxlength="160">${e(s.bio)}</textarea></div>${btn('profileDone','Save changes','primary')}</div>`)
 case 'profileDone':if(!portrait)return choosePortrait();s.portrait=portrait;s.name=$('#name').value.trim().slice(0,32)||s.name;s.bio=$('#bio').value;return update()
 case 'reset':return sheet('Reset prototype?',`<p>This clears your local demo changes, including your own collections.</p>${btn('resetConfirmed','Reset and replay','primary')}`)
 case 'resetConfirmed':resetScreens();photoOp('clear').catch(()=>{});s=newMember();samplePlaces();seedPartners();fillRoutes();profileName=portrait=phone=demo='';pendingPicks=null;verified=false;switchCity(s.city);stack=[];return requireProfile()
 case 'credits':return credits()
 case 'create':return createMenu()
 case 'import':return importSheet()
 case 'readLists':return readLists()
 case 'importDone':return importDone()
 case 'pasteLinks':return pasteLinks()
 case 'add':pendingPhotos=[];draftPlace={};addPoint=null;return add()
 case 'kind':addKind=t;$$('.sheet .rail button').forEach(b=>b.classList.toggle('on',b===el));return
 case 'movePin':draftPlace={spotlight:$('#spotlightChoice').checked,name:$('#spotName').value,tip:$('#spotTip').value,kind:addKind};return dropPin()
 case 'cancelPin':return showMap()
 case 'usePin':addPoint=map.getCenter();showMap();return add()
 case 'addDone':{
 const name=$('#spotName').value.trim().slice(0,58),tip=$('#spotTip').value.trim()
 if(!name)return toast('Enter a place name')
 const n=all().length;const town=viewName()==='Map area'?registerTown(`Pin ${addPoint.lat.toFixed(2)}, ${addPoint.lng.toFixed(2)}`,addPoint.lat,addPoint.lng):city;s.extra.push([name,addKind,addPoint.lat,addPoint.lng,tip,0,town]);if(pendingPhotos.length)storePhotos(n,pendingPhotos).then(()=>{if(map&&selected===n)drawPins()});s.saved.unshift(n);metadata(n).tip=tip;metadata(n).status='want';metadata(n).spotlight=$('#spotlightChoice').checked;persist();showMap(n);return toast(highlighted(n)?'Added to My Spotlight':'Saved privately')}
 default:return libraryAction(a,id,el)
 }
 $('#picked').textContent=count(draft.ids.length)+' selected'
 reconcile($('#chooser'),htmlPart(choices()))
}
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-a]');if(el){ev.preventDefault();act(el.dataset.a,el)}})
document.addEventListener('input',ev=>{
 const el=ev.target
 if(el.id==='query'){searchText=el.value;reconcile($('#results'),htmlPart(results(searchText)));$('#outside')?.replaceChildren()}
 if(el.id==='within')filterCollection(el.value)
 if(el.id==='savedSearch')$('#savedItems').innerHTML=savedItems(el.value)
})
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){if($('.viewer'))return $('.viewer').remove();if(layers.childElementCount)closeSheet();else if(selected!==null&&map)select(null);else if(stack.length)back()}
 if(page[0]==='market'&&!layers.childElementCount&&ev.key.startsWith('Arrow'))act(ev.key==='ArrowRight'?'next':'prev')
})
let touch
document.addEventListener('touchstart',ev=>{touch=ev.target.closest('.handle')?[ev.touches[0].clientX,ev.touches[0].clientY,!!ev.target.closest('.handle')]:null},{passive:true})
document.addEventListener('touchend',ev=>{if(!touch)return;let dx=ev.changedTouches[0].clientX-touch[0],dy=ev.changedTouches[0].clientY-touch[1];if(touch[2]&&dy>45)closeSheet();else if(!touch[2]&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy))act(dx<0?'next':'prev');touch=null})


