const spotBrand=(()=>{
  const symbol=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="duoSymbol" aria-hidden="true"><g transform="rotate(-11 50 50)"><path fill="currentColor" d="M6 48C6 23 22 6 46 6C64 6 73 14 71 24C68 36 50 30 39 40C28 50 35 70 21 71C11 72 6 62 6 48Z" fill-rule="evenodd" /><g transform="rotate(180 50 50)"><path fill="currentColor" d="M6 48C6 23 22 6 46 6C64 6 73 14 71 24C68 36 50 30 39 40C28 50 35 70 21 71C11 72 6 62 6 48Z" fill-rule="evenodd" /></g></g></svg>`
  const type=`<svg class="duoType" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 68" ><path fill="currentColor" d="M42 8C50 15 45 24 38 25C35 26 33 25 33 27C33 30 48 30 48 45C48 58 37 64 24 64C9 64 1 59 1 50C1 44 6 41 12 41C16 41 17 39 14 38C7 36 2 32 2 23C2 4 28 -3 42 8Z M51 51C50 42 50 27 52 19C55 5 64 2 78 2C94 2 103 11 103 24C103 40 95 43 84 46C75 49 80 64 65 64C56 64 52 60 51 51ZM72.5 23C72.5 33 80.5 33 80.5 23C80.5 14 72.5 14 72.5 23Z"/><g transform="translate(105 1) scale(0.65)"><g class="turn" transform="rotate(0 50 50)"><g transform="rotate(-11 50 50)"><path fill="currentColor" d="M6 48C6 23 22 6 46 6C64 6 73 14 71 24C68 36 50 30 39 40C28 50 35 70 21 71C11 72 6 62 6 48Z" fill-rule="evenodd" /><g transform="rotate(180 50 50)"><path fill="currentColor" d="M6 48C6 23 22 6 46 6C64 6 73 14 71 24C68 36 50 30 39 40C28 50 35 70 21 71C11 72 6 62 6 48Z" fill-rule="evenodd" /></g></g></g></g><g transform="translate(14 0) scale(1)"><path fill="currentColor" d="M156 15C156 5 167 2 184 2C203 2 214 4 214 15C214 29 200 23 200 33L200 47C200 58 195 64 185 64C174 64 169 59 169 47V33C169 24 156 29 156 15Z" fill-rule="evenodd" /></g></svg>`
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
