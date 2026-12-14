// Route content and the dock have different lifetimes. Keep one map and one dock.
const screenState=new Map()
let activeScreen='',parkedMap=null,mainDock,moveIn,returning=false
const screenKey=()=>page.join(':')
function rememberScreen(){
 const scroller=view.querySelector('.scroll,.hero')
 if(!activeScreen||!scroller)return
 screenState.set(activeScreen,{
  top:scroller.scrollTop,rails:[...scroller.querySelectorAll('.rail')].map(r=>r.scrollLeft),
  within:scroller.querySelector('#within')?.value
 })
}
function htmlPart(markup){
 const t=document.createElement('template')
 t.innerHTML=markup
 return t.content
}
function partKey(node){
 if(node.nodeType!==1)return node.nodeName
 return node.tagName+':'+(node.id||node.dataset.part||node.dataset.a||node.classList[0]||'')
}
// Reuse matching controls, photos and rows. This preserves focus, selection,
// scroll offsets and ongoing animations while siblings are added or removed.
function reconcile(parent,source){
 const old=new Map()
 for(const n of parent.childNodes){
  const key=partKey(n)
  if(!old.has(key))old.set(key,[])
  old.get(key).push(n)
 }
 const offsets=new Map()
 let cursor=parent.firstChild
 for(const next of [...source.childNodes]){
  const key=partKey(next),i=offsets.get(key)||0
  offsets.set(key,i+1)
  const current=old.get(key)?.[i]
  if(!current){parent.insertBefore(next,cursor);continue}
  if(cursor!==current)parent.insertBefore(current,cursor)
  cursor=current.nextSibling
  if(current.isEqualNode(next))continue
  if(current.nodeType!==1){current.nodeValue=next.nodeValue;continue}
  for(const a of [...current.attributes])if(!next.hasAttribute(a.name))current.removeAttribute(a.name)
  for(const a of next.attributes)if(current.getAttribute(a.name)!==a.value)current.setAttribute(a.name,a.value)
  if(['pictures','savedItems','outside'].includes(current.id))continue
  const value=next.value
  reconcile(current,next)
  if(current.tagName==='SELECT')current.value=value
  if(current.tagName==='INPUT'&&current.value!==next.value)current.value=next.value
 }
 while(cursor){const n=cursor;cursor=n.nextSibling;n.remove()}
}
function dockFor(root,active){
 const incoming=root.querySelector(':scope > nav')
 if(!mainDock)mainDock=incoming||htmlPart(nav('')).firstElementChild
 if(incoming&&incoming!==mainDock)incoming.remove()
 if(!active&&!document.body.classList.contains('web')){mainDock.remove();return}
 if(mainDock.parentNode!==root)root.append(mainDock)
 mainDock.classList.toggle('desktopOnly',!active)
 mainDock.style.removeProperty('display')
 const selectedTab=active||[...stack].reverse().find(([k])=>['library','map','profile','search','discover'].includes(k))?.[0]
 for(const b of mainDock.querySelectorAll('.dock button')){
  const on=b.dataset.a===selectedTab
  b.classList.toggle('on',on)
  if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 }
}
function leaveMap(){
 if(!map)return
 map.stop()
 const root=$('.mapWrap')
 if($('#entry')){$('#entry').remove();lockEntryMap(false)}
 root.remove()
 parkedMap={root,host:map}
 map=null
}
function openMapSurface(locked=false){
 const style=spotToken+'|'+isNight()
 if(map)leaveMap()
 if(parkedMap&&(parkedMap.host.spotStyleKey!==style||!parkedMap.root.querySelector('#cityName'))){
  parkedMap.host.remove();parkedMap=null
 }
 const root=parkedMap?.root||htmlPart(mapHTML()).firstElementChild
 root.classList.toggle('lockedMap',locked)
 view.replaceChildren(root)
 dockFor(root,'map')
 if(parkedMap){
  map=parkedMap.host;parkedMap=null
  map.invalidateSize({animate:false,pan:false})
  map.setView(position?.c||cities[city],position?.z||(spotToken?15:14),{animate:false})
  baseMap?.resize()
  labelCity();drawPins();map.fire('labelchange')
 }else{
  setupMap()
  map.spotStyleKey=style
  map.on('moveend',updateRibbon)
 }
 activeScreen=''
}
window.addEventListener('resize',()=>map?.invalidateSize({animate:false}))
// Free an offscreen map when the demo identity changes.
function resetScreens(){
 screenState.clear()
 profiles.clear()
 if(parkedMap){parkedMap.host.remove();parkedMap=null}
 activeScreen=''
 resetLibrary()
 pane='Places';searchText=''
}
function paintScreen(k,markup,keep){
 const next=htmlPart(markup).firstElementChild
 if(['detail','guide','user','profile','search','followingPicks'].includes(k))next.classList.add('read')
 const active=next.querySelector('nav .on')?.dataset.a||''
 next.querySelector('nav')?.remove()
 const key=screenKey(),same=activeScreen===key
 const prev=view.querySelector(':scope > .scene')
 const oldBody=prev?.querySelector(':scope > .scroll,:scope > .hero')
 const body=next.querySelector(':scope > .scroll,:scope > .hero')
 const restore=returning||['profile','discover','library','search','guide'].includes(k)
 const state=(same?keep:restore)?screenState.get(key):null
 let root=prev,scroller=oldBody
 if(!prev||!oldBody){
  root=next;scroller=body;view.replaceChildren(root)
 }else{
  root.className=next.className
  if(same){
   reconcile(oldBody,body)
  }else{
   oldBody.replaceWith(body);scroller=body
  }
 }
 activeScreen=key
 dockFor(root,active)
 bindScroll()
 if(k==='detail')loadPhotos(page[1])
 if(k==='library')bindLibrary()
 if(state?.within&&$('#within')){
  $('#within').value=state.within
  filterCollection(state.within)
 }
 scroller.scrollTop=state?.top||0
 scroller.classList.toggle('scrolled',scroller.scrollTop>8)
 if(state)scroller.querySelectorAll('.rail').forEach((el,i)=>el.scrollLeft=state.rails[i]||0)
 if(!same&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  moveIn?.cancel()
  moveIn=scroller.animate([{translate:(returning?'-10px':'10px')+' 0'},{translate:'0 0'}],{duration:175,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
 if(k==='search'&&!returning&&!same)$('#query').focus({preventScroll:true})
}
function redraw(keep=false){
 const [k,id]=page
 const entry=['auth','taste','starter'].includes(k)
 const y=keep?($('.scroll')?.scrollTop||0):0
 rememberScreen()
 setupEdition(k)
 if(entry)return renderEntry(k,id,y)
 if(k==='map'){
  if($('#entry')&&map){
   $('#entry').remove();lockEntryMap(false);map.invalidateSize({animate:false});drawPins();map.fire('labelchange')
  }else openMapSurface()
  return
 }
 leaveMap()
 const render={
  followingPicks:()=>scene(header('Following',btn('following','People','pill'))+recommendations(-1)),
  guest:guestPage,market:discover,guide:guidePage,detail,discover:personalExplore,library,profile:()=>profile(),user:profile,search
 }
 paintScreen(k,render[k](id),keep)
}
function back(){
 const [k,i]=stack.pop()||['map',null]
 returning=true
 try{go(k,i,true)}finally{returning=false}
}
