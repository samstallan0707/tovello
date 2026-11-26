'use strict';
(()=>{
const main=document.querySelector('#display'),meta=document.querySelector('#display-meta'),clock=document.querySelector('#display-clock'),full=document.querySelector('#fullscreen'),origin=location.origin;
let state={stage:'waiting'},last=0;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const add=(p,...nodes)=>{p.append(...nodes);return p;};
function render(){const s=state;main.replaceChildren();meta.textContent=s.edition||'The Big Quiz';const c=el('section',undefined,'display-center');
if(s.stage==='question'||s.stage==='review'){add(c,el('div',s.stage==='review'?'Answer review · '+s.total+' / 60':'Round '+s.roundNumber+' · '+s.round+' · Question '+s.number+' of 10','eyebrow'),el('h1',s.question));if(s.options?.length){const options=el('div',undefined,'display-options');s.options.forEach((x,i)=>add(options,el('div',String.fromCharCode(65+i)+'. '+x,'display-option'+(s.stage==='review'&&s.correct===i?' correct':''))));add(c,options);}
if(s.stage==='review'&&typeof s.answer==='string')add(c,el('p','Answer: '+s.answer,'display-answer'));}
else if(s.stage==='round')add(c,el('div','Round '+s.roundNumber,'eyebrow'),el('h1',s.round),el('p','Get ready for the next ten questions.'));
else if(s.stage==='review-ready')add(c,el('div','Questions complete','eyebrow'),el('h1','Time for the answers!'),el('p','Pens down. Get ready to review.'));
else if(s.stage==='done'){add(c,el('div','The Big Quiz','eyebrow'),el('h1','Thanks for playing!'));if(s.rankings?.length){const list=el('ol',undefined,'display-ranking');for(const t of s.rankings)add(list,add(el('li'),el('span',t.place+'. '+t.name),el('strong',t.score+' pts')));add(c,list);}}
else add(c,el('div','The Big Quiz','eyebrow'),el('h1','Waiting for the host'),el('p','Get ready for a great quiz night.'));
add(main,c);tick();}
function tick(){const s=state;if(s.stage==='question'&&(s.deadline||s.paused!==null&&s.paused!==undefined)){const ms=s.paused!==null&&s.paused!==undefined?s.paused:Math.max(0,s.deadline-Date.now());clock.textContent=s.paused!==null&&s.paused!==undefined?'Paused · '+Math.ceil(ms/1000)+'s':ms<=0?'Time is up':Math.ceil(ms/1000)+'s';}else clock.textContent='';}
window.addEventListener('message',e=>{if(e.origin!==origin||e.source!==window.opener||e.data?.type!=='tovello-display-state')return;state=e.data.data||{stage:'waiting'};last=Date.now();render();});
function ready(){if(window.opener&&!window.opener.closed)window.opener.postMessage({type:'tovello-display-ready'},origin);}
full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){full.textContent='Use F11 for full screen';}});
document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
setInterval(()=>{tick();if(window.opener?.closed&&state.stage!=='waiting'){state={stage:'waiting'};render();}else if(!last)ready();},500);ready();render();
})();