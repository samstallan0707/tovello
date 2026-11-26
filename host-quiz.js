'use strict';
(()=>{
const packs=window.TOVELLO_PACKS||[],app=document.querySelector('#quiz'),key='tovello.host.v2',origin=location.origin;
let db={sessions:{},completed:{}},persistent=true,pack=null,s=null,timer=null,popup=null,privateOpen=false,displayStatus=null,screenReady=false;
try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old&&old.sessions&&old.completed)db=old;const legacy=JSON.parse(localStorage.getItem('tovello.bigquiz.v1')||'null');for(const p of packs){const c=legacy?.completed?.['host:'+p.id];if(c&&!db.completed[p.id])db.completed[p.id]=c;}}catch(e){persistent=false;}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const add=(parent,...nodes)=>{parent.append(...nodes);return parent;};
const btn=(text,fn,cls='btn')=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
const link=(text,href)=>{const a=el('a',text,'btn secondary');a.href=href;return a;};
const qs=()=>pack.rounds.flatMap((r,round)=>r.questions.map(q=>({...q,round})));
const qAt=i=>qs()[i];
function save(){try{localStorage.setItem(key,JSON.stringify(db));}catch(e){persistent=false;}}
function persist(){if(pack&&s)db.sessions[pack.id]=s;save();}
function clear(){if(timer!==null)clearInterval(timer);timer=null;app.replaceChildren();}
function title(k,t,d){const box=el('div');add(box,el('div',k,'eyebrow'),el('h1',t,'qtitle'));if(d)add(box,el('p',d,'qintro'));return box;}
function rankings(){const teams=s.teams.map(t=>({name:t.name,score:Object.values(s.marks).filter(ids=>ids.includes(t.id)).length})).sort((a,b)=>b.score-a.score);let last=null,place=0;return teams.map((t,i)=>{if(t.score!==last){place=i+1;last=t.score;}return {...t,place};});}
function rank(){const list=el('ol',undefined,'qranking');for(const t of rankings())add(list,add(el('li'),el('span',t.place+'. '+t.name),el('strong',t.score+' pts')));return list;}
function canPublicReveal(){return !!(s&&s.phase==='review'&&s.asked.length===qs().length&&s.publicReveal);}
function payload(){if(!pack||!s||s.presentation!=='display')return{stage:'waiting'};
const base={edition:pack.title,stage:s.phase};
if(s.phase==='round'){const q=qAt(s.index);return{...base,round:pack.rounds[q.round].name,roundNumber:q.round+1};}
if(s.phase==='question'||s.phase==='review'){
const i=s.phase==='review'?s.reviewIndex:s.index,q=qAt(i);
const publicData={...base,round:pack.rounds[q.round].name,roundNumber:q.round+1,number:i%10+1,total:i+1,question:q.q,options:s.show?q.options:[],deadline:s.phase==='question'?s.deadline:null,paused:s.phase==='question'?s.paused:null};
if(canPublicReveal()){publicData.answer=q.options[q.answer];publicData.correct=s.show?q.answer:null;}return publicData;
}
if(s.phase==='review-ready')return{...base,stage:'review-ready'};
if(s.phase==='done')return{...base,stage:'done',rankings:rankings()};
return{stage:'waiting'};}
function connected(){return popup&&!popup.closed&&screenReady;}
function updateStatus(){if(displayStatus)displayStatus.textContent=connected()?'Audience window connected.':popup&&!popup.closed?'Connecting to audience window…':'Audience window not open.';}
function publish(){if(popup&&!popup.closed){try{popup.postMessage({type:'tovello-display-state',data:payload()},origin);}catch(e){screenReady=false;}}updateStatus();}
window.addEventListener('message',e=>{if(e.origin!==origin||e.source!==popup||e.data?.type!=='tovello-display-ready')return;screenReady=true;publish();});
window.addEventListener('pagehide',()=>{if(popup&&!popup.closed)try{popup.postMessage({type:'tovello-display-state',data:{stage:'waiting'}},origin);}catch(e){}});
function openDisplay(){if(!s)return;if(s.presentation!=='display'){s.presentation='display';persist();}if(!popup||popup.closed){screenReady=false;popup=window.open('display.html','tovello-audience-'+Math.random().toString(36).slice(2),'popup,width=1200,height=750');if(!popup){alert('The audience window was blocked. Allow pop-ups for this website and try again.');render();return;}}else popup.focus();render();}
function toolbar(){const bar=el('div',undefined,'host-toolbar');add(bar,btn('← Editions',library,'btn secondary'),el('span',pack.title+' · '+(s.presentation==='display'?'Audience display':'Read-out only'),'status'),btn(connected()?'Focus audience display':'Open audience display',openDisplay,'btn secondary'));if(s.presentation==='display')add(bar,btn('Switch to read-out',()=>{s.presentation='read';persist();publish();if(popup&&!popup.closed)popup.close();popup=null;screenReady=false;render();},'btn secondary'));displayStatus=el('span','','host-display-status');add(bar,displayStatus);updateStatus();return bar;}
function library(){clear();pack=null;s=null;privateOpen=false;displayStatus=null;publish();add(app,title('The Big Quiz · Host','Choose your quiz edition.','Six rounds of ten questions. Read out the quiz or control a separate screen for your audience.'));add(app,link('Play solo instead','quiz.html'));const grid=el('div',undefined,'qgrid');
for(const p of packs){const saved=db.sessions[p.id],resume=saved&&saved.phase!=='done',done=!!db.completed[p.id];const card=el('article',undefined,'qcard');add(card,el('span',resume?'In progress':done?'Completed':'Ready to play','pill ready'),el('h2',p.title),el('p','6 rounds · 60 questions'),btn(resume?'Resume quiz':done?'Replay edition':'Set up quiz',()=>{pack=p;privateOpen=false;if(resume){s=saved;render();return;}if(done&&!confirm('This edition has already been completed. Replay the same questions?'))return;setup();}));add(grid,card);}
const locked=el('article',undefined,'qcard'),disabled=btn('Not released',()=>{},'btn secondary');disabled.disabled=true;add(locked,el('span','Locked · planned','pill'),el('h2','Edition 003'),el('p','Future weekly release'),disabled);add(grid,locked);add(app,grid,el('div',persistent?'Progress is saved in this browser. The new host workflow keeps old completed edition markers; any in-progress session from v0.3.0 starts afresh.':'Browser storage unavailable. Progress only lasts while this page is open.','note qnote'));}
function setup(){clear();add(app,btn('← Back to editions',library,'btn secondary'),title('Host setup',pack.title,'Choose how you want to run the quiz. All questions come before the answer review.'));const form=el('form',undefined,'panel qform');add(form,el('h2','Presentation style'));const choices=el('div',undefined,'host-choice');let selected='read';for(const [value,name,desc] of [['read','Read-out only','One screen for the host. Read questions aloud and reveal answers privately.'],['display','Audience display','Open a separate TV or projector window. No answers appear there until all 60 questions are asked.']]){const l=el('label'),r=el('input');r.type='radio';r.name='presentation';r.value=value;r.checked=value===selected;r.addEventListener('change',()=>{selected=r.value;});add(l,r,add(el('span'),el('strong',name),el('small',desc)));add(choices,l);}add(form,choices);
const field=el('div',undefined,'field'),label=el('label','Time per question'),select=el('select');label.htmlFor='seconds';select.id='seconds';for(const n of [0,15,20,30,45,60]){const o=el('option',n?n+' seconds':'No countdown');o.value=n;o.selected=n===0;add(select,o);}add(field,label,select);add(form,field);
const check=el('label',undefined,'qcheck'),show=el('input');show.type='checkbox';show.checked=true;add(check,show,el('span','Include multiple-choice options (on host and audience screens)'));add(form,check);
const f=el('div',undefined,'field'),l=el('label','Team names (optional, one per line)'),teams=el('textarea');l.htmlFor='teams';teams.id='teams';teams.placeholder='Leave blank if teams mark their own sheets';teams.maxLength=900;add(f,l,teams,el('p','If entered, mark each team’s correct answers during the review to build a leaderboard.','status'));add(form,f);
const error=el('p','','qerror'),start=el('button','Start quiz','btn');start.type='submit';error.setAttribute('role','alert');add(form,error,start);
form.addEventListener('submit',e=>{e.preventDefault();const names=teams.value.split('\n').map(x=>x.trim()).filter(Boolean);if(names.length>20||names.some(x=>x.length>40)||new Set(names.map(x=>x.toLowerCase())).size!==names.length){error.textContent='Use up to 20 unique names, each at most 40 characters.';return;}
s={presentation:selected,phase:'round',index:0,reviewIndex:0,publicReveal:false,asked:[],seconds:Number(select.value),show:show.checked,teams:names.map((name,id)=>({id,name})),marks:{},deadline:null,paused:null};privateOpen=false;persist();if(selected==='display')openDisplay();else render();});add(app,form);}
function begin(){s.phase='question';privateOpen=false;s.publicReveal=false;s.deadline=s.seconds?Date.now()+s.seconds*1000:null;s.paused=null;const q=qAt(s.index);if(!s.asked.includes(q.id))s.asked.push(q.id);persist();render();}
function nextQuestion(){if(s.phase!=='question')return;const old=qAt(s.index);s.deadline=null;s.paused=null;privateOpen=false;s.publicReveal=false;if(s.index===qs().length-1){s.phase='review-ready';persist();render();return;}s.index++;if(qAt(s.index).round!==old.round){s.phase='round';persist();render();}else begin();}
function startReview(){if(s.asked.length!==qs().length)return;s.phase='review';s.reviewIndex=0;s.publicReveal=false;privateOpen=false;persist();render();}
function reviewStep(delta){const i=s.reviewIndex+delta;if(i<0||i>=qs().length)return;s.reviewIndex=i;s.publicReveal=false;privateOpen=false;persist();render();}
function finish(){if(s.asked.length!==qs().length)return;s.phase='done';s.publicReveal=false;privateOpen=false;db.completed[pack.id]={date:new Date().toISOString(),questionIds:s.asked.slice()};persist();render();}
function addOptions(board,q,highlight){if(!s.show)return;const options=el('div',undefined,'qoptions');q.options.forEach((text,i)=>{const v=el('div',String.fromCharCode(65+i)+'. '+text,'qoption');if(highlight&&i===q.answer)v.classList.add('correct');add(options,v);});add(board,options);}
function showPrivate(board,q){if(privateOpen){add(board,add(el('div',undefined,'host-private'),el('div','Private host answer · not sent to audience','eyebrow'),el('strong',q.options[q.answer])));}}
function markTeams(board,q){if(!s.teams.length)return;add(board,el('h2','Which teams got it right?'));const awards=el('div',undefined,'awards');for(const t of s.teams){const l=el('label'),c=el('input');c.type='checkbox';c.checked=(s.marks[q.id]||[]).includes(t.id);c.addEventListener('change',()=>{const set=new Set(s.marks[q.id]||[]);if(c.checked)set.add(t.id);else set.delete(t.id);s.marks[q.id]=[...set];persist();});add(l,c,el('span',t.name));add(awards,l);}add(board,awards,el('p','Marks save immediately. You can return to an answer to change a score.','host-help'));}
function render(){clear();if(!s||!pack){library();return;}add(app,toolbar());const total=qs().length,phase=s.phase;
if(phase==='done'){add(app,title('Edition completed',pack.title+' — complete!','All '+total+' questions asked. This edition is marked completed in this browser.'));if(s.teams.length)add(app,el('h2','Final leaderboard'),rank());add(app,btn('Back to editions',library));publish();return;}
if(phase==='round'){const q=qAt(s.index);const box=el('section',undefined,'qboard qbreak');add(box,el('div','Round '+(q.round+1)+' of '+pack.rounds.length,'eyebrow'),el('h1',pack.rounds[q.round].name),el('p','10 questions · '+(s.seconds?s.seconds+' seconds per question':'No countdown'),'status'),btn('Start round',begin));add(app,box);publish();return;}
if(phase==='review-ready'){const box=el('section',undefined,'qboard qbreak');add(box,el('div','Questions complete','eyebrow'),el('h1','Time for the answers!'),el('p','All '+total+' questions have been asked. Start the review to reveal answers one by one.','status'),add(el('div',undefined,'qactions'),btn('Start answer review',startReview),btn('Finish without review',()=>{if(confirm('Finish this edition without reviewing the answers?'))finish();},'btn secondary')));add(app,box);publish();return;}
const review=phase==='review',i=review?s.reviewIndex:s.index,q=qAt(i),round=pack.rounds[q.round],board=el('section',undefined,'qboard');
const bar=el('div',undefined,'qbar'),clock=el('span','','qclock');add(bar,el('span',review?'Answer review · '+(i+1)+' of '+total:round.name+' · Question '+(i%10+1)+' of 10','host-stage'),clock);add(board,bar,el('h1',q.q));addOptions(board,q,review&&s.publicReveal);if(review&&s.publicReveal)add(board,el('div','Answer: '+q.options[q.answer],'qanswer'));else showPrivate(board,q);
const controls=el('div',undefined,'host-controls');
if(!review){
add(controls,btn(privateOpen?'Hide private answer':'Reveal answer (host only)',()=>{privateOpen=!privateOpen;render();},'btn secondary'),btn(i===total-1?'Finish questions':(i+1)%10===0?'Next round':'Next question',nextQuestion));
if(s.seconds)add(controls,btn(s.paused!==null?'Resume timer':'Pause timer',()=>{if(s.paused!==null){s.deadline=Date.now()+s.paused;s.paused=null;}else{s.paused=Math.max(0,s.deadline-Date.now());s.deadline=null;}persist();render();},'btn secondary'));
add(board,controls,el('p','Correct answers are never sent to the audience during the question stage. You can move on without revealing anything.','host-help'));
}else{
if(s.publicReveal)markTeams(board,q);
const previous=btn('Previous answer',()=>reviewStep(-1),'btn secondary');previous.disabled=i===0;
add(controls,previous,btn(s.publicReveal?'Hide answer':'Reveal answer'+(s.presentation==='display'?' to audience':''),()=>{s.publicReveal=!s.publicReveal;privateOpen=false;persist();render();},'btn secondary'),btn(i===total-1?'Finish quiz':'Next answer',()=>{if(i===total-1){if(confirm('Complete this quiz? You can replay the edition later.'))finish();}else reviewStep(1);}));
add(board,controls,el('p','The audience sees the answer only when you reveal it. Scoring is optional.','host-help'));}
const progress=el('div',undefined,'qprogress'),fill=el('div');fill.style.width=((i+1)/total*100)+'%';add(progress,fill);add(app,el('div',(review?'Review':'Question')+' '+(i+1)+' / '+total,'host-progress-label'),progress,board);
if(review&&s.teams.length){const details=el('details',undefined,'host-score');add(details,el('summary','Current leaderboard'),rank());add(app,details);}
if(!review&&s.seconds){const tick=()=>{const ms=s.paused!==null?s.paused:Math.max(0,s.deadline-Date.now());clock.textContent=s.paused!==null?'Paused · '+Math.ceil(ms/1000)+'s':ms<=0?'Time is up':Math.ceil(ms/1000)+'s';};timer=setInterval(tick,250);tick();}else clock.textContent=review?'Review':'Untimed';publish();
}
setInterval(updateStatus,1000);library();
})();