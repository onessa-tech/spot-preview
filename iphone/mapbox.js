const spotStyle={
  "base": {
    "font": "Inter",
    "showPointOfInterestLabels": false,
    "showTransitLabels": false,
    "showLandmarkIconLabels": false,
    "show3dObjects": false,
    "showPedestrianRoads": false
  },
  "light": {
    "lightPreset": "day",
    "colorLand": "#e6e9ed",
    "colorCommercial": "#e4e6eb",
    "colorEducation": "#e6e8ed",
    "colorMedical": "#e5e6ea",
    "colorIndustrial": "#e4e8eb",
    "colorRoads": "#ffffff",
    "colorMotorways": "#ffffff",
    "colorTrunks": "#ffffff",
    "colorGreenspace": "#b6dcba",
    "colorWater": "#a7d7f0",
    "colorBuildings": "#d9dfe4",
    "colorPlaceLabels": "#495769",
    "colorRoadLabels": "#657080"
  },
  "dark": {
    "lightPreset": "night",
    "colorLand": "#485066",
    "colorCommercial": "#505469",
    "colorEducation": "#50586a",
    "colorMedical": "#505368",
    "colorIndustrial": "#4a5164",
    "colorRoads": "#707a96",
    "colorMotorways": "#8b92a7",
    "colorTrunks": "#8892ac",
    "colorGreenspace": "#3b8470",
    "colorWater": "#4076a5",
    "colorBuildings": "#484f60",
    "colorPlaceLabels": "#bac0d1",
    "colorRoadLabels": "#80869a"
  }
}
// Public browser token stays on this device, outside the profile and all exports.
const tokenKey='spot.mapbox.public', schemeKey='spot.map.scheme'
const validPK=value=>/^pk\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(value)
function pref(key){try{return localStorage.getItem(key)||''}catch{return ''}}
let spotToken=validPK(pref(tokenKey))?pref(tokenKey):''
const systemTheme=matchMedia('(prefers-color-scheme: dark)')
const scheme=()=>pref(schemeKey)||'auto'
const isNight=()=>scheme()==='auto'?systemTheme.matches:scheme()==='dark'
let glLoader,baseMap,baseNode,failedToken=false
function mapOptions(){
 sheet('Map style',`<div class="stack"><div class="choices">${['auto','light','dark'].map(k=>btn('scheme:'+k,k==='auto'?'System':k==='light'?'Light':'Dark','pill '+(scheme()===k?'on':''))).join('')}</div>
 <p>${spotToken?(failedToken?'Mapbox unavailable. Check your connection and public token.':'Mapbox Standard · Public token on this device'):'OpenFreeMap · Connect Mapbox for the custom Spot map.'}</p>
 <a class="pill" href="https://console.mapbox.com/account/access-tokens/" target="_blank" rel="noopener noreferrer">Get a public token ↗</a>
 <label>Mapbox public token<input id="accessKey" type="password" placeholder="pk.…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 <div role="status" id="tokenWarning"></div>
 ${btn('usePK',spotToken?'Replace token':'Connect Mapbox','primary')}
 ${spotToken?btn('clearPK','Disconnect Mapbox','ghost'):''}
 <p class="mini">Use a public token only. Tokens entered here are stored in this browser and sent to Mapbox for maps. Map loads count against your account. Nearby suggestions use OpenStreetMap.</p></div>`)
}
function applyStyle(action,key){
 const value=$('#accessKey').value.trim()
 if(action==='usePK'&&!validPK(value)){
  $('#accessKey').value=''
  $('#tokenWarning').textContent='Use the full public token starting with pk. Secret tokens are not accepted.'
  return
 }
 try{
  if(action==='scheme')localStorage.setItem(schemeKey,key)
  else{
   if(action==='usePK')localStorage.setItem(tokenKey,value)
   else localStorage.removeItem(tokenKey)
   localStorage.setItem('spot.map.off',action==='clearPK'?'1':'')
   spotToken=action==='usePK'?value:''
   if(baseMap){baseMap.remove();baseMap=null}
   failedToken=false
  }
 }catch{$('#tokenWarning').textContent='Enable local browser storage to save this setting.';return}
 closeSheet()
 if(!page||page[0]==='auth'){toast('Map preference saved');return}
 if(action==='scheme'&&!map)return mapOptions()
 if(map)redraw();else showMap()
}
function glSDK(){
 if(window.mapboxgl)return Promise.resolve(window.mapboxgl)
 if(!glLoader)glLoader=new Promise((resolve,reject)=>{
  const cdn='https://api.mapbox.com/mapbox-gl-js/v3.37.0/mapbox-gl.'
  const link=document.createElement('link'),script=document.createElement('script')
  link.rel='stylesheet';link.href=cdn+'css';script.src=cdn+'js'
  script.onload=()=>resolve(window.mapboxgl);script.onerror=link.onerror=reject
  document.head.append(link,script)
 }).catch(err=>{glLoader=null;throw err})
 return glLoader
}
// Leaflet owns gestures and markers. GL renders only the streets, at 512 px per tile.
async function installMap(host,fallback){
 const token=spotToken,root=host.getContainer(),wrap=root.closest('.mapWrap')
 const mode=isNight()?'dark':'light'
 wrap.classList.toggle('night',mode==='dark')
 let dead=false,timeout,gl
 function onError(event){
  const code=event?.error?.status
  if(code===401||code===403||code===429)fail()
 }
 function sync(){
  if(!dead&&gl){
   const {lng,lat}=host.getCenter()
   gl.jumpTo({center:[lng,lat],zoom:host.getZoom()-1})
  }
 }
 function resize(){gl.resize();sync()}
 function detach(){
  dead=true;clearTimeout(timeout)
  host.off('move',sync);host.off('resize',resize)
  gl?.off('error',onError)
  if(gl===baseMap)baseNode?.remove()
 }
 function fail(){
  if(dead)return
  detach();failedToken=true
  if(gl===baseMap&&gl){baseMap=null;gl.remove()}
  baseNode?.remove()
  wrap.classList.remove('usingGL')
  fallback()
  toast('Mapbox unavailable. Using OpenFreeMap.')
 }
 host.once('unload',detach)
 if(!token||failedToken)return fallback()
 timeout=setTimeout(fail,15500)
 try{
  const sdk=await glSDK()
  if(dead||token!==spotToken)return
  if(!baseMap){
   baseNode=document.createElement('div')
   baseNode.className='spotBase'
   root.prepend(baseNode)
   const {lng,lat}=host.getCenter()
   baseMap=new sdk.Map({container:baseNode,accessToken:token,style:'mapbox://styles/mapbox/standard',config:{basemap:{...spotStyle.base,...spotStyle[mode]}},projection:'mercator',interactive:false,center:[lng,lat],zoom:host.getZoom()-1,attributionControl:false})
   baseMap.addControl(new sdk.AttributionControl({compact:true}))
   baseMap.spotMode=mode
   baseMap.once('load',()=>{if(gl)gl.spotLoaded=true})
  }else root.prepend(baseNode)
  gl=baseMap
  gl.on('error',onError)
  host.on('move',sync);host.on('resize',resize);resize()
  function ready(){
   if(dead)return
   clearTimeout(timeout)
   if(gl.spotMode!==mode){
    for(const [k,v] of Object.entries(spotStyle[mode]))gl.setConfigProperty('basemap',k,v)
    gl.spotMode=mode
   }
   wrap.classList.add('usingGL')
   host.fire('labelchange')
  }
  if(gl.spotLoaded)ready();else gl.once('load',ready)
 }catch{fail()}
}
systemTheme.addEventListener('change',()=>{if(map&&scheme()==='auto')redraw()})
