/* ===== Timed mock exam ===== */
(function(){
'use strict';
const CP = window.CP;
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
let tickTimer = null;

function shuffle(a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function pickDistinct(pool, n, usedTopics, usedIds){
  const out = [];
  for(const q of shuffle(pool)){ if(out.length>=n) break; if(usedIds.has(q.id) || usedTopics.has(q.topic)) continue; out.push(q); usedIds.add(q.id); usedTopics.add(q.topic); }
  for(const q of shuffle(pool)){ if(out.length>=n) break; if(usedIds.has(q.id)) continue; out.push(q); usedIds.add(q.id); }
  return out;
}
function buildPaper(style){
  const Q = CP.questions, usedT = new Set(), usedI = new Set();
  if(style==='code'){
    return pickDistinct(Q.filter(q=>q.kind==='code' && q.marks>=10), 4, usedT, usedI).map(q=>q.id);
  }
  if(style==='theory'){
    return pickDistinct(Q.filter(q=>q.kind==='theory' && q.marks>=6), 6, usedT, usedI).map(q=>q.id);
  }
  // full paper: section A 4 short theory, section B 1 long theory + 3 coding
  const A = pickDistinct(Q.filter(q=>q.kind==='theory' && q.marks<=10 && q.marks>=6), 4, usedT, usedI);
  const B1 = pickDistinct(Q.filter(q=>q.kind==='theory' && q.marks>=9), 1, usedT, usedI);
  const B2 = pickDistinct(Q.filter(q=>q.kind==='code' && q.marks===15), 3, usedT, usedI);
  return A.concat(B1, B2).map(q=>q.id);
}
const qById = id => CP.questions.find(q=>q.id===id);

CP.pageExam = function(view, setWide){
  setWide(false);
  clearInterval(tickTimer);
  const S = CP.state;
  const cur = S.examCur;
  if(!cur) return setup(view);
  if(!cur.submitted) return sitting(view);
  return review(view);
};

function setup(view){
  const S = CP.state;
  view.innerHTML = `<h1>Mock exam</h1>
  <p>The real in-class test (Blackboard) had <b>8 questions</b>: four short theory questions (≈10 marks) and four longer ones (≈15 marks) including writing full Java programs. This year is expected to be harder, so the generator mixes mock, formative and predicted questions and avoids repeating a topic.</p>
  <div class="tip"><b>How to sit it:</b> close the lessons, write answers in the boxes (or on paper), and do not reveal anything until you submit. Afterwards you mark yourself with the checklists – be strict: only tick a point you actually wrote.</div>
  <h2>Choose a paper</h2>
  <div class="filters">
    <select id="exStyle"><option value="full">Full paper – 8 questions (theory + coding)</option><option value="theory">Theory only – 6 questions</option><option value="code">Coding only – 4 programs</option></select>
    <select id="exTime"><option value="120">120 minutes</option><option value="90">90 minutes</option><option value="60">60 minutes</option><option value="45">45 minutes</option></select>
    <button class="btn" id="exStart">Start the clock</button>
  </div>
  ${S.exams.length?`<h2>Your attempts</h2><table class="history"><tr><th>When</th><th>Paper</th><th>Score</th></tr>${S.exams.slice().reverse().map(e=>`<tr><td>${new Date(e.date).toLocaleString()}</td><td>${e.style}</td><td><b>${e.score}/${e.total}</b> (${e.pct}%)</td></tr>`).join('')}</table>`:''}`;
  $('#exStart').onclick = () => {
    const style = $('#exStyle').value;
    S.examCur = { style, minutes:+$('#exTime').value, start:Date.now(), qids:buildPaper(style), answers:{}, ticks:{}, submitted:false };
    CP.save(); CP.pageExam(view, ()=>{});
  };
}

function sitting(view){
  const S = CP.state, cur = S.examCur;
  const qs = cur.qids.map(qById).filter(Boolean);
  const total = qs.reduce((a,q)=>a+q.marks,0);
  view.innerHTML = `<div class="examtimer" id="exBar"><span>Mock exam · ${qs.length} questions · ${total} marks</span><span class="t" id="exClock">--:--</span></div>
   <p class="muted">Answers save automatically. Answer ALL questions.</p>
   ${qs.map((q,i)=>`<section class="exam-q"><h3>Question ${i+1} <span class="chip">${q.marks} marks</span> <span class="chip ${q.kind==='code'?'t2':'t1'}">${q.kind==='code'?'Coding':'Theory'}</span></h3><div class="qtext">${CP.inline(q.q)}</div><textarea data-ex="${q.id}" style="min-height:${q.kind==='code'?260:160}px" placeholder="Your answer…">${CP.esc(cur.answers[q.id]||'')}</textarea></section>`).join('')}
   <div class="row"><button class="btn" id="exSubmit">Submit paper and start marking</button><button class="btn ghost" id="exAbandon">Abandon this attempt</button></div>`;
  $$('textarea[data-ex]').forEach(t => t.addEventListener('input', () => { cur.answers[t.dataset.ex] = t.value; CP.save(); }));
  const end = cur.start + cur.minutes*60000;
  const upd = () => {
    const left = Math.max(0, end - Date.now());
    const m = Math.floor(left/60000), s = Math.floor(left%60000/1000);
    const el = $('#exClock'); if(!el){ clearInterval(tickTimer); return; }
    el.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} left`;
    $('#exBar').classList.toggle('low', left < 10*60000);
    if(left<=0){ clearInterval(tickTimer); CP.toast('Time is up – paper submitted'); submit(view); }
  };
  upd(); tickTimer = setInterval(upd, 1000);
  $('#exSubmit').onclick = () => { if(confirmBox('Submit now? You cannot change answers afterwards.')) submit(view); };
  $('#exAbandon').onclick = () => { if(confirmBox('Abandon this attempt? Your answers will be deleted.')){ clearInterval(tickTimer); CP.state.examCur = null; CP.save(); CP.pageExam(view, ()=>{}); } };
}
function confirmBox(msg){ return window.confirm(msg); }
function submit(view){ clearInterval(tickTimer); const cur = CP.state.examCur; cur.submitted = true; cur.used = Math.round((Date.now()-cur.start)/60000); CP.save(); CP.pageExam(view, ()=>{}); window.scrollTo(0,0); }

function review(view){
  const S = CP.state, cur = S.examCur;
  const qs = cur.qids.map(qById).filter(Boolean);
  const total = qs.reduce((a,q)=>a+q.marks,0);
  view.innerHTML = `<h1>Mark your paper</h1><p class="muted">Time used: ${cur.used||'?'} of ${cur.minutes} minutes. For each question compare your answer to the model, then tick only the points you really made.</p>
   <div class="examtimer"><span>Running total</span><span class="t" id="exTotal">0 / ${total}</span></div>
   ${qs.map((q,i)=>`<section class="exam-q" data-q="${q.id}"><h3>Question ${i+1} <span class="chip">${q.marks} marks</span> <a class="chip" href="#/learn/${q.topic}">revise topic</a></h3><div class="qtext">${CP.inline(q.q)}</div>
     <h4 style="margin-top:12px">Your answer</h4>${cur.answers[q.id]?`<pre style="white-space:pre-wrap;background:var(--surface-2);padding:10px;border-radius:8px;font-family:var(--mono);font-size:.82rem">${CP.esc(cur.answers[q.id])}</pre>`:'<p class="muted">(blank)</p>'}
     <details><summary>Model answer</summary><div class="answer">${CP.inline(q.answer)}${q.code?CP.codeBox(q.code,'Model solution'):''}</div></details>
     <h4>Marking points</h4><ul class="checklist">${q.points.map((p,k)=>`<li><label><input type="checkbox" data-pt="${k}" ${(cur.ticks[q.id]||[]).includes(k)?'checked':''}> <span>${CP.inline(p)}</span></label></li>`).join('')}</ul>
     <p class="score" data-qs>0 / ${q.marks}</p></section>`).join('')}
   <div class="row"><button class="btn ok" id="exFinish">Save result</button><button class="btn ghost" id="exNew">Start a new paper</button></div><div id="exOut"></div>`;
  const calc = () => { let sum = 0;
    qs.forEach(q => { const sec = $(`section[data-q="${q.id}"]`); const t = $$('input[data-pt]:checked', sec).map(c=>+c.dataset.pt); cur.ticks[q.id] = t; const sc = Math.round(t.length/q.points.length*q.marks); $('[data-qs]', sec).textContent = `${sc} / ${q.marks}`; sum += sc; });
    $('#exTotal').textContent = `${sum} / ${total} (${Math.round(sum/total*100)}%)`; CP.save(); return sum; };
  $$('input[data-pt]').forEach(c => c.addEventListener('change', calc));
  calc();
  $('#exFinish').onclick = () => { const sum = calc(); const pct = Math.round(sum/total*100);
    S.exams.push({date:Date.now(), style: cur.style==='full'?'Full paper':cur.style==='code'?'Coding':'Theory', score:sum, total, pct});
    qs.forEach(q => { S.qscore[q.id] = Math.round((cur.ticks[q.id]||[]).length/q.points.length*q.marks); });
    const weak = qs.filter(q => (cur.ticks[q.id]||[]).length/q.points.length < .6);
    S.examCur = null; CP.save();
    $('#exOut').innerHTML = `<div class="tip" style="margin-top:16px"><p class="score">Saved: ${sum}/${total} – ${pct}%</p>${weak.length?`<p>Revise these next:</p><ul>${weak.map(q=>`<li><a href="#/learn/${q.topic}">${CP.esc(CP.lessons.find(l=>l.id===q.topic).title)}</a></li>`).join('')}</ul>`:'<p>Strong paper – no weak topics under 60%.</p>'}<a class="btn" href="#/exam">New paper</a></div>`;
    $('#exFinish').disabled = true; };
  $('#exNew').onclick = () => { S.examCur = null; CP.save(); CP.pageExam(view, ()=>{}); };
}
})();
