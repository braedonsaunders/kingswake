import {actions,buttonNames} from './pad.js'
const line=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
export const signs=Object.fromEntries(Object.entries({
 ship:'M3 16h18l-3 4.5H6zM11 3v11M11 4c5 2 7 5 7.5 9H11M9 6.5C7 8.5 5.5 10.500 5 13.500h4',
 book:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13',
 quests:'M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 0 3-3V6a2 2 0 1 0-4 0v2h4M12 9h3.500M12 12.500h3.500',
 map:'M3.500 6L9 4l6 2 5.500-2v14L15 20l-6-2-5.500 2zM9 4v14M15 6v14',
 fish:'M3 12c4-6 11-6 14-1l4-3.500v9L17 13c-3 5-10 5-14-1zM7.500 11v.200',
 build:'M4.500 20L13 10.500M9.500 7.500c2-4 5-5 8-3.500l3.500 3-3.500 4.500-8-4z',
 workshop:'M3 10h18v3H3zM5 13v7M19 13v7M5 17h14M8 10V5.500h6V10',
 journal:'M6 3.500h12v17H6zM9.500 3.500v17M12.500 8h3M12.500 11.500h3',
 gear:'M6 10a6 6 0 0 1 12 0v10.500H6zM9 10h6M9 14h6v4H9zM9.500 4.500c0-2.500 5-2.500 5 0',
 lute:'M12.500 11.500L20 4M18 3l3 3M13 11c1.500 1.500 1 3-.500 4-.800.600-.600 2-1.500 3.200-1.600 2-4.600 2-6.200.300s-1.700-4.600.300-6.200c1.200-.900 2.600-.700 3.200-1.500 1-1.300 3.200-1.300 4.700.200z',
 spyglass:'M3 10h3v4H3zM6 9h4v6H6zM10 8h6v8h-6zM16 6h5v12h-5zM12 16l-3 5m3-5 3 5',
 pilot:'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 2v20M2 12h20M5 5l14 14M19 5L5 19',
 passage:'M3 7.500h10M5 12h13M3 16.500h10M15 6l6 6-6 6',
 orders:'M4 10v4l3 .500L9 20h2.500l-1.200-5L19 18V6L7 9.500zM21.500 10v4',
 crew:'M8 5a2.700 2.700 0 1 0 0 5.400A2.700 2.700 0 0 0 8 5M3 19c0-8 10-8 10 0M16.500 7a2.200 2.200 0 1 0 0 4.400M15.500 13.500c3.500-.500 5.500 2 5.500 5.500',
 hunt:'M6 21V3M6 4c5-2 7 2 12 0v9c-5 2-7-2-12 0',
 stern:'M4 15l12-5 2 4.500-12 5zM16 9.500l3-1.200 2.500 5.700-3 1.200M6.500 20.500a2 2 0 1 0 .100 0',
 guide:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 9.700c0-3.700 5-3.700 5-.400 0 2-2.500 2.200-2.500 4.300M12 16.700v.200'
}).map(([k,d])=>[k,line(d)]))
// The pad itself, with what every part of it does written beside it.
const sea={0:'Drop anchor',1:'Brace for a hit',2:'Dock, board, salvage, land',3:'Wheel  ·  tap to centre the view',4:'Port broadside',5:'Starboard broadside',6:'Aim',7:'Fire',8:'Inventory',9:'Pause',10:'All hands (burst)',11:'Tap for glass or tracking · Hold for fleet',12:'More sail',13:'Less sail',14:'Chart',15:'Repair'}
export function diagram(map,afloat){
 const does=i=>afloat?sea[i]:Object.keys(map).filter(k=>map[k]===i).map(k=>actions[k]).join(', ')||'—'
 const parts=[],say=(x,y,end,n,text)=>parts.push(`<text x="${x}" y="${y}" text-anchor="${end}"><tspan class="n">${n}</tspan>  ${text}</text>`)
 const lead=(...p)=>parts.push(`<path class="c" d="M${p.join('L')}"/>`)
 const L=192,R=668
 lead('200 60','300 60');say(L,65,'end','LT',does(6));lead('200 98','296 98');say(L,103,'end','LB',does(4))
 lead('200 156','292 156');say(L,161,'end','Left stick',afloat?'Steer. Forward for more sail, back for less':'Move');say(L,181,'end','Press LS',does(10))
 lead('200 252','346 252');for(const [i,[k,y]]of [[12,232],[13,252],[14,272],[15,292]].entries())say(L,y+5,'end',buttonNames[k],does(k))
 lead('660 60','560 60');say(R,65,'start','RT',does(7));lead('660 98','564 98');say(R,103,'start','RB',does(5))
 lead('660 130','561 130');say(R,135,'start','Y',does(3));lead('660 158','589 158');say(R,163,'start','B',does(1))
 lead('660 186','576 176 561 172');say(R,191,'start','X',does(2));lead('660 214','600 214 556 192');say(R,219,'start','A',does(0))
 lead('660 262','516 240');say(R,267,'start','Right stick','Look around');say(R,287,'start','Press RS',does(11))
 lead('404 146','404 30');say(396,28,'end','View',does(8));lead('456 146','456 30');say(464,28,'start','Menu',does(9))
 const face=(x,y,k,c)=>`<circle cx="${x}" cy="${y}" r="13.500" fill="#10191c" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" style="fill:${c};font-weight:700">${k}</text>`
 const stick=(x,y)=>`<circle class="k" cx="${x}" cy="${y}" r="27"/><circle class="k" cx="${x}" cy="${y}" r="17"/>`
 return `<svg class="pad-map" viewBox="0 0 860 392" role="img" aria-label="Controller layout"><path class="k" d="M296 84C300 60 318 46 344 48L352 74Z"/><path class="k" d="M564 84C560 60 542 46 516 48L508 74Z"/><path class="k" d="M284 104C300 82 340 74 384 82L380 98Z"/><path class="k" d="M576 104C560 82 520 74 476 82L480 98Z"/>
 <path class="body" d="M300 100C330 84 368 88 392 96H468C492 88 530 84 560 100C612 126 652 252 650 316C648 372 600 382 572 342C552 314 530 292 500 290H360C330 292 308 314 288 342C260 382 212 372 210 316C208 252 248 126 300 100Z"/>
 ${stick(318,156)+stick(490,232)}<circle class="k" cx="372" cy="232" r="33"/><path d="M364 210h16v14h14v16h-14v14h-16v-14h-14v-16h14z" fill="#0f1c1f" stroke="#ffffff50"/>
 ${face(546,130,'Y','#ffd257')+face(574,158,'B','#ff7a6b')+face(518,158,'X','#6fb4ff')+face(546,186,'A','#7fdc6b')}
 <circle class="k" cx="404" cy="156" r="9"/><circle class="k" cx="456" cy="156" r="9"/><circle class="k" cx="430" cy="122" r="15"/><path d="M422 128h16l-2.500 3.500h-11zM430 112v14c3-1 6-2 7-4-1-5-4-8-7-10z" fill="#e8c98c"/>${parts.join('')}</svg>`
}
