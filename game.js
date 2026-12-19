'use strict';
const {scenarios,makeCase,time,shuffle}=MidnightCases;
const desk=document.getElementById('desk'),reader=document.getElementById('reader'),paper=document.getElementById('paper'),announcement=document.getElementById('announcement');
let current,active=null,lastButton=null,sequence=shuffle(scenarios.map((_,i)=>i)),lastIndex=-1;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const doc=(id,title,sub='')=>'<header class="dochead"><div class="case-mark">MIDNIGHT FILE / '+esc(id)+'</div><h2 id="doc-title">'+esc(title)+'</h2><div class="code">'+esc(current.id)+' / '+esc(sub||current.s.site+' • '+current.date)+'</div></header><hr>';
const table=(columns,rows)=>'<div class="scroll-table"><table><thead><tr>'+columns.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const photoPosition=()=>((current.index%4)/3*100)+'% '+(current.index<4?0:100)+'%';
function startCase(ask=true){
 if(ask&&current&&!current.solved&&!confirm('Put this case away and start a completely new investigation?'))return;
 flightVersion++;flightBusy=false;
 if(reader.open)reader.close();
 if(!sequence.length){sequence=shuffle(scenarios.map((_,i)=>i));if(sequence[0]===lastIndex)[sequence[0],sequence[1]]=[sequence[1],sequence[0]]}
 lastIndex=sequence.shift(); current=makeCase(lastIndex);
 document.getElementById('case-id').textContent=current.id+' / '+current.s.type.toUpperCase();
 document.getElementById('instruction').innerHTML='Hover to identify a file. Click to lift it from the desk. <span>Esc to put it down.</span>';
 buildDesk();
 announcement.textContent='New investigation: '+current.s.title+'. '+current.s.type+' at '+current.s.site;
}
function buildDesk(){
 // Photo-mapped evidence: each polygon follows the paper's silhouette in the artwork.
 const files=[
 ['brief','Case report / start here',132,414,413,226,'29% 1%,94% 4%,100% 20%,86% 91%,75% 98%,8% 97%,0% 87%,4% 73%'],
 ['directory','Suspect registry',542,450,355,193,'69% 0%,70% 15%,98% 20%,94% 96%,1% 98%,0% 92%,20% 25%'],
 ['phone','Phone records',953,478,290,171,'1% 2%,71% 6%,100% 93%,84% 98%,10% 97%,4% 74%'],
 ['activity',current.s.activity,1236,473,309,171,'0% 14%,60% 4%,66% 0%,70% 9%,73% 6%,99% 91%,92% 99%,19% 96%'],
 ['photo','Scene photographs',5,640,401,254,'36% 0%,81% 1%,85% 14%,100% 15%,94% 41%,99% 73%,85% 88%,72% 98%,1% 99%,4% 83%,0% 63%,12% 35%'],
 ['interviews','Interview transcripts',391,644,342,253,'26% 5%,85% 0%,95% 10%,92% 22%,100% 93%,84% 99%,15% 98%,0% 91%,11% 58%'],
 ['paper',current.s.paper,750,649,325,255,'14% 16%,40% 1%,54% 6%,64% 1%,86% 22%,90% 51%,100% 83%,77% 91%,34% 99%,6% 88%,1% 59%'],
 ['notes','My notebook',1060,657,294,227,'0% 7%,65% 0%,100% 85%,97% 96%,25% 100%'],
 ['accuse','Final accusation',1293,648,379,222,'1% 4%,64% 2%,100% 89%,100% 97%,25% 100%']
 ];
 desk.innerHTML='';
 for(const [id,label,x,y,w,h,poly] of files){
  const b=document.createElement('button');
  b.className='file';b.dataset.file=id;
  b.style.setProperty('--x',x/1672*100+'%');b.style.setProperty('--y',y/941*100+'%');
  b.style.setProperty('--w',w/1672*100+'%');b.style.setProperty('--h',h/941*100+'%');
  b.style.setProperty('--shape','polygon('+poly+')');
  b.innerHTML='<span class="label">'+esc(label)+'</span>';
  b.setAttribute('aria-label','Pick up '+label);
  b.addEventListener('click',()=>pickUp(id,b));desk.appendChild(b);
 }
}
// Animate the actual photographed document from its mapped desk position to the viewer.
const scene=document.getElementById('scene'),room=document.getElementById('room');
let flightBusy=false,flightVersion=0;
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function shotGeometry(btn){
 const r=btn.getBoundingClientRect(),sr=scene.getBoundingClientRect();
 return {r,size:sr.width+'px '+sr.height+'px',pos:(sr.left-r.left)+'px '+(sr.top-r.top)+'px',shape:btn.style.getPropertyValue('--shape')};
}
function markLifted(btn,g){
 btn.style.setProperty('--shot-size',g.size);btn.style.setProperty('--shot-pos',g.pos);btn.classList.add('lifted');
}
function fly(btn,g,reverse=false){
 if(reduced()||typeof btn.animate!=='function')return Promise.resolve();
 const sprite=document.createElement('div');
 sprite.className='pickup-flight';
 Object.assign(sprite.style,{left:g.r.left+'px',top:g.r.top+'px',width:g.r.width+'px',height:g.r.height+'px',backgroundSize:g.size,backgroundPosition:g.pos,clipPath:g.shape});
 document.body.appendChild(sprite);
 const mx=window.innerWidth*.5-(g.r.left+g.r.width*.5),my=window.innerHeight*.48-(g.r.top+g.r.height*.5);
 const scale=Math.min(3.5,window.innerWidth*.72/g.r.width,window.innerHeight*.64/g.r.height);
 const home={transform:'translate(0,0) scale(1)',opacity:1};
 const raised={transform:'translate('+mx+'px,'+my+'px) rotate(-3deg) scale('+scale+')',opacity:.85};
 const anim=sprite.animate(reverse?[raised,home]:[home,raised],{duration:reverse?230:310,easing:'cubic-bezier(.2,.67,.3,1)',fill:'forwards'});
 return anim.finished.catch(()=>{}).then(()=>sprite.remove());
}
async function pickUp(id,btn){
 if(flightBusy||reader.open)return;
 if(reduced()||typeof btn.getBoundingClientRect!=='function'||typeof btn.animate!=='function'){openFile(id,btn);return}
 flightBusy=true;const ticket=++flightVersion,g=shotGeometry(btn);
 markLifted(btn,g);
 try{await fly(btn,g)}catch{}
 if(ticket!==flightVersion||!btn.isConnected){btn.classList.remove('lifted');return}
 flightBusy=false;openFile(id,btn);
}
function openFile(id,btn){
 active=id;lastButton=btn||lastButton;paper.dataset.kind=id;
 if(!current.read.includes(id))current.read.push(id);
 const c=current,s=c.s;
 if(id==='brief')paper.innerHTML=doc('01',s.title,s.type+' • '+s.site+' • '+c.date)+
  '<p class="red">CASE STATUS: '+(c.solved?'RESOLVED':'OPEN')+'</p><p>'+esc(s.summary)+'</p><p>'+esc(s.context)+'</p><h3>Verified facts</h3><p>The evidence review establishes that the responsible individual meets <strong>all three</strong> of the following conditions. One record alone is insufficient.</p><ol><li>A connected call to <strong>'+esc(s.phone)+'</strong> from '+c.startText+' to '+c.endText+' inclusive.</li><li>A verified record at <strong>'+esc(s.target)+'</strong> during that same interval.</li><li>An authorized entry for the <strong>'+esc(s.item)+'</strong> with the exact reference <strong>'+esc(c.ref)+'</strong>.</li></ol><p>Match the phone number, location ID and account code against the suspect registry. Several people match individual conditions; one matches every one.</p><div class="note">There are five persons of interest. Submit the suspect and three supporting record numbers on the final accusation form.</div>';
 if(id==='directory')paper.innerHTML=doc('02','Suspect registry','Five persons of interest • verified identifiers')+c.suspects.map((p,i)=>'<section class="suspect"><div class="code">Person '+(i+1)+'</div><strong>'+esc(p.name)+'</strong> — '+esc(p.role)+'<p>Possible conflict: '+esc(p.motive)+'.</p><div class="code">Phone: '+esc(p.phone)+' • Location ID: '+esc(p.credential)+' • Account: '+esc(p.account)+'</div></section>').join('')+'<p>Assignment records verified. No transfers or shared accounts were recorded for this case.</p>';
 if(id==='phone')paper.innerHTML=doc('03','Telephone records','Carrier / switchboard export • local time')+'<p>Printed call data for the five people under investigation. Calls outside the relevant period may be unrelated.</p>'+table(['Ref','Time','Origin','Destination','Duration','Result'],c.records.phone.map(r=>[r.row,time(r.t),r.key,r.target,r.duration,r.status]))+'<p class="code">P-series reference numbers identify rows on this printout.</p>';
 if(id==='activity')paper.innerHTML=doc('04',s.activity,'Authenticated location records • local time')+table(['Ref','Time','ID','Location / event','Result'],c.records.activity.map(r=>[r.row,time(r.t),r.key,r.target,r.status]))+'<p class="code">L-series record identifiers • See suspect registry for assigned IDs.</p>';
 if(id==='paper')paper.innerHTML=doc('07',s.paper,'Verified administrative documents')+'<p>Original paperwork has been checked against the signed record archive. Similar references may represent unrelated transactions.</p>'+table(['Ref','Account','Document reference','Description','Status'],c.records.paper.map(r=>[r.row,r.key,r.ref,r.item,r.status]))+'<p class="code">D-series record identifiers • See suspect registry for account-code ownership.</p>';
 if(id==='photo')paper.innerHTML=doc('05','Scene photograph','Location reference / illustrative photograph')+'<figure class="photo-print"><div class="scene-photo" style="--photo:'+photoPosition()+'" role="img" aria-label="'+esc(s.site)+'"></div><figcaption>'+esc(s.site)+' · Location overview</figcaption></figure><p>'+esc(s.summary)+'</p><p class="code">This fictional location image is included for context, not as one of the three decisive records.</p>';
 if(id==='interviews')paper.innerHTML=doc('06','Witness & suspect interviews','Extracts from separately recorded statements')+c.interviews.map((x,i)=>'<section class="suspect"><div class="code">Interview '+(i+1)+'</div><strong>'+esc(x.name)+'</strong><p><b>Investigator:</b> '+esc(x.question)+'</p><p><b>'+esc(x.name)+':</b> “'+esc(x.text)+'”</p></section>').join('')+'<div class="note">Statements are claims, not verified facts. Use the original records to corroborate them.</div>';
 if(id==='notes'){paper.innerHTML=doc('08','My notebook','Personal notes — not part of the official evidence')+'<label for="notepad">Working notes</label><textarea id="notepad" placeholder="Names, times, record numbers, inconsistencies…">'+esc(c.notes)+'</textarea><p class="code">Notes stay with this case while you examine other papers.</p>';document.getElementById('notepad').addEventListener('input',e=>c.notes=e.target.value)}
 if(id==='accuse')showAccusation();
 document.getElementById('reader-label').textContent=id==='notes'?'DETECTIVE NOTEBOOK':'EVIDENCE COPY • '+c.id;
 paper.scrollTop=0;
 if(!reader.open)reader.showModal();
 document.getElementById('put-down').focus({preventScroll:true});
}
function showAccusation(){
 const c=current;
 if(c.solved){paper.innerHTML=doc('09','Case closed','Official conclusion')+solutionText();return}
 const options=(key,rows,format)=>'<select id="acc-'+key+'" required><option value="">Choose a record…</option>'+rows.map(r=>'<option value="'+esc(r.row)+'" '+(c.draft[key]===r.row?'selected':'')+'>'+esc(format(r))+'</option>').join('')+'</select>';
 paper.innerHTML=doc('09','Final accusation','Identify the responsible person and cite your evidence')+'<form id="acc-form"><label for="acc-suspect">Responsible person</label><select id="acc-suspect" required><option value="">Select a suspect…</option>'+c.suspects.map(p=>'<option value="'+p.id+'" '+(c.draft.suspect===String(p.id)?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select><label for="acc-phone">Phone record</label>'+options('phone',c.records.phone,r=>r.row+' · '+time(r.t)+' · '+r.key+' → '+r.target)+'<label for="acc-activity">Location record</label>'+options('activity',c.records.activity,r=>r.row+' · '+time(r.t)+' · '+r.key+' · '+r.target)+'<label for="acc-paper">Paperwork reference</label>'+options('paper',c.records.paper,r=>r.row+' · '+r.key+' · '+r.ref)+'<label for="acc-reason">Your reasoning (optional)</label><textarea id="acc-reason" rows="3" placeholder="Explain how your evidence fits together…">'+esc(c.draft.reason)+'</textarea><button class="form-button" type="submit">Submit conclusion</button><div class="verdict" id="verdict" aria-live="polite"></div></form>';
 for(const k of ['suspect','phone','activity','paper','reason'])document.getElementById('acc-'+k).addEventListener('input',e=>c.draft[k]=e.target.value);
 document.getElementById('acc-form').addEventListener('submit',e=>{
  e.preventDefault();const v=document.getElementById('verdict');
  if(Number(c.draft.suspect)!==c.killer||!['phone','activity','paper'].every(k=>c.draft[k]===c.solution[k])){v.className='verdict';v.textContent='The conclusion is not fully supported. Recheck the three verified conditions in the case report and the exact identifiers in the suspect registry.';return}
  c.solved=true;document.getElementById('case-id').textContent=c.id+' / CASE CLOSED';document.getElementById('instruction').textContent='Case closed. Start a new investigation whenever you are ready.';const stamp=desk.querySelector('[data-file="brief"] .stamp');if(stamp)stamp.textContent='RESOLVED';showAccusation();
 });
}
function solutionText(){
 const c=current,p=c.suspects[c.killer],p1=c.records.phone.find(r=>r.row===c.solution.phone),p2=c.records.activity.find(r=>r.row===c.solution.activity),p3=c.records.paper.find(r=>r.row===c.solution.paper);
 return '<div class="verdict good"><h3>Case solved.</h3><p><strong>'+esc(p.name)+'</strong> is the responsible person in this fictional investigation.</p><p><b>'+esc(p1.row)+':</b> '+esc(p.phone)+' connected to '+esc(c.s.phone)+' at '+time(p1.t)+'.</p><p><b>'+esc(p2.row)+':</b> '+esc(p.credential)+' was verified at '+esc(c.s.target)+' at '+time(p2.t)+'.</p><p><b>'+esc(p3.row)+':</b> '+esc(p.account)+' is associated with the authorized '+esc(c.s.item)+' '+esc(c.ref)+'.</p><p>All three independent records point to the same person. No other suspect meets every verified condition.</p></div><button class="form-button" id="next-case">Open another case</button>';
}
paper.addEventListener('click',e=>{if(e.target.id==='next-case')startCase(false)});
document.getElementById('put-down').addEventListener('click',()=>reader.close());
reader.addEventListener('click',e=>{if(e.target===reader){const r=reader.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reader.close()}});
reader.addEventListener('close',()=>{
 active=null;
 const btn=lastButton;
 if(btn?.isConnected){
  if(btn.classList.contains('lifted')&&!reduced()){
   const ticket=++flightVersion;flightBusy=true;const g=shotGeometry(btn);
   fly(btn,g,true).catch(()=>{}).finally(()=>{btn.classList.remove('lifted');if(ticket===flightVersion)flightBusy=false;});
  }else btn.classList.remove('lifted');
  btn.focus({preventScroll:true});
 }
 announcement.textContent='Paper returned to desk.';
});
document.getElementById('labels').addEventListener('click',e=>{
 const on=desk.classList.toggle('show-labels');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Hide labels':'Show labels';
});
document.getElementById('lamp').addEventListener('click',e=>{
 const on=room.classList.toggle('bright');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Lamp: bright':'Lamp: dim';
});
document.getElementById('new-case').addEventListener('click',()=>startCase());
let audioCtx=null,noise=null,gain=null;
document.getElementById('sound').addEventListener('click',async e=>{
 const b=e.currentTarget;
 if(audioCtx){const ctx=audioCtx;audioCtx=null;try{await ctx.close()}catch{};b.textContent='Rain sound: off';b.setAttribute('aria-pressed','false');return}
 try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();const buf=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),d=buf.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+.07*(Math.random()*2-1))/.99;v=Math.max(-1,Math.min(1,v));d[i]=v*.25+(Math.random()*2-1)*.14}noise=audioCtx.createBufferSource();noise.buffer=buf;noise.loop=true;const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1800;gain=audioCtx.createGain();gain.gain.value=.23;noise.connect(filter).connect(gain).connect(audioCtx.destination);noise.start();await audioCtx.resume();b.textContent='Rain sound: on';b.setAttribute('aria-pressed','true')}catch{audioCtx=null;b.textContent='Sound unavailable'}
});
startCase(false);

(function atmosphericRain(){
 const canvas=document.getElementById('window-rain');
 if(!canvas||typeof canvas.getContext!=='function')return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const left=553,right=1105,top=0,bottom=303;
 const drop=()=>({x:left+Math.random()*(right-left),y:Math.random()*350-30,len:6+Math.random()*27,speed:34+Math.random()*125,alpha:.09+Math.random()*.22,thick:.6+Math.random()*.8});
 const drops=Array.from({length:105},drop);
 let then=performance.now();
 function paint(now){
  const dt=Math.min(.04,Math.max(0,(now-then)/1000)),motion=!reduced();then=now;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();ctx.beginPath();ctx.moveTo(554,0);ctx.lineTo(1104,0);ctx.lineTo(1095,300);ctx.lineTo(562,300);ctx.closePath();ctx.clip();
  for(const d of drops){
   if(motion){d.y+=d.speed*dt;d.x-=7*dt;if(d.y>bottom+d.len||d.x<left){Object.assign(d,drop(),{y:-d.len});}}
   const g=ctx.createLinearGradient(d.x,d.y-d.len,d.x-1,d.y);
   g.addColorStop(0,'rgba(181,205,224,0)');g.addColorStop(.8,'rgba(185,214,234,'+d.alpha+')');g.addColorStop(1,'rgba(229,231,220,'+(d.alpha*.32)+')');
   ctx.strokeStyle=g;ctx.lineWidth=d.thick;ctx.beginPath();ctx.moveTo(d.x+1,d.y-d.len);ctx.lineTo(d.x,d.y);ctx.stroke();
  }
  ctx.restore();
  if(motion)requestAnimationFrame(paint);
 }
 requestAnimationFrame(paint);
})();
