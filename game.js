
'use strict';
const questions=[
{q:'Which planet has the shortest day?',a:['Earth','Jupiter','Mars','Saturn'],c:1,f:'Jupiter rotates once in about ten hours.'},
{q:'Which country won the first men’s Cricket World Cup in 1975?',a:['England','Australia','West Indies','India'],c:2,f:'West Indies defeated Australia in the final at Lord’s.'},
{q:'What is the chemical symbol for gold?',a:['Ag','Fe','Au','Cu'],c:2,f:'Au comes from the Latin word aurum.'},
{q:'Which is the largest ocean on Earth?',a:['Atlantic','Indian','Arctic','Pacific'],c:3,f:'The Pacific is the largest ocean by area.'},
{q:'How many squares are on a standard chessboard?',a:['48','56','64','72'],c:2,f:'A chessboard has eight rows of eight squares.'}
];
const modal=document.querySelector('#game'),content=document.querySelector('#content'),modeLabel=document.querySelector('#modeLabel');
let mode='quiz',index=0,score=0,answered=false;
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function btn(txt,fn,cls='btn'){const b=el('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b;}
function heading(txt){const h=el('h2',txt);h.id='dialogTitle';return h;}
function openMode(next){mode=next;index=0;score=0;answered=false;render();if(!modal.open)modal.showModal();}
function render(){
content.replaceChildren();
modeLabel.textContent=mode==='host'?'Host preview · Local only':mode==='join'?'Join a game':'Solo quiz · 5 questions';
if(mode==='join'){content.append(heading('Play together — coming next'),el('p','Live room codes and cross-device multiplayer are not connected in this prototype. You can still try the free quiz on this device.','status'),btn('Play solo demo',()=>openMode('quiz')));return;}
if(index>=questions.length){content.append(heading(mode==='host'?'Round complete!':'Quiz complete!'));if(mode==='quiz')content.append(el('p',score+' / '+questions.length,'score'));content.append(el('p',mode==='host'?'Thanks for hosting the demo.':'Good games. Better together.','status'),btn('Play again',()=>openMode(mode)));return;}
const q=questions[index];
content.append(el('p','Question '+(index+1)+' of '+questions.length,'status'));
const progress=el('div',undefined,'progress');progress.setAttribute('aria-hidden','true');const fill=el('div');fill.style.width=((index+1)/questions.length*100)+'%';progress.append(fill);content.append(progress,heading(q.q));
const opts=el('div',undefined,'options'),feedback=el('p','','feedback');feedback.setAttribute('role','status');
const actions=el('div',undefined,'modal-actions');
const next=btn(index===questions.length-1?'Finish round':'Next question',()=>{index++;answered=false;render();});next.disabled=true;
if(mode==='host'){
q.a.forEach((answer,i)=>opts.append(el('div',String.fromCharCode(65+i)+'. '+answer,'option')));
const reveal=btn('Reveal answer',()=>{if(answered)return;answered=true;opts.children[q.c].classList.add('correct');feedback.textContent='Answer: '+q.a[q.c]+'. '+q.f;next.disabled=false;reveal.disabled=true;},'btn secondary');actions.append(reveal);
}else{
q.a.forEach((answer,i)=>{const option=btn(String.fromCharCode(65+i)+'. '+answer,()=>{if(answered)return;answered=true;if(i===q.c)score++;Array.from(opts.children).forEach((b,j)=>{b.disabled=true;if(j===q.c)b.classList.add('correct');else if(j===i)b.classList.add('wrong');});feedback.textContent=(i===q.c?'Correct! ':'Not quite. ')+q.f;next.disabled=false;},'option');opts.append(option);});
}
actions.append(next);content.append(opts,feedback,actions);
}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openMode(b.dataset.open)));
document.querySelector('#close').addEventListener('click',()=>modal.close());
