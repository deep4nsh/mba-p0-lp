'use strict';
// All amounts are source snapshots, not a live price feed. Reverify before campaign launch.
const courses = [
  { id:'core', name:'MBA Core 2027', cover:'CORE', medium:'Hinglish', exam:'CAT', price:8999, plan:'Batch', start:'05 Oct 2026', end:'21 Aug 2027', fit:'Focused CAT preparation, from fundamentals to test-day practice.', tag:'CAT FOCUSED' },
  { id:'pioneer', name:'MBA Pioneer 2027', cover:'PIONEER', medium:'Hinglish', exam:'CAT', price:9499, plan:'Batch', start:'15 Dec 2026', end:'31 Aug 2027', fit:'A December-start CAT batch with a structured learning journey.', tag:'DECEMBER BATCH' },
  { id:'english', name:'MBA Pioneer 2027 English', cover:'PIONEER', medium:'English', exam:'CAT', price:9499, plan:'Batch', start:'Confirm start date', end:'31 Aug 2027', fit:'Your CAT preparation, taught in English from the ground up.', tag:'ENGLISH MEDIUM' },
  { id:'pro', name:'MBA Pro 2027', cover:'PRO', medium:'Hinglish', exam:'CAT + OMETs', price:14999, plan:'Pro', start:'05 Oct 2026', end:'21 Aug 2027', fit:'Prepare for CAT and explore more opportunities with OMETs.', tag:'CAT + OMETs' }
];
const money = value => '₹'+value.toLocaleString('en-IN');
const params = new URLSearchParams(location.search);
let selected = courses.find(c=>c.id===params.get('batch')) || courses[3];
let filter = ['english','hinglish'].includes(params.get('medium')) ? params.get('medium') : 'all';
if(filter!=='all' && selected.medium.toLowerCase()!==filter) selected=courses.find(c=>c.medium.toLowerCase()===filter);
const grid=document.querySelector('#batch-grid');
let stripCourse=selected;
const stripElement=document.querySelector('.sticky-enrol');
const stripMotion=matchMedia('(prefers-reduced-motion: reduce)');
let stripPlaying=!stripMotion.matches;
let stripHovered=false;
const dialog=document.querySelector('#batch-dialog');
let dialogTrigger;
let focusLeadOnClose=false;
function track(event, data={}) {
  // Connect a consent-aware analytics adapter here. No personal data or external calls.
  document.dispatchEvent(new CustomEvent('mba:analytics',{detail:{event,funnel:'P0',...data}}));
}
function renderCourses(){
  grid.innerHTML=courses.filter(c=>filter==='all'||c.medium.toLowerCase()===filter).map(c=>`<article class="batch-card ${c.id===selected.id?'selected':''}" data-course="${c.id}">
    <div class="batch-body">
      <div class="batch-card-labels"><span>${c.exam}</span><span>${c.medium} · Online</span></div>
      <h3>${c.name}</h3>
      <div class="batch-meta"><span>Starts <b>${c.start}</b></span><span>Access until <b>31 Mar 2028</b></span></div>
      <div class="card-fee"><small>${c.plan} plan</small><div><strong>${money(c.price)}</strong><span> / course</span></div><span class="fee-date">Fee checked 31 Dec 2026</span></div>
      <h4 class="inclusions-title">Included in this plan</h4>
      <ul class="card-features"><li>Live classes, recordings & class notes</li><li>DPPs with faculty video solutions</li><li>20+ mocks & 50+ weekly tests</li><li>24×7 doubt support</li><li>Quant, VARC & DILR coverage</li></ul>
      <div class="batch-plan-extras ${c.id==='pro'?'has-extras':''}"><strong>${c.id==='pro'?'Also included':'Available with an upgrade'}</strong><p>${c.id==='pro'?'OMETs & GDPI preparation, 4 printed books, Infinite Practice and recorded Khazana.':'OMETs & GDPI preparation, printed books and Khazana are excluded from this Batch plan. Ask about Pro upgrades.'}</p></div>
      <div class="batch-card-actions"><button class="button button-outline card-cta" data-details="${c.id}" aria-label="View ${c.name} details">View batch details <span aria-hidden="true">+</span></button><a class="details-button" data-enquire="${c.id}" href="#counselling">Get counselling <span aria-hidden="true">→</span></a></div>
    </div></article>`).join('');
  document.querySelectorAll('.filter').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
function showStripCourse(c,animate=false){
 stripCourse=c;
  document.querySelector('#sticky-name').textContent=c.name;
  document.querySelector('#sticky-medium').textContent=`${c.exam} · ${c.medium}`;
  document.querySelector('#sticky-price').textContent=money(c.price);
  document.querySelector('#sticky-mobile-price').textContent=money(c.price);
  document.querySelector('#sticky-plan').textContent=`${c.plan} plan · fee checked 31 Dec 2026`;
  document.querySelector('#sticky-link').href='#counselling';
 document.querySelector('#sticky-link').dataset.enquire=c.id;
 if(animate&&!stripMotion.matches){
  for(const element of stripElement.querySelectorAll('.sticky-info>div,.sticky-fee'))element.animate([{opacity:0,transform:'translateX(22px)'},{opacity:1,transform:'translateX(0)'}],{duration:360,easing:'cubic-bezier(.2,.7,.3,1)'});
 }
}
function selectCourse(c, render=true){
  selected=c;
  showStripCourse(c);
  if(typeof syncLeadSelection==='function') syncLeadSelection(c);
  if(render) renderCourses();
}
function showDetails(id,trigger){
  const c=courses.find(c=>c.id===id);dialogTrigger=trigger;selectCourse(c);
  document.querySelector('#dialog-content').innerHTML=`<div class="eyebrow">${c.exam} · ${c.medium} · 2027</div><h2 id="dialog-title">${c.name}</h2><p>${c.fit}</p><dl><dt>Selected plan</dt><dd>${c.plan}</dd><dt>Fee checked 31 Dec 2026</dt><dd>${money(c.price)}</dd><dt>Teaching starts</dt><dd>${c.start}</dd><dt>Teaching ends</dt><dd>${c.end}</dd><dt>Access valid until</dt><dd>31 Mar 2028</dd></dl><ul><li>Live lectures, recorded playback and class notes</li><li>DPPs with faculty video solutions</li><li>20+ full-length mocks and 50+ weekly tests</li><li>24×7 doubt support</li>${c.id==='pro'?'<li>OMETs preparation, four hard-copy books, Infinite Practice, Khazana and GDPI preparation</li>':''}</ul>${c.id==='english'?'<p>The official page lists different start dates in its header and description. Ask a counsellor to confirm the English batch start date.</p>':''}<p>Refunds after purchase are not allowed according to the batch FAQ. Ask a counsellor to confirm the current fee, taxes, schedule and applicable terms before paying.</p><a class="button" href="#counselling" data-enquire="${c.id}">Get guidance for this batch <span aria-hidden="true">↑</span></a><p class="price-note">Your selected batch will be prefilled in the counselling form above.</p>`;
  dialog.showModal();track('batch_details_view',{batch:c.id,medium:c.medium});
}
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
 filter=button.dataset.filter;
 if(filter!=='all'&&selected.medium.toLowerCase()!==filter)selectCourse(courses.find(c=>c.medium.toLowerCase()===filter));
 renderCourses();track('language_filter',{medium:filter});
}));
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-details]');
 if(detail){showDetails(detail.dataset.details,detail.dataset.details);return;}
 const enquiry=e.target.closest('[data-enquire], [data-sticky-enquire]');
 if(enquiry){
  const c=courses.find(course=>course.id===enquiry.dataset.enquire)||selected;
  selectCourse(c,false);track('batch_enquiry_click',{batch:c.id});
  if(dialog.open){e.preventDefault();focusLeadOnClose=true;dialog.close();}
  else requestAnimationFrame(()=>document.getElementById('lead-name').focus({preventScroll:true}));
 }
});
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{
 if(focusLeadOnClose){
  focusLeadOnClose=false;
  document.getElementById('counselling').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  document.getElementById('lead-name').focus({preventScroll:true});
 }else document.querySelector(`[data-details="${dialogTrigger}"]`)?.focus({preventScroll:true});
});
const comparisonRows=[
 ['Plan tier',...courses.map(c=>c.plan)],
 ['Exam coverage',...courses.map(c=>c.exam)],
 ['Teaching language',...courses.map(c=>c.medium)],
 ['Live classes, recordings & notes',...courses.map(()=>'Included')],
 ['DPPs with video solutions',...courses.map(()=>'Included')],
 ['20+ mocks & 50+ weekly tests',...courses.map(()=>'Included')],
 ['24×7 doubt support',...courses.map(()=>'Included')],
 ['OMETs preparation',...courses.map(c=>c.id==='pro'?'Included':'Not included')],
 ['GDPI preparation',...courses.map(c=>c.id==='pro'?'Included':'Not included')],
 ['4 printed books',...courses.map(c=>c.id==='pro'?'Included':'Not included')],
 ['Infinite Practice & Khazana',...courses.map(c=>c.id==='pro'?'Included':'Not included')],
 ['1:1 mentorship',...courses.map(()=>'Infinity Pro upgrade')],
 ['Access valid until',...courses.map(()=>'31 Mar 2028')]
];
function comparisonValue(value){return value==='Included'?'<span class="comparison-included"><span aria-hidden="true">✓ </span>Included</span>':value==='Not included'?'<span class="comparison-excluded">Not included</span>':value;}
document.querySelector('#comparison-head').innerHTML=`<tr><th scope="col">Plan features<small>Compare the displayed plans</small></th>${courses.map(c=>`<th scope="col"><span class="comparison-name">${c.id==='english'?'Pioneer English':c.cover[0]+c.cover.slice(1).toLowerCase()} 2027</span><small>${c.plan} plan · ${c.medium}</small><strong class="comparison-fee">${money(c.price)}</strong><span class="comparison-fee-unit">per course</span></th>`).join('')}</tr>`;
document.querySelector('#comparison-body').innerHTML=comparisonRows.map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map(v=>`<td>${comparisonValue(v)}</td>`).join('')}</tr>`).join('')+`<tr class="comparison-action-row"><th scope="row">Course details</th>${courses.map(c=>`<td><button class="comparison-details" data-details="${c.id}" aria-label="Compare ${c.name} details">View details <span aria-hidden="true">→</span></button></td>`).join('')}</tr>`;
const mobileCompare=document.getElementById('mobile-comparison');
let comparedBatches=['core','pro'];
function renderMobileComparison(){
 mobileCompare.innerHTML=`<div class="mobile-compare-pickers">${comparedBatches.map((id,i)=>`<label for="compare-batch-${i}">Batch ${i+1}<select id="compare-batch-${i}" data-compare-index="${i}">${courses.map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${c.id==='english'?'Pioneer English':c.id==='pioneer'?'Pioneer Hinglish':c.cover[0]+c.cover.slice(1).toLowerCase()} 2027</option>`).join('')}</select></label>`).join('')}</div><div class="mobile-compare-prices">${comparedBatches.map(id=>{const c=courses.find(c=>c.id===id);return `<div><span>${c.plan} plan · ${c.medium}</span><strong>${money(c.price)}</strong><small>per course</small></div>`;}).join('')}</div><dl class="mobile-compare-rows">${comparisonRows.filter(r=>r[0]!=='Plan tier').map(row=>`<div class="mobile-compare-feature"><dt>${row[0]}</dt><dd>${comparedBatches.map(id=>`<span>${comparisonValue(row[courses.findIndex(c=>c.id===id)+1])}</span>`).join('')}</dd></div>`).join('')}</dl><div class="mobile-compare-actions">${comparedBatches.map(id=>`<button class="comparison-details" data-details="${id}" aria-label="Compare ${courses.find(c=>c.id===id).name} details">View details →</button>`).join('')}</div>`;
}
mobileCompare.addEventListener('change',event=>{
 if(!event.target.matches('[data-compare-index]'))return;
 const index=Number(event.target.dataset.compareIndex);const other=1-index;
 comparedBatches[index]=event.target.value;
 if(comparedBatches[index]===comparedBatches[other])comparedBatches[other]=courses.find(c=>c.id!==comparedBatches[index]).id;
 renderMobileComparison();document.getElementById('compare-batch-'+index).focus({preventScroll:true});
});
renderMobileComparison();
const facultyCredentials={
 'Rahul Bathla Sir':['14 years of teaching','IIT Roorkee alumnus · Quant specialist'],
 'Vinit Kakriya Sir':['14+ years of teaching','BE Mechanical Engineering · MBA Operations'],
 'Juhi Narula Ma’am':['14+ years of teaching','B.Tech · MHRM · Reading comprehension & critical reasoning'],
 'Vikrant Kathuria Sir':['23+ years of teaching','VARC specialist · CAT, GMAT & OMETs'],
 'Gourav Gupta Sir':['17+ years of teaching','Logical reasoning & data interpretation specialist'],
 'Amit Surana Sir':['11+ years of teaching','BE Aeronautical Engineering · LRDI specialist'],
 'Bhaskar Sundaresan Sir':['11+ years of training','BE Electrical & Electronics · MBA · Quant specialist']
};
const hinglishFaculty=[['Rahul Bathla Sir','Quantitative Aptitude','rahul-bathla.png'],['Vinit Kakriya Sir','Quantitative Aptitude','vinit-kakriya.png'],["Juhi Narula Ma’am",'VARC','juhi-narula.png'],['Vikrant Kathuria Sir','VARC','vikrant-kathuria.png'],['Gourav Gupta Sir','DILR','gourav-gupta.png'],['Amit Surana Sir','DILR','amit-surana.png']];
const englishFaculty=[['Bhaskar Sundaresan Sir','Quantitative Aptitude',null],['Vikrant Kathuria Sir','VARC','vikrant-kathuria.png'],['Amit Surana Sir','DILR','amit-surana.png']];
function renderFaculty(medium){
 const isEnglish=medium==='english';const facultyGrid=document.querySelector('#faculty-grid');
 facultyGrid.classList.toggle('english-grid',isEnglish);
 facultyGrid.innerHTML=(isEnglish?englishFaculty:hinglishFaculty).map(([name,subject,img])=>`<article class="faculty-card"><div class="faculty-photo">${img?`<img src="assets/portraits/${img.replace(/\.png$/,'.webp')}" alt="${name}" loading="lazy" width="600" height="700">`:'<span class="faculty-placeholder" aria-label="Portrait not provided">BS</span>'}</div><h3>${name}</h3><p class="faculty-subject">${subject}</p><span class="faculty-experience">${facultyCredentials[name]?.[0]||''}</span><p class="faculty-credential">${facultyCredentials[name]?.[1]||''}</p><button type="button" class="faculty-open" data-faculty-name="${name}" data-faculty-medium="${medium}" aria-haspopup="dialog" aria-controls="faculty-dialog" aria-label="View ${name} profile">View profile <span aria-hidden="true">↗</span></button></article>`).join('');
 facultyGrid.dispatchEvent(new CustomEvent('carousel:reset'));
 document.querySelector('#faculty-context').textContent=isEnglish?'Faculty for Pioneer English':'Faculty for Core, Pioneer Hinglish & Pro';
 document.querySelectorAll('.faculty-filter').forEach(b=>{const active=b.dataset.medium===medium;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
document.querySelectorAll('.faculty-filter').forEach(b=>b.addEventListener('click',()=>renderFaculty(b.dataset.medium)));
const menuButton=document.querySelector('.menu-button');const mobileNav=document.querySelector('#mobile-nav');
function closeMenu(){menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open navigation');mobileNav.hidden=true;}
menuButton.addEventListener('click',()=>{const isOpen=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!isOpen));menuButton.setAttribute('aria-label',isOpen?'Open navigation':'Close navigation');mobileNav.hidden=isOpen;});
mobileNav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('click',e=>{if(!mobileNav.hidden&&!e.target.closest('.header'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const wideScreen=matchMedia('(min-width: 1000px)');wideScreen.addEventListener('change',e=>{if(e.matches)closeMenu();});
const navObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)document.querySelectorAll('.nav-wrap nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));},{rootMargin:'-15% 0px -65% 0px'});
['batches','comparison','faculty','results','faqs'].forEach(id=>{const el=document.getElementById(id);if(el)navObserver.observe(el);});
selectCourse(selected);renderFaculty('hinglish');

// Counselling form. Personal details are never put in analytics, URLs or browser storage.
function syncLeadSelection(course) {
  const languageField=document.getElementById('lead-language');
  if(languageField) languageField.value=course.medium;
}
const leadForm=document.getElementById('lead-form');
const leadButton=document.getElementById('lead-submit');
const leadStatus=document.getElementById('lead-status');
const leadConfig=window.MBA_LEAD_CONFIG||{};
const leadEndpoint=typeof leadConfig.endpoint==='string'?leadConfig.endpoint.trim():'';
let leadSending=false;
if(!leadEndpoint){
 leadButton.innerHTML='Preview counselling request <span aria-hidden="true">↗</span>';
}
const leadErrors={
 'lead-name':'Enter your full name (at least 2 characters).',
 'lead-phone':'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.',
 'lead-year':'Choose your target exam year.',
 'lead-language':'Choose your preferred learning language.'
};
function validateLeadField(field){
 let valid;
 if(field.id==='lead-name') valid=field.value.trim().length>=2&&/\p{L}/u.test(field.value);
 else if(field.id==='lead-phone') valid=/^[6-9][0-9]{9}$/.test(field.value);
 else valid=field.value!==''&&field.validity.valid;
 const error=document.getElementById(field.id+'-error');
 if(error) error.textContent=valid?'':leadErrors[field.id];
 field.setAttribute('aria-invalid',String(!valid));
 return valid;
}
const leadFields=Object.keys(leadErrors).map(id=>document.getElementById(id));
for(const field of leadFields){
 field.addEventListener('blur',()=>{if(field.value||field.getAttribute('aria-invalid')==='true')validateLeadField(field);});
 field.addEventListener('input',()=>{
  if(field.id==='lead-phone'){
   field.value=field.value.replace(/\D/g,'').slice(0,10);
   document.getElementById('phone-count').textContent=field.value.length+'/10';
  }
  if(field.getAttribute('aria-invalid')==='true')validateLeadField(field);
  leadStatus.textContent='';
 });
}
leadForm.addEventListener('submit',async e=>{
 e.preventDefault();if(leadSending)return;
 const invalid=leadFields.filter(field=>!validateLeadField(field));
 if(invalid.length){leadStatus.textContent='Please check the highlighted fields.';invalid[0].focus();return;}
 const batch=selected?selected.id:'undecided';
 const language=document.getElementById('lead-language').value;
 const examYear=document.getElementById('lead-year').value;
 if(!leadEndpoint){
  window.location.assign('thank-you.html?mode=preview');
  return;
 }
 let destination;
 try{destination=new URL(leadEndpoint);if(destination.protocol!=='https:')throw new Error('Invalid endpoint');}
 catch{leadStatus.textContent='Online callback requests are unavailable. Please call +91 80468 00946.';return;}
 const payload={fullName:document.getElementById('lead-name').value.trim(),phone:'+91'+document.getElementById('lead-phone').value,examYear,language,batch,source:'mba-wallah-p0',submittedAt:new Date().toISOString()};
 const attribution={};
 for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
  const value=params.get(key);if(value)attribution[key]=value.slice(0,200);
 }
 payload.attribution=attribution;
 leadSending=true;leadButton.disabled=true;leadButton.setAttribute('aria-busy','true');leadButton.textContent='Sending your request…';leadStatus.textContent='';
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch(destination.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',signal:controller.signal});
  if(!response.ok)throw new Error('Request failed');
  const result=await response.json();if(result.success!==true)throw new Error('Unconfirmed request');
  leadStatus.textContent='Your counselling request has been received. The MBA Wallah team will contact you using the number you provided.';
  track('counselling_lead_confirmed',{batch,medium:language,examYear});
  window.location.assign('thank-you.html?mode=submitted');
  leadFields.forEach(field=>{field.removeAttribute('aria-invalid');document.getElementById(field.id+'-error').textContent='';});
 }catch{
  leadStatus.textContent='We couldn’t confirm your request. Please call +91 80468 00946 for help.';
 }finally{
  clearTimeout(timeout);leadSending=false;leadButton.disabled=false;leadButton.removeAttribute('aria-busy');leadButton.innerHTML='Request free counselling <span aria-hidden="true">↗</span>';
 }
});

// Past results are deliberately separate from the 2027 products.
const achievers=window.MBA_ACHIEVERS||[];
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const achieverGrid=document.getElementById('achiever-grid');
const achieverSearch=document.getElementById('achiever-search');
const achieverDialog=document.getElementById('achiever-dialog');
let resultFilter='all';let lastAchiever;
function renderAchievers(){
 const query=achieverSearch.value.trim().toLowerCase();
 const matched=achievers.filter(a=>(resultFilter==='all'||(resultFilter==='iim'&&a.isIIM)||(resultFilter==='percentile'&&Number(a.percentile)>=99))&&[a.name,...a.colleges].join(' ').toLowerCase().includes(query));
 const visible=matched;
 achieverGrid.innerHTML=visible.map(a=>`<article class="achiever-card"><button class="achiever-open" data-achiever="${escapeHTML(a.id)}" aria-label="View ${escapeHTML(a.name)} result details"><span class="achiever-photo"><img src="${escapeHTML(a.thumbnail||a.image)}" alt="${escapeHTML(a.name)}" width="600" height="700" loading="lazy"></span><span class="achiever-info">${a.percentile?`<span class="percentile-badge">${escapeHTML(a.percentile)}<small>%ile</small></span>`:''}<strong>${escapeHTML(a.name)}</strong><span>${escapeHTML(a.colleges.slice(0,2).join(' · ')||'MBA Wallah learner')}${a.colleges.length>2?` <small>+${a.colleges.length-2} more</small>`:''}</span><small>${a.percentile?'PUBLISHED CAT PERCENTILE':'PAST COLLEGE CONVERSION'}</small></span></button></article>`).join('')||'<p class="gallery-empty">No matching learners found. Try a different name or college.</p>';
 document.getElementById('achiever-count').textContent=`${matched.length} achiever${matched.length===1?'':'s'}`;
 achieverGrid.dispatchEvent(new CustomEvent('carousel:reset'));
 document.querySelectorAll('.achiever-filter').forEach(b=>{const active=b.dataset.resultFilter===resultFilter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
achieverSearch.addEventListener('input',()=>{renderAchievers();});
document.querySelectorAll('.achiever-filter').forEach(b=>b.addEventListener('click',()=>{resultFilter=b.dataset.resultFilter;renderAchievers();}));
achieverGrid.addEventListener('click',e=>{
 const target=e.target.closest('[data-achiever]');if(!target)return;
 const student=achievers.find(a=>a.id===target.dataset.achiever);if(!student)return;lastAchiever=student.id;
 document.getElementById('achiever-dialog-content').innerHTML=`<div class="student-result-layout"><div class="student-result-photo"><img src="${escapeHTML(student.image)}" alt="${escapeHTML(student.name)}" width="420" height="470"></div><div class="student-result-info"><div class="eyebrow">MBA WALLAH · PAST LEARNER</div><h2 id="achiever-dialog-title">${escapeHTML(student.name)}</h2>${student.percentile?`<div class="student-score">${escapeHTML(student.percentile)}<span>%ile</span><small>Published CAT percentile</small></div>`:''}<h3>College conversions</h3><ul>${student.colleges.map(c=>`<li>${escapeHTML(c)}</li>`).join('')||'<li>College details not listed</li>'}</ul>${student.batches.length?`<h3>Preparation batch${student.batches.length>1?'es':''}</h3><p>${student.batches.map(escapeHTML).join(' · ')}</p>`:''}<p class="price-note">Past performance is individual. Scores and conversions do not guarantee the same outcome for another learner.</p></div></div>`;
 achieverDialog.showModal();
});
achieverDialog.querySelector('.achiever-close').addEventListener('click',()=>achieverDialog.close());
achieverDialog.addEventListener('click',e=>{if(e.target===achieverDialog){const box=achieverDialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)achieverDialog.close();}});
achieverDialog.addEventListener('close',()=>document.querySelector(`[data-achiever="${lastAchiever}"]`)?.focus({preventScroll:true}));
renderAchievers();

// One horizontal row per carousel, with native touch scrolling and keyboard controls.
function setupCarousel(shell){
 const track=shell.querySelector('.carousel-track');
 const previous=shell.querySelector('[data-carousel-prev]');
 const next=shell.querySelector('[data-carousel-next]');
 const position=shell.querySelector('[data-carousel-position]');
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!reduceMotion.matches;
 let inView=false;let hovered=false;let focused=false;let touching=false;let touchTimer;let updatePending=false;
 const behavior=()=>reduceMotion.matches?'instant':'smooth';
 function update(){
  const cards=[...track.children].filter(card=>card.matches('article'));
  const max=track.scrollWidth-track.clientWidth;
  const overflow=max>3;
  previous.disabled=!overflow||track.scrollLeft<=3;
  next.disabled=!overflow||track.scrollLeft>=max-3;
  const box=track.getBoundingClientRect();
  const visible=cards.map((card,index)=>({index,box:card.getBoundingClientRect()})).filter(item=>item.box.right>box.left+3&&item.box.left<box.right-3);
  position.textContent=visible.length?`${visible[0].index+1}–${visible.at(-1).index+1} / ${cards.length}`:'0 / 0';
  cards.forEach((card,index)=>{card.setAttribute('role','group');card.setAttribute('aria-roledescription','slide');card.setAttribute('aria-label',`${index+1} of ${cards.length}`);});
 }
 function scheduleUpdate(){if(updatePending)return;updatePending=true;requestAnimationFrame(()=>{updatePending=false;update();});}
 function advance(direction,automatic=false){
  const card=track.querySelector('article');if(!card)return;
  const step=card.getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0);
  const max=track.scrollWidth-track.clientWidth;
  if(automatic&&track.scrollLeft>=max-3)track.scrollTo({left:0,behavior:behavior()});
  else track.scrollBy({left:step*direction,behavior:behavior()});
 }
 previous.addEventListener('click',()=>advance(-1));next.addEventListener('click',()=>advance(1));
 track.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  if(event.key==='ArrowLeft'||event.key==='ArrowRight')advance(event.key==='ArrowLeft'?-1:1);
  else track.scrollTo({left:event.key==='Home'?0:track.scrollWidth,behavior:behavior()});
  update();
 });
 track.addEventListener('scroll',scheduleUpdate,{passive:true});
 track.addEventListener('carousel:reset',()=>{track.scrollTo({left:0,behavior:'instant'});scheduleUpdate();});
 shell.addEventListener('mouseenter',()=>{hovered=true;});shell.addEventListener('mouseleave',()=>{hovered=false;});
 shell.addEventListener('focusin',()=>{focused=true;});shell.addEventListener('focusout',()=>{focused=false;});
 const endTouch=()=>{clearTimeout(touchTimer);touchTimer=setTimeout(()=>{touching=false;},3500);};
 shell.addEventListener('pointerdown',()=>{clearTimeout(touchTimer);touching=true;},{passive:true});
 shell.addEventListener('pointerup',endTouch,{passive:true});
 shell.addEventListener('pointercancel',endTouch,{passive:true});
 shell.addEventListener('touchstart',()=>{clearTimeout(touchTimer);touching=true;},{passive:true});
 shell.addEventListener('touchend',endTouch,{passive:true});
 reduceMotion.addEventListener('change',()=>{playing=!reduceMotion.matches;});
 new ResizeObserver(scheduleUpdate).observe(track);
 new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;},{threshold:.25}).observe(track);
 setInterval(()=>{if(playing&&inView&&!hovered&&!focused&&!touching&&!document.hidden&&!document.querySelector('dialog[open]')&&track.scrollWidth>track.clientWidth+3)advance(1,true);},4000);
 update();
}
document.querySelectorAll('[data-carousel]').forEach(setupCarousel);

// Match page offsets to actual chrome, including device safe-area padding.
function measurePageChrome(){
 const header=document.querySelector('.header');
 const bar=document.querySelector('.sticky-enrol');
 document.documentElement.style.setProperty('--header-height',Math.ceil(header.getBoundingClientRect().height)+'px');
 document.documentElement.style.setProperty('--sticky-height',Math.ceil(bar.getBoundingClientRect().height)+'px');
}
let chromeFramePending=false;
function queueChromeMeasurement(){
 if(chromeFramePending)return;
 chromeFramePending=true;
 requestAnimationFrame(()=>{chromeFramePending=false;measurePageChrome();});
}
const pageChromeObserver=new ResizeObserver(queueChromeMeasurement);
pageChromeObserver.observe(document.querySelector('.header'));
pageChromeObserver.observe(document.querySelector('.sticky-enrol'));
window.addEventListener('resize',queueChromeMeasurement,{passive:true});
window.addEventListener('orientationchange',queueChromeMeasurement,{passive:true});
if(window.visualViewport)window.visualViewport.addEventListener('resize',queueChromeMeasurement,{passive:true});
if(document.fonts)document.fonts.ready.then(queueChromeMeasurement);
measurePageChrome();

// Native modal keeps keyboard focus inside the faculty reveal.
const facultyDialog=document.getElementById('faculty-dialog');
let facultyTrigger;
document.getElementById('faculty-grid').addEventListener('click',event=>{
 const trigger=event.target.closest('[data-faculty-name]');if(!trigger)return;
 const medium=trigger.dataset.facultyMedium;
 const person=(medium==='english'?englishFaculty:hinglishFaculty).find(([name])=>name===trigger.dataset.facultyName);
 if(!person)return;
 const [name,subject,img]=person;const [experience,credential]=facultyCredentials[name]||[];
 facultyTrigger=trigger;
 document.getElementById('faculty-dialog-content').innerHTML=`<div class="mentor-portrait">${img?`<img src="assets/portraits/${img.replace(/\.png$/,'.webp')}" alt="${escapeHTML(name)}" width="600" height="700">`:'<span class="mentor-initials" aria-label="Portrait not provided">BS</span>'}<span class="mentor-portrait-label">YOUR NEXT CHAPTER.<br>EXPERT GUIDANCE.</span></div><div class="mentor-details"><div class="eyebrow">MEET YOUR MBA WALLAH MENTOR</div><h2 id="faculty-dialog-title">${escapeHTML(name)}</h2><p class="mentor-subject">${escapeHTML(subject)}</p><div class="mentor-fact"><span>EXPERIENCE</span><strong>${escapeHTML(experience)}</strong></div><div class="mentor-fact"><span>BACKGROUND & EXPERTISE</span><p>${escapeHTML(credential)}</p></div><div class="mentor-fact"><span>TEACHES IN</span><p>${medium==='english'?'Pioneer English':'Core, Pioneer Hinglish & Pro'}</p></div><p class="mentor-note">Faculty and schedules may vary by batch. Get guidance on the current teaching roster.</p><button type="button" class="button mentor-enquire">Find my batch <span aria-hidden="true">↗</span></button></div>`;
 facultyDialog.showModal();
});
facultyDialog.querySelector('.dialog-close').addEventListener('click',()=>facultyDialog.close());
facultyDialog.addEventListener('click',event=>{
 if(event.target===facultyDialog)facultyDialog.close();
 if(event.target.closest('.mentor-enquire')){
  facultyDialog.close();document.getElementById('batches').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
});
facultyDialog.addEventListener('close',()=>facultyTrigger?.focus({preventScroll:true}));
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const revealObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}
 },{threshold:.08});
 document.querySelectorAll('.section-heading,.feature-grid>article,.subject-card,.testimonial-card,.roadmap-grid>article').forEach(element=>{
  element.classList.add('motion-reveal');revealObserver.observe(element);
 });
}

// Rotate the promotional strip without changing the visitor's form selection.
let stripTouching=false;let stripTouchTimer;
const endStripTouch=()=>{clearTimeout(stripTouchTimer);stripTouchTimer=setTimeout(()=>{stripTouching=false;},3500);};
stripElement.addEventListener('mouseenter',()=>{stripHovered=true;});
stripElement.addEventListener('mouseleave',()=>{stripHovered=false;});
stripElement.addEventListener('pointerdown',()=>{clearTimeout(stripTouchTimer);stripTouching=true;},{passive:true});
stripElement.addEventListener('pointerup',endStripTouch,{passive:true});
stripElement.addEventListener('pointercancel',endStripTouch,{passive:true});
stripMotion.addEventListener('change',()=>{stripPlaying=!stripMotion.matches;});
setInterval(()=>{
 if(!stripPlaying||stripHovered||stripTouching||document.hidden||stripElement.contains(document.activeElement)||document.querySelector('dialog[open]')||document.getElementById('lead-form').contains(document.activeElement))return;
 showStripCourse(courses[(courses.indexOf(stripCourse)+1)%courses.length],true);
},6000);
