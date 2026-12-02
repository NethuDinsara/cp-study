/* ===== Thread Lanes – app core ===== */
(function(){
'use strict';
const CP = window.CP;

/* ---------- storage ---------- */
const KEY = 'cp-study-v1';
const S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ return {}; } })();
['done','quiz','mastered','qscore','answers','lab','known'].forEach(k => S[k] = S[k] || {});
S.exams = S.exams || [];
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
CP.state = S; CP.save = save;

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const inline = s => String(s).replace(/\[\[([\s\S]+?)\]\]/g, (m, c) => '<code>' + esc(c) + '</code>');
CP.esc = esc; CP.inline = inline;
const $ = (sel, el=document) => el.querySelector(sel);
const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));
function h(tag, attrs, html){ const e = document.createElement(tag); if(attrs) for(const k in attrs){ if(k==='class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if(html!=null) e.innerHTML = html; return e; }
CP.h = h;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(()=>t.classList.remove('show'), 1600); }
CP.toast = toast;
function shuffle(a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* Java highlighter */
const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static super switch synchronized this throw throws transient try void volatile while var true false null record'.split(' '));
function highlight(code){
  let out = '', i = 0; const n = code.length;
  while(i < n){
    const c = code[i];
    if(c==='/' && code[i+1]==='/'){ let j = code.indexOf('\n', i); if(j<0) j=n; out += '<span class="tok-c">'+esc(code.slice(i,j))+'</span>'; i=j; continue; }
    if(c==='/' && code[i+1]==='*'){ let j = code.indexOf('*/', i+2); j = j<0 ? n : j+2; out += '<span class="tok-c">'+esc(code.slice(i,j))+'</span>'; i=j; continue; }
    if(c==='"' || c==="'"){ let j=i+1; while(j<n && code[j]!==c){ if(code[j]==='\\') j++; j++; } j++; out += '<span class="tok-s">'+esc(code.slice(i,j))+'</span>'; i=j; continue; }
    if(c==='@' && /[A-Za-z]/.test(code[i+1]||'')){ let j=i+1; while(j<n && /\w/.test(code[j])) j++; out += '<span class="tok-a">'+esc(code.slice(i,j))+'</span>'; i=j; continue; }
    if(/[0-9]/.test(c) && !/\w/.test(code[i-1]||'')){ let j=i; while(j<n && /[0-9_.L]/.test(code[j])) j++; out += '<span class="tok-n">'+esc(code.slice(i,j))+'</span>'; i=j; continue; }
    if(/[A-Za-z_]/.test(c)){ let j=i; while(j<n && /\w/.test(code[j])) j++; const w = code.slice(i,j);
      if(KW.has(w)) out += '<span class="tok-k">'+w+'</span>';
      else if(/^[A-Z]/.test(w)) out += '<span class="tok-t">'+w+'</span>';
      else out += w;
      i=j; continue; }
    out += esc(c); i++;
  }
  return out;
}
CP.highlight = highlight;
function codeBox(code, title){
  const id = 'cb' + Math.random().toString(36).slice(2,8);
  CP._codes = CP._codes || {}; CP._codes[id] = code;
  return `<div class="codebox"><div class="cb-head"><span>${esc(title||'Java')}</span><button data-copy="${id}">Copy</button></div><pre><code>${highlight(code)}</code></pre></div>`;
}
CP.codeBox = codeBox;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]'); if(!b) return;
  const txt = CP._codes[b.dataset.copy];
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(()=>toast('Copied'), ()=>{
    const ta = h('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); toast('Copied');}catch(e){} ta.remove(); });
});
function table(head, rows){
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map(x=>`<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

const L = CP.lessons;
const lessonById = id => L.find(l => l.id === id);
const topicName = id => (lessonById(id)||{title:id}).title;

/* ---------- sidebar ---------- */
function renderSide(){
  const route = $('#route');
  route.innerHTML = L.map(l => `<li class="${S.done[l.id]?'done':''}"><span class="stop"></span><a href="#/learn/${l.id}" data-id="${l.id}"><span class="wk">${esc(l.week)}</span>${esc(l.title)}</a></li>`).join('');
}
function markActive(){
  const hash = location.hash || '#/';
  $$('.nav-main a').forEach(a => a.classList.toggle('active', hash === a.getAttribute('href') || (a.getAttribute('href')!=='#/' && hash.startsWith(a.getAttribute('href')))));
  $$('#route a').forEach(a => a.classList.toggle('active', hash === '#/learn/' + a.dataset.id));
}

/* ---------- pages ---------- */
const view = () => $('#view');
function setWide(w){ view().classList.toggle('wide', !!w); }

/* HOME */
CP.plan = [
  {t:'0:00', h:'Warm-up: threads from zero', d:'What a thread is and how to start one. Watch the race condition happen.', l:['basics','create','race']},
  {t:'1:00', h:'Scheduling, states and locks', d:'Priority, daemon, thread groups, the six states, the four synchronized forms, monitors, volatile.', l:['sched','lifecycle','sync']},
  {t:'2:15', h:'Producer–consumer three ways', d:'wait/notify, BlockingQueue, ReentrantLock + Conditions. Play with the buffer simulator until “while not if” is obvious.', l:['waitnotify','locks']},
  {t:'3:30', h:'Readers–writers and semaphores', d:'ReadWriteLock, P/V, binary vs counting, three-semaphore buffer.', l:['rw','sem','hazards']},
  {t:'4:45', h:'Break – 20 minutes', d:'Walk, water, no screens. Then do the flashcards for Weeks 1–6 once.', l:[]},
  {t:'5:05', h:'Thread pools and executors', d:'Why pools, built-in pools, the ThreadPoolExecutor algorithm and rejection policies. Trace tasks in the pool simulator.', l:['pools','custompool','callable']},
  {t:'6:20', h:'Modern Java concurrency', d:'Virtual threads, latch/barrier/phaser/exchanger, atomics, concurrent collections.', l:['virtual','coord','atomic','collections']},
  {t:'7:40', h:'Write the big programs from memory', d:'Code lab: bug hunts and fill-ins, then write the 15-mark programs in the Question bank without looking.', l:[], x:[['Code lab','#/lab'],['Coding questions','#/bank?kind=code']]},
  {t:'8:40', h:'Full timed mock exam', d:'8 questions, 2 hours (or 90 min if short on time). Then self-mark with the checklists.', l:[], x:[['Start mock exam','#/exam']]},
  {t:'10:40', h:'Final sweep', d:'Cheat sheet + flashcards marked “again”. Sleep at least a couple of hours if you can – memory consolidates while you sleep.', l:[], x:[['Cheat sheet','#/cheats'],['Flashcards','#/cards']]}
];
function pageHome(){
  setWide(false);
  const doneN = L.filter(l => S.done[l.id]).length;
  const codeQ = CP.questions.length, mast = Object.keys(S.mastered).filter(k=>S.mastered[k]).length;
  const best = S.exams.length ? Math.max(...S.exams.map(e=>e.pct)) : null;
  const known = Object.keys(S.known).filter(k=>S.known[k]).length;
  const next = L.find(l => !S.done[l.id]) || L[0];
  view().innerHTML = `
  <section class="hero">
    <div>
      <h1>Concurrent Programming, one thread at a time.</h1>
      <p>Every theory point from Weeks 1–10 explained for a beginner, with simulators you can poke, exam-style questions with model answers and marking checklists, and a timed mock exam.</p>
      <div class="row"><a class="btn" href="#/learn/${next.id}">${doneN? 'Continue with lesson ' + (L.indexOf(next)+1) : 'Start with lesson 1'}</a><a class="btn ghost" href="#/exam">Take a mock exam</a></div>
    </div>
    <div class="lanes" aria-label="Animated example of a race condition">
      <div class="lane a"><span class="who" style="color:var(--t1)">T1</span><div class="track" id="laneA"></div></div>
      <div class="lane b"><span class="who" style="color:var(--t2)">T2</span><div class="track" id="laneB"></div></div>
      <div class="shared"><div><span class="muted">shared count (count++ × 2 per round)</span><br><span class="big" id="lnCount">0</span> <span class="muted">expected</span> <b id="lnExp">0</b></div><div class="lost" id="lnLost"></div></div>
    </div>
  </section>
  <div class="stats">
    <div class="stat"><b>${doneN}/${L.length}</b><span>lessons done</span><div class="bar"><i style="width:${doneN/L.length*100}%"></i></div></div>
    <div class="stat"><b>${mast}/${codeQ}</b><span>exam questions mastered</span><div class="bar"><i style="width:${mast/codeQ*100}%"></i></div></div>
    <div class="stat"><b>${known}/${CP.cards.length}</b><span>flashcards known</span><div class="bar"><i style="width:${known/CP.cards.length*100}%"></i></div></div>
    <div class="stat"><b>${best==null?'–':best+'%'}</b><span>best mock score</span></div>
  </div>
  <h2>Tonight’s route</h2>
  <p class="muted">Times are from when you start. Each lesson ends with a quick check and the exam questions on that topic. Tick a lesson “done” and its stop fills in on the left.</p>
  <ol class="plan">${CP.plan.map(b => `<li><div class="time">+${b.t}</div><div><h3>${esc(b.h)}</h3><div class="muted">${esc(b.d)}</div><div class="links">${b.l.map(id=>`<a class="${S.done[id]?'done':''}" href="#/learn/${id}">${S.done[id]?'✓ ':''}${esc(topicName(id))}</a>`).join('')}${(b.x||[]).map(x=>`<a href="${x[1]}">${esc(x[0])}</a>`).join('')}</div></div></li>`).join('')}</ol>
  <h2>Jump in</h2>
  <div class="tiles">
    <a class="tile" href="#/sims"><b>Simulators</b><span>Race, states, buffer, semaphore, pool, locks, deadlock, latch/barrier, virtual threads</span></a>
    <a class="tile" href="#/bank"><b>Question bank</b><span>${CP.questions.length} mock, formative and predicted questions with model answers</span></a>
    <a class="tile" href="#/lab"><b>Code lab</b><span>${CP.lab.length} bug hunts, fill-ins and predict-the-output drills</span></a>
    <a class="tile" href="#/exam"><b>Mock exam</b><span>Timed, 8 questions, self-marked with checklists</span></a>
    <a class="tile" href="#/cards"><b>Flashcards</b><span>${CP.cards.length} definitions for rapid recall</span></a>
    <a class="tile" href="#/cheats"><b>Cheat sheet</b><span>Every comparison table on one page</span></a>
  </div>`;
  heroLanes();
}
function heroLanes(){
  const A = $('#laneA'), B = $('#laneB'); if(!A) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let count = 0, expected = 0, lost = 0, round = 0;
  function play(){
    if(!document.body.contains(A)) return;
    round++;
    const interleave = Math.random() < .5;   // half the rounds collide
    A.innerHTML = ''; B.innerHTML='';
    const ops = interleave
      ? [['A','READ',0],['B','READ',1],['A','+1',2],['B','+1',3],['A','WRITE',4],['B','WRITE',5]]
      : [['A','READ',0],['A','+1',1],['A','WRITE',2],['B','READ',3],['B','+1',4],['B','WRITE',5]];
    let regA, regB;
    ops.forEach(([who,op,slot],k) => {
      setTimeout(()=>{
        if(!document.body.contains(A)) return;
        const el = h('span',{class:'op', style:`grid-column:${slot+1}`}, op);
        (who==='A'?A:B).appendChild(el);
        if(op==='READ'){ if(who==='A') regA=count; else regB=count; }
        if(op==='+1'){ if(who==='A') regA++; else regB++; }
        if(op==='WRITE'){ count = who==='A'?regA:regB; $('#lnCount').textContent = count; }
        if(k===5){ expected += 2; $('#lnExp').textContent = expected; if(count!==expected){ lost = expected - count; $('#lnLost').textContent = lost + ' update' + (lost>1?'s':'') + ' lost'; } }
      }, reduce ? 0 : k*450);
    });
    if(!reduce && round < 400) setTimeout(play, 3600);
  }
  play();
}

/* LESSON */
function renderBlock(b){
  switch(b.t){
    case 'analogy': return `<div class="analogy">${inline(b.html)}</div>`;
    case 'h': return `<h3>${inline(b.text)}</h3>`;
    case 'p': return `<p>${inline(b.html)}</p>`;
    case 'tip': return `<div class="tip">${inline(b.html)}</div>`;
    case 'list': return `<ul>${b.items.map(i=>`<li>${inline(i)}</li>`).join('')}</ul>`;
    case 'code': return codeBox(b.code, b.title);
    case 'table': return table(b.head, b.rows);
    case 'exam': return `<div class="examblock"><h4>${esc(b.title||'In the exam, write')}</h4><ul>${b.items.map(i=>`<li>${inline(i)}</li>`).join('')}</ul></div>`;
    case 'trap': return `<div class="trap"><h4>Common traps</h4><ul>${b.items.map(i=>`<li>${inline(i)}</li>`).join('')}</ul></div>`;
    case 'viz': return `<div class="viz" data-viz="${b.id}"></div>`;
  }
  return '';
}
function quizHtml(qs, key){
  return qs.map((q,i)=>`<div class="qitem" data-q="${i}"><b>${i+1}. ${inline(q.q)}</b><div class="opts">${q.opts.map((o,j)=>`<button class="opt" data-o="${j}">${inline(o)}</button>`).join('')}</div><div class="why" hidden></div></div>`).join('');
}
function wireQuiz(root, qs, onDone){
  let answered = 0, right = 0;
  $$('.qitem', root).forEach(item => {
    const q = qs[+item.dataset.q];
    $$('.opt', item).forEach(btn => btn.addEventListener('click', () => {
      const j = +btn.dataset.o;
      $$('.opt', item).forEach(b => { b.disabled = true; if(+b.dataset.o === q.a) b.classList.add('right'); });
      if(j !== q.a) btn.classList.add('wrong'); else right++;
      answered++;
      const w = $('.why', item); w.hidden = false; w.innerHTML = (j===q.a ? '<b style="color:var(--ok)">Correct.</b> ' : '<b style="color:var(--lock)">Not quite.</b> ') + inline(q.why);
      if(answered === qs.length && onDone) onDone(right, qs.length);
    }));
  });
}
function pageLesson(id){
  setWide(false);
  const i = L.findIndex(l => l.id === id); const l = L[i];
  if(!l){ view().innerHTML = '<p>Lesson not found.</p>'; return; }
  const qs = CP.questions.filter(q => q.topic === id);
  const prev = L[i-1], next = L[i+1];
  view().innerHTML = `
  <header class="lesson-head"><div class="meta"><span class="chip t1">${esc(l.week)}</span><span class="chip">about ${l.mins} min</span><span class="chip">Lesson ${i+1} of ${L.length}</span>${S.done[id]?'<span class="chip ok">done</span>':''}</div>
  <h1>${esc(l.title)}</h1><p class="sum">${esc(l.summary)}</p></header>
  <div class="onething"><h4>If you remember one thing</h4><p>${inline(l.oneThing)}</p></div>
  ${l.blocks.map(renderBlock).join('')}
  <section class="quiz"><h2>Check yourself</h2><p class="muted">Answer before you read the explanation. ${S.quiz[id]!=null?`Last score: ${S.quiz[id]}/${l.quiz.length}.`:''}</p>${quizHtml(l.quiz)}<div id="qres"></div></section>
  ${qs.length?`<section><h2>Exam questions on this topic</h2><p class="muted">Try writing an answer first, then reveal the model answer and tick the marking points you covered.</p><div id="lessonQs"></div></section>`:''}
  <div class="donebar"><span>${S.done[id]?'You marked this lesson as done.':'Finished reading and the quiz?'}</span><button class="btn ${S.done[id]?'ghost':'ok'}" id="doneBtn">${S.done[id]?'Mark as not done':'Mark lesson as done'}</button></div>
  <nav class="pager">${prev?`<a href="#/learn/${prev.id}"><small>Previous</small>${esc(prev.title)}</a>`:'<span></span>'}${next?`<a class="next" href="#/learn/${next.id}"><small>Next</small>${esc(next.title)}</a>`:'<a class="next" href="#/exam"><small>Next</small>Mock exam</a>'}</nav>`;
  wireQuiz($('.quiz'), l.quiz, (r,n) => { S.quiz[id] = r; save(); $('#qres').innerHTML = `<p class="score">${r}/${n} ${r===n?'– perfect.':r>=n-1?'– nearly there.':'– reread the traps and try the simulator again.'}</p>`; });
  if(qs.length) renderQuestionList($('#lessonQs'), qs);
  $('#doneBtn').onclick = () => { S.done[id] = !S.done[id]; save(); renderSide(); markActive(); if(S.done[id]) toast('Lesson done'); pageLesson(id); };
  CP.mountViz(view());
}

/* QUESTION CARDS */
function questionCard(q, opts={}){
  const ans = S.answers[q.id] || '';
  const sc = S.qscore[q.id];
  return `<article class="qcard ${S.mastered[q.id]?'mastered':''}" data-qid="${q.id}">
    <div class="qh"><span class="chip ${q.kind==='code'?'t2':'t1'}">${q.kind==='code'?'Coding':'Theory'}</span><span class="chip">${q.marks} marks</span><span class="chip acc">${esc(q.source)}</span>${opts.showTopic?`<a class="chip" href="#/learn/${q.topic}">${esc(topicName(q.topic))}</a>`:''}${sc!=null?`<span class="chip ok">last self-mark ${sc}/${q.marks}</span>`:''}</div>
    <div class="qtext">${inline(q.q)}</div>
    <details ${ans?'open':''}><summary>Write your answer (saved in this browser)</summary><textarea data-ans="${q.id}" placeholder="Type your answer or code here…">${esc(ans)}</textarea></details>
    <div class="row" style="margin-top:8px"><button class="btn small" data-reveal>Show model answer</button><button class="btn small ghost" data-master>${S.mastered[q.id]?'✓ Mastered':'Mark mastered'}</button></div>
    <div class="answer" hidden></div>
  </article>`;
}
function answerHtml(q){
  return `${inline(q.answer)}${q.code?codeBox(q.code,'Model solution'):''}
    <h4 style="margin-top:14px">Marking checklist – tick what your answer covered</h4>
    <ul class="checklist">${q.points.map((p,i)=>`<li><label><input type="checkbox" data-pt="${i}"> <span>${inline(p)}</span></label></li>`).join('')}</ul>
    <p class="score" data-score>Score: 0 / ${q.marks}</p>`;
}
function wireQuestionCard(card, q){
  const ta = $('textarea', card);
  if(ta) ta.addEventListener('input', () => { S.answers[q.id] = ta.value; save(); });
  $('[data-reveal]', card).onclick = e => {
    const a = $('.answer', card);
    if(a.hidden){ a.innerHTML = answerHtml(q); a.hidden = false; e.target.textContent = 'Hide model answer';
      const upd = () => { const n = $$('input[data-pt]:checked', a).length; const s = Math.round(n / q.points.length * q.marks); $('[data-score]', a).textContent = `Score: ${s} / ${q.marks}`; S.qscore[q.id] = s; save(); };
      $$('input[data-pt]', a).forEach(c => c.addEventListener('change', upd));
    } else { a.hidden = true; e.target.textContent = 'Show model answer'; }
  };
  $('[data-master]', card).onclick = e => { S.mastered[q.id] = !S.mastered[q.id]; save(); card.classList.toggle('mastered', S.mastered[q.id]); e.target.textContent = S.mastered[q.id] ? '✓ Mastered' : 'Mark mastered'; };
}
function renderQuestionList(el, qs, opts){
  el.innerHTML = qs.map(q => questionCard(q, opts)).join('') || '<p class="muted">No questions match these filters.</p>';
  $$('.qcard', el).forEach(c => wireQuestionCard(c, CP.questions.find(q => q.id === c.dataset.qid)));
}
function pageBank(params){
  setWide(false);
  const f = { topic: params.get('topic')||'', kind: params.get('kind')||'', src: params.get('src')||'', hide: params.get('hide')==='1' };
  const sources = ['Mock','Formative','Lecturer','Predicted','Week','Tutorial'];
  view().innerHTML = `<h1>Question bank</h1>
  <p class="muted">${CP.questions.length} questions: the 2023-24 mock, your formatives, the lecturer’s semaphore exam questions with mark schemes, tutorial tasks, and harder predicted questions for this year. Model answers are written as mark points – that is how these papers are marked.</p>
  <div class="filters">
    <select id="fTopic"><option value="">All topics</option>${L.map(l=>`<option value="${l.id}" ${f.topic===l.id?'selected':''}>${esc(l.title)}</option>`).join('')}</select>
    <select id="fKind"><option value="">Theory + coding</option><option value="theory" ${f.kind==='theory'?'selected':''}>Theory only</option><option value="code" ${f.kind==='code'?'selected':''}>Coding only</option></select>
    <select id="fSrc"><option value="">All sources</option>${sources.map(s=>`<option ${f.src===s?'selected':''}>${s}</option>`).join('')}</select>
    <label class="row" style="gap:6px"><input type="checkbox" id="fHide" ${f.hide?'checked':''}> hide mastered</label>
  </div><div id="qlist"></div>`;
  const apply = () => {
    const t = $('#fTopic').value, k = $('#fKind').value, s = $('#fSrc').value, hd = $('#fHide').checked;
    const qs = CP.questions.filter(q => (!t||q.topic===t) && (!k||q.kind===k) && (!s||q.source.includes(s)) && (!hd||!S.mastered[q.id]));
    renderQuestionList($('#qlist'), qs, {showTopic:true});
  };
  ['#fTopic','#fKind','#fSrc','#fHide'].forEach(s => $(s).addEventListener('change', apply));
  apply();
}

/* LAB */
function pageLab(id){
  setWide(false);
  if(!id){
    const groups = [['bug','Bug hunts','Click the lines that are wrong. Several are real student answers from the formatives.'],['fill','Fill in the blanks','Type the missing keyword or method.'],['predict','Predict the behaviour','What does the code print or do?']];
    view().innerHTML = `<h1>Code lab</h1><p class="muted">Exam coding questions are marked on small details: the right method, the right order, finally blocks, while loops. These drills train exactly that.</p>` +
      groups.map(([t,title,d]) => `<h2>${title}</h2><p class="muted">${d}</p><div class="labgrid">${CP.lab.filter(x=>x.type===t).map(x=>`<a class="labitem ${S.lab[x.id]?'done':''}" href="#/lab/${x.id}"><b>${esc(x.title)}</b><br><span class="muted" style="font-size:.85rem">${esc(topicName(x.topic))}</span></a>`).join('')}</div>`).join('');
    return;
  }
  const i = CP.lab.findIndex(x => x.id === id); const x = CP.lab[i];
  if(!x){ view().innerHTML = '<p>Not found.</p>'; return; }
  const nav = `<nav class="pager">${i>0?`<a href="#/lab/${CP.lab[i-1].id}"><small>Previous</small>${esc(CP.lab[i-1].title)}</a>`:'<a href="#/lab"><small>Back</small>All drills</a>'}${CP.lab[i+1]?`<a class="next" href="#/lab/${CP.lab[i+1].id}"><small>Next</small>${esc(CP.lab[i+1].title)}</a>`:'<a class="next" href="#/lab"><small>Back</small>All drills</a>'}</nav>`;
  const head = `<div class="row"><a class="chip" href="#/lab">← Code lab</a><a class="chip t1" href="#/learn/${x.topic}">${esc(topicName(x.topic))}</a></div><h1 style="margin-top:12px">${esc(x.title)}</h1>`;
  if(x.type==='bug'){
    const lines = x.code.split('\n').map(t => { const m = t.match(/⟪([\s\S]*?)⟫/); return { text: t.replace(/⟪[\s\S]*?⟫/,''), bug: m ? m[1] : null }; });
    view().innerHTML = head + `<p>${inline(x.intro)}</p><p class="muted">${lines.filter(l=>l.bug).length} lines contain bugs.</p>
      <div class="bugcode">${lines.map((l,k)=>`<div class="ln" data-k="${k}"><span class="n">${k+1}</span><span>${highlight(l.text)||' '}</span></div>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn" id="chk">Check my answer</button><button class="btn ghost" id="rst">Reset</button></div><div id="res"></div>` + nav;
    $$('.ln').forEach(el => el.onclick = () => el.classList.toggle('sel'));
    $('#rst').onclick = () => { $$('.ln').forEach(el => el.className='ln'); $('#res').innerHTML=''; };
    $('#chk').onclick = () => {
      let hit=0, fp=0; const notes=[];
      lines.forEach((l,k) => { const el = $(`.ln[data-k="${k}"]`); const sel = el.classList.contains('sel');
        el.classList.remove('hit','miss','false');
        if(l.bug){ el.classList.add(sel?'hit':'miss'); if(sel) hit++; notes.push(`<li class="${sel?'hit':'miss'}"><b>Line ${k+1}${sel?' – found':' – missed'}:</b> ${esc(l.bug)}</li>`); }
        else if(sel){ el.classList.add('false'); fp++; } });
      const total = lines.filter(l=>l.bug).length;
      $('#res').innerHTML = `<p class="score">${hit}/${total} bugs found${fp?`, ${fp} correct line${fp>1?'s':''} flagged`:''}</p><ul class="bugnotes">${notes.join('')}</ul>`;
      if(hit===total && !fp){ S.lab[x.id]=true; save(); toast('All bugs found'); }
    };
  } else if(x.type==='fill'){
    const answers = []; let k = 0;
    const html = esc(x.code).replace(/⟦([\s\S]*?)⟧/g, (m, a) => { answers.push(a.split('|')); const w = Math.max(...a.split('|').map(s=>s.length)); return `<input data-b="${k++}" size="${w>12?18:12}" aria-label="blank ${k}" autocomplete="off" spellcheck="false">`; });
    view().innerHTML = head + `<p>${inline(x.intro)}</p><div class="bugcode fillcode"><pre style="margin:0;padding:4px 16px">${html}</pre></div>
      <div class="row" style="margin-top:12px"><button class="btn" id="chk">Check</button><button class="btn ghost" id="show">Show answers</button></div><div id="res"></div>` + nav;
    const norm = s => s.replace(/\s+/g,'').replace(/;$/,'');
    $('#chk').onclick = () => { let r=0; $$('input[data-b]').forEach(inp => { const ok = answers[+inp.dataset.b].some(a => norm(a)===norm(inp.value)); inp.className = ok?'right':'wrong'; if(ok) r++; });
      $('#res').innerHTML = `<p class="score">${r}/${answers.length} correct</p>`; if(r===answers.length){ S.lab[x.id]=true; save(); toast('All correct'); } };
    $('#show').onclick = () => $$('input[data-b]').forEach(inp => { inp.value = answers[+inp.dataset.b][0]; inp.className='right'; });
  } else {
    view().innerHTML = head + codeBox(x.code, 'Code') + `<div class="qitem" data-q="0"><b>${inline(x.q)}</b><div class="opts">${x.opts.map((o,j)=>`<button class="opt" data-o="${j}">${inline(o)}</button>`).join('')}</div><div class="why" hidden></div></div>` + nav;
    wireQuiz(view(), [x], (r) => { if(r){ S.lab[x.id]=true; save(); } });
  }
}

/* FLASHCARDS */
function pageCards(params){
  setWide(false);
  const topic = params.get('topic') || '';
  const onlyUnknown = params.get('unknown') === '1';
  let deck = CP.cards.map((c,i)=>({i, topic:c[0], f:c[1], b:c[2]})).filter(c => (!topic||c.topic===topic) && (!onlyUnknown || !S.known[c.i]));
  deck = shuffle(deck);
  let pos = 0, flipped = false;
  view().innerHTML = `<h1>Flashcards</h1><p class="muted">Say the answer out loud before flipping. Space or click flips; → or “Got it” marks it known; ← or “Again” keeps it in the pile.</p>
   <div class="filters"><select id="cTopic"><option value="">All topics</option>${L.map(l=>`<option value="${l.id}" ${topic===l.id?'selected':''}>${esc(l.title)}</option>`).join('')}</select>
   <label class="row" style="gap:6px"><input type="checkbox" id="cUnk" ${onlyUnknown?'checked':''}> only cards I don’t know yet</label><button class="btn small ghost" id="cReset">Reset known</button></div>
   <div id="cardArea"></div>
   <h2>All cards (glossary)</h2><div id="gloss"></div>`;
  const reload = () => { const p = new URLSearchParams(); if($('#cTopic').value) p.set('topic',$('#cTopic').value); if($('#cUnk').checked) p.set('unknown','1'); location.hash = '#/cards' + (p.toString()?'?'+p:''); };
  $('#cTopic').onchange = reload; $('#cUnk').onchange = reload;
  $('#cReset').onclick = () => { S.known = {}; save(); pageCards(params); toast('Progress reset'); };
  $('#gloss').innerHTML = table(['Term','Meaning'], CP.cards.filter(c=>!topic||c[0]===topic).map(c=>[`<b>${esc(c[1])}</b>`, esc(c[2])]));
  function draw(){
    const area = $('#cardArea'); if(!area) return;
    if(!deck.length){ area.innerHTML = '<p class="tip">No cards here – you know them all. Untick the filter or pick another topic.</p>'; return; }
    if(pos >= deck.length){ area.innerHTML = `<div class="tip"><b>Round finished.</b> ${deck.filter(c=>S.known[c.i]).length}/${deck.length} known. <button class="btn small" id="again">Go again with unknown cards</button></div>`; $('#again').onclick = () => { deck = shuffle(deck.filter(c=>!S.known[c.i])); pos=0; draw(); }; return; }
    const c = deck[pos]; flipped = false;
    area.innerHTML = `<div class="flash"><div class="card" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="face"><small>${esc(topicName(c.topic))} · ${pos+1}/${deck.length}</small><div class="front-t">${esc(c.f)}</div><p class="muted">tap to flip</p></div><div class="face back"><small>${esc(c.f)}</small><div class="back-t">${esc(c.b)}</div></div></div></div>
      <div class="row" style="justify-content:center"><button class="btn ghost" id="cAgain">← Again</button><button class="btn" id="cFlip">Flip</button><button class="btn ok" id="cGot">Got it →</button></div>`;
    const flip = () => { flipped = !flipped; $('#fc').classList.toggle('flipped', flipped); };
    $('#fc').onclick = flip; $('#cFlip').onclick = flip;
    $('#cGot').onclick = () => { S.known[c.i] = true; save(); pos++; draw(); };
    $('#cAgain').onclick = () => { S.known[c.i] = false; save(); pos++; draw(); };
  }
  draw();
  CP._keys = e => { if(!$('#fc')) return; if(e.target.matches('input,textarea,select')) return;
    if(e.key===' '){ e.preventDefault(); $('#fc').click(); } else if(e.key==='ArrowRight') $('#cGot').click(); else if(e.key==='ArrowLeft') $('#cAgain').click(); };
}

/* CHEATS */
function pageCheats(){
  setWide(true);
  const lessonTables = L.map(l => ({l, tables: l.blocks.filter(b=>b.t==='table')})).filter(x=>x.tables.length);
  view().innerHTML = `<h1>Cheat sheet</h1><p class="muted">Quick decision tables first, then every comparison table from the lessons. Print it (Ctrl+P) for a last look before the exam.</p>
  ${CP.cheats.map(c => `<h2>${esc(c.title)}</h2>${table(c.head, c.rows)}`).join('')}
  <h2>From the lessons</h2>
  ${lessonTables.map(x => `<h3><a href="#/learn/${x.l.id}">${esc(x.l.title)}</a></h3>${x.tables.map(t=>table(t.head,t.rows)).join('')}`).join('')}`;
}

/* SIMS */
function pageSims(){
  setWide(false);
  view().innerHTML = `<h1>Simulators</h1><p class="muted">Step through each one slowly and say out loud what the Java code would be doing at that moment.</p>` +
    CP.vizList.map(v => `<h2 id="sim-${v.id}">${esc(v.title)}</h2><p class="muted">From: <a href="#/learn/${v.lesson}">${esc(topicName(v.lesson))}</a></p><div class="viz" data-viz="${v.id}"></div>`).join('');
  CP.mountViz(view());
}

/* ---------- search ---------- */
let searchIndex = null;
function buildIndex(){
  const strip = s => String(s).replace(/<[^>]+>/g,' ').replace(/\[\[|\]\]/g,'');
  searchIndex = [];
  L.forEach(l => { searchIndex.push({title:l.title, sub:'Lesson · '+l.week, href:'#/learn/'+l.id, text:(l.title+' '+l.summary+' '+l.oneThing+' '+l.blocks.map(b=>[b.html,b.text,(b.items||[]).join(' '),b.code,b.title,(b.rows||[]).flat().join(' ')].join(' ')).join(' ')).toLowerCase()}); });
  CP.questions.forEach(q => searchIndex.push({title:strip(q.q).slice(0,110), sub:'Question · '+q.source+' · '+q.marks+' marks', href:'#/bank?topic='+q.topic, text:(strip(q.q)+' '+strip(q.answer)+' '+(q.code||'')).toLowerCase()}));
  CP.cards.forEach(c => searchIndex.push({title:c[1], sub:'Flashcard · '+c[2].slice(0,90), href:'#/cards?topic='+c[0], text:(c[1]+' '+c[2]).toLowerCase()}));
  CP.lab.forEach(x => searchIndex.push({title:x.title, sub:'Code lab', href:'#/lab/'+x.id, text:(x.title+' '+(x.intro||'')+' '+x.code).toLowerCase()}));
}
function openSearch(){
  if(!searchIndex) buildIndex();
  $('#overlay').classList.add('open'); const inp = $('#sInput'); inp.value=''; inp.focus(); $('#sResults').innerHTML = '<p class="muted" style="padding:12px 18px">Try: notifyAll, pinning, CallerRuns, BrokenBarrier, daemon…</p>';
}
function closeSearch(){ $('#overlay').classList.remove('open'); }
function runSearch(q){
  q = q.trim().toLowerCase(); if(!q){ $('#sResults').innerHTML=''; return; }
  const words = q.split(/\s+/);
  const res = searchIndex.map(it => { let s=0; for(const w of words){ const c = it.text.split(w).length-1; if(!c) return null; s += c + (it.title.toLowerCase().includes(w)?20:0); } return {it, s}; }).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,30);
  $('#sResults').innerHTML = res.map((r,i)=>`<a href="${r.it.href}" class="${i===0?'hl':''}">${esc(r.it.title)}<small>${esc(r.it.sub)}</small></a>`).join('') || '<p class="muted" style="padding:12px 18px">Nothing found.</p>';
}

/* ---------- router ---------- */
function route(){
  CP._keys = null; if(CP.stopViz) CP.stopViz();
  const hash = location.hash.slice(1) || '/';
  const [path, qs] = hash.split('?'); const params = new URLSearchParams(qs||'');
  const parts = path.split('/').filter(Boolean);
  $('#side').classList.remove('open');
  if(!parts.length) pageHome();
  else if(parts[0]==='learn') pageLesson(parts[1]);
  else if(parts[0]==='bank') pageBank(params);
  else if(parts[0]==='lab') pageLab(parts[1]);
  else if(parts[0]==='exam') CP.pageExam(view(), setWide);
  else if(parts[0]==='cards') pageCards(params);
  else if(parts[0]==='cheats') pageCheats();
  else if(parts[0]==='sims') pageSims();
  else pageHome();
  markActive();
  window.scrollTo(0,0);
  const t = parts[0]==='learn' && lessonById(parts[1]) ? lessonById(parts[1]).title : ({bank:'Question bank',lab:'Code lab',exam:'Mock exam',cards:'Flashcards',cheats:'Cheat sheet',sims:'Simulators'})[parts[0]];
  document.title = (t ? t + ' – ' : '') + 'Thread Lanes · Concurrent Programming';
}

/* ---------- boot ---------- */
function boot(){
  if(S.theme) document.documentElement.dataset.theme = S.theme;
  else if(window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
  renderSide();
  $('#themeBtn').onclick = () => { const d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = d; S.theme = d; save(); };
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  $('#searchBtn').onclick = openSearch;
  $('#overlay').addEventListener('click', e => { if(e.target.id==='overlay') closeSearch(); });
  $('#sInput').addEventListener('input', e => runSearch(e.target.value));
  $('#sInput').addEventListener('keydown', e => { if(e.key==='Enter'){ const a = $('#sResults a'); if(a){ location.hash = a.getAttribute('href'); closeSearch(); } } });
  $('#sResults').addEventListener('click', e => { if(e.target.closest('a')) closeSearch(); });
  document.addEventListener('keydown', e => {
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); openSearch(); return; }
    if(e.key==='/' && !e.target.matches('input,textarea,select')){ e.preventDefault(); openSearch(); return; }
    if(e.key==='Escape'){ closeSearch(); $('#side').classList.remove('open'); }
    if(CP._keys) CP._keys(e);
  });
  // study clock
  const start = Date.now(); const tm = $('#studyClock');
  setInterval(() => { const m = Math.floor((Date.now()-start)/60000); tm.textContent = `${Math.floor(m/60)}h ${String(m%60).padStart(2,'0')}m studied`; }, 15000);
  window.addEventListener('hashchange', route);
  route();
}
document.addEventListener('DOMContentLoaded', boot);
})();
