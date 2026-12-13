// Sample editorial walks. Order, timing and notes belong to the guide, not the venue.
const walks=[
 ['A slow Sunday in Brera','Milan','Amara','milan','Half a day · On foot',
 'A morning built around a single painting. Start in the courtyard on Via Brera. Leave the last hour unplanned.',
 [[1,'10:00','Pinacoteca di Brera','Walk a lap of the courtyard before you go upstairs. Inside, find Hayez’s The Kiss. Look at the foot already on the step. Now go back and look at the hands. Give the rest of the rooms half an hour.'],
 [2,'11:15','Caffè Fernanda','Stay inside the gallery for coffee. Face the blue wall and see how many of the colours from the paintings made it into the room. If you brought someone, each choose one painting you’d take home.'],
 [9,'12:30','Fioraio Bianchi','Walk north through the small streets around Via Solferino. For lunch, ask for a table by the flowers. If the room is full or closed, pick up a sandwich and take it to Parco Sempione instead.'],
 [7,'15:00','Bar Jamaica','Loop back down Via Brera. Take a street-facing seat and watch the academy doors. This is the stop to skip if you’re short on time. The courtyard is just across the way.']]],
 ['Tokyo on vinyl','Tokyo','Sofia','listening','Afternoon to late · Walk & train',
 'Bring headphones and leave space in your bag for one record. I start in Nakameguro and let a single sleeve decide what I listen to on the train home.',
 [[20,'13:00','Onibus Coffee','Start near Nakameguro Station. If the upstairs window seat is free, sit where you can see the trains. Play a song you’ve been wearing out and write down the name of the bass player. You have your first search term.'],
 [25,'14:00','Daikanyama T-Site','Cross the river and take the uphill streets into Daikanyama. Browse the photography books before you look for music. Pick a cover you’d put on a wall. Save the photographer’s name beside the track.'],
 [21,'16:00','Tower Records Shibuya','Take the train one stop to Shibuya. Give the Japanese jazz section a full hour. Try a record by the musician you wrote down, then look for the same name in the credits on another sleeve. That second record is usually the one I buy.'],
 [22,'19:00','Nonbei Yokocho','Walk back towards the station along the tracks. Go in a pair at most. Ask about the cover charge before sitting down and keep the record bag at your feet. If the little bars are full, take your new album for a walk instead.']]],
 ['Florence at dusk','Florence','Luca','florence','3 hours · Uphill walk & dinner',
 'Work backwards from sunset. The last stretch is steep, so I save the longest pause for the garden and leave the big view until the end.',
 [[17,'Two hours before sunset','Ditta Artigianale','Pick the Via dei Neri café. Have a quick espresso at the counter, fill your water bottle and head for Ponte alle Grazie. From the middle of the bridge, look west for your first view of Ponte Vecchio.'],
 [18,'75 minutes before','Giardino delle Rose','On the south bank follow the streets towards Porta San Miniato. Take the climb in two parts. Pause at a bench between the sculptures. If the gates are shut, stay on the steps up to the piazzale.'],
 [16,'25 minutes before','Piazzale Michelangelo','Walk past the first knot of people and along the terrace. Watch the light move across the roofs towards the river. Stay a little after the sun disappears, when the bridges start to stand out.'],
 [15,'After dark','Buca Mario','Allow time to walk back across the river to Piazza degli Ottaviani. Book ahead for dinner and check the serving size before ordering a steak to share. For a shorter evening, end on the south bank instead.']]],
 ['Milan after six','Milan','Marco','lounge','An evening · Walk & tram',
 'Start in Brera with a friend. The first two stops are close enough to swap. The last one is a trip across town, so make that call before you leave the centre.',
 [[14,'18:00','N’Ombra de Vin','Go down to the cellar on Via San Marco. Ask for a glass from Lombardy and something small to share. Take a photo of the label if you like it. It makes a better reminder than a tasting note.'],
 [7,'19:15','Bar Jamaica','Walk south towards the academy and pause outside first. If you can get a table on the street, stay for a soda and watch Brera change shifts. This is the easier meeting point for anyone joining late.'],
 [0,'21:00','Bar Basso','Head east to Via Plinio by tram or taxi. Ask about the Sbagliato and decide on the size before ordering. If the pavement is packed, one person should find a table while the other orders.']]],
 ['Tokyo in a day','Tokyo','Atlas Editions','tokyo','One day · Train & walk',
 'Follow the city from a rail-side coffee shop to a rooftop. Keep the end of the day flexible for the weather and book the view first.',
 [[20,'09:00','Onibus Coffee','Start near the tracks at Nakameguro. Grab a coffee, follow the river for a few blocks and turn back before the next bridge. The walk to Daikanyama goes uphill.'],
 [25,'10:30','Daikanyama T-Site','Give everyone twenty minutes to find a book for someone else. Meet back outside and swap choices. Take the train via Shibuya to Harajuku after lunch.'],
 [23,'14:30','Yoyogi Park','Enter from the Harajuku side and walk beyond the first lawn. Pick a quiet loop under the trees. Leave enough time to walk down to Shibuya before your booked entry.'],
 [24,'Before sunset','Shibuya Sky','Look for the crossing first, then trace the green edge of the park you just walked through. If the rooftop is closed, return to street level and watch one change of lights from each side.']]],
 ['Florence on foot','Florence','Florence City Desk','garden','Half a day · Steps & hills',
 'Walk from the market to the south bank, with a pause on each side of the Arno. Save this for a day when you can manage a long flight of steps.',
 [[19,'Morning','Mercato Centrale','Start downstairs when the stalls are open. Assemble a picnic from bread, cheese and a piece of fruit. If you arrive later, pick up lunch near the river instead.'],
 [17,'Midday','Ditta Artigianale','Make for Via dei Neri by way of the Duomo and Piazza della Signoria. Stop for a coffee and check the garden gates’ closing time before you cross Ponte alle Grazie.'],
 [18,'Early afternoon','Giardino delle Rose','Climb from San Niccolò. Take the first shady seat and look for the bronze suitcase that frames the skyline. If the garden is closed, continue up the steps.'],
 [16,'Last stop','Piazzale Michelangelo','Walk to the river-facing edge of the terrace. Try to pick out the market dome where you started. For an easier return, check the bus departures from the square before you head down.']]]
]
function fillRoutes(){
 for(const g of s.guides){
  if(!g.author||g.trip)continue
  const story=walks.find(w=>w[0]===g.title&&w[2]===who(g.author))
  if(!story)continue
  const [,,,image,duration,desc,steps]=story
  Object.assign(g,{image,desc,route:{duration,times:{}},tips:{},ids:steps.map(r=>r[0])})
  for(const [id,time,,note] of steps){g.tips[id]=note;g.route.times[id]=time}
 }
}
function routeStop(g,id){
 return `<section class="routeStop"><small>${e(g.route.times[id])}</small>${item(id)}<p>${e(g.tips[id])}</p>${btn('save:'+id,I(s.saved.includes(id)?'check':'save')+(s.saved.includes(id)?'Saved':'Save spot'),'pill')}</section>`
}
function quickKinds(){
 return '<div class="rail quick">'+[['','All'],...Object.entries(kinds).filter(([k])=>k!=='pin')].map(([k,name])=>btn('listKind:'+k,(k?badge(k):'')+name,'pill '+(k===mapKind?'on':''))).join('')+'</div>'
}
let candidates=[],chosenPlaces=[]
async function startPicks(){
 chosenPlaces=[]
 const local=all().filter(p=>p.city===city&&!s.external?.[p.id]&&!s.saved.includes(p.id)&&tasteScore(p)>0)
 candidates=local.sort((a,b)=>tasteScore(b)-tasteScore(a)).slice(0,7)
 go('starter')
 if(candidates.length>=3)return
 const active=page,center=L.latLng(cities[city])
 const extra=await Promise.all(s.interests.slice(0,5).map(k=>nearbyPOI(center,topics.find(t=>t[1]===k&&(!t[3]||k==='vinyl')))))
 if(active!==page)return
 for(const p of extra.flat().sort((a,b)=>tasteScore(b)-tasteScore(a))){
  if(candidates.length>=7)break
  if(![...candidates,...all().filter(x=>x.city===city)].some(x=>normalize(x.name)===normalize(p.name)))candidates.push({...p,city})
 }
 $('#pickRows').innerHTML=firstRows()||'<p>No more matches here. Try another interest or explore the map.</p>'
}
function firstRows(){
 return candidates.map((p,i)=>btn('firstPin:'+i,`${printPhoto(photoKey(p),"firstPhoto")}<span class="grow"><b>${e(p.name)}</b><small>${kinds[p.kind]} · ${p.id==null?'OpenStreetMap':e(who(p.author))}</small></span>${I(chosenPlaces.includes(i)?'check':'plus')}`,'item firstPin')).join('')
}
function starterPage(){
 return `<div class="scene starter">${art(0)}<div class="scroll">${header('Your first picks',btn('startMap','Skip','ghost'))}<h1>Where would<br>you go first?</h1><p>Save a few places in ${e(city)}. Only you can see your picks.</p><div id="pickRows">${firstRows()||'Looking for places…'}</div></div><div class="tasteFoot">${btn('startMap','Open map','primary')}</div></div>`
}
function toggleFirst(i,el){
 const has=chosenPlaces.includes(i)
 chosenPlaces=has?chosenPlaces.filter(j=>j!==i):[...chosenPlaces,i]
 el.lastElementChild.outerHTML=I(has?'plus':'check')
 el.setAttribute('aria-pressed',!has)
 $('.starter .tasteFoot button').textContent=chosenPlaces.length?'Save '+count(chosenPlaces.length)+' & open map':'Open map'
 $('.starter .bar .ghost').hidden=!!chosenPlaces.length
}
function buildMap(){
 const ids=chosenPlaces.map(i=>record(candidates[i]))
 s.saved=[...new Set([...ids,...s.saved])];persist()
 showMap()
 if(ids.length)map.fitBounds(ids.map(i=>place(i)),{maxZoom:16,paddingTopLeft:[32,155],paddingBottomRight:[32,190],animate:false})
}
