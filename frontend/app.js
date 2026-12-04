/* Interface logic. All calculations run in the browser via engine.js; no server is needed. */
(function(){
'use strict';
const {sphere,chart,circuit,trialsChart}=window.TeleportViews,engine=window.TeleportEngine;
const $=id=>document.getElementById(id),form=$('settings');
const pages={
 start:['Start here','Teleport a qubit','Pick a state, choose how good the connection is, and see how well Bob receives it.','tourcta beginner walk visual'],
 video:['Video tour','Watch how the lab works','A narrated 7-minute tour of the project, the software and the results.','videotour'],
 overview:['Overview','Quantum teleportation','Compare Alice’s original qubit with Bob’s reconstructed state.','metrics visual jump protocol'],
 simulator:['State simulator','State simulator','Set the input, apply a channel, and inspect the state Bob receives.','controls metrics visual protocol branch trials details'],
 noise:['Noise laboratory','Noise laboratory','Compare the effect of independent and linked message errors at the same bit-error rate.','controls metrics noiseplot compare trials loss visual details'],
 history:['History','Experiment history','Review earlier runs, sweeps, and exports saved in this browser.','history'],
 theory:['Theory','Protocol and model','The physics and assumptions behind this experiment.','notes']
};
const icons=['<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>','<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M17 10l4-3v10l-4-3"/>','<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>','<circle cx="12" cy="12" r="9"/><path d="M5 17l12-12m-5 0h5v5"/>','<path d="M3 20h18M5 15l4-7 5 5 6-9"/>','<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>','<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>'];
document.querySelector('nav').innerHTML=Object.entries(pages).map(([id,[label]],i)=>'<a href="#'+id+'"><svg viewBox="0 0 24 24">'+icons[i]+'</svg>'+label+'</a>').join('');
let page='',data=null,angle=0,rotate=false,previous=0;
let cursor=null,running=false,sequence=0,historyPage=0,requestId=0;
const f=n=>Number(n).toFixed(3),vector=v=>'('+v.map(n=>f(Math.abs(n)<.0005?0:n)).join(', ')+')';
function error(msg=''){$('error').hidden=!msg;$('error').textContent=msg}
// Saved activity lives in this browser's local storage (newest last). It never leaves the device.
const HISTORY_KEY='teleportation_lab_history',HISTORY_LIMIT=300,PAGE_SIZE=30;
const storage={get(key){try{return localStorage.getItem(key)}catch{return null}},set(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}};
function readHistory(){try{const rows=JSON.parse(storage.get(HISTORY_KEY)||'[]');return Array.isArray(rows)?rows:[]}catch{return []}}
function stamp(){const d=new Date(),z=n=>String(n).padStart(2,'0'),o=-d.getTimezoneOffset();
 return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())+(o>=0?'+':'-')+z(Math.floor(Math.abs(o)/60))+':'+z(Math.abs(o)%60)}
let pendingRecord=null;
// Live updates (slider drags, typing) save one entry once the user pauses, not one per movement.
function recordLater(area,title,detail){clearTimeout(pendingRecord);pendingRecord=setTimeout(()=>record(area,title,detail),900)}
function record(area,title,detail){
 const rows=readHistory();rows.push([stamp(),area,title,detail]);
 // Drop the oldest entries if storage is full or the list is long.
 while(rows.length>HISTORY_LIMIT||(!storage.set(HISTORY_KEY,JSON.stringify(rows))&&rows.length>1))rows.shift();
}
function settings(){return Object.fromEntries([...['theta','phi','p','e'].map(k=>[k,Number(form.elements[k].value)]),['model',form.elements.model.value],['feed',form.elements.feed.checked]])}
function table(head,rows){return '<table><thead><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
let circuitTimer, sampled=null;
function branches(){if(!data)return;$('receipt').textContent='';const model=data.models[data.settings.model],sent=parseInt($('measured').value,2);
 const rows=Object.entries(model.patterns).map(([mask,prob])=>{const n=sent^parseInt(mask,2);return [mask,n.toString(2).padStart(2,'0'),(100*prob).toFixed(1)+'%',data.settings.feed?['Identity','X','Z','X then Z'][n]:'Disabled']});
 $('messages').innerHTML=table(['Bits flipped¹','Bob receives','Probability','Bob applies'],rows)+'<p class="hint">¹ A 1 marks a flipped bit. Probabilities are conditional on the chosen Alice outcome.</p>'}
function show(){
 if(!data)return;
 const active=data.models[data.settings.model],metrics=[['Input fidelity',f(data.fidelity)],['Six-state mean',f(active.mean)],['Resource mixing p',f(data.settings.p)]];
 $('metrics').innerHTML=metrics.map(([label,val])=>'<div class="metric"><span>'+label+'</span><strong>'+val+'</strong></div>').join('');
 $('avec').textContent=vector(data.input);$('bvec').textContent=vector(data.output);
 $('rotate').textContent=rotate?'Align views':'Rotate Bob';
 $('plot').innerHTML=chart(data);paintCursor();renderCircuit();branches();
 $('comparison').innerHTML=table(['Pattern','Neither flips','Both flip','Input fidelity','Six-state mean'],Object.entries(data.models).map(([name,v])=>[name,((v.patterns['00']||0)*100).toFixed(1)+'%',((v.patterns['11']||0)*100).toFixed(1)+'%',v.fidelity.toFixed(6),v.mean.toFixed(6)]));
 $('numbers').innerHTML=table(['Input state','0','1','+','−','+i','−i'],[['Fidelity',...['0','1','+','-','+i','-i'].map(k=>f(active.values[k]))]])+'<p>Bob’s density matrix</p><pre>'+data.matrix.map(row=>row.join('      ')).join('\n')+'</pre><p>Measurement probabilities (00, 01, 10, 11): '+data.outcomes.map(f).join(' · ')+'</p>';
 $('sweepstatus').textContent='p = '+data.settings.p.toFixed(2)+'  ·  '+data.settings.model;
 showBeginner();renderWalk();renderTrials();renderLoss();
 const paperish=Math.abs(data.settings.p-.3)<1e-9&&data.settings.e===0&&data.settings.feed;
 document.querySelectorAll('.paper-note').forEach(n=>n.hidden=!paperish);
}
const pct=x=>(100*x).toFixed(1)+'%';
// Start page: plain-language controls mapped onto the same settings form.
function showBeginner(){
 const {theta,phi,p,e,feed}=data.settings,active=data.models[data.settings.model];
 const q=Math.round(100*(1-p)),r=Math.round(100*(1-e));
 if(document.activeElement!==$('quality'))$('quality').value=q;
 if(document.activeElement!==$('reliability'))$('reliability').value=Math.max(50,r);
 $('quality-out').textContent=q+'%';$('reliability-out').textContent=r+'%';$('easy-feed').checked=feed;
 document.querySelectorAll('.state-picks button').forEach(b=>{
  const same=Math.abs(b.dataset.theta-theta)<1e-9&&(Math.abs(((b.dataset.phi-phi)%360+360)%360)<1e-9||theta%180===0);
  b.classList.toggle('chosen',same);b.setAttribute('aria-pressed',same)});
 const F=data.fidelity,m=active.mean,classical=2/3;
 let tone,say;
 if(!feed){tone='bad';say='Without Alice’s two bits, Bob’s qubit is completely random (50% match for every state). Entanglement alone carries no message, so nothing travels faster than light.'}
 else if(m>.9995){tone='good';say='Perfect teleportation: Bob now holds exactly the state Alice chose, for every possible state.'}
 else if(m>classical+1e-9){tone='good';say='Better than classical: averaged over all directions Bob matches '+pct(m)+', above the 66.7% that any method without entanglement can reach.'}
 else if(Math.abs(m-classical)<=1e-9){tone='warn';say='Exactly at the classical limit: averaged over all directions Bob matches 66.7%, no better than measuring the qubit and phoning Bob a description.'}
 else{tone='bad';say='No quantum advantage: averaged over all directions Bob matches only '+pct(m)+', below the 66.7% classical limit. A method without entanglement would do at least as well.'}
 const note=feed&&Math.abs(F-m)>.0005?'<p class="hint">This state scores '+pct(F)+'; the average is '+pct(m)+'. Some directions are hit harder by message errors than others.</p>':'';
 $('verdict').className='verdict '+tone;
 $('verdict').innerHTML='<div class="score"><span>Bob’s qubit matches Alice’s state</span><strong>'+pct(F)+'</strong></div>'
  +'<div class="meter" role="img" aria-label="Match '+pct(F)+', classical limit 66.7%"><div class="fill" style="width:'+(100*Math.max(0,Math.min(1,F)))+'%"></div><div class="limit"><span>classical limit</span></div></div>'
  +'<p class="say">'+say+'</p>'+note;
}
function setField(name,value){form.elements[name].value=value}
// Video tour: chapter list that jumps through the video and follows playback.
const CHAPTERS=[[0,"Introduction"],[8.5,"The idea"],[36.4,"The protocol in four steps"],[74.7,"Two things that go wrong"],[121.3,"Inside the software"],[162.3,"Start page"],[210.9,"Step-by-step walkthrough"],[238.6,"Noise laboratory"],[268.1,"Key finding"],[302.8,"Run many teleportations"],[322.9,"Photon loss"],[347.6,"Theory and glossary"],[359.5,"How it is built and checked"],[393.6,"Link to the 1997 paper"],[424.9,"Results at a glance"],[448.4,"Try it yourself"]];
const tour=$('tour-video'),fmtTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
$('tour-chapters').innerHTML=CHAPTERS.map(([t,n],i)=>'<li><button type="button" data-i="'+i+'"><span>'+fmtTime(t)+'</span>'+n+'</button></li>').join('');
$('tour-chapters').onclick=e=>{const b=e.target.closest('button');if(!b)return;tour.currentTime=CHAPTERS[b.dataset.i][0]+0.05;tour.play().catch(()=>{})};
tour.addEventListener('timeupdate',()=>{let k=0;CHAPTERS.forEach(([t],i)=>{if(tour.currentTime>=t)k=i});
 document.querySelectorAll('#tour-chapters button').forEach((b,i)=>b.classList.toggle('on',i===k))});
tour.querySelector('source').addEventListener('error',()=>{$('tour-offline').hidden=false});
// Finite-shot trials: results are kept only while the settings stay the same.
let trials=null;
const settingsKey=s=>[s.theta,s.phi,s.p,s.e,s.model,s.feed].join('|');
function renderTrials(){
 if(!data)return;
 if(!trials||trials.key!==settingsKey(data.settings)){trials=null;$('trial-result').innerHTML='<p class="hint">Press <strong>Run trials</strong> to simulate individual teleportations with the current settings.</p>';return}
 const r=trials.result,inside=r.exact>=r.low&&r.exact<=r.high,n=r.n.toLocaleString('en');
 $('trial-result').innerHTML=trialsChart(r)+'<p>Bob’s test passed <strong>'+r.passes.toLocaleString('en')+' of '+n+'</strong> runs: measured match <strong>'+pct(r.estimate)+' ± '+(196*r.sigma).toFixed(1)+'%</strong> (95% range '+pct(r.low)+' to '+pct(r.high)+'). The exact value is <strong>'+pct(r.exact)+'</strong>'+(inside?', inside the range.':', just outside the range. That happens in about 1 run in 20; try again.')+' More runs give a narrower range: it shrinks like 1/√runs.</p>';
}
$('run-trials').onclick=()=>{if(!data)return;try{const n=Number($('trial-n').value),result=engine.sampleTrials(data.settings,n);
 trials={key:settingsKey(data.settings),result};renderTrials();
 record('Lab','Trials · '+n.toLocaleString('en')+' runs',JSON.stringify({settings:data.settings,passes:result.passes,estimate:result.estimate,low:result.low,high:result.high,exact:result.exact,outcomes:result.outcomes}))}catch(e){error(e.message)}};
// Photon loss: delivery probability alongside the (unchanged) quality of delivered states.
function renderLoss(){
 if(!data)return;
 const db=Number($('loss-db').value),d=engine.delivery(db,Number($('bell').value)),per=1000*d.probability;
 $('loss-out').textContent=db+' dB'+(db?' (≈ '+Math.round(d.fibreKm)+' km of fibre)':'');
 $('loss-result').innerHTML=[['Attempts that deliver a state',(100*d.probability).toPrecision(3)+'%'],['Delivered per 1,000 attempts',per>=10?Math.round(per).toLocaleString('en'):per.toPrecision(2)],['Match of each delivered state',pct(data.fidelity)]]
  .map(([l,v])=>'<div class="metric"><span>'+l+'</span><strong>'+v+'</strong></div>').join('');
}
$('loss-db').oninput=renderLoss;$('bell').onchange=renderLoss;
// Guided walkthrough: five story steps mapped onto the eight circuit stages.
const NAMES={'0,0':'Up |0⟩','180,0':'Down |1⟩','90,0':'+X |+⟩','90,180':'−X |−⟩','90,90':'+Y |+i⟩','90,270':'−Y |−i⟩'};
let walk=0,walkSent=null,walkReceived=null;
function walkDraw(){const outcome=Math.floor(Math.random()*4).toString(2).padStart(2,'0');walkSent=outcome;walkReceived=engine.sendMessage(data.settings,outcome).received}
function renderWalk(){
 if(!data||$('walk').hidden)return;
 if(walkSent===null)walkDraw();
 const {theta,phi,p,e,feed}=data.settings,q=Math.round(100*(1-p)),r=Math.round(100*(1-e));
 const name=NAMES[theta%180===0?theta+',0':theta+','+((phi%360)+360)%360]||('θ = '+theta+'°, φ = '+phi+'°');
 const sent=walkSent,received=walkReceived,fix=engine.CORRECTIONS[parseInt(received,2)],ok=sent===received;
 const steps=[
  ['Alice has a qubit',0,'Alice’s qubit (q0) holds the state you picked: <b>'+name+'</b>. She doesn’t need to know what it is, and if she simply measured it she would destroy most of the information.'],
  ['Alice and Bob share an entangled pair',1,'Earlier, Alice and Bob each took one half of an entangled pair (q1 and q2). Entanglement quality is <b>'+q+'%</b>: '+(q===100?'a perfect Bell pair.':'part of the pair has been replaced by noise.')+' Bob’s half is already in his lab. From now on, only two ordinary bits will travel to him.'],
  ['Alice measures',4,'Alice combines her qubit with her half of the pair (a CNOT, then an H gate) and measures both. She gets two bits. All four results, 00, 01, 10 and 11, are equally likely, so the bits alone reveal nothing about the state. This time she got <b>'+sent+'</b>.'],
  ['Alice sends two ordinary bits',5,'Alice sends <b>'+sent+'</b> to Bob over a normal channel such as a phone call or the internet, which is never faster than light. Message reliability is <b>'+r+'%</b>. This time Bob received <b>'+received+'</b>'+(ok?', intact.':', so a bit flipped on the way!')],
  ['Bob fixes his qubit',7,!feed?'Bob ignores the message, so he cannot know which fix to apply. Averaged over Alice’s four possible results, his qubit is completely random.'
   :'The bits tell Bob which fix to apply: <b>'+fix+'</b>. '+(!ok?'Because a bit flipped, he applied the wrong fix, so this run fails. That is why message reliability matters.'
   :p===0?'Bob’s qubit is now exactly Alice’s state. Alice’s original is gone: the state moved, it was not copied.'
   :'The fix is the right one, but the noisy pair means Bob’s qubit only partly matches. Averaged over all runs, this state scores '+pct(data.fidelity)+'.')]
 ];
 const [title,stage,text]=steps[walk];
 $('walk-count').textContent='Step '+(walk+1)+' of '+steps.length;
 $('walk-dots').innerHTML=steps.map((_,i)=>'<span class="'+(i===walk?'on':i<walk?'done':'')+'"></span>').join('');
 $('walk-title').textContent=title;$('walk-text').innerHTML=text;
 $('walk-circuit').innerHTML=circuit(feed,received,stage);
 $('walk-back').disabled=walk===0;$('walk-next').textContent=walk===steps.length-1?'Start again':'Next →';
}
$('walk-next').onclick=()=>{if(walk===4){walk=0;walkDraw()}else walk++;renderWalk()};
$('walk-back').onclick=()=>{if(walk>0)walk--;renderWalk()};
$('walk-again').onclick=()=>{walk=0;walkDraw();renderWalk()};
document.querySelectorAll('.state-picks button').forEach(b=>b.onclick=()=>{pause(true);setField('theta',b.dataset.theta);setField('phi',b.dataset.phi);calculate()});
$('quality').oninput=()=>{pause(true);$('quality-out').textContent=$('quality').value+'%';setField('p',(1-$('quality').value/100).toFixed(2));calculate()};
$('reliability').oninput=()=>{pause(true);$('reliability-out').textContent=$('reliability').value+'%';setField('e',(1-$('reliability').value/100).toFixed(2));calculate()};
$('easy-feed').onchange=()=>{pause(true);form.elements.feed.checked=$('easy-feed').checked;calculate()};
function pause(reset=false){running=false;sequence++;if(reset)cursor=null;$('sweep').textContent=cursor===null?'Start sweep':cursor>=100?'Replay sweep':'Resume sweep'}
async function calculate(isSweep=false){if(!form.reportValidity())return false;const id=++requestId;
 try{const input=settings(),result=engine.calculate(input);if(id!==requestId)return false;
 (isSweep?record:recordLater)(isSweep?'Sweep':'Lab',result.settings.model+' · p = '+input.p+' · e = '+input.e,JSON.stringify(result,null,2));
 data=result;sampled=null;error();show();return true}catch(e){error(e.message);return false}}
async function sweep(){
 if(running){pause();return}if(!form.reportValidity())return;
 running=true;const token=++sequence;$('sweep').textContent='Pause sweep';
 for(let step=cursor===null||cursor===100?0:cursor+1;step<=100&&running&&sequence===token;step++){
  cursor=step;form.elements.p.value=(step/100).toFixed(2);
  if(!await calculate(true)){if(sequence===token)pause();return}
  await new Promise(resolve=>setTimeout(resolve,95))
 }if(sequence===token)pause()
}
function loadHistory(){try{
 const all=readHistory().reverse(),count=all.length;historyPage=Math.max(0,Math.min(historyPage,Math.floor(Math.max(count-1,0)/PAGE_SIZE)));
 const result={count,rows:all.slice(historyPage*PAGE_SIZE,(historyPage+1)*PAGE_SIZE)};$('events').replaceChildren();
 if(!count)$('events').textContent='Nothing saved yet. Press Calculate on the State simulator page and your runs will appear here.';
 for(const [stamp,area,title,detail] of result.rows){const item=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre');
 summary.textContent=stamp.slice(0,19)+'   ·   '+area+'   ·   '+title;pre.textContent=detail;item.append(summary,pre);$('events').append(item)}
 $('count').textContent=result.count+' entries · page '+(historyPage+1);$('newer').disabled=!historyPage;$('older').disabled=(historyPage+1)*PAGE_SIZE>=result.count;
 }catch(e){error(e.message)}}
function route(){
 pause();const requested=location.hash.slice(1),chapter=document.querySelector('#notes details[id="'+CSS.escape(requested)+'"]'),guide=!!chapter;page=guide?'theory':Object.hasOwn(pages,requested)?requested:'start';
 if(page!=='video')$('tour-video').pause();
 const [label,title,sub,list]=pages[page];$('crumb').textContent=label;$('heading').textContent=title;$('subtitle').textContent=sub;
 document.querySelectorAll('nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+page);a.setAttribute('aria-current',a.hash==='#'+page?'page':'false')});
 document.querySelectorAll('.content>section').forEach(s=>s.hidden=true);
 for(const id of list.split(' ')){const el=$(id);el.parentNode.append(el);el.hidden=false}
 if(requested==='software-guide')$('first-visit').hidden=true;
 if(page==='history'){historyPage=0;loadHistory()}
 if(guide)openGuide();else window.scrollTo(0,0);renderCircuit()
}
function openGuide(){
 const guide=document.querySelector('#notes details[id="'+CSS.escape(location.hash.slice(1))+'"]')||$('software-guide');guide.open=true;
 guide.querySelector('summary').focus({preventScroll:true});
 guide.scrollIntoView({block:'start'});
}
// Show the Software Guide prompt on a visitor's first visit only.
if(!storage.get('teleportation_lab_guide_seen')){storage.set('teleportation_lab_guide_seen','1');$('first-visit').hidden=false}
$('guide-pin').addEventListener('click',()=>{if(location.hash==='#software-guide')openGuide()});
function frame(t){
 if(data&&!document.hidden&&!$('visual').hidden&&t-previous>=40){
  if(rotate)angle+=(previous?Math.min(100,t-previous):0)*Math.PI/11000;previous=t;
  sphere($('alice'),data.input,0,false);sphere($('bob'),data.output,angle,true)
 }requestAnimationFrame(frame)
}
form.onsubmit=e=>{e.preventDefault();pause(true);calculate()};
form.oninput=()=>{pause(true);if(form.checkValidity())calculate()};
$('rotate').onclick=()=>{rotate=!rotate;angle=0;show()};
$('measured').onchange=()=>{sampled=null;branches();renderCircuit()};
$('transmit').onclick=()=>{
 if(!data)return;
 try{
 const sent=$('measured').value,result=engine.sendMessage(data.settings,sent);
 record('Lab','Classical message',JSON.stringify({...result,e:data.settings.e,model:data.settings.model}));
 sampled=result.received;renderCircuit();
 $('receipt').textContent='Sent '+result.sent+'  →  Received '+result.received+'  ·  Correction: '+result.correction;
 $('receipt').animate([{opacity:.2,transform:'translateX(-8px)'},{opacity:1,transform:'translateX(0)'}],{duration:280});
 }catch(e){error(e.message)}
};
for(const [button,noise] of [['moderate',.2],['high',.6]]){
 $(button).onclick=()=>{pause(true);form.elements.p.value=noise;form.elements.e.value=.1;form.elements.feed.checked=true;calculate()}
}
function paperPreset(){pause(true);setField('theta',90);setField('phi',0);form.elements.model.value='Independent';setField('p',.3);setField('e',0);form.elements.feed.checked=true;calculate()}
$('paper').onclick=paperPreset;$('easy-paper').onclick=paperPreset;
$('ideal').onclick=()=>{pause(true);form.elements.p.value=0;form.elements.e.value=0;form.elements.feed.checked=true;calculate()};
$('example').onclick=()=>{pause(true);form.elements.theta.value=180;form.elements.model.value='Independent';form.elements.phi.value=0;form.elements.p.value=0;form.elements.e.value=.1;form.elements.feed.checked=true;calculate()};
$('sweep').onclick=sweep;
$('csv').onclick=()=>{pause();if(!form.reportValidity())return;try{const input=settings(),blob=new Blob([engine.csv(input)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='teleportation-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 record('Export','CSV generated','606 rows · e = '+input.e+' · corrections = '+(input.feed?'True':'False'))}catch(e){error(e.message)}};
$('refresh').onclick=()=>{historyPage=0;loadHistory()};$('older').onclick=()=>{historyPage++;loadHistory()};$('newer').onclick=()=>{historyPage--;loadHistory()};
window.addEventListener('hashchange',route);document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
function renderCircuit(){
 clearTimeout(circuitTimer);
 if(!data||$('protocol').hidden)return;
 const {theta,phi,p,e,model,feed}=data.settings,sent=$('measured').value;
 const [mask]=Object.entries(data.models[model].patterns).sort((a,b)=>b[1]-a[1])[0];
 const received=sampled??(parseInt(sent,2)^parseInt(mask,2)).toString(2).padStart(2,'0');
 const action=(gate,bit)=>!feed?gate+' skipped · corrections disabled':gate+(bit==='1'?' applied':' skipped')+' · control bit '+bit;
 const stages=[
  'Prepare Alice’s input with θ = '+theta+'° and φ = '+phi+'°.',
  'H and CNOT create the Bell pair; the resource model mixes in '+(100*p).toFixed(1)+'% white noise.',
  'Alice applies CNOT from input q0 to her resource qubit q1.',
  'Alice applies H to q0 before reading the two qubits.',
  'Inspect Alice’s measurement '+sent+' (probability '+(100*data.outcomes[parseInt(sent,2)]).toFixed(1)+'%).',
  'Alice sends '+sent+' through the '+model.toLowerCase()+' error channel (e = '+e+'). Bob receives '+received+'.',
  action('X',received[1]),action('Z',received[0])
 ];
 $('branch-caption').textContent=(sampled===null?'Most probable message for this outcome':'Sampled transmission')+' · '+sent+' → '+received+' · Fidelity above averages all branches.';
 function paint(i){
  $('circuit').innerHTML=circuit(feed,received,i);
  $('gate-caption').textContent=(i+1)+' / 8   '+stages[i];
  if(i<7)circuitTimer=setTimeout(()=>paint(i+1),780);
 }
 paint(matchMedia('(prefers-reduced-motion: reduce)').matches?7:0);
}
$('replay-circuit').onclick=renderCircuit;


const noisePlot=$('plot');
let cursorTarget=null, cursorPosition=null, cursorFrame=0;
function paintCursor(){
 if(cursorTarget===null||!data)return;
 const svg=noisePlot.querySelector('svg');if(!svg)return;
 let overlay=svg.querySelector('.cursor-guide');
 if(!overlay){
  overlay=document.createElementNS(svg.namespaceURI,'g');
  overlay.setAttribute('class','cursor-guide');
  overlay.innerHTML='<line y1="25" y2="158" stroke="#d3e7ee" stroke-dasharray="3 4"/><circle r="5" fill="#122331" stroke="#70e6cd" stroke-width="2"/><circle r="3" fill="#b9a5ff"/><g><rect width="155" height="68" rx="6" fill="#091925" stroke="#466173"/><text x="9" y="17" fill="#eaf5f7"></text><text x="9" y="38" fill="#70e6cd"></text><text x="9" y="58" fill="#b9a5ff"></text></g>';
  svg.append(overlay);
 }
 const p=cursorPosition,x=58+665*p;
 const values=['Independent','Linked'].map(name=>(1-p)*data.models[name].start+p*.5);
 const [guide,first,second,box]=overlay.children;
 guide.setAttribute('x1',x);guide.setAttribute('x2',x);
 [first,second].forEach((point,i)=>{point.setAttribute('cx',x);point.setAttribute('cy',158-(values[i]-.3)*190)});
 box.setAttribute('transform','translate('+(x>555?x-166:x+11)+' 64)');
 const labels=box.querySelectorAll('text');
 labels[0].textContent='Preview p = '+p.toFixed(3);
 labels[1].textContent='Independent   '+values[0].toFixed(4);
 labels[2].textContent='Linked             '+values[1].toFixed(4);
}
function glide(){
 cursorFrame=0;
 if(cursorTarget===null)return;
 const gap=cursorTarget-cursorPosition;
 cursorPosition=Math.abs(gap)<.0002||matchMedia('(prefers-reduced-motion: reduce)').matches?cursorTarget:cursorPosition+gap*.42;
 paintCursor();
 if(cursorPosition!==cursorTarget)cursorFrame=requestAnimationFrame(glide);
}
function trackCursor(event){
 const svg=noisePlot.querySelector('svg');if(!svg)return;
 const transform=svg.getScreenCTM();if(!transform)return;
 const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
 cursorTarget=Math.max(0,Math.min(1,(point.x-58)/665));
 if(cursorPosition===null)cursorPosition=cursorTarget;
 if(!cursorFrame)cursorFrame=requestAnimationFrame(glide);
}
noisePlot.addEventListener('pointermove',trackCursor);
noisePlot.addEventListener('pointerdown',trackCursor);
function hideCursor(){
 cancelAnimationFrame(cursorFrame);cursorFrame=0;cursorTarget=cursorPosition=null;
 noisePlot.querySelector('.cursor-guide')?.remove();
}
noisePlot.addEventListener('pointerleave',hideCursor);
noisePlot.addEventListener('pointercancel',hideCursor);
window.addEventListener('hashchange',hideCursor);
$('theory-chapter').addEventListener('change',event=>{
 const chapter=document.getElementById(event.target.value);
 if(!chapter)return;
 chapter.open=true;
 chapter.querySelector('summary').focus({preventScroll:true});
 chapter.scrollIntoView({block:'start'});
 event.target.selectedIndex=0;
});

// Glossary: hover or tap a dotted word for a short definition. The same list fills the Theory glossary.
const GLOSSARY=[
 ['qubit','The quantum version of a bit. It can be 0, 1, or a superposition of both, pictured as an arrow on the Bloch sphere.'],
 ['superposition','A combination of 0 and 1 at once, with amplitudes that set the measurement probabilities and a relative phase.'],
 ['Bloch sphere','A sphere used to picture a qubit’s state. Pure states sit on the surface; mixed (noisy) states sit inside.'],
 ['relative phase','The angle φ between the 0 and 1 parts of a qubit. It does not change 0/1 probabilities but changes X and Y measurements.'],
 ['entangled','Two qubits whose joint state cannot be described as two separate states. Measuring one is correlated with the other.'],
 ['Bell pair','A maximally entangled pair of qubits, here (|00⟩ + |11⟩)/√2. It is the resource teleportation uses up.'],
 ['Bell state','One of four maximally entangled two-qubit states. A Bell measurement tells which of the four you have.'],
 ['CNOT','Controlled-NOT gate: flips the target qubit only when the control qubit is 1.'],
 ['Hadamard','The H gate. It turns |0⟩ into an equal superposition of 0 and 1 (and back).'],
 ['fidelity','How closely Bob’s qubit matches Alice’s original state: 1 is a perfect match, 0.5 is a random guess.'],
 ['density matrix','A 2×2 table describing a qubit that may be noisy (mixed). It predicts every measurement result.'],
 ['classical benchmark','66.7% (2/3): the best average match possible without entanglement, by measuring the qubit and sending a description.'],
 ['feedforward','Using Alice’s measurement bits to choose Bob’s correction. Without it, Bob’s qubit is random.'],
 ['polarization','The orientation of light’s electric field. In the 1997 experiment it carried the photon’s qubit.'],
 ['visibility','The contrast of a dip in detector counts. It is not the same as fidelity or success probability.'],
 ['resource mixing','The parameter p: the fraction of Alice and Bob’s shared pair replaced by pure noise.'],
];
function addGlossary(){
 const list=$('glossary-list');
 if(list&&!list.childElementCount)list.innerHTML=GLOSSARY.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join('');
 const skip='a,summary,h1,h2,h3,code,th,button,label,option,select,dt,dd,.term,.idea,pre,kbd';
 const roots=[...document.querySelectorAll('#notes > p, #notes details, #beginner .hint, #beginner small')];
 for(const root of roots){
  const used=new Set();
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(skip)||n.parentElement.closest('details')!==(root.matches('details')?root:n.parentElement.closest('details'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(let node of nodes){
   for(const [term,tip] of GLOSSARY){
    if(used.has(term))continue;
    const match=new RegExp('\\b'+term.replace(/ /g,'\\s')+'s?\\b','i').exec(node.nodeValue);
    if(!match)continue;
    used.add(term);
    const after=node.splitText(match.index),rest=after.splitText(match[0].length),span=document.createElement('span');
    span.className='term';span.tabIndex=0;span.dataset.tip=tip;span.textContent=after.nodeValue;after.replaceWith(span);
    node=rest;
   }
  }
 }
}
addGlossary();
document.querySelectorAll('#notes details').forEach(d=>{const sub=d.querySelector('summary .sub');if(!sub||d.id==='glossary')return;
 const words=d.textContent.split(/\s+/).length,min=Math.max(1,Math.round(words/200));sub.insertAdjacentHTML('beforeend','<small>· '+min+' min read</small>')});
// Start-up runs last, after every helper above has been defined.
route();calculate();requestAnimationFrame(frame);
})();
