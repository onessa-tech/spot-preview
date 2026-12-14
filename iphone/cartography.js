
// Use the same OpenFreeMap tile set for streets and local suggestions.
const dataCache=new Map()
async function tileData(x,y,z){
 planetURL??=await (planetRequest??=fetch('https://tiles.openfreemap.org/planet',{signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(j=>j.tiles[0]).finally(()=>planetRequest=null))
 if(!planetURL.startsWith('https://tiles.openfreemap.org/'))throw Error()
 const url=L.Util.template(planetURL,{x,y,z})
 if(!dataCache.has(url)){
  if(dataCache.size>=32)dataCache.delete(dataCache.keys().next().value)
  dataCache.set(url,fetch(url,{signal:AbortSignal.timeout(10000)}).then(async r=>{
   if(!r.ok)throw Error()
   return new Uint8Array(await r.arrayBuffer())
  }).catch(err=>{dataCache.delete(url);throw err}))
 }
 return dataCache.get(url)
}
function streets(c,bytes,x,y,z,coords){
 const layers=vectorLayers(bytes),a=c.getContext('2d'),n=2**(coords.z-z),scale=512*n/4096
 a.fillStyle='#edeeeb';a.fillRect(0,0,512,512)
 a.save();a.translate(-512*(coords.x%n),-512*(coords.y%n));a.scale(scale,scale)
 const paths={}
 c.names=[]
 for(const key of ['landcover','landuse','park','water','waterway','building','boundary','transportation','place','transportation_name']){
  const l=layers[key]
  if(!l||key==='building'&&coords.z<16||key==='transportation_name'&&coords.z<15)continue
  for(let i=0;i<l.length;i++){
   const f=l.feature(i),p=f.properties,k=p.class
   let id=key
   if(key==='place'||key==='transportation_name'){
    const street=key==='transportation_name'
    if(street&&!['primary','secondary','tertiary',...(coords.z>16?['minor']:[])].includes(k))continue
    if(!street&&(coords.z>=13?!['neighbourhood','suburb','quarter','village'].includes(k):coords.z<5?k!=='country':!['city','town','country'].includes(k)))continue
    const name=p['name:en']||p.name
    if(!name||name.length>32)continue
    const line=f.loadGeometry()[0],pt=line[Math.floor(line.length/2)]
    if(!pt)continue
    const px=pt.x/f.extent,py=pt.y/f.extent
    if(px<0||py<0||px>=1||py>=1)continue
    const ll=L.CRS.EPSG3857.pointToLatLng(L.point((x+px)*256,(y+py)*256),z)
    c.names.push({ll,name,street,rank:p.rank||30});continue
   }
   if(key==='landcover'&&['ice','sand','rock'].includes(k))continue
   if(key==='landuse'){
    if(!['cemetery','grass','garden','forest','recreation_ground','village_green','wood'].includes(k))continue
    id='park'
   }
   if(key==='boundary'&&p.admin_level>4)continue
   if(key==='transportation'){
    if(p.brunnel==='tunnel'||!['primary','secondary','tertiary','motorway','trunk','minor','service','path','rail'].includes(k))continue
    id=['motorway','primary','trunk','secondary'].includes(k)?'major':k==='tertiary'?'medium':k==='minor'?'road':k==='rail'?'rail':'path'
    if(id==='path'&&coords.z<16)continue
   }
   if(f.type===1)continue
   const path=paths[id]??=new Path2D(),factor=4096/f.extent
   for(const ring of f.loadGeometry()){
    for(let j=0;j<ring.length;j++){const v=ring[j];if(j)path.lineTo(v.x*factor,v.y*factor);else path.moveTo(v.x*factor,v.y*factor)}
    if(f.type===3)path.closePath()
   }
  }
 }
 a.lineCap=a.lineJoin='round'
 function draw(key,color,width){
  if(!paths[key])return
  if(width){a.strokeStyle=color;a.lineWidth=width*2/scale;a.stroke(paths[key])}
  else {a.fillStyle=color;a.fill(paths[key])}
 }
 const w=Math.min(8,Math.max(.32,1.31**(coords.z-14)))
 draw('landcover','#d3e6c6');draw('park','#bfe0ac');draw('building','#e1e2df')
 draw('water','#b9dced');draw('waterway','#b9dced',2*w);draw('boundary','#bdbdbf',.75)
 draw('rail','#d2d3d4',.85*w);draw('path','#fafaf9',.85*w);draw('road','white',2.45*w);draw('medium','white',3.6*w);draw('major','white',5.3*w)
 a.restore()
}
function worldwide(host){
 const fallback=new Cartography(),names=L.layerGroup().addTo(host)
 const World=L.GridLayer.extend({createTile(coords,done){
  const c=document.createElement('canvas');c.width=c.height=512
  const z=Math.min(14,Math.max(0,coords.z-1)),n=2**(coords.z-z),x=Math.floor(coords.x/n),y=Math.floor(coords.y/n)
  tileData(x,y,z).then(bytes=>streets(c,bytes,x,y,z,coords)).catch(()=>{
   const a=c.getContext('2d'),step=2**(coords.z-13),key=Math.floor(coords.x/step)+'-'+Math.floor(coords.y/step)
   if(coords.z>=13&&ATLAS.tiles[key])a.drawImage(fallback.createTile(coords),0,0)
   else {a.fillStyle='#e7e8eb';a.fillRect(0,0,512,512);a.fillStyle='#676779';a.font='23px Helvetica';a.fillText('Map tile unavailable',135,256)}
  }).finally(()=>{done(null,c);relabel()})
  return c
 }})
 let timer
 function relabel(){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(map!==host||!host._loaded)return
   names.clearLayers()
   const seen=new Set(),boxes=[],size=host.getSize(),zoom=host.getZoom()
   const point=ll=>host.latLngToContainerPoint(ll)
   for(const p of [...mapSpots(),...host.suggestions||[]]){
    const {x,y}=point(p);boxes.push([x-24,y-47,x+24,y+7])
   }
   // Place names get first choice of space. Keep the surrounding map legible.
   const pins=$$('#map .marker'),rect=host.getContainer().getBoundingClientRect(),ratio=rect.width/size.x
   const measure=document.createElement('canvas').getContext('2d')
   measure.font='600 12px -apple-system,BlinkMacSystemFont,Arial,sans-serif'
   let slots=zoom<11?4:zoom<15?5:12
   for(const pin of pins){
    pin.querySelector('.pinName')?.remove()
    if(!slots)continue
    const name=pin.dataset.name
    if(!name)continue
    const r=pin.getBoundingClientRect(),x=(r.left-rect.left)/ratio+20,y=(r.top-rect.top)/ratio+20
    if(y<105||y>size.y-(document.querySelector('.peek')?295:document.querySelector('.ribbon:not(:empty)')?253:185)||x<10||x>size.x-10)continue
    const w=Math.ceil(measure.measureText(name).width)+14
    if(w>155)continue
    for(const side of [1,-1]){
     const left=side===1?x+27:x-w-27
     if(left<9||left+w>size.x-9||boxes.some(([l,t,r,b])=>left+w>l&&left<r&&y+13>t&&y-13<b))continue
     const caption=document.createElement('span');caption.className='pinName'
     caption.textContent=name;caption.style.width=w+'px';caption.style[side===1?'left':'right']='47px'
     caption.style.textAlign='center'
     pin.append(caption);boxes.push([left,y-24,left+w,y+24]);slots--;break
    }
   }
   if(host.getContainer().closest('.usingGL'))return
   const places=$$('#map canvas.leaflet-tile').flatMap(c=>c.names||[])
   if(!places.length&&labels[city])places.push(...labels[city].map(([name,y,x])=>({name,ll:[y,x]})))
   places.sort((a,b)=>Number(a.street)-Number(b.street)||a.rank-b.rank)
   for(const {ll,name,street} of places){
    if(seen.has(name))continue
    const {x,y}=point(ll),w=name.length*(street?2.9:3.8)+7
    if(y<95||y>size.y-120||x<w||x>size.x-w||boxes.some(([l,t,r,b])=>x+w>l&&x-w<r&&y+10>t&&y-10<b))continue
    seen.add(name);boxes.push([x-w-18,y-38,x+w+18,y+38])
    const icon=L.divIcon({className:street?'streetName':'areaName',html:e(name),iconSize:[2*w,18],iconAnchor:[w,9]})
    L.marker(ll,{icon,interactive:false,keyboard:false,zIndexOffset:-1000}).addTo(names)
   }
  },90)
 }
 installMap(host,()=>{new World({minZoom:2,maxZoom:20,keepBuffer:1,updateWhenIdle:true,noWrap:true}).addTo(host);relabel()})
 host.on('moveend explore labelchange',relabel);host.on('unload',()=>clearTimeout(timer))
}

