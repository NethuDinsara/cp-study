/* Question bank part 1 – theory questions.
   points = marking checklist (each point ≈ marks / points.length). */
window.CP = window.CP || {};
CP.questions = CP.questions || [];

CP.questions.push(
{ id:'q-defs', topic:'hazards', kind:'theory', marks:10, source:'Mock 2023-24 Q1',
  q:`Explain what each of the following concurrency concepts mean: (a) Sub-process (b) Deadlock (c) Race condition (d) Interference (e) Starvation. [2 marks each]`,
  answer:`<p><b>(a) Sub-process</b> – a process created by another (parent) process (e.g. via [[ProcessBuilder]]/[[fork]]). It runs concurrently with its parent but has its own separate address space, so data must be exchanged explicitly. In process modelling, a sub-process is a smaller process that is combined with others to form a larger concurrent system.</p>
<p><b>(b) Deadlock</b> – a situation where two or more threads are blocked forever, each waiting for a resource held by another in the set (e.g. T1 holds lock A and waits for B, T2 holds B and waits for A). Requires mutual exclusion, hold-and-wait, no preemption and circular wait.</p>
<p><b>(c) Race condition</b> – when several threads access and modify shared data concurrently without proper synchronization and the final result depends on the unpredictable order/timing of their execution (e.g. two threads doing count++ lose an update).</p>
<p><b>(d) Interference</b> – when the operations of concurrent threads on shared data interleave so that one thread’s changes overwrite or corrupt another’s, producing an incorrect result (lost update; e.g. the Ornamental Garden counter). Prevented by mutual exclusion.</p>
<p><b>(e) Starvation</b> – a thread is ready to run but is indefinitely denied the CPU or a resource because other threads are continually favoured (unfair locks, low priority, greedy threads). Fixed with fairness (FIFO locks/semaphores).</p>`,
  points:['Sub-process: created by a parent process','Sub-process: own memory / runs concurrently','Deadlock: threads blocked forever waiting on each other','Deadlock: example or circular-wait / 4 conditions','Race condition: unsynchronized access to shared data','Race condition: result depends on timing/order (example)','Interference: interleaving causes overwritten/lost updates','Interference: example + mutual exclusion prevents it','Starvation: thread indefinitely denied resource/CPU','Starvation: cause (unfair/priority) + fix (fairness)']},

{ id:'q-runnable-vs-thread', topic:'create', kind:'theory', marks:4, source:'Mock 2023-24 Q3a',
  q:`Under what circumstances would you choose to implement the Runnable interface or extend the Thread class in Java?`,
  answer:`<ul><li><b>Implement Runnable</b> when the class already extends another class – Java supports only single inheritance of classes, but a class can implement many interfaces.</li><li>Runnable separates the <b>task</b> (what to run) from the <b>thread mechanism</b>, which is better design; the same Runnable can be given to several threads or submitted to an <b>ExecutorService/thread pool</b>.</li><li><b>Extend Thread</b> only when the class is purely a thread, will never need another superclass, and you want direct access to Thread methods (getName(), etc.) or need to override other Thread behaviour.</li><li>Either way you must call <b>start()</b>, which invokes run() on a new thread.</li></ul>`,
  points:['Runnable when class already extends another (no multiple inheritance)','Runnable separates task from thread / reusable with executors','Extend Thread for simple self-contained thread needing no other superclass','Mentions start() runs run() on a new thread / example']},

{ id:'q-run-vs-start', topic:'create', kind:'theory', marks:6, source:'Mock 2023-24 Q3b',
  q:`A novice created three threads manager, worker_1 and worker_2 and wrote: <code>manager.run(); worker_1.run(); worker_2.run();</code> Explain why this would not work and give the correct code.`,
  answer:`<p>Calling [[run()]] directly is just an ordinary method call: no new thread is created, the code runs on the <b>current (main) thread</b>, and each call must finish before the next starts – so the three bodies execute <b>sequentially</b>, not concurrently. The threads stay in the NEW state.</p><p>[[start()]] asks the JVM to create a new thread of execution (NEW → RUNNABLE) which then calls run() concurrently, and start() returns immediately.</p>`,
  code:`manager.start();
worker_1.start();
worker_2.start();

// optionally wait for all of them
try {
    manager.join();
    worker_1.join();
    worker_2.join();
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}`,
  points:['run() is a normal method call on the current/main thread','No new thread created – executes sequentially','start() creates new thread and calls run() concurrently','Correct code with start() for all three','join() / thread stays NEW / start() twice exception (extra detail)','Clear explanation of concurrency difference']},

{ id:'q-monitor', topic:'sync', kind:'theory', marks:6, source:'Mock 2023-24 Q4a',
  q:`Explain the concept of a Monitor.`,
  answer:`<ul><li>A monitor is a high-level synchronization construct (Hoare / Brinch Hansen) that <b>encapsulates shared data together with the procedures</b> that operate on it.</li><li><b>Mutual exclusion</b>: only one thread can be active inside the monitor at a time; other threads wanting to enter wait in the <b>entry set</b> (BLOCKED).</li><li><b>Condition synchronization</b>: a thread inside can wait for a condition (e.g. buffer not empty); it releases the monitor and joins the <b>wait set</b> until another thread signals.</li><li>Data is private – it can only be accessed through the monitor’s operations.</li><li>In Java every object has an intrinsic lock/monitor: [[synchronized]] methods/blocks provide entry, [[wait()]], [[notify()]], [[notifyAll()]] provide condition synchronization.</li><li>Java uses <b>signal-and-continue</b>: the notifying thread keeps the lock; the woken thread re-acquires it later and must re-check the condition in a [[while]] loop. Example: SingleSlotMailbox / TicketCounter class.</li></ul>`,
  points:['Encapsulates shared data + operations','Only one thread inside at a time (mutual exclusion)','Condition variables / wait & signal','Entry set vs wait set (released lock while waiting)','Java: intrinsic lock, synchronized + wait/notify','Signal-and-continue / while loop / example']},

{ id:'q-sem-ops', topic:'sem', kind:'theory', marks:7, source:'Mock 2023-24 Q4b',
  q:`Describe the operations that can be carried out on a semaphore.`,
  answer:`<p>A semaphore is an integer counter of permits (Dijkstra) that can only be changed by atomic operations:</p><ul><li><b>Initialise</b> – [[new Semaphore(n)]] sets the number of permits; [[new Semaphore(n, true)]] makes it fair (FIFO).</li><li><b>P / wait / down / acquire()</b> – if permits &gt; 0, decrement and continue; if 0 the thread blocks in a queue until a permit is released. Throws InterruptedException.</li><li><b>V / signal / up / release()</b> – increment the permits and wake one waiting thread. Any thread may release (no ownership).</li><li><b>acquire(n) / release(n)</b> – take or return several permits atomically.</li><li><b>tryAcquire()</b> – non-blocking: returns true if a permit was taken, false otherwise; <b>tryAcquire(timeout, unit)</b> waits at most the timeout.</li><li><b>acquireUninterruptibly()</b> – acquire ignoring interrupts.</li><li><b>availablePermits()</b>, <b>drainPermits()</b>, <b>getQueueLength()</b>, <b>isFair()</b> – inspection.</li></ul><p>All operations are atomic and the counter never goes negative.</p>`,
  code:`Semaphore sem = new Semaphore(3, true);
sem.acquire();               // P
try { /* use resource */ }
finally { sem.release(); }   // V
if (sem.tryAcquire(2, TimeUnit.SECONDS)) { try { } finally { sem.release(); } }`,
  points:['Initialisation with n permits (+fairness)','acquire/P: decrement or block','release/V: increment and wake waiter','tryAcquire (non-blocking / timeout)','acquire(n)/release(n) multiple permits','availablePermits / other inspection methods','Atomic, never negative / code example']},

{ id:'q-sync-explain', topic:'race', kind:'theory', marks:10, source:'Mock 2023-24 Q5b',
  q:`Explain the concept of thread synchronization in Java. Provide an example code snippet demonstrating synchronization to avoid race conditions; modify the appropriate BankAccount methods to be synchronized. (The given withdraw() did <code>balance += amount</code>.)`,
  answer:`<ul><li><b>Synchronization</b> coordinates threads that share data so that only one thread at a time executes a critical section (mutual exclusion) and changes are visible to other threads (memory visibility / happens-before).</li><li>Without it, operations such as [[balance -= amount]] (read–modify–write) can interleave → race condition / lost update.</li><li>Java provides the [[synchronized]] keyword (instance/static methods and blocks) using each object’s intrinsic lock (monitor); also ReentrantLock, Semaphore, atomic variables.</li><li>A thread entering a synchronized method acquires the object’s lock; others are BLOCKED until it is released (automatically, even on exception).</li><li>Fix the logic bug: withdraw must subtract, and the balance check and update must be in the same synchronized method (check-then-act).</li></ul>`,
  code:`class BankAccount {
    private int balance;

    public BankAccount(int initialBalance) {
        this.balance = initialBalance;
    }

    public synchronized void withdraw(int amount) {
        if (amount > 0 && balance >= amount) {
            balance -= amount;                  // was "+=" – logic bug
            System.out.println(Thread.currentThread().getName() + " withdrew " + amount);
        } else {
            System.out.println(Thread.currentThread().getName() + " insufficient funds");
        }
    }

    public synchronized void deposit(int amount) {
        balance += amount;
    }

    public synchronized int getBalance() {
        return balance;
    }
}

// two threads sharing one account
BankAccount acc = new BankAccount(1000);
Thread wife    = new Thread(() -> acc.withdraw(700), "Wife");
Thread husband = new Thread(() -> acc.withdraw(700), "Husband");
wife.start(); husband.start();
wife.join(); husband.join();
System.out.println(acc.getBalance());   // 300 – never negative`,
  points:['Definition: mutual exclusion of critical section','Visibility / happens-before','Explains race condition on balance','withdraw synchronized and subtracts (bug fixed)','getBalance/deposit synchronized','Check-then-act inside lock','Shows threads sharing one object','Explains lock acquire/release & BLOCKED']},

{ id:'q-priority-daemon-group', topic:'sched', kind:'theory', marks:15, source:'Mock 2023-24 Q6',
  q:`Explain the following Java concepts, including their usage: (a) Thread priority [5] (b) Daemon threads [5] (c) Thread group [5].`,
  answer:`<p><b>(a) Thread priority</b> – an integer 1–10 that hints to the scheduler how important a thread is. Constants MIN_PRIORITY=1, NORM_PRIORITY=5 (default, inherited from the creator), MAX_PRIORITY=10. Set with [[setPriority()]], read with [[getPriority()]]; outside 1–10 → IllegalArgumentException. Higher-priority threads <i>may</i> receive more CPU opportunities and can preempt lower ones, but order/CPU share is not guaranteed – it depends on the JVM/OS. Equal priorities are typically scheduled round robin. Usage: give a UI or time-critical thread higher priority, background work lower.</p>
<p><b>(b) Daemon threads</b> – low-priority background service threads. The JVM exits when only daemon threads remain and does not wait for them (they are stopped abruptly). Created with [[setDaemon(true)]] <b>before</b> start() (otherwise IllegalThreadStateException); [[isDaemon()]]; inherited from parent. Usage: garbage collector, monitoring, periodic cleanup, auto-save heartbeats – never critical tasks like saving data or payments.</p>
<p><b>(c) Thread group</b> – [[java.lang.ThreadGroup]] groups related threads (and sub-groups, forming a tree) so they can be managed as a unit. Every thread belongs to a group (default: its creator’s, e.g. “main”). Usage: [[new Thread(group, task, name)]]; [[group.activeCount()]], [[group.interrupt()]] to stop all, [[setMaxPriority()]] to cap priorities, [[list()]] for debugging, [[getName()]]/[[getParent()]]. Today largely legacy – ExecutorService is preferred for managing sets of threads.</p>`,
  code:`Thread t = new Thread(task, "UI");
t.setPriority(Thread.MAX_PRIORITY);

Thread cleaner = new Thread(cleanTask, "Cleaner");
cleaner.setDaemon(true);
cleaner.start();

ThreadGroup g = new ThreadGroup("Workers");
new Thread(g, task, "W1").start();
new Thread(g, task, "W2").start();
System.out.println(g.activeCount());
g.interrupt();`,
  points:['Priority range 1–10, constants, default 5','setPriority/getPriority + inherited','Priority is only a hint – no guarantee / preemption','Daemon = background, JVM does not wait','setDaemon(true) before start()','Daemon usage examples and not for critical tasks','ThreadGroup groups threads (tree)','ThreadGroup methods: activeCount, interrupt, setMaxPriority','ThreadGroup usage example code','Legacy / executors preferred']},

{ id:'q-rw-problem', topic:'rw', kind:'theory', marks:6, source:'Mock 2023-24 Q7a',
  q:`Describe the Readers and Writers problem, and explain the concurrency issues that must be solved.`,
  answer:`<ul><li>A shared resource (file, database, record) is accessed by two kinds of thread: <b>readers</b>, which only read, and <b>writers</b>, which modify it.</li><li>Many readers may access the resource <b>simultaneously</b> because reading does not change it – allowing this improves concurrency/performance.</li><li>A writer needs <b>exclusive access</b>: no other writer (or updates would interfere/be lost) and no reader (or readers would see inconsistent, half-written data).</li><li>Issues to solve: mutual exclusion between writers and between writers and readers; race conditions/data inconsistency; maximising reader concurrency; avoiding <b>starvation</b> – reader-preference (first R/W problem) can starve writers, writer-preference (second) can starve readers; a fair/FIFO policy avoids it; avoiding deadlock.</li><li>Simple mutual exclusion (synchronized/one lock) is too restrictive since readers would block each other. Java solution: [[ReentrantReadWriteLock]] (shared read lock, exclusive write lock).</li></ul>`,
  points:['Readers only read, writers modify shared data','Multiple readers can read concurrently','Writers need exclusive access (no readers, no writers)','Data consistency / race conditions','Starvation of readers or writers (preference policies)','Solution: ReadWriteLock / why a simple lock is too restrictive']},

{ id:'q-wait-notify', topic:'waitnotify', kind:'theory', marks:9, source:'Mock 2023-24 Q7b',
  q:`Explain the difference between wait(), notify() and notifyAll() in Java concurrency. When and why would you use each?`,
  answer:`<ul><li>All three are methods of [[Object]] and must be called while holding that object’s monitor (inside synchronized on the same object), otherwise [[IllegalMonitorStateException]].</li><li><b>wait()</b>: the calling thread <b>releases the lock</b> and enters the WAITING state in the object’s wait set until another thread calls notify/notifyAll on the same object (or it is interrupted / a timeout passes with wait(ms)). It must re-acquire the lock before continuing. <i>Use</i> when a thread cannot proceed because a condition is false (consumer: buffer empty; producer: buffer full). Always inside [[while (!condition)]] because of spurious wakeups.</li><li><b>notify()</b>: wakes <b>one arbitrary</b> thread from the wait set; the lock is released only when the notifier leaves the synchronized block. <i>Use</i> when all waiting threads are equivalent and only one can make progress (e.g. one producer and one consumer) – more efficient.</li><li><b>notifyAll()</b>: wakes <b>all</b> waiting threads; they compete for the lock, one proceeds and the others re-check and wait again. <i>Use</i> when threads wait for different conditions on the same object (several producers and consumers) so the right thread is not missed – safer, avoids lost signals/all threads waiting.</li><li>Example: producer–consumer buffer – put() waits while full, then notifyAll(); get() waits while empty, then notifyAll().</li></ul>`,
  code:`public synchronized void put(int v) throws InterruptedException {
    while (available) wait();     // releases lock
    slot = v; available = true;
    notifyAll();                  // wake consumers
}
public synchronized int get() throws InterruptedException {
    while (!available) wait();
    available = false;
    notifyAll();                  // wake producers
    return slot;
}`,
  points:['Methods of Object, need monitor (else IllegalMonitorStateException)','wait releases lock and waits until notified','wait re-acquires lock; use in while loop (spurious wakeup)','When to use wait (condition not met)','notify wakes one arbitrary thread','When to use notify (equivalent waiters)','notifyAll wakes all; they compete','When to use notifyAll (different conditions / multiple P&C)','Example code/scenario']},

{ id:'q-sem-theory', topic:'sem', kind:'theory', marks:10, source:'Lecturer semaphore exam Q1',
  q:`Explain the concept of semaphores in concurrent programming with a detailed analysis of how they work.`,
  answer:`<ul><li>Synchronization primitive controlling access to shared resources; introduced by <b>Dijkstra (1965)</b> for the critical-section problem; name from Greek “sema” (sign) + “phore” (bearer).</li><li>Maintains an <b>integer counter of permits</b>; operations on it are atomic; the counter is never negative (S ≥ 0).</li><li><b>P (proberen, “test”) = acquire()</b>: if counter &gt; 0, decrement and proceed; if 0, the thread is added to a wait queue and blocked (parked) – no busy waiting.</li><li><b>V (verhogen, “increment”) = release()</b>: increments the counter and wakes one waiting thread.</li><li><b>Gatekeeper analogy</b>: N tickets for a venue; arrivals take a ticket or queue; leavers return the ticket which is given to the next in line.</li><li>Types: counting (0..N, resource pools) and binary (0/1, mutual exclusion/signalling).</li><li>Fairness option: FIFO vs barging.</li><li>Provides happens-before memory visibility; prevents race conditions, resource exhaustion and overload.</li><li>Java: [[java.util.concurrent.Semaphore]] implemented with AbstractQueuedSynchronizer (AQS).</li></ul>`,
  points:['Definition: synchronization primitive for shared resources','Dijkstra 1965 / etymology','Integer counter of permits, atomic ops','P/acquire behaviour incl. blocking','V/release behaviour incl. waking','Non-negative invariant / no busy-waiting','Gatekeeper (or similar) analogy','Counting vs binary types','Fairness / visibility','Use cases + Java Semaphore/AQS']},

{ id:'q-binary-counting-mutex', topic:'sem', kind:'theory', marks:10, source:'Lecturer semaphore exam Q2',
  q:`Compare and contrast binary and counting semaphores. Also explain the differences between a binary semaphore and a mutex lock.`,
  answer:`<p><b>Counting semaphore</b>: counter any non-negative integer (0 … Integer.MAX_VALUE); controls a pool of N identical resources; acquire decrements, release increments, blocks at 0. Uses: DB connection pools (10 connections → 11th thread waits), thread limits, rate limiting, bounded buffers (empty/full).</p>
<p><b>Binary semaphore</b>: exactly one permit – states 1 (available) or 0 (locked); used for mutual exclusion of a critical section and for <b>signalling</b> between threads (one thread acquires, another releases).</p>
<p><b>Binary semaphore vs mutex</b>:</p><ul><li><b>Ownership</b>: a mutex (synchronized / ReentrantLock) is owned – only the locking thread can unlock; a semaphore has no owner, any thread can release.</li><li><b>Reentrancy</b>: ReentrantLock/synchronized are reentrant; a binary semaphore is not (acquiring twice blocks itself).</li><li><b>Fairness</b>: semaphore configurable; synchronized has none.</li><li><b>Timeouts</b>: semaphore has tryAcquire(timeout); synchronized has none.</li><li><b>Performance</b>: synchronized is slightly faster (JVM optimised).</li><li><b>Use</b>: mutex for simple mutual exclusion; binary semaphore when you need cross-thread signalling, timeouts or fairness.</li></ul>`,
  points:['Counting: 0..N, pool of resources','Counting: example (connection pool etc.)','Binary: 0/1 only','Binary: mutual exclusion + signalling uses','Mutex has ownership; semaphore none (any thread releases)','Reentrancy difference','Fairness/timeout differences','Performance / when to use which']},

{ id:'q-sem-fair', topic:'sem', kind:'theory', marks:10, source:'Lecturer semaphore exam Q3',
  q:`Explain the fairness policy of Java semaphores. Discuss fair vs unfair semaphores: characteristics, performance, starvation, and when to use each.`,
  answer:`<p><b>Fair</b> – [[new Semaphore(n, true)]]: maintains a FIFO queue; threads get permits in exactly the order they called acquire(); guarantees no starvation; predictable, easier to debug; queue maintenance costs roughly 10–20% throughput. Use for ticket booking, resource allocation, turn-taking, user-facing systems.</p>
<p><b>Unfair</b> – [[new Semaphore(n)]] / [[(n, false)]] (default): allows <b>barging</b> – a newly arriving thread may grab a released permit before threads already waiting; higher throughput (fewer context switches, better cache locality); starvation possible under high contention; non-deterministic ordering. Use for high-performance, low-contention, internal systems.</p>
<p><b>Decision</b>: classic trade-off between throughput (unfair) and guaranteed service (fair). Rule of thumb: start unfair; switch to fair if starvation is observed or fairness is a requirement. Note: [[tryAcquire()]] (no timeout) barges even on a fair semaphore.</p>`,
  points:['Fair = FIFO order','Fair constructor (n, true)','Fair prevents starvation, predictable','Fair performance cost','Unfair = barging, default constructor','Unfair higher throughput','Unfair may starve threads','When to use each / trade-off']},

{ id:'q-pc-3sem', topic:'sem', kind:'theory', marks:10, source:'Lecturer semaphore exam Q4',
  q:`Explain the producer–consumer problem in detail. Describe the three-semaphore solution, the role of each semaphore, the algorithm, and how it prevents deadlock and ensures thread safety.`,
  answer:`<p><b>Problem</b>: producers add items to a bounded buffer (fixed capacity); consumers remove them. Producers must wait when full, consumers when empty, and concurrent access must not corrupt the buffer.</p>
<p><b>Semaphores</b>: [[empty]] = counting, initialised to CAPACITY, counts free slots (producers decrement, consumers increment); [[full]] = counting, initialised to 0, counts filled slots (producers increment, consumers decrement); [[mutex]] = binary, initialised to 1, protects the buffer data structure.</p>
<p><b>Producer</b>: empty.acquire() → mutex.acquire() → add item → mutex.release() → full.release().<br><b>Consumer</b>: full.acquire() → mutex.acquire() → remove item → mutex.release() → empty.release().</p>
<p><b>Safety</b>: mutex guarantees only one thread modifies the buffer (no race); empty/full prevent overflow/underflow. <b>Deadlock prevention</b>: counting semaphore is always acquired <i>before</i> mutex, so no thread sleeps while holding mutex; no circular wait; mutex released in finally.</p>`,
  points:['Bounded buffer, producers/consumers','Wait conditions full/empty','empty = capacity role','full = 0 role','mutex = 1 role','Producer algorithm order','Consumer algorithm order','Mutual exclusion via mutex','Order empty/full before mutex avoids deadlock','Release in finally']},

{ id:'q-thread-per-task', topic:'pools', kind:'theory', marks:6, source:'Formative W7 Q1a',
  q:`Explain THREE specific problems that occur when creating a new thread for every task in a web server handling 10,000 concurrent requests. Include actual resource consumption numbers.`,
  answer:`<ol><li><b>Memory exhaustion</b> – each platform thread reserves about 1 MB of stack plus OS structures (~1.2 MB). 10,000 × 1.2 MB ≈ 12 GB of RAM → OutOfMemoryError (“unable to create native thread”), and OS limits (~30k–60k threads per process).</li><li><b>Creation/destruction overhead</b> – creating a thread costs ~50–100 µs on Linux (200–300 µs on Windows) and destroying it ~20–50 µs. 10,000 threads × 100 µs ≈ 1 s spent only creating threads; for a 10 µs request the overhead is 5–10× the useful work.</li><li><b>Context-switching overhead</b> – each switch costs ~1–10 µs; 10,000 runnable threads on e.g. 8 cores means constant switching and cache thrashing, so the CPU spends more time switching than working; responses time out, the server becomes unresponsive.</li></ol><p>Solution: a thread pool (e.g. 20 threads ≈ 24 MB, created once in ~2 ms) or virtual threads.</p>`,
  points:['Memory: ~1 MB stack per thread','Memory: 10k ≈ 10–12 GB → OOM','Creation cost: 50–100 µs each','Creation total ≈ 1 s / overhead vs work','Context switching: 1–10 µs per switch, CPU thrashing','Consequence: unresponsive/timeouts + pool as solution']},

{ id:'q-fixed-vs-cached', topic:'pools', kind:'theory', marks:4, source:'Formative W7 Q1b',
  q:`Compare newFixedThreadPool(n) and newCachedThreadPool(). When would you use each one?`,
  answer:`<table><tr><th></th><th>Fixed(n)</th><th>Cached</th></tr><tr><td>Threads</td><td>core = max = n</td><td>core 0, max Integer.MAX_VALUE</td></tr><tr><td>Queue</td><td>unbounded LinkedBlockingQueue – extra tasks wait</td><td>SynchronousQueue – hand-off; new thread if none idle</td></tr><tr><td>Idle threads</td><td>kept forever</td><td>removed after 60 s</td></tr><tr><td>Risk</td><td>queue grows → OOM</td><td>thread explosion with long tasks → OOM</td></tr></table><p><b>Fixed</b>: steady, predictable workloads where you want to limit resource use, CPU-bound tasks (n ≈ number of cores), e.g. image processing service. <b>Cached</b>: many short-lived, bursty asynchronous tasks where threads can be reused quickly, e.g. quick notification sends.</p>`,
  points:['Fixed: n threads, unbounded queue','Cached: grows on demand, SynchronousQueue, 60 s idle','Use fixed for steady/CPU-bound/limited resources','Use cached for short bursty tasks (+risk)']},

{ id:'q-start-run-formative', topic:'create', kind:'theory', marks:10, source:'Formative W1',
  q:`(a) Explain the different approaches used to create and execute tasks using threads in Java, with code fragments. [6] (b) Explain the difference between calling start() and calling run() directly. What happens when run() is called without start()? [4]`,
  answer:`<p><b>(a)</b> 1) Extend [[Thread]] and override run(); 2) implement [[Runnable]] and pass it to a Thread (preferred); 3) lambda expression as a Runnable; 4) anonymous class (of Thread or Runnable); 5) implement [[Callable<V>]] and submit it to an ExecutorService to get a Future result. (Also: ExecutorService.execute/submit, virtual threads.) Each must be started with start() (or submitted to an executor).</p><p><b>(b)</b> start() creates a new thread (NEW → RUNNABLE) and the JVM calls run() on it concurrently; start() returns immediately; calling it twice throws IllegalThreadStateException. run() called directly is a normal method call: it executes on the current thread (main), sequentially, and no new thread is created – so there is no concurrency, and [[Thread.currentThread().getName()]] prints “main”.</p>`,
  code:`class MyThread extends Thread { public void run() { System.out.println(getName()); } }
new MyThread().start();

class MyTask implements Runnable { public void run() { System.out.println(Thread.currentThread().getName()); } }
new Thread(new MyTask(), "T2").start();

new Thread(() -> System.out.println("lambda"), "T3").start();

new Thread(new Runnable() { public void run() { System.out.println("anon"); } }).start();

ExecutorService ex = Executors.newSingleThreadExecutor();
Future<Integer> f = ex.submit(() -> 42);      // Callable
System.out.println(f.get());
ex.shutdown();`,
  points:['Extend Thread + code','Runnable + code','Lambda + code','Anonymous class + code','Callable/Executor + code','Why Runnable preferred','start(): new thread, concurrent','run(): same thread, sequential','start twice → exception','Output shows main thread for run()']},

{ id:'q-states', topic:'lifecycle', kind:'theory', marks:10, source:'Predicted',
  q:`Describe the Java thread life cycle. For each of the six states explain how a thread enters and leaves it, and draw/describe the transitions.`,
  answer:`<ul><li><b>NEW</b> – created with [[new Thread()]], not started. Leaves via start().</li><li><b>RUNNABLE</b> – after start(); includes ready (waiting for CPU) and running. Leaves when it blocks/waits/sleeps or run() ends.</li><li><b>BLOCKED</b> – trying to enter a synchronized block/method whose monitor is held by another thread (or re-acquiring after wait). Returns to RUNNABLE when it gets the lock.</li><li><b>WAITING</b> – waiting indefinitely: [[wait()]], [[join()]], [[LockSupport.park()]]/Condition.await(). Leaves on notify/notifyAll, joined thread terminating, or interrupt.</li><li><b>TIMED_WAITING</b> – [[sleep(ms)]], [[wait(ms)]], [[join(ms)]]. Leaves when time expires, notify, or interrupt.</li><li><b>TERMINATED</b> – run() completed or threw an exception. Cannot be restarted (start() → IllegalThreadStateException).</li></ul><p>Transitions: NEW → RUNNABLE ↔ {BLOCKED, WAITING, TIMED_WAITING} → RUNNABLE → TERMINATED. [[getState()]] returns the current state.</p>`,
  points:['NEW','RUNNABLE (ready + running)','BLOCKED (monitor lock)','WAITING (wait/join)','TIMED_WAITING (sleep/wait(ms))','TERMINATED (cannot restart)','Entry methods correct','Exit events correct','Transition diagram/description','getState() / example']},

{ id:'q-sync-forms', topic:'sync', kind:'theory', marks:10, source:'Predicted',
  q:`Explain the four ways the synchronized keyword can be used in Java. For each, state which lock is acquired, and discuss when each is appropriate. Explain what is meant by “synchronization solves two problems”.`,
  answer:`<ul><li><b>Synchronized instance method</b> – lock on [[this]]; whole method; protects instance state; all synchronized instance methods of the same object share the lock; different objects don’t block each other.</li><li><b>Synchronized static method</b> – lock on [[ClassName.class]]; protects static data across all instances.</li><li><b>Synchronized instance block</b> – [[synchronized(obj)]] on a chosen object (this or a private final lock); only the critical lines; smaller critical section → better performance.</li><li><b>Synchronized static block</b> – [[synchronized(ClassName.class)]]; fine-grained class-level locking.</li><li>Locks are reentrant (same thread can re-enter; hold count).</li><li><b>Two problems solved</b>: (1) <b>mutual exclusion/atomicity</b> – only one thread in the critical section, preventing race conditions; (2) <b>memory visibility</b> – on exit changes are flushed to main memory, on entry values are refreshed, giving a happens-before relation so threads don’t read stale cached values.</li><li>Avoid locking on string literals, cached Integers or public objects.</li></ul>`,
  points:['Instance method → this','Static method → Class object','Instance block → specified object','Static block → Class object','When to use methods vs blocks (granularity)','Same object shares lock / different objects don’t','Reentrancy','Mutual exclusion','Memory visibility / happens-before','What not to lock on']},

{ id:'q-sync-vs-volatile', topic:'sync', kind:'theory', marks:6, source:'Predicted',
  q:`Compare synchronized and volatile. Give a situation where volatile is sufficient and one where it is not.`,
  answer:`<ul><li>synchronized provides mutual exclusion <b>and</b> visibility; volatile provides <b>visibility only</b> (every read/write goes to main memory, with ordering guarantees).</li><li>synchronized makes compound actions atomic; volatile only makes individual reads/writes atomic.</li><li>synchronized can block threads; volatile never blocks; volatile applies to fields only.</li><li>Sufficient: a [[volatile boolean running]] stop flag written by one thread and read in another thread’s loop.</li><li>Not sufficient: [[volatile int count; count++]] – read-modify-write can still interleave → lost updates; use synchronized or AtomicInteger.</li></ul>`,
  points:['volatile = visibility only','synchronized = exclusion + visibility','Atomicity of compound ops difference','Blocking / fields-only difference','Example where volatile works (flag)','Example where it fails (count++) + fix']},

{ id:'q-lock-compare', topic:'locks', kind:'theory', marks:10, source:'Week 4 tutorial',
  q:`Compare synchronized, ReentrantLock and BlockingQueue for solving the producer–consumer problem. Include mutual exclusion, waiting/signalling, fairness, timeouts and when to choose each.`,
  answer:`<ul><li><b>synchronized</b>: keyword using the intrinsic lock; automatic lock release; coordination with wait/notify/notifyAll on a single wait set (producers and consumers wake together); no tryLock, no timeout for lock acquisition, not interruptible, no fairness. Choose for simple critical sections.</li><li><b>ReentrantLock</b>: explicit lock()/unlock() (unlock in finally); multiple Condition objects (notFull/notEmpty) with await/signal/signalAll so only the right threads wake; tryLock(), tryLock(timeout), lockInterruptibly(); optional fairness ([[new ReentrantLock(true)]]); more code and risk of forgetting unlock. Choose for complex coordination, timeouts or fairness.</li><li><b>BlockingQueue</b>: a thread-safe collection; mutual exclusion and waiting are internal; put() blocks when full, take() blocks when empty; offer/poll with timeouts; ArrayBlockingQueue supports fairness. Least code, least error-prone. Choose for standard producer–consumer hand-off.</li></ul>`,
  points:['synchronized: intrinsic, automatic release','synchronized: wait/notify, single wait set','ReentrantLock: manual lock/unlock in finally','ReentrantLock: Conditions await/signal','ReentrantLock: tryLock/timeout/interruptible','Fairness comparison','BlockingQueue: put/take blocking automatically','BlockingQueue: no manual sync, timeouts via offer/poll','When to choose each','Clear comparison/table']},

{ id:'q-why-while', topic:'waitnotify', kind:'theory', marks:5, source:'Week 3–4 tutorials',
  q:`Why must a waiting thread re-check its condition in a while loop rather than an if statement? What happens if the producer never notifies?`,
  answer:`<ul><li>A thread can wake up without its condition being true: <b>spurious wakeups</b> (allowed by the JVM/OS), <b>notifyAll</b> waking threads waiting for a different condition, or another thread (e.g. a second consumer) grabbing the item first after the notify but before this thread re-acquired the lock.</li><li>With [[if]] the condition is checked only once; the thread would continue and e.g. remove from an empty buffer or overwrite a full slot → corruption/exceptions.</li><li>[[while]] re-checks after every wakeup and waits again if still false.</li><li>If the producer never calls notify/notifyAll after adding, the consumer stays in WAITING forever (lost wakeup → program hangs; liveness failure).</li></ul>`,
  points:['Spurious wakeups','Condition changed by other thread / notifyAll wakes wrong kind','if checks once → corruption','while re-checks','No notify → consumer waits forever']},

{ id:'q-unlock-finally', topic:'locks', kind:'theory', marks:4, source:'Week 4 tutorial',
  q:`When using ReentrantLock, why should unlock() be placed inside a finally block? What could happen if no lock were used for a shared counter?`,
  answer:`<ul><li>ReentrantLock is not released automatically. If an exception is thrown in the critical section and unlock() is in the try block, it is skipped; the lock stays held forever and every other thread calling lock() blocks forever (deadlock-like hang).</li><li>finally always runs, whether the try completes normally or by exception, so the lock is always released. lock() is called just before try.</li><li>Without any lock, two threads incrementing a shared counter perform read–modify–write concurrently; increments are lost (race condition) and the final value is less than expected (e.g. &lt; 2000).</li></ul>`,
  points:['Lock not auto-released','Exception skips unlock → others blocked forever','finally always executes','No lock → race condition / lost updates']},

{ id:'q-rwlock-doctors', topic:'rw', kind:'theory', marks:4, source:'Formative W5 (d)',
  q:`Explain why multiple doctors can read patient data simultaneously but cannot read while a nurse is updating the data (ReentrantReadWriteLock).`,
  answer:`<ul><li>The read lock is a <b>shared</b> lock: any number of threads can hold it at the same time as long as no thread holds the write lock – reading does not change data, so concurrent reads cannot cause race conditions.</li><li>The write lock is <b>exclusive</b>: it is only granted when no thread holds the read or write lock, and while it is held, readLock().lock() calls block.</li><li>This prevents doctors from seeing inconsistent/partially updated values (e.g. new heart rate with old temperature) and prevents two nurses overwriting each other.</li><li>Fair mode stops a stream of readers starving the nurses.</li></ul>`,
  points:['Read lock shared – many readers','Reading causes no race condition','Write lock exclusive – blocks readers & writers','Prevents inconsistent / partial data']},

{ id:'q-deadlock-full', topic:'hazards', kind:'theory', marks:10, source:'Predicted (harder)',
  q:`What is deadlock? State the four necessary conditions and explain, with a Java example, how a deadlock can arise and two ways to prevent it.`,
  answer:`<ul><li>Deadlock: two or more threads are permanently blocked, each waiting for a resource held by another.</li><li>Conditions (Coffman) – all four must hold: <b>mutual exclusion</b>, <b>hold and wait</b>, <b>no preemption</b>, <b>circular wait</b>.</li><li>Example: T1 locks A then waits for B; T2 locks B then waits for A → cycle.</li><li>Prevention 1 – <b>lock ordering</b>: every thread acquires locks in the same global order (A then B) – breaks circular wait.</li><li>Prevention 2 – <b>tryLock with timeout</b>: if the second lock can’t be obtained, release the first and retry later – breaks hold-and-wait/no-preemption.</li><li>Others: acquire all resources at once; keep critical sections small; avoid nested locks; detect via thread dump.</li></ul>`,
  code:`// deadlock-prone
synchronized (a) { synchronized (b) { ... } }   // thread 1
synchronized (b) { synchronized (a) { ... } }   // thread 2

// prevention with tryLock
if (lockA.tryLock(1, TimeUnit.SECONDS)) {
    try {
        if (lockB.tryLock(1, TimeUnit.SECONDS)) {
            try { transfer(); } finally { lockB.unlock(); }
        }
    } finally { lockA.unlock(); }
}`,
  points:['Definition','Mutual exclusion','Hold and wait','No preemption','Circular wait','Java example of two locks','Lock ordering fix','tryLock/timeout fix','Other techniques / detection','Code']},

{ id:'q-starve-livelock', topic:'hazards', kind:'theory', marks:6, source:'Predicted',
  q:`Distinguish between deadlock, livelock and starvation with an example of each.`,
  answer:`<ul><li><b>Deadlock</b>: threads blocked forever waiting on each other (two threads, two locks acquired in opposite order). No progress, threads idle.</li><li><b>Livelock</b>: threads are active and keep responding to each other but make no progress (two threads with tryLock that both back off and retry in lock-step; two people stepping aside in a corridor). Fix: random back-off.</li><li><b>Starvation</b>: some threads progress but one is perpetually denied a resource (low-priority thread always pre-empted; writer never gets in because readers keep arriving; unfair lock barging). Fix: fairness.</li></ul>`,
  points:['Deadlock definition','Deadlock example','Livelock definition','Livelock example/fix','Starvation definition','Starvation example/fix']},

{ id:'q-pool-params', topic:'custompool', kind:'theory', marks:10, source:'Predicted (harder)',
  q:`Explain the parameters of the ThreadPoolExecutor constructor and describe exactly what happens when a task is submitted. A pool has core=2, max=4, ArrayBlockingQueue(3), AbortPolicy and 9 long tasks are submitted at once – trace what happens to each.`,
  answer:`<p><b>Parameters</b>: corePoolSize (threads kept alive), maximumPoolSize (upper limit), keepAliveTime + unit (idle time before non-core threads end), workQueue (BlockingQueue holding waiting tasks), threadFactory (creates/names threads), RejectedExecutionHandler (overload policy).</p><p><b>Algorithm</b>: (1) threads &lt; core → new thread; (2) else offer to queue; (3) queue full and threads &lt; max → new non-core thread runs the new task; (4) else reject.</p><p><b>Trace</b>: T1, T2 → core threads 1–2. T3, T4, T5 → queue (now full). T6, T7 → extra threads 3–4 run them immediately. T8 → queue full and 4 threads = max → AbortPolicy throws RejectedExecutionException (if not caught, the submitting loop stops so T9 is never submitted; if caught, T9 is rejected too). Capacity = 4 + 3 = 7. When threads finish they take T3, T4, T5 from the queue; after 60 s idle, the extra threads terminate leaving 2.</p>`,
  points:['corePoolSize','maximumPoolSize','keepAliveTime/unit','workQueue','threadFactory + handler','Step 1 core threads','Step 2 queue','Step 3 extra threads when queue full','Step 4 rejection','Correct trace T1–T9']},

{ id:'q-rejection', topic:'custompool', kind:'theory', marks:8, source:'Week 8',
  q:`Describe the four standard rejection policies of ThreadPoolExecutor and give a suitable use case for each. Why are bounded queues preferred in custom pools?`,
  answer:`<ul><li><b>AbortPolicy</b> (default): throws RejectedExecutionException – critical tasks where failure must be detected and handled (payments).</li><li><b>CallerRunsPolicy</b>: the thread that called execute/submit runs the task itself, slowing submission → natural backpressure; nothing lost (order uploads, assignment submissions).</li><li><b>DiscardPolicy</b>: silently drops the task – non-critical telemetry, metrics, sensor pings.</li><li><b>DiscardOldestPolicy</b>: removes the oldest queued task and retries the new one – real-time feeds where newest data matters (stock ticks, GPS).</li><li><b>Bounded queues</b>: unbounded queues grow without limit under load → OutOfMemoryError, max pool size never used, overload hidden. A bounded queue limits memory, lets the pool grow to max during peaks and makes overload visible through the policy.</li></ul>`,
  points:['Abort + use','CallerRuns + use/backpressure','Discard + use','DiscardOldest + use','Unbounded → OOM risk','Bounded allows growth to max','Overload visible/controlled','Clear structure']},

{ id:'q-callable-runnable', topic:'callable', kind:'theory', marks:8, source:'Week 8',
  q:`Differentiate between Callable and Runnable. Explain the Future interface and its methods, and compare invokeAll() with invokeAny().`,
  answer:`<ul><li>Runnable: [[void run()]], no result, cannot throw checked exceptions, usable with Thread/execute/submit. Callable&lt;V&gt;: [[V call() throws Exception]], returns a result, may throw checked exceptions, used with ExecutorService submit/invokeAll/invokeAny.</li><li>Future&lt;V&gt; represents the result of an asynchronous computation: [[get()]] blocks until ready; [[get(timeout, unit)]] → TimeoutException; [[isDone()]]; [[cancel(mayInterruptIfRunning)]]; [[isCancelled()]]; task exceptions are wrapped in ExecutionException.</li><li>invokeAll(tasks): waits for all to finish, returns List&lt;Future&lt;T&gt;&gt; in input order; duration = slowest task.</li><li>invokeAny(tasks): returns the result T of the first task that completes successfully and cancels the rest; duration ≈ fastest successful task; throws ExecutionException if all fail.</li></ul>`,
  points:['Return value difference','Checked exception difference','Usage difference (Thread vs Executor)','Future.get blocking + timeout','isDone/cancel/isCancelled','ExecutionException','invokeAll behaviour/return','invokeAny behaviour/return']},

{ id:'q-virtual', topic:'virtual', kind:'theory', marks:10, source:'Predicted (harder)',
  q:`Compare platform threads and virtual threads. Explain carrier threads, mounting/unmounting and pinning, and state when virtual threads should and should not be used.`,
  answer:`<ul><li>Platform thread: thin wrapper over an OS thread, 1:1 for its whole life, ~1 MB stack, expensive to create, limited to thousands; scheduled by the OS.</li><li>Virtual thread (Java 21, Project Loom): lightweight thread managed and scheduled by the JVM; many virtual threads are multiplexed (M:N) onto a small pool of platform <b>carrier threads</b> (ForkJoinPool ≈ cores); stack stored on the heap; millions possible.</li><li><b>Mounting</b>: the scheduler attaches a runnable virtual thread to a free carrier. <b>Unmounting</b>: when it performs a blocking operation (I/O, sleep, lock wait) its stack is saved and the carrier is released to run another virtual thread; when the operation completes it is rescheduled on any carrier.</li><li><b>Pinning</b>: while executing inside a synchronized block/method (or native code) a virtual thread cannot unmount, so blocking there holds the carrier – use ReentrantLock instead (Java 21).</li><li>Always daemon; priority fixed; no name by default.</li><li><b>Use</b> for large numbers of I/O-bound, blocking tasks (web servers, REST calls, DB queries) – thread-per-request style with high throughput. <b>Don’t use</b> for CPU-bound tasks (no extra CPU), don’t pool them, avoid long pinning, limit shared resources with semaphores.</li></ul>`,
  points:['Platform 1:1 OS thread, heavy','Virtual managed by JVM, lightweight','Carrier threads M:N','Mounting','Unmounting on blocking','Pinning + fix','Daemon/creation methods','Use for I/O-bound','Not for CPU-bound / don’t pool','Example/numbers']},

{ id:'q-latch-barrier-phaser', topic:'coord', kind:'theory', marks:10, source:'Predicted (harder)',
  q:`Compare CountDownLatch, CyclicBarrier and Phaser. For each, describe its key methods and give a scenario where it is the right choice.`,
  answer:`<ul><li><b>CountDownLatch</b>: initialised with a count; workers call [[countDown()]] (non-blocking); one or more waiting threads call [[await()]] (or await with timeout) until count reaches 0; one-shot, not reusable. Scenario: dispatch an order after stock, payment and address checks; manager approves after 3 employees finish.</li><li><b>CyclicBarrier</b>: fixed number of parties; each thread calls [[await()]] and waits until all parties arrive, then all continue; optional barrier action run by the last arriving thread; reusable (cyclic) for repeated rounds; BrokenBarrierException if a party is interrupted/times out. Scenario: racers waiting for each other at the end of each lap; parallel simulation steps.</li><li><b>Phaser</b>: reusable, multi-phase barrier with dynamic parties: [[register()]], [[bulkRegister(n)]], [[arrive()]], [[arriveAndAwaitAdvance()]], [[arriveAndDeregister()]], [[awaitAdvance(phase)]], [[getPhase()]], [[onAdvance()]]. Scenario: group project with phases (research → slides → present) where members can join or leave; kitchen where a chef joins in the cooking phase.</li><li>Key differences: latch waiters ≠ workers; barrier/phaser threads wait for each other; only Phaser can change parties at runtime.</li></ul>`,
  points:['Latch: countDown/await','Latch: one-shot','Latch scenario','Barrier: await, fixed parties','Barrier: reusable + barrier action','Barrier: BrokenBarrierException / scenario','Phaser: register/bulkRegister','Phaser: arrive variants/deregister','Phaser scenario','Comparison of reusability/dynamic parties']},

{ id:'q-exchanger', topic:'coord', kind:'theory', marks:5, source:'Predicted',
  q:`What is an Exchanger? Explain how exchange() works, what happens with a timeout, and give a use case.`,
  answer:`<ul><li>[[Exchanger<V>]] is a synchronization point at which <b>two</b> threads swap objects.</li><li>[[exchange(x)]]: the first thread to arrive blocks until a partner arrives; then each receives the other’s object and both continue.</li><li>[[exchange(x, timeout, unit)]] throws TimeoutException if no partner arrives in time; InterruptedException if interrupted while waiting.</li><li>With more threads they pair up arbitrarily – you cannot choose partners.</li><li>Use cases: double buffering (producer hands a full buffer and receives an empty one), swapping mis-assigned parcels between delivery workers, genetic algorithms.</li></ul>`,
  points:['Two threads swap objects','exchange blocks until partner','Timeout/interrupt behaviour','Pairing not controllable','Use case']},

{ id:'q-atomic', topic:'atomic', kind:'theory', marks:8, source:'Predicted',
  q:`Explain atomic variables in Java and how compare-and-swap works. Contrast incrementAndGet() with getAndIncrement(), and explain when atomic variables are not enough.`,
  answer:`<ul><li>Classes in java.util.concurrent.atomic (AtomicInteger, AtomicLong, AtomicBoolean, AtomicReference…) perform single-variable operations atomically without explicit locks, avoiding race conditions such as lost updates in count++.</li><li><b>CAS</b>: compareAndSet(expected, new) atomically updates the value only if it still equals expected; otherwise it fails and the thread re-reads and retries. Implemented with a CPU instruction → lock-free, non-blocking, no deadlock, fewer context switches.</li><li>incrementAndGet(): increments then returns the <b>new</b> value (++x); getAndIncrement(): returns the <b>old</b> value then increments (x++). Similarly addAndGet/getAndAdd, getAndSet.</li><li>Not enough when several variables must change together consistently (e.g. transfer between two accounts, or a check spanning multiple fields) – use synchronized/locks. Under very high contention repeated CAS failures waste CPU (LongAdder helps).</li></ul>`,
  points:['Purpose: thread-safe single variable ops without locks','Atomic classes named','CAS explanation','Retry loop / lock-free benefits','incrementAndGet returns new','getAndIncrement returns old','Example (counter / AtomicBoolean login)','Limitations: multiple variables']},

{ id:'q-chm', topic:'collections', kind:'theory', marks:10, source:'Predicted (harder)',
  q:`Why are concurrent collections needed? Explain how ConcurrentHashMap and CopyOnWriteArrayList achieve thread safety and when each should be used. Contrast with Collections.synchronizedMap().`,
  answer:`<ul><li>Normal collections (ArrayList, HashMap) are not thread-safe: concurrent updates cause lost updates, corrupted internal structure (e.g. during HashMap resize), ConcurrentModificationException while iterating, and inconsistent reads.</li><li>[[Collections.synchronizedMap]]/Hashtable: one lock for the whole map – every operation serialises, poor scalability; iteration still needs manual synchronization; compound actions still racy.</li><li><b>ConcurrentHashMap</b>: lock-free reads (volatile), CAS to insert into empty buckets, synchronized only on the head of the bucket being modified (fine-grained, many writers in parallel); atomic compound operations putIfAbsent, compute, computeIfAbsent, merge; weakly consistent iterators (no CME); no null keys/values. Use for shared caches, counters, session stores.</li><li><b>CopyOnWriteArrayList</b>: every mutation copies the underlying array then swaps a volatile reference; reads are lock-free; iterators use a snapshot (no CME, iterator.remove unsupported). Use for read-mostly lists (listeners, config); avoid for frequent writes (O(n) copy, memory).</li></ul>`,
  points:['Problems with normal collections','synchronizedMap locks whole map','CHM lock-free reads','CHM bucket-level locking/CAS','CHM atomic compound methods','CHM no nulls / weak iterators','COW copies on write','COW snapshot iterators','When to use each','Comparison summary']},

{ id:'q-abq-methods', topic:'collections', kind:'theory', marks:5, source:'Week 10',
  q:`ArrayBlockingQueue: explain how it works internally and the difference between add(), offer() and put(), and between poll() and take().`,
  answer:`<ul><li>Bounded FIFO queue backed by a fixed circular array; capacity given in the constructor; one ReentrantLock guards it with two Conditions, notEmpty (consumers wait) and notFull (producers wait); optional fairness.</li><li>add(e): throws IllegalStateException if full. offer(e): returns false if full (no wait); offer(e, t, unit) waits up to the timeout. put(e): blocks until space is available.</li><li>poll(): returns null if empty; poll(t, unit) waits up to timeout. take(): blocks until an element is available.</li></ul>`,
  points:['Bounded circular array FIFO','ReentrantLock + notEmpty/notFull','add/offer/put differences','poll/take differences','Blocking behaviour explained']},

{ id:'q-pool-why', topic:'pools', kind:'theory', marks:8, source:'Predicted',
  q:`Explain the Executor framework: the roles of Executor, ExecutorService, ThreadPoolExecutor and Executors. Explain shutdown(), shutdownNow() and awaitTermination(), and execute() vs submit().`,
  answer:`<ul><li><b>Executor</b>: interface with execute(Runnable); decouples task submission from execution.</li><li><b>ExecutorService</b>: extends Executor; adds submit() returning Future, invokeAll/invokeAny, and lifecycle methods.</li><li><b>ThreadPoolExecutor</b>: the configurable implementation (core/max size, queue, keepAlive, factory, rejection).</li><li><b>Executors</b>: utility class with factory methods (newFixedThreadPool, newCachedThreadPool, newSingleThreadExecutor, newScheduledThreadPool, newVirtualThreadPerTaskExecutor).</li><li>shutdown(): stop accepting new tasks; previously submitted tasks complete; returns immediately. shutdownNow(): interrupts running tasks and returns the list of queued tasks never started. awaitTermination(t, unit): blocks until terminated or timeout, returns boolean. Without shutdown the JVM does not exit.</li><li>execute(): Runnable only, no return, exceptions go to the thread. submit(): Runnable or Callable, returns Future, exceptions captured and rethrown by get() as ExecutionException.</li></ul>`,
  points:['Executor','ExecutorService','ThreadPoolExecutor','Executors factory','shutdown','shutdownNow','awaitTermination / JVM exit','execute vs submit']}
);
