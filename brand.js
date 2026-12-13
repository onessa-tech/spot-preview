// The same six rounded arms and open centre are used by the enamel shader.
const spotBrand=(()=>{
  const point=(angle,x,y)=>{
    const a=angle*Math.PI/180
    return [50+x*Math.cos(a)-y*Math.sin(a),50+x*Math.sin(a)+y*Math.cos(a)].map(v=>v.toFixed(3)).join(' ')
  }
  const arms=Array.from({length:6},(_,i)=>{
    const a=15+60*i
    return (i?'L':'M')+point(a,28.406,-16.4)+' A16.4 16.4 0 1 1 '+point(a,28.406,16.4)
  }).join(' ')
  const symbol=`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="spotSymbol" viewBox="0 0 100 100"><path fill="#fa4b21" fill-rule="evenodd" d="${arms}Z M38.1 50a11.9 11.9 0 1 0 23.8 0a11.9 11.9 0 1 0-23.8 0Z"/></svg>`
  // Custom lettering with matched p and o bowls, and a short curved terminal on the t.
  const type=`<svg xmlns="http://www.w3.org/2000/svg" class="spotType" viewBox="0 0 218 96" fill="currentColor" aria-hidden="true">
    <path d="M50 34H34C33.5 29 30 27 25 27C20 27 17 29 17 32C17 41 51 33 51 55C51 67 40 74 25 74C11 74 1 68 0 54H16C17 59 20 61 26 61C31 61 35 59 35 56C35 47 1 55 1 33C1 22 11 15 25.5 15C40 15 49 22 50 34Z"/>
    <path fill-rule="evenodd" d="M54 16H71V22C75 17 81 15 88 15C103 15 114 28 114 44.5S103 74 88 74C81 74 75 72 71 67V94H54ZM70 44.5a13.5 14 0 1 0 27 0a13.5 14 0 1 0-27 0Z"/>
    <path fill-rule="evenodd" d="M116 44.5a30.5 29.5 0 1 0 61 0a30.5 29.5 0 1 0-61 0ZM133 44.5a13.5 14 0 1 0 27 0a13.5 14 0 1 0-27 0Z"/>
    <path d="M184 1H201V16H216V30H201V50Q201 59 210 59H217V73H206Q184 73 184 52V30H175V16H184Z"/>
  </svg>`
  const drawings={
    milan:'M2 21H22 M3 21V10L6.5 13V6L10 10L12 3L14 10L17.5 6V13L21 10V21 M6.5 16V18 M17.5 16V18 M10 21V17Q10 15 12 14Q14 15 14 17V21',
    puglia:'M2 15Q4.5 13 7 15T12 15T17 15T22 15 M2 20Q4.5 18 7 20T12 20T17 20T22 20 M7 11A5 5 0 0 1 17 11 M12 1V3 M5 4L6.5 5.5 M19 4L17.5 5.5 M2 10H4 M20 10H22',
    tokyo:'M12 2V6 M9 6H15 M10.5 6L9 12 M13.5 6L15 12 M7 12H17L16 14H8Z M9 14L5 22 M15 14L19 22 M7 19Q12 14 17 19 M4 22H7 M17 22H20',
    london:'M5 19Q3 19 3 17V6Q3 3 6 3H18Q21 3 21 6V17Q21 19 19 19Z M3 9H21 M3 15H21 M9 3V9 M15 3V9 M9 9V15 M17 9V15 M6 20V21 M18 20V21'
  }
  function city(name){
    const key=name.toLowerCase()
    return drawings[key]?`<svg class="cityStamp ${key}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${drawings[key]}"/></svg>`:''
  }
  return {symbol,type,city}
})()
