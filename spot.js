const $ = s=>document.querySelector(s)
const all = s=>Array.from(document.querySelectorAll(s))
const esc = s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const search = new URLSearchParams(location.search)
const route = location.pathname.slice(13).replace(/\/+$/,'') || '/'
const cities = Object.keys(stories)
const byID = id=>places.find(p=>p.id===id)
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const icon = (path)=>`<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const arrow=icon('M4 12h16m-7-7 7 7-7 7')
const bookmark=icon('M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z')
const tick=icon('m4 12 5 5L20 6')
const pin=(size)=>`<span class="metal" aria-hidden="true"><canvas width="${size}" height="${size}"></canvas></span>`
const cta=(href,label)=>`<a class="action" href="${href.startsWith("/")?"/spot-preview"+href:href}">${label} ${arrow}</a>`
const main=$('main')
const modal=$('dialog')
let timer
function toast(message){
  $('#toast').textContent=message
  $('#toast').className='show'
  clearTimeout(timer)
  timer=setTimeout(()=>$('#toast').className='',2100)
}
function read(key,fallback){
  try{return JSON.parse(localStorage['spot.web.'+key])??fallback}catch{return fallback}
}
function write(key,value){
  try{localStorage.setItem('spot.web.'+key,JSON.stringify(value));return true}
  catch{toast('Storage unavailable. Please allow site data.');return false}
}
const saved=new Set(read('saved',[]))
const lists=read('lists',[])
const notes=read('notes',{})
function photo(i){
  if(i==null)return '<span class="photo blank"><img alt="" src="/spot-preview/pin.svg"></span>'
  if(typeof i==='string')return `<span class="photo"><span style="background:url(/spot-preview/photos/${i}.jpg) center/cover"></span></span>`
  const file=i<16?'photos/film.jpg':i<32?'photos/photoset.jpg':'photos/friends.jpg'
  const n=i<32?4:2, index=i%16
  return `<span class="photo"><span style="background-image:url(/spot-preview/${file});background-size:${n*100}%;background-position:${(index%n)/(n-1)*100}% ${Math.floor(index/n)/(n-1)*100}%"></span></span>`
}
function save(p){
  return `<button class="save" aria-pressed="${saved.has(p.id)}" data-save="${p.id}" aria-label="Save ${esc(p.name)}">${bookmark}</button>`
}
function toggle(id){
  const was=saved.has(id)
  if(was)saved.delete(id)
  else saved.add(id)
  if(!write('saved',[...saved])){if(was)saved.add(id);else saved.delete(id);return}
  all('[data-save="'+id+'"]').forEach(b=>b.setAttribute('aria-pressed',!was))
  $('#count').textContent=saved.size
  if(route==='/saved')savedPage()
  toast(was?'Removed from saved':'Saved to your places')
}
function card(p,i){
  return `<div class="tile" data-pose="${i%7}">
    <a href="/spot-preview/place/?id=${p.id}">${photo(p.pic)}<span class="caption">${p.name}<small>${p.kind} · ${p.area}</small></span></a>${save(p)}
  </div>`
}
function grid(items){
  return `<div class="grid">${items.map(card).join('')}</div>`
}
function example(key){
  const [,,author,title,pics]=stories[key]
  return {title,author,items:pics.map(i=>places.find(p=>p.pic===i).id)}
}
function address(p){
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.city?[p.name,p.area,stories[p.city][0]].join(', '):p.name)
}
function line(item,buttons,tip=false){
  const p=byID(item)||{name:item.name}
  return `<div class="line"><a href="${p.city?'/spot-preview/place/?id='+p.id:esc(address(p))}">
    ${photo(p.pic)}<span>${esc(p.name)}<small>${p.city?[...new Set([p.area,stories[p.city][0]])].join(' · '):'Open in Maps ↗'}</small></span>
    </a>${buttons}${tip&&p.tip?' <p>'+p.tip+'</p>':''}</div>`
}
function nav(){
  $('header').innerHTML=`<div class="wrap bar">
    <a class="logo" href="/spot-preview/" aria-label="Spot home">${spotBrand.type}</a>
    <nav>${[['explore','Explore'],['create','Make a list'],['app','The app'],['about','About'],['iphone','Try demo ↗']].map(([page,label])=>`<a href="/spot-preview/${page}/" ${route==='/'+page?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
    <a class="saved" href="/spot-preview/saved/">${bookmark} Saved <span id="count">${saved.size}</span></a>
    <button id="menu" aria-label="Menu" aria-expanded="false">${icon('M3 9h18M3 15h18')}</button>
  </div>`
  $('#menu').onclick=e=>{
    const open=$('header').classList.toggle('open')
    e.currentTarget.setAttribute('aria-expanded',open)
  }
  $('footer').innerHTML=`<div class="wrap">
    <div class="links"><span>© Spot 2026</span><a href="/spot-preview/explore/">Explore</a><a href="/spot-preview/create/">Make a list</a><a href="/spot-preview/app/">The app</a><a href="/spot-preview/about/">About</a><a href="/spot-preview/privacy/">Privacy</a><a href="/spot-preview/iphone/">Try demo</a></div>
    <a href="/spot-preview/" class="signature" aria-label="Spot home">${spotBrand.type}</a></div>`
}
function waitlist(){
  return `<section id="join"><div><h2>Try Spot.</h2><p>Explore the iPhone demo in your browser.</p>${cta('/iphone/','Open demo')}</div></section>`
}
function home(){
  main.innerHTML=`<section class="intro">
    ${pin(288)}
    <h1><span>Send me your </span><span class="roller"><span>Milan.</span></span></h1>
    <p>Save the places you love. Share a personal list<br> with the friend who always asks.</p>
    <div class="actions">${cta('/create','Make a list')}<a class="soft" id="sample" href="/spot-preview/share/?example=milan">See Giulia’s list</a></div>
    <div class="shelf" role="region" aria-label="Places" aria-roledescription="carousel"><div class="reel"></div></div>
    <div class="controls" aria-label="Sample lists">
      ${cities.map(c=>`<button data-city="${c}">${spotBrand.city(c)}${stories[c][0]}</button>`).join('')}
      <button id="play"></button>
    </div>
  </section>
  <section class="wrap split demo reveal">
    <div><h2>Three places<br>for a friend.</h2><p>A first date, a quiet coffee, somewhere to dance. Pick the places you’d send and leave the rest out.</p>
    <a class="textlink" href="/spot-preview/create/">Start from scratch ${arrow}</a></div>
    <div class="art"><div class="paper">
      <small>Giulia’s picks</small><h3>One night in Milan</h3>
      <div id="picks"></div><button id="preview" class="action"></button>
    </div></div>
  </section>
  ${showcase(false)}
  <section class="wrap reveal examples"><div class="row"><h2>Who would you ask?</h2><button class="action" id="ask">Ask a friend ${arrow}</button></div>
  <div class="grid">${cities.map((city,i)=>`<a class="collection" href="/spot-preview/share/?example=${city}">${photo([4,16,9,26][i])}<h3>${spotBrand.city(city)}${stories[city][3]}</h3><small>By ${stories[city][2]} · 7 places</small></a>`).join('')}</div>
  </section>${waitlist()}`
  const demo={title:'One night in Milan',items:['basso','madonnina','section']}
  $('#picks').innerHTML=[...demo.items,'orsonero'].map(id=>line(id,`<button aria-label="Include ${byID(id).name}" aria-pressed="${demo.items.includes(id)}" data-pick="${id}">${tick}</button>`)).join('')
  function update(){
    $('#preview').innerHTML='Preview list ('+demo.items.length+') '+arrow
    $('#preview').disabled=!demo.items.length
  }
  $('#picks').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const id=b.dataset.pick
    if(demo.items.includes(id))demo.items=demo.items.filter(v=>v!==id)
    else demo.items.push(id)
    b.setAttribute('aria-pressed',demo.items.includes(id));update()
  }
  update()
  $('#preview').onclick=()=>location.assign('/spot-preview'+shareURL(demo))
  $('#ask').onclick=askFriend
  rotate()
}
function askFriend(){
  const current=$('.intro').dataset.view
  $('dialog article').innerHTML=`<h3>Ask a friend</h3>
    <label>Where are you going?<input id="where" value="${stories[current][0]}" maxlength="75"></label>
    <label>What are you looking for?<input id="interest" placeholder="Vinyl bars, a long lunch…" maxlength="120"></label>
    <p id="request" aria-live="polite"></p>
    <button class="action" id="send">${navigator.share?'Share request':'Copy request'} ${arrow}</button>`
  const message=$('#request'),send=$('#send')
  const update=()=>{
    const where=$('#where').value.trim(),interest=$('#interest').value.trim()
    send.disabled=!where
    message.textContent=where?'Send me your '+where+'? '+(interest?'I’m looking for '+interest+'. ':'')+'What are the three places you’d take me to?':''
  }
  $('#where').oninput=$('#interest').oninput=update
  update()
  modal.showModal()
  send.onclick=async()=>{
    const text=message.textContent
    if(navigator.share){
      try{await navigator.share({text});modal.close();return}
      catch(e){if(e.name==='AbortError')return}
    }
    modal.close()
    await copy(text,'Request copied')
  }
}
function rotate(){
  const shelf=$('.shelf'),reel=$('.reel'),roller=$('.roller'),play=$('#play'),hero=$('.intro')
  // Keep a single interactive copy of every card. Only move a node across
  // the seam once it is fully outside the viewport.
  let index=0,paused=reduce.matches,inside=false,visible=true,start=0,elapsed=0
  let pitch=0,offset=0,origin=0,locked=false,drag=null,moved=false,hold=0
  const interval=15000
  const positions=new Map()
  const miniature=souvenirs.mount(hero.querySelector('.metal canvas'))
  // A single tab stop pair (open + save) lets Tab leave the endless reel.
  function tabStop(tile){
    for(const node of reel.children){
      for(const control of node.children)control.tabIndex=node===tile?0:-1
    }
  }
  function move(delta=0){
    if(!pitch)return
    const old=reel.firstElementChild
    offset+=delta
    while(offset>=pitch){
      reel.append(reel.firstElementChild)
      offset-=pitch
    }
    while(offset<0){
      reel.prepend(reel.lastElementChild)
      offset+=pitch
    }
    if(old!==reel.firstElementChild&&!reel.contains(document.activeElement))tabStop(reel.children[Math.floor((reel.children.length-1)/2)])
    reel.style.transform=`translate3d(${origin-offset}px,0,0)`
  }
  function measure(){
    const frac=pitch?offset/pitch:0
    const width=parseFloat(getComputedStyle(reel.firstElementChild).width)
    pitch=width+parseFloat(getComputedStyle(reel).columnGap)
    const lead=Math.floor((reel.children.length-1)/2)
    origin=(shelf.clientWidth-width)/2-lead*pitch
    offset=frac*pitch
    move()
  }
  function loadCards(city,animate){
    if(reel.firstElementChild){
      positions.set(reel.dataset.reelCity,{first:reel.querySelector('[data-save]').dataset.save,frac:offset/pitch})
    }
    reel.dataset.reelCity=city
    const featured=example(city).items.map(byID)
    const extra=places.filter(p=>p.city===city&&!featured.includes(p))
    // Keep the feature photo centred when switching destinations.
    const items=[...extra.slice(0,Math.floor(extra.length/2)),...featured,...extra.slice(Math.floor(extra.length/2))]
    if(animate&&!reduce.matches){
      shelf.querySelector('.outgoing')?.remove()
      const old=reel.cloneNode(true)
      old.inert=true
      old.classList.add('outgoing')
      shelf.prepend(old)
      old.animate([{opacity:1},{opacity:0}],{duration:420}).onfinish=()=>old.remove()
      reel.animate([{opacity:0},{opacity:1}],{duration:460})
    }
    shelf.setAttribute('aria-label',stories[city][0]+' places. Use left and right arrows to browse.')
    reel.innerHTML=items.map((p,i)=>card(p,i)).join('')
    tabStop(reel.children[Math.floor((items.length-1)/2)])
    const previous=positions.get(city)
    offset=0
    measure()
    if(previous)move((items.findIndex(p=>p.id===previous.first)+previous.frac)*pitch)
  }

  function select(num,animate=true){
    index=num
    const city=cities[index],[,phrase,author]=stories[city]
    const first=roller.getBoundingClientRect()
    const prev=roller.lastElementChild
    const next=document.createElement('span')
    next.textContent=phrase
    roller.replaceChildren(next)
    const last=roller.getBoundingClientRect()
    if(animate&&!reduce.matches){
      const timing={duration:650,easing:'cubic-bezier(.2,.8,.2,1)'}
      if(innerWidth>940)$('.intro h1>span:first-child').animate([{transform:'translateX('+(first.left-last.left)+'px)'},{transform:'none'}],timing)
      prev.className='leaving'
      prev.setAttribute('aria-hidden','true')
      roller.prepend(prev)
      prev.animate([{transform:'none',opacity:1},{transform:'translateY(110%)',opacity:0}],timing).onfinish=()=>prev.remove()
      next.animate([{transform:'translateY(-110%)'},{transform:'none'}],timing)
    }
    const sample=$('#sample')
    sample.textContent='See '+author+'’s list'
    sample.href='/spot-preview/share/?example='+city
    hero.dataset.view=city
    miniature.show(city)
    all('[data-city]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.city===city))
    loadCards(city,animate)
    elapsed=0
  }
  function pause(value){
    paused=value
    play.innerHTML=paused?icon('M7 4v16l13-8Z'):icon('M9 6v12M15 6v12')
    play.setAttribute('aria-label',paused?'Play carousel':'Pause carousel')
    hero.classList.toggle('paused',paused)
  }
  play.onclick=()=>{
    if(paused){locked=false;hero.classList.remove('locked')}
    pause(!paused)
  }
  reduce.addEventListener('change',()=>pause(reduce.matches))
  all('[data-city]').forEach((b,i)=>b.onclick=()=>{
    locked=i!==index||!locked
    hero.classList.toggle('locked',locked)
    if(i!==index)select(i)
    elapsed=0
  })
  for(const el of [shelf,$('#sample')]){
    el.onpointerenter=e=>{if(e.pointerType==='mouse')inside=true}
    el.onpointerleave=()=>inside=false
  }
  shelf.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,id:e.pointerId}
    moved=false
  }
  shelf.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const delta=drag.x-e.clientX
    if(!moved&&Math.abs(delta)<6)return
    if(!moved){
      if(shelf.contains(document.activeElement))document.activeElement.blur()
      shelf.setPointerCapture(e.pointerId)
    }
    moved=true
    drag.x=e.clientX
    move(delta)
  }
  shelf.onpointerup=shelf.onpointercancel=()=>{
    drag=null
    hold=performance.now()+2400
  }
  shelf.addEventListener('click',e=>{
    if(moved&&e.detail){e.preventDefault();e.stopPropagation()}
    moved=false
  },true)
  shelf.ondragstart=()=>false
  shelf.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return
    e.preventDefault()
    move(e.deltaX)
    hold=performance.now()+1600
  },{passive:false})
  shelf.addEventListener('focusin',e=>{
    if(!e.target.matches(':focus-visible'))return
    const tile=e.target.closest('.tile')
    tabStop(tile)
    const bounds=tile.getBoundingClientRect()
    if(bounds.left<0||bounds.right>shelf.clientWidth)move(bounds.left+bounds.width/2-shelf.clientWidth/2)
  })
  shelf.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const tile=e.target.closest('.tile')
    const target=e.key==='ArrowRight'?(tile.nextElementSibling||reel.firstElementChild):(tile.previousElementSibling||reel.lastElementChild)
    target.querySelector(e.target.matches('button')?'button':'a').focus({preventScroll:true})
  }
  new ResizeObserver(measure).observe(shelf)
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(hero)
  function step(now){
    if(visible&&!paused&&!inside&&!drag&&now>hold&&!document.hidden&&!modal.open&&!shelf.matches(':has(:focus-visible)')&&!$('#sample').matches(':focus-visible')){
      const dt=Math.min(now-start,60)
      move(dt*pitch/7400)
      if(!locked){
        elapsed+=dt
        if(elapsed>interval)select((index+1)%cities.length)
        play.style.setProperty('--progress',elapsed/interval*360+'deg')
      }
    }
    start=now
    requestAnimationFrame(step)
  }
  select(0,false);pause(paused);requestAnimationFrame(step)
}
const screens=[
  ['day','Map','See what’s close','Open the map and see which places you saved around the corner.'],
  ['library','My Spots','Keep a shortlist','Group your places by city or type. Pick a few to send with a personal tip for each one.'],
  ['spotlight','Spotlight','See their best picks','Find the Tokyo coffee shops a friend swears by. Filter their picks by city or type, then tap Spotlight for their favourites.'],
  ['explore','Explore','Ask a friend','Ask for a few favourites and send back your own shortlist.']
]
function showcase(full){
  return `<section class="showcase ${full?'':'reveal'}"><div class="wrap split">
    <div class="device"><div class="frame"><img alt="Spot app preview" src="/spot-preview/day.png"></div><button class="soft" id="light">Night map</button></div>
    <div><small>Spot for iPhone</small><h2>Places worth<br>saving.</h2>
    <div class="choices">${screens.map(([file,label],i)=>`<button data-screen="${i}">${label}</button>`).join('')}</div>
    <div id="feature" aria-live="polite"></div>
    ${full?cta('/iphone/','Try the iPhone demo'):'<a class="textlink" href="/spot-preview/app/">Inside the app '+arrow+'</a>'}</div>
  </div></section>`
}
function phone(){
  const device=$('.device'),screen=$('.frame img')
  const light=$('#light')
  let dark=false
  light.onclick=()=>{dark=!dark;show(0)}
  function show(i){
    const [file,label,title,desc]=screens[i]
    light.hidden=i!==0
    light.textContent=dark?'Day map':'Night map'
    screen.src='/spot-preview/'+(i===0&&dark?'night':file)+'.png'
    screen.alt='Spot '+label+' prototype'+(i===0&&dark?' at night':'')
    $('#feature').innerHTML=`<h3>${title}</h3><p>${desc}</p>`
    all('[data-screen]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(!reduce.matches)screen.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
  }
  all('[data-screen]').forEach((b,i)=>b.onclick=()=>show(i))
  device.onpointermove=e=>{
    if(reduce.matches||e.pointerType!=='mouse')return
    const box=device.getBoundingClientRect()
    $('.frame').style.transform='rotateY('+((e.clientX-box.x)/box.width-.5)*24+'deg) rotateX('+(0.5-(e.clientY-box.y)/box.height)*15+'deg)'
  }
  device.onpointerleave=()=>$('.frame').style.transform=''
  show(0)
}
function faq(){
  return `<section class="wrap faq"><h2>Good to know.</h2>
    ${[
      ['Can I try Spot now?','Yes. You can explore places, save them and make a list here in the browser. The iPhone app is in development. Open the interactive phone demo below.'],
      ['Who can see my places?','Your saves and private notes stay in this browser. Anyone with a list link can see that selection. Notes are left out.'],
      ['Do friends need an account?','No. They can open a shared list, look up addresses on Google Maps and save the places they like.'],
      ['Can I add a place outside the four examples?','Yes. Choose Make a list and type a place and city in the search field. You can add the name directly. Include a street address for a closer match in Maps.']
    ].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
  </section>`
}
function article(privacy){
  main.innerHTML=privacy?`<article class="wrap prose"><h1>Privacy</h1>
   <h3>Saved on this device</h3><p>Saved places, private notes and lists live in this browser’s local storage. Clearing site data removes them from this device. They don’t sync with the iPhone app.</p>
   <h3>Sharing</h3><p>A list link contains the list title, selected place identifiers and any custom names you include. Anyone with the link can read and forward that version. Editing or deleting your copy doesn’t revoke existing links. Private notes stay out of links and copied text.</p>
   <h3>Browser demo</h3><p>This demo simulates phone verification. Use the sample number. Demo saves and photos stay on this device.</p>
   <h3>Directions</h3><p>Opening a Maps link sends the place search to Google. Their privacy policy applies there.</p></article>`:
  `<section class="wrap split about"><div><h1>“Where was that place?”</h1><p>It’s buried in a group chat. Or in a screenshot from last spring. Or in the head of the one friend who knows every good record shop in town.</p><p>Spot gives those recommendations a home. Keep a note on what to order, put a few places together and send them to someone who’ll appreciate them.</p>${cta('/create','Make a list')}</div>
  ${photo(35)}</section><div class="wrap credit">Sample lists and people are fictional. The photos are AI illustrations of the atmosphere. Check the venue and address before you go.</div>${faq()}${waitlist()}`
}
function filters(){
  return `<div class="filters"><input type="search" id="query" placeholder="Search places, neighbourhoods or interests" aria-label="Search places" maxlength="100">
  <select id="city" aria-label="Destination"><option value="">All destinations</option>${cities.map(c=>`<option value="${c}">${stories[c][0]}</option>`).join('')}</select></div>`
}
function matches(kind){
  const q=$('#query').value.trim().toLowerCase(),city=$('#city').value
  return places.filter(p=>(!kind||p.kind===kind)&&(!city||city===p.city)&&[p.name,p.kind,p.area,p.city,p.tip].join(' ').toLowerCase().includes(q))
}
function explore(){
  main.innerHTML=`<section class="wrap page"><h1>Explore places</h1>${filters()}
    <div class="choices">${['All',...new Set(places.map(p=>p.kind))].map(k=>`<button data-kind="${k}">${k}</button>`).join('')}</div>
    <div id="results"></div></section>`
  let kind='All'
  const render=()=>{
    all('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))
    const result=matches(kind==='All'?'':kind)
    $('#results').innerHTML=result.length?grid(result):'<p>No matching places. <a class="textlink" href="/spot-preview/explore/">Clear filters</a></p>'
  }
  all('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;render()})
  $('#query').oninput=$('#city').onchange=render
  render()
}
function place(){
  const p=byID(search.get('id'))
  if(!p)return missing()
  document.title=p.name+' — Spot'
  main.innerHTML=`<section class="wrap split place">${photo(p.pic)}<div>
   <small>${stories[p.city][0]} / ${p.area} / ${p.kind}</small><h1>${p.name}</h1>
   <p>“${p.tip}”</p><small>From ${stories[p.city][2]}’s list</small>
   <div class="actions">${save(p)}${cta('/create?add='+p.id,'Add to a list')}<a class="soft" href="${address(p)}" target="_blank" rel="noopener">Maps ↗</a></div>
   <label>Private note<textarea placeholder="What would you come back for?" maxlength="500">${esc(notes[p.id]||'')}</textarea></label>
   <small id="status">Only on this device</small></div></section>
   <section class="wrap examples"><h2>More in ${stories[p.city][0]}</h2>${grid(places.filter(v=>v.city===p.city&&v!==p).slice(0,4))}</section>`
  $('textarea').oninput=e=>{
    notes[p.id]=e.target.value
    if(write('notes',notes))$('#status').textContent='Saved on this device'
    if(e.target.value&&!saved.has(p.id))toggle(p.id)
  }
}
function savedPage(){
  main.innerHTML=`<section class="wrap page"><div class="row"><h1>Saved</h1>${cta('/create','Make a list')}</div>
   ${lists.length?'<h3>Your lists</h3>'+lists.map((list,i)=>`<div class="listrow"><a href="/spot-preview${shareURL(list)}">${esc(list.title)}<small>${list.items.length} places</small></a><a href="/spot-preview/create/?edit=${i}">Edit</a><button data-delete="${i}">Delete</button></div>`).join(''):''}
   <h3>${saved.size?'Your places':'Save a place to find it here.'}</h3>
   ${grid(saved.size?[...saved].reverse().map(byID).filter(Boolean):places.slice(0,4))}
   <a class="textlink" href="/spot-preview/explore/">Explore more ${arrow}</a></section>`
  all('[data-delete]').forEach(b=>b.onclick=()=>{
    if(!confirm('Remove this list from this browser? Shared copies will still work.'))return
    lists.splice(+b.dataset.delete,1);write('lists',lists);savedPage()
  })
}
function shareURL({title,items}){
  const data=new TextEncoder().encode(JSON.stringify([title,items]))
  return '/share/#'+btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_')
}
function sharedList(){
  const city=search.get('example')
  if(cities.includes(city))return example(city)
  try{
    if(location.hash.length>20000)return
    const str=atob(location.hash.slice(1).replaceAll('-','+').replaceAll('_','/'))
    const [title,raw]=JSON.parse(new TextDecoder().decode(Uint8Array.from(str,c=>c.charCodeAt(0))))
    if(typeof title!=='string'||!title.trim()||title.length>64||!Array.isArray(raw)||!raw.length||raw.length>24)return
    const items=raw.map(x=>{
      if(byID(x))return x
      if(typeof x?.name==='string'&&x.name.trim()&&x.name.length<=100)return {name:x.name}
      throw Error()
    })
    return {title,items}
  }catch{return}
}
function missing(){main.innerHTML=`<section class="wrap page"><h1>That link didn’t work.</h1>${cta('/explore','Find a place')}</section>`}
async function copy(value,label){
  try{await navigator.clipboard.writeText(value);toast(label)}
  catch{
    $('dialog article').innerHTML='<h3>Copy manually</h3><textarea readonly></textarea>'
    $('dialog textarea').value=value;modal.showModal();$('dialog textarea').select()
  }
}
function share(){
  const list=sharedList()
  if(!list)return missing()
  const {title,author,items}=list
  const key=shareURL(list)
  const existing=lists.findIndex(l=>shareURL(l)===key)
  const text=[title,...items.map((item,i)=>{
    const p=byID(item)||item
    return (i+1)+'. '+p.name+'\n'+address(p)
  })].join('\n\n')
  document.title=title+' — Spot'
  main.innerHTML=`<section class="wrap page builder">
   <div class="sticky"><small>${author?'By '+author+' · ':''}${items.length} ${items.length===1?'place':'places'}</small><h1>${esc(title)}</h1>
   <div class="actions"><button id="copyText" class="action">Copy places ${arrow}</button><button id="copyLink" class="soft">Copy link</button></div>
   <p>${['localhost','127.0.0.1'].includes(location.hostname)?'Links work on this Mac while the preview is running. Copy places to send the addresses anywhere.':'Anyone with the link can open this list. Your private notes stay private.'}</p>
   <a class="textlink" href="/spot-preview${existing>=0?'/create?edit='+existing:'/create/'+key.slice(7)}">${existing>=0?'Edit list':'Make it yours'} ${arrow}</a></div>
   <div class="shared">${items.map(item=>line(item,`<a class="map" href="${address(byID(item)||item)}" target="_blank" rel="noopener">Maps ↗</a>${byID(item)?save(byID(item)):''}`,!!author)).join('')}</div>
  </section>`
  $('#copyText').onclick=()=>copy(text,'Places and map links copied')
  $('#copyLink').onclick=()=>copy(location.href,'List link copied')
}
function create(){
  const edit=search.has('edit')?Number(search.get('edit')):-1
  const source=lists[edit]||sharedList()
  const items=source?[...source.items]:[]
  const add=search.get('add')
  if(byID(add)&&!items.includes(add)&&items.length<24)items.push(add)
  main.innerHTML=`<section class="wrap page builder">
  <div class="sticky"><h1>${lists[edit]?'Edit your list':'Make a list'}</h1>
   ${add&&lists.length?`<select id="target" aria-label="Choose a list"><option>New list</option>${lists.map((l,i)=>`<option value="${i}" ${edit===i?'selected':''}>${esc(l.title)}</option>`).join('')}</select>`:''}
   <input id="title" maxlength="64" aria-label="List name" placeholder="Give your list a name" value="${esc(source?.title||'')}">
   <div id="order"></div><button id="finish" class="action">Save & preview ${arrow}</button>
   <small id="hint"></small>
  </div>
  <div class="browse"><h3>Add places</h3>${filters()}<small>Type a name and town to add any place, anywhere.</small><div id="results"></div><button id="review" class="action"></button></div></section>`
  if($('#target'))$('#target').onchange=e=>location.assign('/spot-preview/create/?add='+add+'&edit='+(e.target.selectedIndex-1))
  const title=$('#title'),query=$('#query')
  function status(){
    $('#review').textContent='Review list ('+items.length+') ↑'
    $('#review').hidden=!items.length
    $('#finish').disabled=!items.length||!title.value.trim()
    $('#hint').textContent=!items.length?'Choose a place to start.':!title.value.trim()?'Name your list to save it.':items.length+' of 24 places · Saved in this browser when you finish.'
  }
  $('#review').onclick=()=>$('.sticky').scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
  function render(){
    $('#order').innerHTML=items.map((item,i)=>line(item,`<div class="orderButtons">
      <button data-index="${i}" data-move="-1" aria-label="Move up" ${i?'':'disabled'}>↑</button>
      <button data-index="${i}" data-move="1" aria-label="Move down" ${i===items.length-1?'disabled':''}>↓</button>
      <button data-index="${i}" aria-label="Remove">×</button></div>`)).join('')
    const results=matches().sort((a,b)=>Number(saved.has(b.id))-Number(saved.has(a.id)))
    const name=query.value.trim()
    $('#results').innerHTML=(name?`<button class="custom">+ Add “${esc(name)}” as typed</button>`:'')+
      results.map(p=>line(p.id,`<button data-include="${p.id}" aria-label="Include ${p.name}" aria-pressed="${items.includes(p.id)}">${items.includes(p.id)?tick:'+'}</button>`)).join('')
    status()
  }
  $('#results').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const id=b.dataset.include
    const index=items.indexOf(id)
    if(index>=0)items.splice(index,1)
    else if(items.length>=24)return toast('A list holds up to 24 places.')
    else if(id)items.push(id)
    else{
      const name=query.value.trim()
      if(!name||items.some(x=>x.name===name))return toast('Choose another name')
      items.push({name});query.value=''
    }
    render()
  }
  $('#order').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const i=+b.dataset.index
    const item=items.splice(i,1)[0]
    if(b.dataset.move)items.splice(i+Number(b.dataset.move),0,item)
    render()
  }
  title.oninput=status
  query.oninput=$('#city').onchange=render
  $('#finish').onclick=()=>{
    const list={title:title.value.trim(),items}
    if(lists[edit])lists[edit]=list
    else lists.unshift(list)
    if(write('lists',lists))location.assign('/spot-preview'+shareURL(list))
  }
  render()
}
nav()
const pages={'/':home,'/about':()=>article(false),'/privacy':()=>article(true),'/app':()=>main.innerHTML=showcase(true)+faq()+waitlist(),'/place':place,'/explore':explore,'/share':share,'/create':create,'/saved':savedPage}
pages[route]()
if($('.device'))phone()

if(location.hash==='#join')$('#join')?.scrollIntoView()
if(route==='/share'||route==='/create')window.onhashchange=()=>location.reload()
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-save]')
  if(b)toggle(b.dataset.save)
  if(e.target===modal||e.target.closest('.dismiss'))modal.close()
})
window.addEventListener('pageshow',e=>{if(e.persisted&&route!=='/create')location.reload()})
const entrances=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible')
      entrances.unobserve(entry.target)
    }
  })
},{rootMargin:'0px 0px 40px'})
all('.reveal').forEach(el=>entrances.observe(el))
