/* ===== Interactive simulators ===== */
(function(){
'use strict';
const CP = window.CP;
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const timers = [];
CP.stopViz = () => { while(timers.length) clearInterval(timers.pop()); };
function every(ms, fn){ const t = setInterval(fn, ms); timers.push(t); return t; }
function logger(el){ return (msg, cls) => { const d = document.createElement('div'); if(cls) d.className = cls; d.innerHTML = msg; el.prepend(d); }; }
const B = (id, label, cls='') => `<button class="btn ghost ${cls}" data-a="${id}">${label}</button>`;
const pick = a => a[Math.floor(Math.random()*a.length)];

CP.vizList = [
 {id:'race', title:'Race condition, synchronized and atomic', lesson:'race'},
 {id:'lifecycle', title:'Thread life cycle', lesson:'lifecycle'},
 {id:'buffer', title:'Producer–consumer buffer', lesson:'waitnotify'},
 {id:'rw', title:'Readers and writers', lesson:'rw'},
 {id:'semaphore', title:'Semaphore car park', lesson:'sem'},
 {id:'deadlock', title:'Deadlock with two locks', lesson:'hazards'},
 {id:'pool', title:'ThreadPoolExecutor tracer', lesson:'custompool'},
 {id:'vthreads', title:'Platform vs virtual threads', lesson:'virtual'},
 {id:'coord', title:'Latch, barrier and phaser', lesson:'coord'}
];

const builders = {};
CP.mountViz = root => {
  root.querySelectorAll('[data-viz]').forEach(el => {
    if(el.dataset.mounted) return; el.dataset.mounted = '1';
    const b = builders[el.dataset.viz]; if(b) b(el);
  });
};

/* ---------------- 1. RACE ---------------- */
builders.race = el => {
  const STEPS = {
    unsafe:['READ count → reg','reg = reg + 1','WRITE reg → count'],
    sync:['lock (enter synchronized)','READ count → reg','reg = reg + 1','WRITE reg → count','unlock (exit)'],
    atomic:['expected = count','next = expected + 1','compareAndSet(expected, next)']
  };
  let mode = 'unsafe', count, th, lockOwner, log;
  function reset(){ count = 0; lockOwner = null; th = {A:{pc:0,reg:null,state:'RUNNABLE',done:false,retries:0}, B:{pc:0,reg:null,state:'RUNNABLE',done:false,retries:0}}; render(); el.querySelector('.log').innerHTML=''; }
  el.innerHTML = `<h4>Two threads each run count++ once</h4><p class="vdesc">Click the threads in different orders. Expected final value: 2. Try T1, T2, T1, T2… in unsafe mode, then switch mode.</p>
   <div class="controls"><select data-mode><option value="unsafe">Unsafe: count++</option><option value="sync">synchronized</option><option value="atomic">AtomicInteger (CAS)</option></select>
   ${B('A','Step T1')}${B('B','Step T2')}${B('auto','Random run')}${B('reset','Reset')}</div>
   <div class="vgrid"><div class="vbox t1" data-t="A"></div><div class="vbox t2" data-t="B"></div></div>
   <div class="vbox" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center"><div><span class="muted">shared count</span><div class="bigval" data-count>0</div></div><div data-verdict></div><div data-lock></div></div>
   <div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function render(){
    ['A','B'].forEach(k => {
      const t = th[k], box = el.querySelector(`[data-t="${k}"]`);
      box.innerHTML = `<h5>${k==='A'?'T1':'T2'} · <span class="chip ${t.state==='BLOCKED'?'lock':t.done?'ok':''}">${t.done?'TERMINATED':t.state}</span></h5>
        <div class="steps">${STEPS[mode].map((s,i)=>`<span class="${i<t.pc?'doneop':''} ${i===t.pc&&!t.done?'cur':''}">${esc(s)}</span>`).join('')}</div>
        <p style="margin:6px 0 0;font-family:var(--mono);font-size:.8rem">reg/expected = ${t.reg==null?'–':t.reg}${mode==='atomic'?` · retries ${t.retries}`:''}</p>`;
    });
    el.querySelector('[data-count]').textContent = count;
    el.querySelector('[data-lock]').innerHTML = mode==='sync' ? `<span class="chip ${lockOwner?'lock':''}">lock: ${lockOwner? (lockOwner==='A'?'held by T1':'held by T2') : 'free'}</span>` : '';
    const v = el.querySelector('[data-verdict]');
    if(th.A.done && th.B.done) v.innerHTML = count===2 ? '<span class="chip ok">correct: 2</span>' : `<span class="chip lock">lost update! ${count} instead of 2</span>`; else v.innerHTML = '';
  }
  function step(k){
    const t = th[k], name = k==='A'?'T1':'T2'; if(t.done) { log(`${name} has already finished.`); return; }
    const op = STEPS[mode][t.pc];
    if(mode==='unsafe'){
      if(t.pc===0){ t.reg = count; log(`${name} reads count = ${count}`); }
      else if(t.pc===1){ t.reg++; log(`${name} computes ${t.reg} in its own register`); }
      else { count = t.reg; log(`${name} writes ${t.reg} to count`, (th[k==='A'?'B':'A'].pc>0 && !th[k==='A'?'B':'A'].done && th[k==='A'?'B':'A'].pc<3) ? 'bad':''); t.done = true; }
      t.pc++;
    } else if(mode==='sync'){
      if(t.pc===0){ if(lockOwner && lockOwner!==k){ t.state='BLOCKED'; log(`${name} tries to enter synchronized – lock held by the other thread → BLOCKED`, 'bad'); render(); return; } lockOwner = k; t.state='RUNNABLE'; log(`${name} acquires the lock`); }
      else if(t.pc===1){ t.reg = count; log(`${name} reads ${count}`); }
      else if(t.pc===2){ t.reg++; log(`${name} computes ${t.reg}`); }
      else if(t.pc===3){ count = t.reg; log(`${name} writes ${count}`); }
      else { lockOwner = null; t.done = true; log(`${name} releases the lock (changes flushed to main memory)`, 'good'); const o = th[k==='A'?'B':'A']; if(o.state==='BLOCKED'){ o.state='RUNNABLE'; log(`${o===th.A?'T1':'T2'} is unblocked and can now acquire the lock`); } }
      t.pc++;
    } else {
      if(t.pc===0){ t.reg = count; log(`${name} reads expected = ${count}`); t.pc++; }
      else if(t.pc===1){ log(`${name} computes next = ${t.reg+1}`); t.pc++; }
      else { if(count === t.reg){ count = t.reg+1; t.done = true; t.pc++; log(`${name}: CAS(${t.reg}, ${t.reg+1}) succeeds → count = ${count}`, 'good'); }
             else { log(`${name}: CAS(${t.reg}, ${t.reg+1}) FAILS – count is now ${count}. Retry from the top.`, 'bad'); t.retries++; t.pc = 0; t.reg = null; } }
    }
    render();
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='A'||id==='B') step(id);
    else if(id==='reset') reset();
    else if(id==='auto'){ reset(); let guard = 0; while(!(th.A.done&&th.B.done) && guard++<60){ const c = []; if(!th.A.done) c.push('A'); if(!th.B.done) c.push('B'); step(pick(c)); } }
  });
  el.querySelector('[data-mode]').onchange = e => { mode = e.target.value; reset(); };
  reset();
};

/* ---------------- 2. LIFECYCLE ---------------- */
builders.lifecycle = el => {
  const POS = { NEW:[20,130], RUNNABLE:[250,130], BLOCKED:[500,20], WAITING:[500,130], TIMED_WAITING:[500,240], TERMINATED:[250,265] };
  let state = 'NEW', pending = null, log;
  const box = (s) => { const [x,y] = POS[s]; return `<g class="st" data-s="${s}"><rect x="${x}" y="${y}" width="${s==='TIMED_WAITING'?150:130}" height="44" rx="10"/><text x="${x+(s==='TIMED_WAITING'?75:65)}" y="${y+27}" text-anchor="middle">${s}</text></g>`; };
  el.innerHTML = `<h4>Drive one thread through its states</h4><p class="vdesc">Press the actions. Invalid ones explain why. Notice that waking from wait() goes through BLOCKED.</p>
  <div class="states"><svg viewBox="0 0 670 320" role="img" aria-label="Thread state diagram">
   <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="arrowhead" d="M0,0 L10,5 L0,10 z"/></marker></defs>
   <path d="M150,152 L248,152" marker-end="url(#ar)"/><text class="lbl" x="165" y="145">start()</text>
   <path d="M380,140 L498,52" marker-end="url(#ar)"/><text class="lbl" x="395" y="80">sync busy</text>
   <path d="M380,152 L498,152" marker-end="url(#ar)"/><text class="lbl" x="400" y="146">wait()/join()</text>
   <path d="M380,165 L498,250" marker-end="url(#ar)"/><text class="lbl" x="395" y="228">sleep()/wait(ms)</text>
   <path d="M315,174 L315,263" marker-end="url(#ar)"/><text class="lbl" x="322" y="225">run() ends</text>
   ${Object.keys(POS).map(box).join('')}
  </svg></div>
  <div class="controls">${B('start','start()')}${B('sync','enter synchronized (lock busy)')}${B('release','lock released')}${B('wait','wait()')}${B('join','other.join()')}${B('notify','notify()')}${B('joined','joined thread ends')}${B('sleep','sleep(1000)')}${B('waitms','wait(500)')}${B('time','time expires')}${B('interrupt','interrupt()')}${B('end','run() returns')}${B('reset','Reset')}</div>
  <div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function set(s, msg, cls){ state = s; el.querySelectorAll('.st').forEach(g => g.classList.toggle('on', g.dataset.s === s)); if(msg) log(msg, cls); }
  const bad = m => log(m, 'bad');
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='reset'){ pending=null; el.querySelector('.log').innerHTML=''; return set('NEW','new Thread(task) → NEW'); }
    switch(state){
      case 'NEW':
        if(id==='start') return set('RUNNABLE','start() → RUNNABLE (ready to run; scheduler will give it CPU time)');
        return bad(`The thread is NEW – nothing runs until start() is called.`);
      case 'RUNNABLE':
        if(id==='start') return bad('start() again → IllegalThreadStateException');
        if(id==='sync') return set('BLOCKED','Tries to enter a synchronized block owned by another thread → BLOCKED');
        if(id==='wait'){ pending='wait'; return set('WAITING','wait() inside synchronized: releases the lock → WAITING (wait set)'); }
        if(id==='join'){ pending='join'; return set('WAITING','other.join(): waits for the other thread to die → WAITING'); }
        if(id==='sleep'){ pending='sleep'; return set('TIMED_WAITING','Thread.sleep(1000) → TIMED_WAITING (keeps any locks!)'); }
        if(id==='waitms'){ pending='waitms'; return set('TIMED_WAITING','wait(500) → TIMED_WAITING, lock released'); }
        if(id==='end') return set('TERMINATED','run() finished → TERMINATED', 'good');
        return bad('That event does not apply to a running thread.');
      case 'BLOCKED':
        if(id==='release'){ pending=null; return set('RUNNABLE','The owner released the lock; this thread acquires it → RUNNABLE'); }
        return bad('A BLOCKED thread is only waiting for the monitor lock. (Interrupt does not unblock it either.)');
      case 'WAITING':
        if(id==='notify' && pending==='wait'){ pending=null; return set('BLOCKED','notify(): woken, but must re-acquire the lock first → BLOCKED (then re-check the while condition)'); }
        if(id==='joined' && pending==='join'){ pending=null; return set('RUNNABLE','The joined thread terminated → RUNNABLE'); }
        if(id==='interrupt'){ const was = pending; pending=null; return set(was==='wait'?'BLOCKED':'RUNNABLE', `interrupt() → InterruptedException is thrown ${was==='wait'?'after re-acquiring the lock (BLOCKED first)':''}`); }
        return bad(pending==='join' ? 'This thread is in join(); it continues when the other thread ends.' : 'This thread is in wait(); it needs notify()/notifyAll() on the same object.');
      case 'TIMED_WAITING':
        if(id==='time' || id==='interrupt' || (id==='notify' && pending==='waitms')){ const was = pending; pending=null;
          return set(was==='waitms'?'BLOCKED':'RUNNABLE', (id==='interrupt'?'interrupt() → InterruptedException; ':id==='notify'?'notify() wakes it early; ':'Time is up; ') + (was==='waitms'?'must re-acquire the lock → BLOCKED':'→ RUNNABLE')); }
        return bad('Waiting for the timeout (or an interrupt).');
      case 'TERMINATED':
        if(id==='start') return bad('start() on a TERMINATED thread → IllegalThreadStateException. Threads cannot be restarted.');
        return bad('The thread is dead.');
    }
  });
  set('NEW','new Thread(task) → NEW');
};

/* ---------------- 3. BUFFER ---------------- */
builders.buffer = el => {
  let cap = 3, mode = 'monitor', useIf = false, buf = [], waiting = [], item = 0, sem, log, auto = null;
  el.innerHTML = `<h4>Two producers, two consumers, one bounded buffer</h4><p class="vdesc">Click a producer or consumer to make it try once. Fill the buffer, then press a producer again and watch it wait. Switch “wait in if” on to see the bug the while loop prevents.</p>
   <div class="controls"><select data-mode><option value="monitor">synchronized + wait/notifyAll</option><option value="cond">ReentrantLock + Conditions</option><option value="sem">Semaphores empty/full/mutex</option><option value="bq">ArrayBlockingQueue put/take</option></select>
   <select data-cap>${[1,2,3,4,5].map(n=>`<option ${n===3?'selected':''} value="${n}">capacity ${n}</option>`).join('')}</select>
   <label class="row" style="gap:5px;font-size:.88rem" data-iflbl><input type="checkbox" data-if> wait in <code>if</code> (bug)</label></div>
   <div class="controls">${B('P1','P1 put')}${B('P2','P2 put')}${B('C1','C1 take')}${B('C2','C2 take')}${B('auto','Auto ▶')}${B('reset','Reset')}</div>
   <div class="vbox"><h5>Buffer</h5><div class="slots" data-slots></div><div class="counters" data-sems></div><div style="margin-top:6px" data-threads></div></div>
   <div class="codebox" style="margin:10px 0 0"><pre data-code style="font-size:.74rem"></pre></div>
   <div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  const CODE = {
    monitor:`synchronized void put(x) { while (size == CAP) wait(); add(x); notifyAll(); }\nsynchronized T take()   { while (size == 0) wait(); T x = remove(); notifyAll(); return x; }`,
    monitorIf:`synchronized void put(x) { if (size == CAP) wait(); add(x); notifyAll(); }   // BUG\nsynchronized T take()   { if (size == 0) wait(); T x = remove(); notifyAll(); return x; } // BUG`,
    cond:`put:  lock(); try { while (full) notFull.await(); add(x); notEmpty.signal(); } finally { unlock(); }\ntake: lock(); try { while (empty) notEmpty.await(); x = remove(); notFull.signal(); } finally { unlock(); }`,
    sem:`put:  empty.acquire(); mutex.acquire(); add(x); mutex.release(); full.release();\ntake: full.acquire();  mutex.acquire(); remove(); mutex.release(); empty.release();`,
    bq:`queue.put(x);      // blocks while full – waiting handled inside\nx = queue.take();  // blocks while empty`
  };
  function reset(){ buf=[]; waiting=[]; item=0; sem = {empty:cap, full:0, mutex:1}; el.querySelector('.log').innerHTML=''; render(); }
  function render(){
    const s = el.querySelector('[data-slots]');
    s.innerHTML = Array.from({length:cap},(_,i)=>`<div class="slot ${buf[i]!=null?'full':''}">${buf[i]!=null?buf[i]:''}</div>`).join('') + (buf.length>cap?`<div class="slot lockd">${buf.length-cap} over!</div>`:'');
    el.querySelector('[data-sems]').innerHTML = mode==='sem' ? ['empty','full','mutex'].map(k=>`<div class="counter"><b>${sem[k]}</b><span>${k}</span></div>`).join('') : '';
    el.querySelector('[data-threads]').innerHTML = ['P1','P2','C1','C2'].map(n => { const w = waiting.find(x=>x.n===n); return `<span class="pill ${w?'wait':'run'}">${n}: ${w? 'WAITING ('+w.on+')' : 'RUNNABLE'}</span>`; }).join('');
    el.querySelector('[data-code]').innerHTML = CP.highlight(CODE[mode==='monitor'&&useIf?'monitorIf':mode]);
    el.querySelector('[data-iflbl]').style.display = mode==='monitor' ? '' : 'none';
  }
  const isP = n => n[0]==='P';
  const canGo = n => isP(n) ? buf.length < cap : buf.length > 0;
  const cond = n => isP(n) ? (mode==='sem'?'empty.acquire':mode==='cond'?'notFull':mode==='bq'?'put':'buffer full') : (mode==='sem'?'full.acquire':mode==='cond'?'notEmpty':mode==='bq'?'take':'buffer empty');
  function doOp(n, force){
    if(isP(n)){ item++; buf.push(item); if(mode==='sem'){ sem.empty--; sem.full++; } log(`${n} ${mode==='sem'?'empty.acquire → mutex → ':''}adds item ${item}${mode==='sem'?' → mutex.release → full.release':''}`, force && buf.length>cap ? 'bad':''); if(force && buf.length>cap) log(`${n} did not re-check after waking (if) – buffer OVERFLOW!`, 'bad'); }
    else { if(!buf.length){ log(`${n} did not re-check after waking (if) – removes from an EMPTY buffer → exception / null!`, 'bad'); return; } const x = buf.shift(); if(mode==='sem'){ sem.full--; sem.empty++; } log(`${n} ${mode==='sem'?'full.acquire → mutex → ':''}removes item ${x}${mode==='sem'?' → mutex.release → empty.release':''}`); }
    afterChange(n);
  }
  function afterChange(by){
    if(!waiting.length) return;
    if(mode==='monitor'){
      log(`${by} calls notifyAll() → wakes ${waiting.map(w=>w.n).join(', ')}`);
      const woke = waiting; waiting = [];
      if(useIf){ woke.forEach(w => doOpNoNotify(w.n)); return; }
      let pend = woke, progressed = true;
      while(progressed){ progressed = false; const still = [];
        pend.forEach(w => { if(canGo(w.n)){ log(`${w.n} re-acquires the lock, re-checks the while condition: OK → proceeds (and calls notifyAll)`, 'good'); doOpNoNotify(w.n); progressed = true; } else still.push(w); });
        pend = still; }
      pend.forEach(w => { log(`${w.n} re-checks the while condition: still ${isP(w.n)?'full':'empty'} → wait() again`); waiting.push(w); });
    } else {
      // signal only the opposite kind (cond/sem/bq)
      const want = isP(by) ? 'C' : 'P';
      const idx = waiting.findIndex(w => w.n[0]===want);
      if(idx<0) return;
      const w = waiting[idx];
      log(mode==='cond' ? `${by} calls ${want==='C'?'notEmpty':'notFull'}.signal() → wakes only ${w.n}` : mode==='sem' ? `${want==='C'?'full':'empty'}.release() hands a permit to ${w.n}` : `queue wakes the blocked ${want==='C'?'take':'put'} of ${w.n}`, 'good');
      waiting.splice(idx,1); doOp(w.n);
    }
  }
  function doOpNoNotify(n){ // used inside notifyAll cascade, then notify again at end
    if(isP(n)){ item++; buf.push(item); log(`${n} adds item ${item}`, buf.length>cap?'bad':''); if(buf.length>cap) log(`${n} woke and used if → did not re-check → buffer OVERFLOW (${buf.length}/${cap})`, 'bad'); }
    else { if(!buf.length){ log(`${n} woke and used if → did not re-check → takes from EMPTY buffer → exception!`, 'bad'); return; } const x = buf.shift(); log(`${n} removes item ${x}`); }
  }
  function attempt(n){
    if(waiting.find(w=>w.n===n)){ log(`${n} is still WAITING – another thread must signal it first.`); return; }
    if(canGo(n)) doOp(n);
    else { waiting.push({n, on:cond(n)}); log(`${n}: ${isP(n)?'buffer full':'buffer empty'} → ${mode==='monitor'?'wait() releases the lock':mode==='cond'?(isP(n)?'notFull':'notEmpty')+'.await()':mode==='sem'?cond(n)+'() blocks (permits = 0)':(isP(n)?'put':'take')+'() blocks'}`); }
    render();
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='reset'){ if(auto){ clearInterval(auto); auto=null; } return reset(); }
    if(id==='auto'){ if(auto){ clearInterval(auto); auto=null; a.textContent='Auto ▶'; return; } a.textContent='Pause ❚❚'; auto = every(900, () => { if(!document.body.contains(el)) return; const free = ['P1','P2','C1','C2'].filter(n=>!waiting.find(w=>w.n===n)); if(free.length) attempt(pick(free)); }); return; }
    attempt(id);
  });
  el.querySelector('[data-mode]').onchange = e => { mode = e.target.value; reset(); };
  el.querySelector('[data-cap]').onchange = e => { cap = +e.target.value; reset(); };
  el.querySelector('[data-if]').onchange = e => { useIf = e.target.checked; reset(); };
  reset();
};

/* ---------------- 4. SEMAPHORE ---------------- */
builders.semaphore = el => {
  let N = 3, fair = true, permits, parked, queue, car, log;
  el.innerHTML = `<h4>Car park with a counting semaphore</h4><p class="vdesc">Each arriving car calls <code>acquire()</code>; each leaving car calls <code>release()</code>. Fill the park, queue a few cars, then compare fair and unfair release.</p>
   <div class="controls"><select data-n>${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===3?'selected':''}>Semaphore(${n}) ${n===1?'– binary':''}</option>`).join('')}</select>
   <label class="row" style="gap:5px;font-size:.88rem"><input type="checkbox" data-fair checked> fair (FIFO)</label></div>
   <div class="controls">${B('arrive','Car arrives: acquire()')}${B('try','Car arrives: tryAcquire()')}${B('leave','A car leaves: release()')}${B('extra','Bug: release() without acquire')}${B('reset','Reset')}</div>
   <div class="vgrid"><div class="vbox t1"><h5>Parked (holding a permit)</h5><div class="slots" data-park></div></div><div class="vbox t2"><h5>Queue (blocked in acquire)</h5><div data-queue></div></div></div>
   <div class="counters" style="margin-top:10px"><div class="counter"><b data-p></b><span>availablePermits()</span></div><div class="counter"><b data-q></b><span>getQueueLength()</span></div></div>
   <div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function reset(){ permits = N; parked=[]; queue=[]; car=0; el.querySelector('.log').innerHTML=''; render(); }
  function render(){
    el.querySelector('[data-park]').innerHTML = Array.from({length:Math.max(N, parked.length)},(_,i)=>`<div class="slot ${parked[i]?'full':''} ${i>=N?'lockd':''}">${parked[i]||''}</div>`).join('');
    el.querySelector('[data-queue]').innerHTML = queue.map(c=>`<span class="pill wait">${c}</span>`).join('') || '<span class="muted">empty</span>';
    el.querySelector('[data-p]').textContent = permits; el.querySelector('[data-q]').textContent = queue.length;
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='reset') return reset();
    if(id==='arrive'){ const c = 'Car'+(++car); if(permits>0){ permits--; parked.push(c); log(`${c}: acquire() → permit taken (${permits} left)`); } else { queue.push(c); log(`${c}: acquire() → 0 permits → BLOCKED in queue`); } }
    if(id==='try'){ const c = 'Car'+(++car); if(permits>0){ permits--; parked.push(c); log(`${c}: tryAcquire() → true, parks`); } else log(`${c}: tryAcquire() → false immediately – drives away (never blocks)`, 'bad'); }
    if(id==='leave'){ if(!parked.length){ log('No parked car to leave.'); return; } const c = parked.shift(); log(`${c} leaves: release() → permits ${permits} → ${permits+1}`);
      permits++;
      if(queue.length && permits>0){ let k = 0;
        if(!fair){ if(Math.random()<.5){ const late = 'Car'+(++car); permits--; parked.push(late); log(`Unfair: ${late} just arrived and BARGES in ahead of the queue! ${queue[0]} keeps waiting`, 'bad'); render(); return; } k = Math.floor(Math.random()*queue.length); }
        const w = queue.splice(k,1)[0]; permits--; parked.push(w); log(`${fair?'Fair (FIFO)':'Unfair'}: ${w} is woken and takes the permit`, 'good'); } }
    if(id==='extra'){ permits++; log(`release() called by a thread that never acquired → permits now ${permits}, more than the ${N} spaces! Semaphores have no owner, so Java allows it.`, 'bad');
      while(queue.length && permits>0){ const w = queue.shift(); permits--; parked.push(w); log(`${w} gets the phantom permit → ${parked.length} cars in ${N} spaces`, 'bad'); } }
    render();
  });
  el.querySelector('[data-n]').onchange = e => { N = +e.target.value; reset(); };
  el.querySelector('[data-fair]').onchange = e => { fair = e.target.checked; log(fair?'Fair mode: new Semaphore(n, true)':'Unfair mode: new Semaphore(n) – barging allowed'); };
  reset();
};

/* ---------------- 5. READERS / WRITERS ---------------- */
builders.rw = el => {
  let policy = 'fair', readers, writer, q, d, nn, log;
  el.innerHTML = `<h4>Doctors read, nurses write</h4><p class="vdesc">Add a few doctors, then a nurse, then more doctors. Compare the three policies and watch who starves.</p>
   <div class="controls"><select data-pol><option value="fair">ReentrantReadWriteLock(true) – FIFO</option><option value="reader">Reader preference (1st problem)</option><option value="writer">Writer preference (2nd problem)</option></select></div>
   <div class="controls">${B('r','Doctor arrives (read)')}${B('w','Nurse arrives (write)')}${B('fr','A doctor finishes')}${B('fw','Nurse finishes')}${B('reset','Reset')}</div>
   <div class="vgrid"><div class="vbox t1"><h5>Inside the resource</h5><div data-in></div></div><div class="vbox t2"><h5>Waiting</h5><div data-q></div></div></div>
   <div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function reset(){ readers=[]; writer=null; q=[]; d=0; nn=0; el.querySelector('.log').innerHTML=''; render(); }
  function grant(){
    let changed = true;
    while(changed){ changed = false;
      if(policy==='fair'){
        if(!q.length) break; const h = q[0];
        if(h.k==='r' && !writer){ q.shift(); readers.push(h.n); log(`${h.n} gets the READ lock (shared, ${readers.length} reading)`, 'good'); changed = true; }
        else if(h.k==='w' && !writer && !readers.length){ q.shift(); writer = h.n; log(`${h.n} gets the WRITE lock (exclusive)`, 'good'); changed = true; }
      } else {
        const wWaiting = q.some(x=>x.k==='w');
        for(let i=0;i<q.length;i++){ const x = q[i];
          if(x.k==='r' && !writer && (policy==='reader' || !wWaiting)){ q.splice(i,1); readers.push(x.n); log(`${x.n} reads${policy==='reader'&&wWaiting?' – jumps ahead of the waiting nurse (writer may starve)':''}`, policy==='reader'&&wWaiting?'bad':'good'); changed = true; break; }
          if(x.k==='w' && !writer && !readers.length){ q.splice(i,1); writer = x.n; log(`${x.n} writes (exclusive)`, 'good'); changed = true; break; }
        }
      }
    }
    render();
  }
  function render(){
    el.querySelector('[data-in]').innerHTML = writer ? `<span class="pill blk">✎ ${writer} WRITING</span>` : (readers.map(r=>`<span class="pill run">👁 ${r}</span>`).join('') || '<span class="muted">nobody</span>');
    el.querySelector('[data-q]').innerHTML = q.map(x=>`<span class="pill ${x.k==='w'?'blk':'wait'}">${x.n}</span>`).join('') || '<span class="muted">nobody</span>';
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='reset') return reset();
    if(id==='r'){ const n='Doctor-'+(++d); q.push({k:'r',n}); log(`${n} calls readLock().lock()`); }
    if(id==='w'){ const n='Nurse-'+(++nn); q.push({k:'w',n}); log(`${n} calls writeLock().lock()`); }
    if(id==='fr'){ if(!readers.length) return log('No doctor is reading.'); const r = readers.shift(); log(`${r} readLock().unlock()`); }
    if(id==='fw'){ if(!writer) return log('No nurse is writing.'); log(`${writer} writeLock().unlock()`); writer = null; }
    grant();
  });
  el.querySelector('[data-pol]').onchange = e => { policy = e.target.value; reset(); };
  reset();
};

/* ---------------- 6. DEADLOCK ---------------- */
builders.deadlock = el => {
  let ordered = false, locks, th, log;
  const plan = () => ({ T1:['lock A','lock B','transfer','unlock B','unlock A'], T2: ordered ? ['lock A','lock B','transfer','unlock B','unlock A'] : ['lock B','lock A','transfer','unlock A','unlock B'] });
  el.innerHTML = `<h4>Two threads, two locks</h4><p class="vdesc">Step T1 once, then T2 once, then each again. Then turn on lock ordering and repeat.</p>
   <div class="controls"><label class="row" style="gap:5px;font-size:.88rem"><input type="checkbox" data-ord> fix: both lock A before B</label>${B('T1','Step T1')}${B('T2','Step T2')}${B('reset','Reset')}</div>
   <div class="vgrid"><div class="vbox t1" data-t="T1"></div><div class="vbox t2" data-t="T2"></div></div>
   <div class="counters" style="margin-top:10px" data-locks></div><div data-msg style="margin-top:8px"></div><div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function reset(){ locks = {A:null,B:null}; th = {T1:{pc:0,blocked:null}, T2:{pc:0,blocked:null}}; el.querySelector('.log').innerHTML=''; render(); }
  function render(){
    const p = plan();
    ['T1','T2'].forEach(k => { const t = th[k]; el.querySelector(`[data-t="${k}"]`).innerHTML = `<h5>${k} <span class="chip ${t.blocked?'lock':t.pc>=5?'ok':''}">${t.pc>=5?'TERMINATED':t.blocked?'BLOCKED on '+t.blocked:'RUNNABLE'}</span></h5><div class="steps">${p[k].map((s,i)=>`<span class="${i<t.pc?'doneop':''} ${i===t.pc?'cur':''}">${s}</span>`).join('')}</div>`; });
    el.querySelector('[data-locks]').innerHTML = ['A','B'].map(l=>`<div class="counter"><b>Lock ${l}</b><span>${locks[l]?'held by '+locks[l]:'free'}</span></div>`).join('');
    const dl = th.T1.blocked && th.T2.blocked;
    el.querySelector('[data-msg]').innerHTML = dl ? `<div class="trap" style="margin:0"><h4>Deadlock</h4>T1 holds ${locks.A==='T1'?'A':'B'} and waits for ${th.T1.blocked}; T2 holds ${locks.B==='T2'?'B':'A'} and waits for ${th.T2.blocked}. Circular wait – neither can ever continue. All four Coffman conditions hold.</div>` : (th.T1.pc>=5 && th.T2.pc>=5 ? '<span class="chip ok">Both finished – no circular wait possible.</span>' : '');
  }
  function step(k){
    const t = th[k], o = k==='T1'?'T2':'T1', s = plan()[k][t.pc]; if(!s) return;
    if(s.startsWith('lock')){ const l = s.slice(-1);
      if(locks[l] && locks[l]!==k){ t.blocked = l; log(`${k} wants lock ${l} but ${locks[l]} holds it → BLOCKED`, 'bad'); render(); return; }
      locks[l] = k; t.blocked = null; log(`${k} acquires lock ${l}`); }
    else if(s.startsWith('unlock')){ const l = s.slice(-1); locks[l] = null; log(`${k} releases lock ${l}`, 'good'); if(th[o].blocked===l){ log(`${o} can now retry lock ${l}`); } }
    else log(`${k} transfers money (critical section)`);
    t.pc++; render();
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a; if(id==='reset') return reset(); step(id); });
  el.querySelector('[data-ord]').onchange = e => { ordered = e.target.checked; reset(); };
  reset();
};

/* ---------------- 7. THREAD POOL ---------------- */
builders.pool = el => {
  let cfg, workers, queue, rejected, main, pending, tick, next, log, auto = null, wid;
  el.innerHTML = `<h4>Trace a ThreadPoolExecutor</h4><p class="vdesc">Set the parameters, submit tasks and press Tick. The log names the rule used for every task – exactly what exam trace questions ask.</p>
   <div class="controls" style="align-items:flex-end">
    <label>core<br><input type="number" data-c="core" min="0" max="6" value="2" style="width:60px"></label>
    <label>max<br><input type="number" data-c="max" min="1" max="8" value="4" style="width:60px"></label>
    <label>queue<br><input type="number" data-c="qcap" min="0" max="10" value="3" style="width:60px"></label>
    <label>task length<br><input type="number" data-c="dur" min="1" max="9" value="3" style="width:70px"></label>
    <label>keepAlive<br><input type="number" data-c="keep" min="1" max="9" value="2" style="width:70px"></label>
    <label>policy<br><select data-c="policy"><option>AbortPolicy</option><option>CallerRunsPolicy</option><option>DiscardPolicy</option><option>DiscardOldestPolicy</option></select></label>
    <label class="row" style="gap:5px;font-size:.88rem"><input type="checkbox" data-c="unbounded"> unbounded queue</label>
   </div>
   <div class="controls">${B('p-fixed','Preset: newFixedThreadPool(2)')}${B('p-cached','Preset: newCachedThreadPool()')}${B('p-single','Preset: newSingleThreadExecutor()')}${B('p-tut','Preset: Week 8 tutorial (2,4,3,CallerRuns)')}</div>
   <div class="controls">${B('s1','Submit 1 task')}${B('s5','Submit 5 tasks')}${B('s9','Submit 9 tasks')}${B('tick','Tick ⏱')}${B('auto','Auto ▶')}${B('reset','Reset')}</div>
   <div class="vbox"><h5>Worker threads <span class="muted" data-tick></span></h5><div data-workers></div>
    <h5 style="margin-top:10px">Work queue</h5><div class="slots" data-queue></div>
    <h5 style="margin-top:10px">Submitting thread (main)</h5><div data-main></div>
    <h5 style="margin-top:10px">Rejected / discarded</h5><div data-rej></div></div>
   <div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  const val = k => { const i = el.querySelector(`[data-c="${k}"]`); return i.type==='checkbox' ? i.checked : i.tagName==='SELECT' ? i.value : +i.value; };
  const setv = (k,v) => { const i = el.querySelector(`[data-c="${k}"]`); if(i.type==='checkbox') i.checked = v; else i.value = v; };
  function readCfg(){ cfg = {core:val('core'), max:Math.max(val('max'), val('core'), 1), qcap: val('unbounded') ? Infinity : val('qcap'), dur:val('dur'), keep:val('keep'), policy:val('policy')}; }
  function reset(){ readCfg(); workers=[]; queue=[]; rejected=[]; main={busy:null,left:0}; pending=0; tick=0; next=1; wid=0; el.querySelector('.log').innerHTML=''; log(`new ThreadPoolExecutor(${cfg.core}, ${cfg.max}, ${cfg.keep}s, ${cfg.qcap===Infinity?'LinkedBlockingQueue()':cfg.qcap===0?'SynchronousQueue':'ArrayBlockingQueue('+cfg.qcap+')'}, ${cfg.policy})`); render(); }
  function newWorker(task){ const core = workers.length < cfg.core; const w = {id:++wid, core, task, left:cfg.dur, idle:0}; workers.push(w); return w; }
  function submitOne(){
    const t = 'T'+(next++);
    if(workers.length < cfg.core){ const w = newWorker(t); log(`${t}: rule 1 – threads (${workers.length-1}) < core (${cfg.core}) → new core thread W${w.id} runs it`); return true; }
    const idle = workers.find(w=>!w.task);
    if(cfg.qcap===0){ if(idle){ idle.task=t; idle.left=cfg.dur; idle.idle=0; log(`${t}: SynchronousQueue hand-off to idle W${idle.id}`); return true; } }
    else if(queue.length < cfg.qcap){ if(idle && !queue.length){ idle.task=t; idle.left=cfg.dur; idle.idle=0; log(`${t}: rule 2 – queued and immediately taken by idle W${idle.id}`); } else { queue.push(t); log(`${t}: rule 2 – core threads busy → added to queue (${queue.length}/${cfg.qcap===Infinity?'∞':cfg.qcap})`); } return true; }
    if(workers.length < cfg.max){ const w = newWorker(t); log(`${t}: rule 3 – queue full, threads (${workers.length-1}) < max (${cfg.max}) → new EXTRA thread W${w.id} runs ${t} immediately (ahead of the queue!)`, 'good'); return true; }
    // rule 4
    if(cfg.policy==='AbortPolicy'){ rejected.push(t+' ✗'); log(`${t}: rule 4 – queue full and ${cfg.max} threads → AbortPolicy throws RejectedExecutionException`, 'bad'); return true; }
    if(cfg.policy==='DiscardPolicy'){ rejected.push(t+' (dropped)'); log(`${t}: rule 4 – DiscardPolicy silently drops it`, 'bad'); return true; }
    if(cfg.policy==='DiscardOldestPolicy' && queue.length){ const old = queue.shift(); rejected.push(old+' (oldest)'); queue.push(t); log(`${t}: rule 4 – DiscardOldestPolicy drops ${old} from the queue head and queues ${t}`, 'bad'); return true; }
    if(cfg.policy==='DiscardOldestPolicy'){ rejected.push(t+' (dropped)'); log(`${t}: rule 4 – nothing queued to evict, task dropped`, 'bad'); return true; }
    main.busy = t; main.left = cfg.dur; log(`${t}: rule 4 – CallerRunsPolicy → main runs ${t} itself and cannot submit anything else for ${cfg.dur} ticks (backpressure)`, 'bad'); return false;
  }
  function submit(n){ if(main.busy){ pending += n; log(`main is busy running ${main.busy} – ${n} submission(s) will happen when it finishes`); render(); return; }
    for(let i=0;i<n;i++){ const cont = submitOne(); if(!cont){ pending += n-i-1; break; } } render(); }
  function doTick(){
    tick++;
    workers.forEach(w => { if(w.task){ w.left--; if(w.left<=0){ log(`tick ${tick}: W${w.id} finished ${w.task}`); w.task=null; } } });
    workers.forEach(w => { if(!w.task && queue.length){ w.task = queue.shift(); w.left = cfg.dur; w.idle=0; log(`W${w.id} takes ${w.task} from the queue`); } });
    // keep-alive for threads above core
    workers.forEach(w => { if(!w.task) w.idle++; });
    let excess = workers.length - cfg.core; const dying = new Set();
    workers.filter(w => !w.task && w.idle>=cfg.keep).sort((a,b)=>a.core-b.core).forEach(w => { if(excess>0){ excess--; dying.add(w); log(`W${w.id}${w.core?'':'+'} idle for keepAlive (${cfg.keep}) → terminates (pool shrinks back to core size)`); } });
    workers = workers.filter(w => !dying.has(w));
    if(main.busy){ main.left--; if(main.left<=0){ log(`main finished ${main.busy} (CallerRuns)`); main.busy=null; if(pending){ const n = pending; pending=0; submit(n); } } }
    render();
  }
  function render(){
    el.querySelector('[data-tick]').textContent = `· t = ${tick} · ${workers.length} thread(s), core ${cfg.core}, max ${cfg.max}`;
    el.querySelector('[data-workers]').innerHTML = workers.map(w=>`<span class="pill ${w.task?'run':'done'}" title="${w.core?'core':'extra'}">W${w.id}${w.core?'':'+'}: ${w.task? w.task+' ('+w.left+')' : 'idle'}</span>`).join('') || '<span class="muted">no threads yet (created lazily)</span>';
    const qc = cfg.qcap===Infinity ? Math.max(queue.length+1, 4) : cfg.qcap;
    el.querySelector('[data-queue]').innerHTML = cfg.qcap===0 ? '<span class="muted">SynchronousQueue – no storage, direct hand-off</span>' : Array.from({length:qc},(_,i)=>`<div class="slot ${queue[i]?'full':''}">${queue[i]||''}</div>`).join('') + (cfg.qcap===Infinity?'<span class="muted" style="align-self:center">… unbounded</span>':'');
    el.querySelector('[data-main]').innerHTML = main.busy ? `<span class="pill blk">main running ${main.busy} (${main.left})${pending?' · '+pending+' waiting to submit':''}</span>` : '<span class="pill run">main free to submit</span>';
    el.querySelector('[data-rej]').innerHTML = rejected.map(r=>`<span class="pill blk">${r}</span>`).join('') || '<span class="muted">none</span>';
  }
  const presets = {
    'p-fixed':{core:2,max:2,qcap:3,unbounded:true,policy:'AbortPolicy'},
    'p-cached':{core:0,max:8,qcap:0,unbounded:false,policy:'AbortPolicy',keep:3},
    'p-single':{core:1,max:1,qcap:3,unbounded:true,policy:'AbortPolicy'},
    'p-tut':{core:2,max:4,qcap:3,unbounded:false,policy:'CallerRunsPolicy',dur:3,keep:2}
  };
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(presets[id]){ const p = presets[id]; Object.keys(p).forEach(k=>setv(k,p[k])); reset(); if(id==='p-cached') log('Cached pool: max is really Integer.MAX_VALUE (shown as 8 here).'); return; }
    if(id==='reset'){ if(auto){clearInterval(auto); auto=null;} return reset(); }
    if(id==='s1') submit(1); if(id==='s5') submit(5); if(id==='s9') submit(9);
    if(id==='tick') doTick();
    if(id==='auto'){ if(auto){ clearInterval(auto); auto=null; a.textContent='Auto ▶'; } else { a.textContent='Pause ❚❚'; auto = every(1000, ()=>{ if(document.body.contains(el)) doTick(); }); } }
  });
  el.querySelectorAll('[data-c]').forEach(i => i.addEventListener('change', reset));
  reset();
};

/* ---------------- 8. VIRTUAL THREADS ---------------- */
builders.vthreads = el => {
  let mode = 'platform', pinned = false, C = 2, N = 8, carriers, ready, io, done, t, log, auto = null;
  const PLAN = ['cpu','io','io','io','cpu']; // each task: compute, wait 3 ticks for I/O, compute
  el.innerHTML = `<h4>${N} tasks that mostly wait for I/O, ${C} OS threads</h4><p class="vdesc">Each task: 1 tick CPU → 3 ticks waiting for a remote server → 1 tick CPU. Run both modes to completion and compare the total ticks.</p>
   <div class="controls"><select data-mode><option value="platform">Fixed pool of ${C} platform threads</option><option value="virtual">Virtual thread per task (${C} carriers)</option></select>
   <label class="row" style="gap:5px;font-size:.88rem"><input type="checkbox" data-pin> I/O inside synchronized (pinning)</label>
   ${B('tick','Tick ⏱')}${B('run','Run to end')}${B('reset','Reset')}</div>
   <div class="vbox"><h5 data-head></h5><div data-car></div><h5 style="margin-top:10px">Waiting for I/O (unmounted)</h5><div data-io></div><h5 style="margin-top:10px">Ready / queued</h5><div data-ready></div></div>
   <div data-res style="margin-top:8px"></div><div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function reset(){ carriers = Array.from({length:C},()=>null); ready = Array.from({length:N},(_,i)=>({id:'V'+(i+1), pc:0, left:1})); io=[]; done=0; t=0; el.querySelector('.log').innerHTML=''; render(); }
  function dispatch(){ carriers = carriers.map(c => c || (ready.length ? ready.shift() : null)); }
  function doTick(){
    if(done===N) return;
    dispatch(); t++;
    // advance mounted
    carriers = carriers.map((v,ci) => { if(!v) return null;
      const stage = PLAN[v.pc];
      if(stage==='cpu'){ v.pc++; if(v.pc>=PLAN.length){ done++; log(`t${t}: ${v.id} finished on ${mode==='virtual'?'carrier':'thread'} ${ci+1}`, 'good'); return null; }
        if(PLAN[v.pc]==='io'){ if(mode==='virtual' && !pinned){ v.fresh = true; io.push(v); log(`t${t}: ${v.id} starts blocking I/O → UNMOUNTS, carrier ${ci+1} is free`); return null; } log(`t${t}: ${v.id} starts blocking I/O → ${mode==='virtual'?'PINNED (synchronized) – carrier stays blocked':'platform thread blocked, doing nothing'}`, 'bad'); }
        return v; }
      // io on a carrier (platform or pinned)
      v.pc++; return v; });
    // advance unmounted io
    io = io.filter(v => { if(v.fresh){ v.fresh = false; return true; } v.pc++; if(PLAN[v.pc]!=='io'){ ready.push(v); log(`t${t}: I/O for ${v.id} completed → ready to mount on any carrier`); return false; } return true; });
    render();
  }
  function render(){
    el.querySelector('[data-head]').textContent = `${mode==='virtual'?'Carrier':'Platform'} threads · t = ${t} · done ${done}/${N}`;
    el.querySelector('[data-car]').innerHTML = carriers.map((v,i)=>`<span class="pill ${v?(PLAN[v.pc]==='io'?'blk':'run'):'done'}">${mode==='virtual'?'carrier':'thread'} ${i+1}: ${v? v.id+' '+(PLAN[v.pc]==='io'?'BLOCKED on I/O':'computing') : 'free'}</span>`).join('');
    el.querySelector('[data-io]').innerHTML = io.map(v=>`<span class="pill wait">${v.id}</span>`).join('') || '<span class="muted">none</span>';
    el.querySelector('[data-ready]').innerHTML = ready.map(v=>`<span class="pill">${v.id}</span>`).join('') || '<span class="muted">none</span>';
    el.querySelector('[data-res]').innerHTML = done===N ? `<span class="chip ${mode==='virtual'&&!pinned?'ok':'t2'}">All ${N} tasks finished in ${t} ticks (${mode}${pinned&&mode==='virtual'?', pinned':''})</span>` : '';
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='reset') return reset(); if(id==='tick') doTick(); if(id==='run'){ let g=0; while(done<N && g++<200) doTick(); } });
  el.querySelector('[data-mode]').onchange = e => { mode = e.target.value; reset(); };
  el.querySelector('[data-pin]').onchange = e => { pinned = e.target.checked; reset(); };
  reset();
};

/* ---------------- 9. LATCH / BARRIER / PHASER ---------------- */
builders.coord = el => {
  let tool = 'latch', s, log;
  el.innerHTML = `<h4>Coordinating a group of threads</h4><p class="vdesc">Pick a synchronizer and press the participants’ buttons.</p>
   <div class="controls"><select data-tool><option value="latch">CountDownLatch(3)</option><option value="barrier">CyclicBarrier(3, action)</option><option value="phaser">Phaser(3)</option></select>${B('reset','Reset')}</div>
   <div class="controls" data-btns></div><div class="vbox" data-view></div><div class="log"></div>`;
  log = logger(el.querySelector('.log'));
  function reset(){
    el.querySelector('.log').innerHTML='';
    if(tool==='latch') s = {count:3, managerWaiting:true, done:{}};
    if(tool==='barrier') s = {parties:3, waiting:[], lap:1, broken:false};
    if(tool==='phaser') s = {phase:0, parties:['S1','S2','S3'], arrived:{}, waiting:{}, next:4, terminated:false};
    render();
  }
  function render(){
    const btns = el.querySelector('[data-btns]'), v = el.querySelector('[data-view]');
    if(tool==='latch'){
      btns.innerHTML = ['W1','W2','W3'].map(w=>B(w, w+' countDown()')).join('') + B('await','Manager await()');
      v.innerHTML = `<div class="counters"><div class="counter"><b>${s.count}</b><span>getCount()</span></div></div><p>${['W1','W2','W3'].map(w=>`<span class="pill ${s.done[w]?'done':'run'}">${w}${s.done[w]?' counted down – keeps running':''}</span>`).join('')}</p><p><span class="pill ${s.count?'wait':'run'}">Manager: ${s.count?'WAITING in await()':'released – order dispatched'}</span></p>`;
    } else if(tool==='barrier'){
      btns.innerHTML = ['R1','R2','R3'].map(r=>B(r, r+' await()')).join('') + B('intr','Interrupt a waiting racer') + B('breset','barrier.reset()');
      v.innerHTML = `<div class="counters"><div class="counter"><b>${s.lap}</b><span>lap (generation)</span></div><div class="counter"><b>${s.waiting.length}</b><span>getNumberWaiting()</span></div><div class="counter"><b>${s.broken?'yes':'no'}</b><span>isBroken()</span></div></div><p>${['R1','R2','R3'].map(r=>`<span class="pill ${s.waiting.includes(r)?'wait':'run'}">${r}${s.waiting.includes(r)?' waiting at barrier':' running lap '+s.lap}</span>`).join('')}</p>`;
    } else {
      btns.innerHTML = s.parties.map(p=>B('aa:'+p, p+' arriveAndAwaitAdvance()') + B('ar:'+p, p+' arrive()') + B('ad:'+p, p+' arriveAndDeregister()')).join('') + B('reg','register() new party');
      v.innerHTML = `<div class="counters"><div class="counter"><b>${s.terminated?'–':s.phase}</b><span>getPhase()</span></div><div class="counter"><b>${s.parties.length}</b><span>registered parties</span></div><div class="counter"><b>${Object.keys(s.arrived).length}</b><span>arrived this phase</span></div></div><p>${s.parties.map(p=>`<span class="pill ${s.waiting[p]?'wait':s.arrived[p]?'done':'run'}">${p}: ${s.waiting[p]?'waiting for others':s.arrived[p]?'arrived, carrying on':'working on phase '+s.phase}</span>`).join('')}</p>${s.terminated?'<span class="chip ok">Phaser terminated (0 parties)</span>':''}`;
    }
  }
  function phaserCheck(){
    const n = Object.keys(s.arrived).length;
    if(s.parties.length && n >= s.parties.length){ log(`All ${s.parties.length} parties arrived → phase ${s.phase} complete (onAdvance runs), waiting threads released`, 'good'); s.phase++; s.arrived={}; s.waiting={}; }
    if(!s.parties.length){ s.terminated = true; log('Last party deregistered → phaser terminates', 'good'); }
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if(!a) return; const id = a.dataset.a;
    if(id==='reset') return reset();
    if(tool==='latch'){
      if(id==='await'){ log(s.count ? 'Manager calls await() → blocks until count is 0' : 'await() returns immediately – the latch is already open (not reusable)'); }
      else { if(s.count===0){ log(`${id}.countDown() at 0 has no effect – a latch cannot be reset`, 'bad'); } else if(s.done[id]){ log(`${id} counts down again → count ${s.count-1} (a latch counts calls, not threads!)`, 'bad'); s.count--; } else { s.done[id]=true; s.count--; log(`${id} countDown() → count ${s.count}. ${id} does NOT wait.`); } if(s.count===0) log('Count reached 0 → manager released', 'good'); }
    }
    if(tool==='barrier'){
      if(id==='intr'){ if(!s.waiting.length) return log('Nobody is waiting.'); const r = s.waiting[0]; s.broken = true; log(`${r} interrupted → InterruptedException for ${r}; barrier BROKEN → others get BrokenBarrierException`, 'bad'); s.waiting=[]; }
      else if(id==='breset'){ s.broken=false; s.waiting=[]; log('reset() – barrier usable again'); }
      else if(s.broken){ log(`${id}.await() → BrokenBarrierException immediately (call reset())`, 'bad'); }
      else if(s.waiting.includes(id)) log(`${id} is already waiting.`);
      else { s.waiting.push(id); log(`${id} reaches the barrier, await() (${s.waiting.length}/3)`); if(s.waiting.length===3){ log(`Last racer ${id} runs the barrier action: “all racers finished lap ${s.lap}”. All released; barrier resets.`, 'good'); s.waiting=[]; s.lap++; } }
    }
    if(tool==='phaser' && !s.terminated){
      if(id==='reg'){ const p = 'S'+(s.next++); s.parties.push(p); log(`register() → ${p} joins in phase ${s.phase} (CyclicBarrier cannot do this)`, 'good'); }
      else { const [op,p] = id.split(':');
        if(s.arrived[p]) { log(`${p} already arrived in phase ${s.phase}`); }
        else if(op==='aa'){ s.arrived[p]=true; s.waiting[p]=true; log(`${p} arriveAndAwaitAdvance() – waits`); }
        else if(op==='ar'){ s.arrived[p]=true; log(`${p} arrive() – counted, does NOT wait`); }
        else { s.parties = s.parties.filter(x=>x!==p); log(`${p} arriveAndDeregister() – leaves, parties now ${s.parties.length}`); }
        phaserCheck(); }
    }
    render();
  });
  el.querySelector('[data-tool]').onchange = e => { tool = e.target.value; reset(); };
  reset();
};
})();
