/* Lesson intros (the problem first) + definitions the learner writes in their own words.
   defs: [term, model definition, keywords]  – each keyword may list alternatives with |  */
window.CP = window.CP || {};

CP.intro = {
  java0:{ why:'Every concurrency program is built from ordinary Java: classes, objects shared by reference, interfaces such as Runnable, lambdas, collections and try/finally. If any of these feel shaky, the later lessons will feel like magic. This lesson makes them solid.', learn:['Classes, objects and references','Interfaces, anonymous classes and lambdas','Generics and collections','Exceptions and finally','static and final'], needs:[] },
  basics:{ why:'Your laptop plays music, downloads a file and runs your IDE at the same time. How can one computer do many things at once, and what is a “thread”? Before writing any concurrent code we need the vocabulary.', learn:['Sequential vs concurrent vs parallel','Process vs thread','Time slicing, context switching and the scheduler'], needs:['java0'] },
  create:{ why:'A normal Java program does one thing after another on one thread (main). To do two things at once we must create more threads. Java gives several ways to do this, and one very common beginner mistake.', learn:['Five ways to create a thread','start() vs run()','join(), sleep(), names, interrupt()'], needs:['basics'] },
  race:{ why:'As soon as two threads share an object, they can trip over each other. A bank balance can lose money even though every line of code is “correct”. This lesson shows exactly why, and the basic idea of the cure.', learn:['Race conditions and lost updates','Critical section and mutual exclusion','A first fix with synchronized'], needs:['create'] },
  sched:{ why:'When many threads are runnable, who runs first? Can we make one more important? What happens to background threads when the program ends? These are scheduler and thread-type questions.', learn:['Thread priority and preemption','Daemon vs user threads','Thread groups'], needs:['create'] },
  lifecycle:{ why:'A thread is not just “running” or “finished”. It can be waiting for a lock, waiting for a signal or sleeping. Knowing the exact state helps you understand – and explain in an exam – what each method does.', learn:['The six states of Thread.State','Which method moves a thread into each state','How it leaves each state'], needs:['create'] },
  sync:{ why:'We saw that shared data needs protection. synchronized is Java’s built-in lock. Using it correctly – and knowing what it really guarantees – is the foundation for everything after it.', learn:['Four forms of synchronized','What a monitor is','Reentrancy, visibility and volatile'], needs:['race'] },
  waitnotify:{ why:'Locks stop threads clashing, but sometimes a thread must wait for another one: a consumer cannot take from an empty buffer. We need a way to sleep until something changes, and to wake others up.', learn:['wait(), notify(), notifyAll()','Why the while loop','Single-slot and multi-slot producer–consumer'], needs:['sync','lifecycle'] },
  locks:{ why:'wait/notify works but is easy to get wrong, and it has only one “waiting room”. Java’s concurrency library offers ready-made BlockingQueues and a more flexible ReentrantLock with separate waiting rooms.', learn:['BlockingQueue put/take','ReentrantLock, tryLock, fairness','Condition await/signal'], needs:['waitnotify'] },
  rw:{ why:'One lock for everybody is wasteful when most threads only read. Readers do not disturb each other – only writers need to be alone. How do we allow many readers but only one writer?', learn:['The readers–writers problem','Starvation of readers or writers','ReentrantReadWriteLock'], needs:['locks'] },
  sem:{ why:'Sometimes the rule is not “one at a time” but “at most N at a time”: 5 hospital beds, 3 worker threads, 10 database connections. A semaphore is a counter of permits that enforces exactly that.', learn:['P/V – acquire/release','Binary vs counting vs mutex, fairness','Two- and three-semaphore buffers'], needs:['waitnotify'] },
  hazards:{ why:'Locks fix race conditions but create new problems: threads that wait for each other forever, or one thread that never gets a turn. You must be able to recognise and prevent them.', learn:['Deadlock and the four conditions','Starvation and livelock','Prevention techniques'], needs:['sync','sem'] },
  pools:{ why:'Creating a brand-new thread for every task is slow and can crash a server with thousands of requests. Thread pools reuse a few threads for many tasks.', learn:['Why thread-per-task fails (with numbers)','Executor, ExecutorService, Executors','Built-in pools and shutdown'], needs:['create','locks'] },
  custompool:{ why:'The ready-made pools hide dangerous defaults such as unbounded queues. ThreadPoolExecutor lets you control the number of threads, the queue size and what happens when the pool is overloaded.', learn:['The constructor parameters','The four-step task flow','Rejection policies'], needs:['pools'] },
  callable:{ why:'Runnable tasks cannot return a result or throw checked exceptions. Real tasks – calculate a bill, fetch a price – need to give an answer back.', learn:['Callable vs Runnable','Future and its methods','invokeAll vs invokeAny'], needs:['pools'] },
  virtual:{ why:'Platform threads are expensive, so a server can only have a few thousand. Most of the time they just wait for networks or databases. Java 21 virtual threads let you have millions of cheap threads that step aside while waiting.', learn:['Platform vs virtual threads','Carriers, mounting, unmounting, pinning','Five ways to create them'], needs:['pools'] },
  coord:{ why:'Some problems are about timing a group: start only when all three checks finish, let racers wait for each other every lap, run a project in phases, or swap data between two threads.', learn:['CountDownLatch','CyclicBarrier and Phaser','Exchanger'], needs:['waitnotify','pools'] },
  atomic:{ why:'Using a whole lock just to add 1 to a counter is heavy. Atomic variables do single-variable updates safely without locking.', learn:['Compare-and-swap','AtomicInteger methods','AtomicBoolean and AtomicReference'], needs:['race','sync'] },
  collections:{ why:'ArrayList and HashMap break when several threads change them. Java has collections designed for concurrent use, each with a different trade-off.', learn:['Why normal collections fail','ConcurrentHashMap, CopyOnWriteArrayList','Blocking and non-blocking queues'], needs:['atomic','locks'] }
};

CP.defs = {
 java0:[
  ['Class','A blueprint that defines the fields (data) and methods (behaviour) that its objects will have.',['blueprint|template','field|data','method|behaviour|behavior']],
  ['Object','An instance of a class created with new; it lives on the heap and has its own copy of the instance fields.',['instance','new','heap|memory']],
  ['Reference','A value stored in a variable that points to an object on the heap; copying it does not copy the object, so two references can share one object.',['point|address','object','same|share|shared']],
  ['Interface','A type that lists methods a class promises to implement; a class can implement many interfaces.',['method','implement','many|multiple']],
  ['Lambda expression','A short way to write an implementation of a functional interface (one abstract method), written (parameters) -> body.',['functional interface|one abstract method|single method','->|arrow']],
  ['Checked exception','An exception that the compiler forces you to either catch with try/catch or declare with throws, e.g. InterruptedException.',['compile','catch','throws|declare']],
  ['finally block','A block after try/catch that always runs whether or not an exception was thrown; used for cleanup such as releasing locks.',['always','exception','cleanup|release|unlock']],
  ['static field','A field that belongs to the class, so there is one shared copy for all objects.',['class','one|single','shared|all objects']]
 ],
 basics:[
  ['Sequential execution','Tasks run one after another; each must finish before the next starts.',['one after another|in order|one at a time','finish|complete']],
  ['Concurrency','Multiple tasks are in progress over the same period of time, possibly by interleaving on a single core.',['multiple|several|many','same time|same period|overlapping','interleav|switch']],
  ['Parallelism','Multiple tasks execute at exactly the same instant on different processor cores.',['same instant|simultaneous|same time','core|processor|cpu']],
  ['Process','A program in execution with its own private memory (address space); heavyweight to create and switch.',['program','execution|running','own memory|address space|private memory']],
  ['Thread','The smallest unit of execution inside a process; threads share the process memory (heap) but each has its own stack.',['unit of execution|path of execution|execution','process','share']],
  ['Context switch','Saving the state of the running thread and loading the state of another so it can run; pure overhead.',['save|saving','state','another|next','overhead']],
  ['Sub-process','A process created by a parent process; it runs concurrently with its own separate memory.',['parent|created by','process','own memory|separate']],
  ['Thread scheduler','The part of the JVM/OS that decides which runnable thread gets the CPU and for how long; its order is unpredictable.',['decide|chooses','cpu|run','unpredictable|non-deterministic|order']]
 ],
 create:[
  ['Runnable','A functional interface with a single void run() method that describes a task a thread can execute.',['interface','run','task']],
  ['start()','Creates a new thread of execution and makes the JVM call run() on it concurrently; can only be called once per thread.',['new thread','run','concurrent|parallel|at the same time','once']],
  ['run() called directly','Executes the task as an ordinary method call on the current thread, so no new thread is created and nothing runs concurrently.',['current thread|same thread|main','no new thread|not create','ordinary|normal method|sequential']],
  ['join()','Makes the calling thread wait until the target thread has terminated.',['wait','calling|caller|current','terminat|finish|die']],
  ['sleep()','A static method that pauses the current thread for a given time without releasing any locks it holds.',['pause','time|millisecond','not release|keeps|without releasing']],
  ['interrupt()','Sets a thread’s interrupt flag to request it to stop; if it is sleeping or waiting it wakes with InterruptedException.',['flag','request|ask|polite','InterruptedException']]
 ],
 race:[
  ['Shared resource','Data or a device (a field, object, file) that more than one thread can access.',['more than one|multiple|several','thread','access']],
  ['Race condition','When threads access shared data without synchronization and the result depends on the unpredictable timing of their execution.',['shared','without synchron|unsynchron|not synchron','timing|order|interleav|unpredictable']],
  ['Interference','When the operations of concurrent threads on shared data interleave so that one thread’s update overwrites or is lost because of another’s.',['interleav','overwrite|lost|lose|corrupt','shared']],
  ['Critical section','The part of a program that accesses a shared resource and must not be executed by more than one thread at a time.',['shared','one thread|single thread','at a time|simultaneous']],
  ['Mutual exclusion','The guarantee that only one thread at a time can execute a critical section.',['only one|one thread','critical section|at a time']],
  ['Atomic operation','An operation that completes as a single indivisible step; no other thread can see it half-done.',['indivisible|single step|all or nothing','half|partial|interrupted|in between']],
  ['Thread-safe','A class or method that behaves correctly when used by multiple threads at the same time.',['correct','multiple threads|many threads|concurrent']]
 ],
 sched:[
  ['Thread priority','An integer from 1 to 10 (default 5) that hints to the scheduler how important a thread is; it does not guarantee order.',['1','10','hint|suggest','no guarantee|not guarantee|not guaranteed']],
  ['Preemptive scheduling','The scheduler can stop a running thread at any time to give the CPU to another thread, e.g. one with higher priority.',['stop|suspend|interrupt','running','another|higher']],
  ['Round robin','Threads of equal priority each get a time slice of the CPU in turn.',['equal|same','time slice|quantum','turn']],
  ['Daemon thread','A low-priority background service thread; the JVM exits when only daemon threads remain, without waiting for them.',['background','jvm','exit|terminat','not wait|without waiting']],
  ['User thread','A normal (non-daemon) thread; the JVM keeps running until all user threads have finished.',['non-daemon|normal','jvm','finish|wait']],
  ['Thread group','An object that groups related threads so they can be managed together, e.g. interrupted or counted at once.',['group','manage|control','together|collective|at once']]
 ],
 lifecycle:[
  ['NEW','The thread object has been created but start() has not been called.',['created','start']],
  ['RUNNABLE','The thread is ready to run or is running on the CPU.',['ready','running|run']],
  ['BLOCKED','The thread is waiting to acquire a monitor lock held by another thread (to enter synchronized).',['lock|monitor','another thread|held','synchronized|enter']],
  ['WAITING','The thread waits indefinitely for another thread to act, e.g. after wait() or join() with no timeout.',['indefinite|forever|no timeout|no time limit','wait()|join()|wait|join']],
  ['TIMED_WAITING','The thread waits for a limited time, e.g. sleep(ms), wait(ms) or join(ms).',['time|timeout|limited','sleep']],
  ['TERMINATED','run() has finished (normally or by an exception); the thread cannot be started again.',['finish|complete|ended','cannot|not be restarted|again']]
 ],
 sync:[
  ['synchronized','A keyword that makes a thread acquire an object’s intrinsic lock before running a method or block, giving mutual exclusion and visibility.',['lock|monitor','one thread|mutual exclusion','visib|memory']],
  ['Intrinsic lock','The built-in lock (monitor) that every Java object has, used by synchronized.',['every object|each object','built-in|intrinsic|monitor']],
  ['Monitor','A construct that encapsulates shared data and its operations so only one thread is active inside at a time, with wait/notify for condition synchronization.',['shared data|data','one thread|mutual exclusion','wait|condition']],
  ['Reentrancy','A thread that already holds a lock can acquire the same lock again without blocking itself.',['already|same thread','again|re-acquire|reacquire','not block|without blocking|deadlock']],
  ['Memory visibility','The guarantee that a change made by one thread can be seen by other threads, instead of a stale cached value.',['seen|see|visible','other thread','stale|cache|latest']],
  ['volatile','A field modifier that makes every read and write go to main memory so all threads see the latest value; it does not give mutual exclusion or atomic ++.',['main memory|latest|visib','not atomic|no mutual exclusion|not mutual|does not']],
  ['Happens-before','A rule that guarantees the effects of one action are visible to another, e.g. everything before an unlock is visible after a later lock of the same lock.',['visible','unlock|release','lock|acquire']]
 ],
 waitnotify:[
  ['Producer–consumer problem','Producers put items into a shared bounded buffer and consumers take them out; producers must wait when it is full and consumers when it is empty, with only one thread changing it at a time.',['producer','consumer','buffer','full','empty']],
  ['wait()','Called inside synchronized; the thread releases the object’s lock and waits until another thread calls notify/notifyAll on the same object.',['release','lock','notify','synchronized']],
  ['notify()','Wakes up one arbitrary thread waiting on the same object; the lock is released only when the notifier leaves the synchronized block.',['one','arbitrary|random|any','waiting']],
  ['notifyAll()','Wakes up all threads waiting on the same object; they compete for the lock and re-check their condition.',['all','waiting','compete|re-check|recheck']],
  ['Spurious wakeup','A waiting thread waking up without being notified, which is why conditions are checked in a while loop.',['without|no notify|not notified','while']],
  ['IllegalMonitorStateException','Thrown when wait/notify/notifyAll is called by a thread that does not hold the object’s lock.',['wait|notify','not hold|without|does not own|not own','lock|monitor']]
 ],
 locks:[
  ['BlockingQueue','A thread-safe queue whose put() blocks when full and take() blocks when empty, handling waiting internally.',['thread-safe|thread safe','put','take','block']],
  ['ReentrantLock','An explicit lock with lock() and unlock() (in finally), supporting tryLock, timeouts, interruptible waiting, fairness and multiple Conditions.',['explicit|manual','unlock','finally','trylock|fair|condition']],
  ['Condition','A wait set created from a Lock with newCondition(); threads await() on it and are woken with signal()/signalAll().',['newcondition|lock','await','signal']],
  ['tryLock()','Tries to acquire the lock without waiting and returns true or false immediately (or waits up to a timeout).',['without waiting|immediately|non-blocking','true|false|boolean']],
  ['Fair lock','A lock that grants access to the longest-waiting thread first (FIFO), preventing starvation at some cost to throughput.',['longest|fifo|order','starvation','slower|throughput|performance']]
 ],
 rw:[
  ['Readers–writers problem','Many readers may read shared data at the same time, but a writer needs exclusive access with no readers and no other writers.',['readers','same time|concurrent|simultaneous','writer','exclusive']],
  ['Read lock','A shared lock that many threads can hold together as long as no thread holds the write lock.',['shared|many','no writer|write lock']],
  ['Write lock','An exclusive lock that can be held by one thread only when no read or write locks are held.',['exclusive|one thread|only one','no read|no readers|no other']],
  ['Reader preference (first RW problem)','Readers never wait unless a writer is already writing, so a stream of readers can starve writers.',['reader','starv','writer']],
  ['Writer preference (second RW problem)','Once a writer is waiting no new readers may start, so readers can starve.',['writer','waiting','reader','starv']]
 ],
 sem:[
  ['Semaphore','A synchronization primitive (Dijkstra) holding a non-negative counter of permits that controls how many threads can access a resource.',['counter|count','permit','access|resource']],
  ['acquire() / P','Takes a permit: if the count is above zero it decrements it, otherwise the thread blocks until a permit is released.',['decrement|take|reduce','block|wait','zero|0|no permit']],
  ['release() / V','Returns a permit: increments the count and wakes one waiting thread.',['increment|return|add','wake|signal']],
  ['Counting semaphore','A semaphore with N permits that limits access to a pool of N identical resources.',['n|many|multiple','pool|resources|limit']],
  ['Binary semaphore','A semaphore with one permit (0 or 1), used for mutual exclusion or signalling; any thread may release it.',['one|1|0 or 1','mutual exclusion|signal','any thread|no owner']],
  ['Fair semaphore','A semaphore created with true that gives permits in FIFO order, preventing starvation but reducing throughput.',['fifo|order','starvation','true']],
  ['tryAcquire()','Attempts to take a permit without blocking and returns true or false (optionally waiting up to a timeout).',['without blocking|immediately|non-blocking','true|false|boolean']]
 ],
 hazards:[
  ['Deadlock','Two or more threads are blocked forever, each waiting for a resource held by another.',['blocked|stuck','forever|never','held|holding|another']],
  ['Coffman conditions','The four conditions needed for deadlock: mutual exclusion, hold and wait, no preemption and circular wait.',['mutual exclusion','hold and wait','preemption','circular']],
  ['Starvation','A thread is ready but is repeatedly denied the resource or CPU because others are favoured.',['denied|never gets|repeatedly','others|favour|favor|priority|unfair']],
  ['Livelock','Threads keep changing state in response to each other but make no progress.',['respond|react|changing','no progress|not progress']],
  ['Lock ordering','A deadlock prevention rule: every thread acquires locks in the same global order, so no circular wait can form.',['same order|global order|order','circular']]
 ],
 pools:[
  ['Thread pool','A set of pre-created worker threads that are reused to execute many tasks taken from a queue.',['reuse|reused','worker|threads','queue|tasks']],
  ['Executor','The simplest interface for running tasks, with execute(Runnable), separating task submission from how it runs.',['interface','execute','submission|separat|decouple']],
  ['ExecutorService','An Executor that adds lifecycle management (shutdown) and result handling (submit returning Future, invokeAll/invokeAny).',['shutdown','submit|future','executor']],
  ['Executors','A utility class with factory methods such as newFixedThreadPool and newCachedThreadPool.',['factory|utility|class','newfixedthreadpool|newcachedthreadpool']],
  ['shutdown()','Stops the pool accepting new tasks but lets already submitted tasks finish.',['no new|stop accepting|not accept','finish|complete']],
  ['shutdownNow()','Tries to stop all running tasks by interrupting them and returns the list of tasks that never started.',['interrupt','list|return','never started|not started|waiting']]
 ],
 custompool:[
  ['corePoolSize','The number of threads the pool keeps alive even when idle.',['threads','keep|kept|alive','idle']],
  ['maximumPoolSize','The largest number of threads the pool may create, used only when the queue is full.',['largest|maximum|upper','queue is full|queue full']],
  ['keepAliveTime','How long extra threads above the core size may stay idle before they are terminated.',['idle','extra|above core|non-core','terminat|removed|die']],
  ['Rejection policy','What the pool does with a new task when the queue is full and the maximum threads are busy: Abort, CallerRuns, Discard or DiscardOldest.',['full','maximum|max','abort|callerruns|discard']],
  ['CallerRunsPolicy','A rejection policy where the thread that submitted the task runs it itself, slowing down submission (backpressure).',['submit|caller|calling','run','slow|backpressure']]
 ],
 callable:[
  ['Callable','A functional interface whose call() method returns a result and may throw checked exceptions.',['call','return|result','exception']],
  ['Future','An object representing the result of an asynchronous task; get() waits for the result, and it can be checked or cancelled.',['result','get','wait|block','cancel|isdone']],
  ['invokeAll()','Runs a collection of Callables and waits until all finish, returning a list of Futures.',['all','list','future']],
  ['invokeAny()','Runs a collection of Callables and returns the result of the first one that completes successfully, cancelling the rest.',['first','success','cancel']],
  ['ExecutionException','The exception thrown by Future.get() when the task itself threw an exception; the original is its cause.',['get','task|call','cause|wrap']]
 ],
 virtual:[
  ['Platform thread','A thread that wraps one operating-system thread for its whole life; it is heavy (about 1 MB stack) and limited in number.',['operating system|os','one|1:1','heavy|expensive|1 mb']],
  ['Virtual thread','A lightweight thread managed by the JVM (Java 21) that runs on a small set of carrier platform threads, so millions can exist.',['lightweight|cheap','jvm','carrier']],
  ['Carrier thread','A platform thread that a virtual thread is mounted on while it runs.',['platform','mount|runs']],
  ['Unmounting','When a virtual thread blocks (e.g. on I/O) it is detached from its carrier, which becomes free to run another virtual thread.',['block|i/o|io|wait','detach|unmount|leave|free','another']],
  ['Pinning','When a virtual thread cannot unmount while blocked, e.g. inside synchronized in Java 21, so it holds its carrier.',['cannot unmount|can not unmount|stays|holds','synchronized','carrier']]
 ],
 coord:[
  ['CountDownLatch','A one-shot synchronizer: threads call countDown() and waiting threads continue when await() sees the count reach zero.',['countdown','await','zero|0','one-shot|not reusable|once']],
  ['CyclicBarrier','A reusable meeting point where a fixed number of threads wait for each other with await() before all continue together.',['reusable|cyclic','fixed|number','wait for each other|each other|all']],
  ['Barrier action','A Runnable given to a CyclicBarrier that runs once each time all parties arrive, executed by the last arriving thread.',['runnable|action','all|every time|each time','last']],
  ['Phaser','A reusable multi-phase barrier whose number of parties can change at runtime (register, arriveAndDeregister).',['phase','register|dynamic|change','reusable|multiple']],
  ['Exchanger','A synchronization point where two threads swap objects using exchange().',['two','swap|exchange']],
  ['BrokenBarrierException','Thrown to threads waiting at a CyclicBarrier when another party is interrupted or times out, so nobody waits forever.',['interrupt|timeout|time out','other|another','barrier']]
 ],
 atomic:[
  ['Atomic variable','A class such as AtomicInteger that performs single-variable updates atomically without explicit locks.',['without lock|lock-free|no lock','single|one variable','atomic']],
  ['Compare-and-swap (CAS)','Atomically sets a variable to a new value only if it still equals an expected value; otherwise it fails and the thread retries.',['expected','new value|update','retry|fail']],
  ['incrementAndGet()','Adds one and returns the new value (like ++x).',['new','++x|add one|increment']],
  ['getAndIncrement()','Returns the old value then adds one (like x++).',['old|previous','x++|then']],
  ['Lock-free','Progress without blocking: threads never wait for a lock, they retry, so deadlock is impossible.',['without blocking|no blocking|never block|not block','retry|deadlock']]
 ],
 collections:[
  ['ConcurrentHashMap','A thread-safe map with lock-free reads and fine-grained (per-bucket) locking for writes, offering atomic methods like merge and compute; no null keys or values.',['thread-safe|thread safe','bucket|fine-grained|segment','merge|compute|putifabsent|atomic','null']],
  ['CopyOnWriteArrayList','A thread-safe list that copies the whole array on every write, so reads need no locks and iterators work on a snapshot.',['copy|copies','write','snapshot|read']],
  ['ArrayBlockingQueue','A bounded FIFO blocking queue backed by an array and one ReentrantLock with notFull and notEmpty conditions.',['bounded|fixed','array','lock|condition']],
  ['ConcurrentLinkedQueue','An unbounded, non-blocking, lock-free queue using CAS; poll() returns null when empty.',['unbounded','non-blocking|lock-free','cas|null']],
  ['ConcurrentModificationException','Thrown when a normal collection is modified while it is being iterated.',['modif','iterat']]
 ]
};

/* flashcards are generated from the definitions */
CP.cards = [];
Object.keys(CP.defs).forEach(t => CP.defs[t].forEach(d => CP.cards.push([t, d[0], d[1]])));
