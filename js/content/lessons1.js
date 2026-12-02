/* Lessons 1–6 : Weeks 1–3 foundations
   Inline [[code]] renders as escaped <code>. Code blocks are plain text. */
window.CP = window.CP || {};
CP.lessons = CP.lessons || [];

CP.lessons.push({
  id: 'basics', week: 'Week 1', mins: 20,
  title: 'Concurrency, processes and threads',
  summary: 'Sequential vs concurrent vs parallel, process vs thread, time slicing and context switching.',
  oneThing: 'A process is a running program with its own memory. A thread is a lightweight path of execution inside a process that shares the process memory. Concurrency = dealing with many tasks by interleaving; parallelism = truly running at the same instant on multiple cores.',
  blocks: [
    {t:'analogy', html:`<b>The shopping trip.</b> Going to three separate shops in three towns (one for sarees, one for jewellery, one for shoes) is like running three <b>processes</b>: each shop has its own building, staff and stock, and travelling between them is expensive. Going to <b>one mall</b> with all three shops inside is like <b>threads</b>: they share one building (memory), so moving between them is cheap. That is why threads are called <i>lightweight</i>.`},
    {t:'h', text:'Sequential, concurrent, parallel'},
    {t:'table', head:['Term','What it means','Picture it as'], rows:[
      ['Sequential','One task at a time, start to finish, in order. A single thread.','One cashier serving one queue.'],
      ['Concurrent','Several tasks are <b>in progress</b> during the same period. On one core the CPU switches quickly between them (interleaving), so they <i>look</i> simultaneous.','One cashier serving two queues, alternating customers.'],
      ['Parallel','Several tasks literally execute <b>at the same instant</b> on different CPU cores. Parallelism is one way of achieving concurrency.','Two cashiers, two queues.']
    ]},
    {t:'p', html:`The lecture calls single-core interleaving “fake concurrency” and multi-core execution “true concurrency”. A better phrase for the exam: <b>concurrency through interleaving</b> vs <b>parallel execution</b>.`},
    {t:'h', text:'Process vs thread'},
    {t:'table', head:['','Process','Thread'], rows:[
      ['Definition','A program in execution.','The smallest unit of execution inside a process.'],
      ['Memory','Own private address space (code, heap, data).','Shares the heap and code of its process; has its <b>own stack and program counter</b>.'],
      ['Cost','Heavyweight: expensive to create and to switch between.','Lightweight: cheap to create and switch.'],
      ['Communication','Needs inter-process communication (pipes, sockets, files).','Talks through shared memory (fields/objects) – fast but needs synchronization.'],
      ['Failure','A crash usually affects only that process.','A badly behaving thread can corrupt data used by the whole process.']
    ]},
    {t:'h', text:'Sub-process'},
    {t:'p', html:`A <b>sub-process</b> (child process) is a process created by another (parent) process, e.g. with [[ProcessBuilder]] / [[Runtime.exec()]] in Java or [[fork()]] in an OS. It runs concurrently with its parent but has its <b>own separate memory</b>, so data must be passed explicitly. In modelling languages (like FSP, used in older versions of this module) a sub-process is a smaller process definition that is composed with others to build a larger concurrent system.`},
    {t:'h', text:'Time slicing and context switching'},
    {t:'list', items:[
      '<b>Time slicing</b> – the scheduler gives each runnable thread a small slice of CPU time (a <i>quantum</i>) in turn.',
      '<b>Context switch</b> – saving the state (registers, program counter, stack pointer) of the running thread and loading the state of the next one. It is pure overhead: no useful work is done during the switch.',
      'Switching between <b>threads</b> is cheaper than between <b>processes</b> because threads share the same address space.',
      'The <b>thread scheduler</b> (JVM + OS) decides who runs next. You cannot control or predict the order – this is called <b>non-deterministic</b> execution.'
    ]},
    {t:'h', text:'Why bother with concurrency?'},
    {t:'list', items:[
      '<b>Responsiveness</b> – a UI stays responsive while work happens in the background.',
      '<b>Throughput / performance</b> – use all CPU cores; do useful work while another task waits for I/O.',
      '<b>Modelling the real world</b> – many independent activities (customers, sensors, requests).',
      'Cost: shared data creates <b>race conditions, deadlock, starvation</b> – the rest of this module is about controlling those.'
    ]},
    {t:'code', title:'Every Java program already has a thread', code:`public class Main {
    public static void main(String[] args) {
        // The JVM starts main() on a thread called "main"
        System.out.println(Thread.currentThread().getName()); // prints: main
    }
}`},
    {t:'exam', title:'Exam-ready points', items:[
      'Concurrency: multiple tasks make progress over the same time period by interleaving; parallelism: tasks run simultaneously on multiple cores.',
      'Process = program in execution with its own address space; heavyweight; IPC needed.',
      'Thread = lightweight unit of execution within a process; shares heap/code; own stack + PC.',
      'Context switching saves/restores thread state; cheaper for threads than processes.',
      'Execution order is decided by the scheduler, so it is non-deterministic.'
    ]},
    {t:'trap', items:[
      'Concurrency is <b>not</b> the same as parallelism – you can have concurrency on a single core.',
      'Threads do not share their <b>stacks</b> (local variables are private to each thread). They share <b>objects on the heap</b>.'
    ]}
  ],
  quiz: [
    {q:'Two threads run on a single-core CPU. Which word best describes this?', opts:['Parallelism','Concurrency through interleaving','Multiprocessing','Deadlock'], a:1, why:'One core can only execute one instruction stream at a time; the scheduler switches between threads, so they are concurrent but not parallel.'},
    {q:'Which of these is NOT shared by threads in the same process?', opts:['Heap objects','Static fields','The call stack (local variables)','The program code'], a:2, why:'Each thread has its own stack and program counter. Everything on the heap (objects, static fields) is shared.'},
    {q:'Why is switching between threads cheaper than switching between processes?', opts:['Threads have higher priority','Threads share the same address space, so less state must be swapped','Threads never get context switched','The JVM disables the scheduler for threads'], a:1, why:'A process switch also changes the memory map; a thread switch inside one process does not.'}
  ]
});

CP.lessons.push({
  id: 'create', week: 'Week 1', mins: 35,
  title: 'Creating and starting threads',
  summary: 'The five ways to create a thread, start() vs run(), join(), sleep(), names, interrupt().',
  oneThing: 'Put the work in run(), but always call start(). start() creates a new thread which then calls run(); calling run() directly just runs the code on the current thread like any normal method.',
  blocks: [
    {t:'analogy', html:`<b>The restaurant.</b> The <i>recipe</i> is the task (the [[run()]] method). The <i>cook</i> is the thread. Writing a recipe does not cook anything. Calling [[run()]] yourself is like the manager reading the recipe and cooking it personally – no new cook was hired. Calling [[start()]] hires a new cook who follows the recipe while the manager keeps doing other things.`},
    {t:'h', text:'Way 1 – extend Thread'},
    {t:'code', title:'Extending the Thread class', code:`class NumberThread extends Thread {
    public NumberThread(String name) {
        super(name);                      // give the thread a name
    }
    @Override
    public void run() {                   // the body of the thread
        for (int i = 1; i <= 5; i++) {
            System.out.println(getName() + " - " + i);
        }
    }
}

// in main
NumberThread t1 = new NumberThread("Worker-1");
t1.start();                               // NEW -> RUNNABLE`},
    {t:'h', text:'Way 2 – implement Runnable (preferred)'},
    {t:'code', title:'Implementing Runnable', code:`class NumberTask implements Runnable {
    @Override
    public void run() {
        System.out.println(Thread.currentThread().getName() + " is running");
    }
}

// in main: the task is passed to a Thread object
Thread t2 = new Thread(new NumberTask(), "Worker-2");
t2.start();`},
    {t:'h', text:'Way 3 – lambda expression (Java 8+)'},
    {t:'code', title:'Runnable as a lambda', code:`Thread t3 = new Thread(() -> {
    System.out.println(Thread.currentThread().getName() + " is running");
}, "Worker-3");
t3.start();`},
    {t:'h', text:'Way 4 – anonymous class'},
    {t:'code', title:'Anonymous Thread subclass and anonymous Runnable', code:`// anonymous subclass of Thread
Thread t4 = new Thread("Worker-4") {
    @Override
    public void run() {
        System.out.println(getName() + " running");
    }
};

// anonymous implementation of Runnable
Thread t5 = new Thread(new Runnable() {
    @Override
    public void run() {
        System.out.println(Thread.currentThread().getName() + " running");
    }
}, "Worker-5");

t4.start();
t5.start();`},
    {t:'h', text:'Way 5 – Callable (returns a value)'},
    {t:'code', title:'Callable needs an ExecutorService (or FutureTask)', code:`import java.util.concurrent.*;

Callable<Integer> sumTask = () -> {
    int sum = 0;
    for (int i = 1; i <= 100; i++) sum += i;
    return sum;                                // Callable can return a result
};

ExecutorService pool = Executors.newSingleThreadExecutor();
Future<Integer> future = pool.submit(sumTask);
System.out.println("Sum = " + future.get());   // blocks until ready -> 5050
pool.shutdown();`},
    {t:'p', html:`Callable is covered in depth in the Week 8 lesson. In the exam, when asked for “approaches to create threads”, list all of them and give a code fragment for each.`},
    {t:'h', text:'Runnable or extend Thread – which and when?'},
    {t:'table', head:['Choose Runnable when…','Extending Thread is acceptable when…'], rows:[
      ['Your class already extends another class (Java has <b>no multiple inheritance</b> of classes).','The class is a simple, self-contained thread and will never need another superclass.'],
      ['You want to separate the <b>task</b> (what to do) from the <b>thread</b> (how it runs).','You need to override other Thread methods (rare).'],
      ['The same task object should be shared by several threads, or submitted to an <b>ExecutorService</b>.','Quick demos.'],
    ]},
    {t:'h', text:'start() vs run()'},
    {t:'table', head:['','start()','run()'], rows:[
      ['New thread created?','Yes – JVM creates a new call stack.','No – executes on the calling thread (e.g. main).'],
      ['Concurrent?','Yes – returns immediately, run() executes concurrently.','No – the caller waits until run() returns (sequential).'],
      ['State change','NEW → RUNNABLE','None'],
      ['Call twice?','[[IllegalThreadStateException]]','Allowed – it is just a method.']
    ]},
    {t:'code', title:'Mock exam question: manager.run(); worker_1.run(); worker_2.run();', code:`// WRONG: all three bodies run one after another on the main thread
manager.run();
worker_1.run();
worker_2.run();

// CORRECT: three new threads run concurrently
manager.start();
worker_1.start();
worker_2.start();

// optional: make main wait for all three to finish
manager.join();
worker_1.join();
worker_2.join();`},
    {t:'h', text:'Useful Thread methods'},
    {t:'table', head:['Method','What it does'], rows:[
      ['[[Thread.currentThread()]]','Returns the thread that is executing this line.'],
      ['[[getName() / setName()]]','Default names are Thread-0, Thread-1… Pass a name to the constructor to change it.'],
      ['[[Thread.sleep(ms)]]','Pauses the current thread (TIMED_WAITING). <b>Does not release locks.</b> Throws InterruptedException.'],
      ['[[t.join()]]','The calling thread waits until [[t]] terminates. [[join(ms)]] waits at most ms.'],
      ['[[t.isAlive()]]','true after start() and before termination.'],
      ['[[t.interrupt()]]','Politely asks a thread to stop: sets its interrupt flag; if it is sleeping/waiting/joining it wakes up with InterruptedException.'],
      ['[[Thread.yield()]]','Hint that the current thread is willing to give up the CPU. No guarantee.'],
      ['[[getState()]]','Returns NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING or TERMINATED.']
    ]},
    {t:'code', title:'Handling InterruptedException properly', code:`try {
    Thread.sleep(500);
} catch (InterruptedException e) {
    // the flag is cleared when this exception is thrown,
    // so restore it so callers can see the thread was interrupted
    Thread.currentThread().interrupt();
}`},
    {t:'exam', title:'Exam-ready points', items:[
      'Five ways: extend Thread, implement Runnable, lambda, anonymous class, Callable (with ExecutorService/Future).',
      'Runnable preferred: no multiple inheritance in Java; separates task from thread; reusable with executors.',
      'start() creates a new thread and invokes run() on it; run() alone executes on the current thread – no concurrency.',
      'Calling start() twice throws IllegalThreadStateException.',
      'join() makes the caller wait for another thread to finish; sleep() pauses without releasing locks.',
      'Execution order of started threads is decided by the scheduler (unpredictable).'
    ]},
    {t:'trap', items:[
      'Formative answer mistakes to avoid: [[new Thread()]] instead of [[new NumberThread()]] (creates an empty thread that does nothing); [[Thread.currentThread.getName()]] – missing [[()]] after currentThread; constructor name different from class name; [[public void static main]] – must be [[public static void main]].',
      'Without [[join()]], main may print “finished” before the worker threads have done anything.',
      'Declaring [[run() throws InterruptedException]] is not allowed – Runnable.run() cannot throw checked exceptions. Catch them inside run().'
    ]}
  ],
  quiz: [
    {q:'What does this print?  Thread t = new Thread(() -> System.out.print(Thread.currentThread().getName()), "W"); t.run();', opts:['W','main','Thread-0','Nothing'], a:1, why:'run() was called directly, so the lambda executes on the main thread. No new thread was started.'},
    {q:'A thread has finished. You call t.start() again. What happens?', opts:['It runs again','Nothing','IllegalThreadStateException','InterruptedException'], a:2, why:'A thread can only be started once. A TERMINATED thread cannot be restarted.'},
    {q:'Your class Printer already extends Device. How do you make it a thread task?', opts:['extends Thread','implements Runnable','extends Runnable','You cannot'], a:1, why:'Java does not allow extending two classes, but a class can implement any number of interfaces.'},
    {q:'Which creation approach can return a result to the caller?', opts:['Runnable','Thread subclass','Callable','Anonymous Runnable'], a:2, why:'Callable<V>.call() returns V and may throw checked exceptions; the result is collected through a Future.'},
    {q:'Does Thread.sleep() release a lock the thread is holding?', opts:['Yes','No'], a:1, why:'sleep keeps every lock. wait() is the method that releases the monitor lock.'}
  ]
});

CP.lessons.push({
  id: 'race', week: 'Week 1–2', mins: 25,
  title: 'Race conditions, interference and the critical section',
  summary: 'Why count++ is not safe, lost updates, critical sections and mutual exclusion.',
  oneThing: 'A race condition happens when the result depends on the timing of threads that read and write shared data without synchronization. Fix it with mutual exclusion: only one thread at a time may execute the critical section.',
  blocks: [
    {t:'analogy', html:`<b>The joint bank account.</b> The balance is Rs. 20,000. Wife deposits 20,000, husband withdraws 20,000 at the same moment. Both ATMs <i>read</i> 20,000. The deposit ATM writes 40,000, then the withdrawal ATM writes 0. The deposit has vanished – a <b>lost update</b>. The correct answer was 20,000.`},
    {t:'viz', id:'race'},
    {t:'h', text:'Why count++ is three operations'},
    {t:'code', title:'Unsafe counter', code:`class UnsafeCounter {
    private int count = 0;
    public void increment() {
        count++;      // 1. READ count  2. ADD 1  3. WRITE count back
    }
    public int getCount() { return count; }
}

// two threads each call increment() 10,000 times
// expected 20,000 – actual is often less, e.g. 14,350`},
    {t:'table', head:['Step','Thread A','Thread B','count'], rows:[
      ['1','reads 5','','5'],['2','','reads 5','5'],['3','calculates 6','','5'],['4','','calculates 6','5'],['5','writes 6','','6'],['6','','writes 6','6 ← one increment lost']
    ]},
    {t:'h', text:'Key definitions'},
    {t:'list', items:[
      '<b>Shared resource</b> – data or a device that more than one thread can access (a field, object, file, printer).',
      '<b>Race condition</b> – when several threads access and modify shared data concurrently and the final result depends on the order/timing in which they run. Results are unpredictable and hard to reproduce.',
      '<b>Interference</b> – when the operations of concurrent threads on shared data interleave so that one thread’s update overwrites or corrupts another’s (the cause of the lost update). The classic textbook example is the <i>Ornamental Garden</i>: two turnstiles increment a shared visitor counter and some visitors are not counted.',
      '<b>Critical section</b> – the part of the code that accesses the shared resource and must not be executed by more than one thread at a time.',
      '<b>Mutual exclusion</b> – the guarantee that at most one thread is inside a critical section at any time.',
      '<b>Atomic operation</b> – an operation that happens as one indivisible step; no other thread can see it half-done.',
      '<b>Thread safety</b> – a class is thread-safe if it behaves correctly when used by many threads at once without extra synchronization by the caller.',
      '<b>Synchronization</b> – the mechanism used to coordinate threads so that they access shared data safely (mutual exclusion + memory visibility + ordering).'
    ]},
    {t:'h', text:'The fix'},
    {t:'code', title:'Safe counter with synchronized', code:`class SafeCounter {
    private int count = 0;
    public synchronized void increment() {  // only one thread at a time per object
        count++;
    }
    public synchronized int getCount() {    // synchronized read = sees latest value
        return count;
    }
}`},
    {t:'p', html:`Other fixes you will learn later: [[ReentrantLock]], [[Semaphore(1)]], [[AtomicInteger.incrementAndGet()]].`},
    {t:'h', text:'Mock exam Q5(b): BankAccount'},
    {t:'code', title:'Thread-safe BankAccount', code:`class BankAccount {
    private int balance;

    public BankAccount(int initialBalance) {
        this.balance = initialBalance;
    }

    // NOTE: the exam code did balance += amount inside withdraw – that is a logic bug.
    public synchronized void withdraw(int amount) {
        if (amount > 0 && balance >= amount) {   // check-then-act must be atomic
            balance -= amount;
        }
    }

    public synchronized void deposit(int amount) {
        if (amount > 0) balance += amount;
    }

    public synchronized int getBalance() {       // synchronized for visibility
        return balance;
    }
}`},
    {t:'exam', title:'Exam-ready points', items:[
      'Race condition: outcome depends on unpredictable interleaving of threads accessing shared mutable data without synchronization.',
      'count++ is read–modify–write (3 steps), so it is not atomic.',
      'Interference: interleaved operations cause one thread’s update to be lost/overwritten.',
      'Critical section: code that accesses shared data; must be protected by mutual exclusion.',
      'Solutions: synchronized, ReentrantLock, Semaphore(1), atomic variables.',
      'Check-then-act (if balance >= amount then withdraw) must happen inside the same lock.'
    ]},
    {t:'trap', items:[
      'Synchronizing only the writer is not enough: the reader also needs the lock (or volatile) to see the latest value.',
      '[[volatile int count]] does NOT fix count++. volatile gives visibility, not atomicity.'
    ]}
  ],
  quiz: [
    {q:'Two threads each increment a shared int 1000 times with count++. Which final values are possible?', opts:['Always exactly 2000','Any value between 2 and 2000','Always less than 2000','Always 1000'], a:1, why:'Lost updates can happen any number of times; extreme interleavings can even give 2. 2000 is possible but not guaranteed.'},
    {q:'Which is the critical section in a withdraw() method?', opts:['The method signature','Reading and updating balance','Printing a log line','Creating the thread'], a:1, why:'The critical section is the code that reads/writes the shared state.'},
    {q:'Does making count volatile fix count++?', opts:['Yes','No'], a:1, why:'volatile makes writes visible but read–add–write is still three separate steps that can interleave.'}
  ]
});

CP.lessons.push({
  id: 'sched', week: 'Week 2', mins: 25,
  title: 'Priority, scheduling, daemon threads and thread groups',
  summary: 'Priorities 1–10, preemption, round robin, daemon vs user threads, ThreadGroup.',
  oneThing: 'Priority is only a hint to the scheduler – it never guarantees order. Daemon threads are background helpers; the JVM exits when only daemon threads are left, without waiting for them.',
  blocks: [
    {t:'analogy', html:`<b>The hotel.</b> Customers, waiters and chefs are <b>user threads</b> – the hotel stays open while any of them are still busy. The cleaner is a <b>daemon thread</b>: cleaning happens in the background, and when the last customer leaves the hotel closes even if the cleaner was halfway through mopping.`},
    {t:'h', text:'Thread priority'},
    {t:'list', items:[
      'Priority tells the scheduler how important a thread is, relative to others. Range <b>1 to 10</b>.',
      '[[Thread.MIN_PRIORITY]] = 1, [[Thread.NORM_PRIORITY]] = 5 (default), [[Thread.MAX_PRIORITY]] = 10.',
      'Set with [[setPriority(int)]], read with [[getPriority()]]. A value outside 1–10 throws [[IllegalArgumentException]].',
      'A new thread inherits the priority of the thread that created it (main has 5).',
      'Higher priority <i>may</i> get more CPU opportunities, but Java does <b>not</b> guarantee order, completion time or CPU share – the result depends on the JVM and OS.',
      'Threads with the same priority are typically scheduled <b>round robin</b> (each gets a time slice in turn).'
    ]},
    {t:'code', title:'Setting priorities', code:`Thread low  = new Thread(task, "Low");
Thread high = new Thread(task, "High");

low.setPriority(Thread.MIN_PRIORITY);   // 1
high.setPriority(Thread.MAX_PRIORITY);  // 10

low.start();
high.start();
// "High" MAY get more CPU time, but either can print first.`},
    {t:'h', text:'Preemptive scheduling'},
    {t:'p', html:`<b>Preemption</b> means the scheduler can stop (interrupt) a running thread and give the CPU to another runnable thread – for example when a higher-priority thread becomes runnable or a time slice expires. Java uses a <b>fixed-priority preemptive</b> model in principle, but the real behaviour is delegated to the operating system.`},
    {t:'h', text:'Daemon threads'},
    {t:'table', head:['User (normal) thread','Daemon thread'], rows:[
      ['Keeps the JVM running while alive.','Does not keep the JVM running.'],
      ['JVM waits for it to finish.','JVM exits when only daemon threads remain; daemons are stopped abruptly (finally blocks may not run).'],
      ['Use for important work.','Use for background support: garbage collection, monitoring, auto-save, cleanup, logging heartbeats.'],
      ['Default for threads created by main.','Set with [[setDaemon(true)]] <b>before</b> [[start()]].']
    ]},
    {t:'code', title:'Daemon cleaner', code:`Thread cleaner = new Thread(() -> {
    for (int i = 0; i < 10; i++) {
        System.out.println("Cleaner is cleaning " + i);
        try { Thread.sleep(1000); }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}, "Cleaner");

cleaner.setDaemon(true);   // must be called before start()
cleaner.start();
// when customer/waiter/chef (user threads) finish, the JVM exits
// even if the cleaner has only printed 1 or 2 lines.`},
    {t:'list', items:[
      '[[setDaemon(true)]] after [[start()]] → [[IllegalThreadStateException]].',
      '[[isDaemon()]] checks the status. Threads inherit daemon status from their creator.',
      'Never use a daemon for critical work: saving data, financial transactions, writing files.',
      'Virtual threads (Week 8) are <b>always</b> daemon threads – that is why a virtual thread program needs join().'
    ]},
    {t:'h', text:'Thread groups'},
    {t:'p', html:`A <b>ThreadGroup</b> collects threads into a named group (groups can contain sub-groups, forming a tree) so they can be managed together. Every thread belongs to a group; by default it joins the group of its creator (the “main” group).`},
    {t:'code', title:'Using a ThreadGroup', code:`ThreadGroup workers = new ThreadGroup("Workers");

Thread t1 = new Thread(workers, task, "Worker-1");
Thread t2 = new Thread(workers, task, "Worker-2");
t1.start();
t2.start();

System.out.println(workers.getName());       // Workers
System.out.println(workers.activeCount());   // estimate of live threads in the group
workers.setMaxPriority(7);                   // cap priority for threads in group
workers.interrupt();                         // interrupt every thread in the group
workers.list();                              // print group info (debugging)`},
    {t:'p', html:`Usage: organising related threads, interrupting all of them at once, limiting their maximum priority, security/isolation in older Java. Today ThreadGroup is considered <b>legacy</b>; ExecutorService is the modern way to manage a set of threads.`},
    {t:'exam', title:'Exam-ready points (Mock Q6 style)', items:[
      'Priority 1–10, default 5; setPriority/getPriority; constants MIN/NORM/MAX; it is a hint, not a guarantee.',
      'Preemptive scheduling: scheduler may suspend a running thread for a higher-priority or next runnable thread; equal priorities share time round robin.',
      'Daemon: background service thread; JVM does not wait for it; setDaemon(true) before start(); examples GC, monitoring.',
      'ThreadGroup: groups threads for collective management (activeCount, interrupt, setMaxPriority, list); legacy – executors preferred.'
    ]},
    {t:'trap', items:[
      'Do not claim “higher priority runs first” – say “may be given preference”.',
      'Daemon status cannot be changed after start().'
    ]}
  ],
  quiz: [
    {q:'What is the default priority of a thread created in main()?', opts:['1','5','10','0'], a:1, why:'main runs with NORM_PRIORITY (5) and children inherit it.'},
    {q:'main() starts a daemon thread that loops forever, then main returns. What happens?', opts:['JVM runs forever','JVM exits','IllegalStateException','The daemon becomes a user thread'], a:1, why:'Only daemon threads remain, so the JVM exits and kills the daemon.'},
    {q:'t.start(); t.setDaemon(true); – result?', opts:['Works','IllegalThreadStateException','Ignored silently','InterruptedException'], a:1, why:'Daemon status must be set before the thread is started.'},
    {q:'Which is a good daemon task?', opts:['Saving a payment record','Periodic health-check logging','Writing an exam submission to disk','Transferring money'], a:1, why:'Daemons may be killed at any moment, so only non-critical background work is suitable.'}
  ]
});

CP.lessons.push({
  id: 'lifecycle', week: 'Week 2–3', mins: 20,
  title: 'The six thread states',
  summary: 'NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED and what moves a thread between them.',
  oneThing: 'BLOCKED = waiting to get a lock. WAITING = waiting forever for another thread (wait/join). TIMED_WAITING = waiting with a time limit (sleep, wait(ms), join(ms)).',
  blocks: [
    {t:'analogy', html:`<b>The single washroom.</b> You arrive (NEW), join the people who could go in (RUNNABLE). The door is locked by someone else, so you stand at the door (<b>BLOCKED</b>). A waiter tells you “wait until I call you” (<b>WAITING</b>). You set a 5-minute alarm and nap (<b>TIMED_WAITING</b>). You leave the building (<b>TERMINATED</b>).`},
    {t:'viz', id:'lifecycle'},
    {t:'table', head:['State','Meaning','Enter by','Leave by'], rows:[
      ['NEW','Thread object created, not started.','[[new Thread(...)]]','[[start()]]'],
      ['RUNNABLE','Ready to run <i>or</i> running. (Java does not separate “ready” and “running”.)','[[start()]]; lock acquired; notified; time up','Scheduler/blocking calls; run() ends'],
      ['BLOCKED','Waiting to acquire a <b>monitor lock</b> held by another thread.','Entering a [[synchronized]] block/method that is locked; re-acquiring the lock after wait()','The lock is released and this thread gets it'],
      ['WAITING','Waiting indefinitely for another thread to do something.','[[wait()]], [[join()]], [[LockSupport.park()]], [[Condition.await()]]','[[notify()/notifyAll()]], the joined thread ends, interrupt'],
      ['TIMED_WAITING','Waiting with a timeout.','[[sleep(ms)]], [[wait(ms)]], [[join(ms)]], [[await(time)]]','Time expires, notify, interrupt'],
      ['TERMINATED','run() has finished (normally or by exception).','run() returns / throws','Never – cannot be restarted']
    ]},
    {t:'code', title:'Observing the states', code:`Object lock = new Object();
Thread t = new Thread(() -> {
    try {
        Thread.sleep(1000);              // TIMED_WAITING
        synchronized (lock) {            // BLOCKED if main holds lock
            lock.wait();                 // WAITING (releases lock)
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}, "Target");

System.out.println(t.getState());   // NEW
t.start();
System.out.println(t.getState());   // RUNNABLE (usually)
Thread.sleep(200);
System.out.println(t.getState());   // TIMED_WAITING
synchronized (lock) {
    Thread.sleep(1000);                // t wakes and tries to get lock
    System.out.println(t.getState());  // BLOCKED
}
Thread.sleep(100);
System.out.println(t.getState());   // WAITING
synchronized (lock) { lock.notify(); }
t.join();
System.out.println(t.getState());   // TERMINATED`},
    {t:'h', text:'Classic questions'},
    {t:'list', items:[
      'A chef cannot enter a synchronized block because another chef owns the monitor → <b>BLOCKED</b>.',
      'A chef called wait() with no timeout on an empty counter → <b>WAITING</b>.',
      'main is in [[worker.join()]] with no timeout → the <b>main</b> thread is WAITING (not the worker).',
      'A thread is inside Thread.sleep(2000) → <b>TIMED_WAITING</b>.',
      'After notify(), a waiting thread first moves to <b>BLOCKED</b> (it must re-acquire the lock), then RUNNABLE.',
      'Waiting on a [[ReentrantLock]] shows as <b>WAITING</b> (it uses park), not BLOCKED. BLOCKED is only for intrinsic (synchronized) locks.'
    ]},
    {t:'exam', title:'Exam-ready points', items:[
      'Name all six states exactly as Thread.State defines them.',
      'For each state give the method that enters it and the event that leaves it.',
      'RUNNABLE includes both ready-to-run and running.',
      'getState() is for monitoring/debugging only – never for synchronization decisions (the state can change immediately).'
    ]},
    {t:'trap', items:['There is no “RUNNING” or “DEAD” state in Thread.State – use RUNNABLE and TERMINATED.', 'sleep() goes to TIMED_WAITING, not WAITING.']}
  ],
  quiz: [
    {q:'A thread calls Thread.sleep(500). Its state is…', opts:['WAITING','BLOCKED','TIMED_WAITING','RUNNABLE'], a:2, why:'sleep always has a time limit.'},
    {q:'A thread tries to enter a synchronized method while another thread holds the object lock.', opts:['WAITING','BLOCKED','TIMED_WAITING','NEW'], a:1, why:'BLOCKED means waiting for a monitor lock.'},
    {q:'After notify(), the woken thread’s next state is…', opts:['RUNNABLE immediately','BLOCKED until it re-acquires the lock','TERMINATED','NEW'], a:1, why:'The notifier still holds the lock; the woken thread must compete to re-acquire it.'},
    {q:'main calls t.join(). Which thread is WAITING?', opts:['t','main','Both','Neither'], a:1, why:'join() makes the caller wait for t.'}
  ]
});

CP.lessons.push({
  id: 'sync', week: 'Week 2–3', mins: 40,
  title: 'synchronized, monitors and volatile',
  summary: 'The four forms of synchronized, intrinsic locks, monitors, reentrancy, memory visibility, volatile, what not to lock on.',
  oneThing: 'Every Java object has a built-in lock (monitor). synchronized makes a thread take that lock before running the code, so only one thread runs it at a time, and it also guarantees the next thread sees the changes (visibility).',
  blocks: [
    {t:'analogy', html:`<b>One key to the washroom.</b> Whoever has the key goes in and locks the door; everyone else waits outside. When they come out, they hand the key back. [[synchronized]] is that key – and every object comes with exactly one.`},
    {t:'h', text:'The four forms'},
    {t:'table', head:['Form','Lock used','Scope','Use when'], rows:[
      ['Synchronized instance method','[[this]] (the object)','Whole method','Protecting instance fields'],
      ['Synchronized static method','[[ClassName.class]]','Whole method','Protecting static (class-level) fields'],
      ['Synchronized instance block','Any object you name, e.g. [[this]] or a private lock','Only the block','Fine-grained: lock only the critical lines'],
      ['Synchronized static block','[[ClassName.class]]','Only the block','Fine-grained class-level locking']
    ]},
    {t:'code', title:'All four forms on a ticket counter', code:`class TicketCounter {
    private int available = 10;
    private static int totalSold = 0;
    private final Object lock = new Object();

    // 1. synchronized instance method – locks 'this'
    public synchronized void purchase() {
        if (available > 0) available--;
    }

    // 2. synchronized static method – locks TicketCounter.class
    public static synchronized void recordSale() {
        totalSold++;
    }

    // 3. synchronized instance block – locks only the critical lines
    public void returnTicket() {
        System.out.println("Checking receipt...");   // no lock needed
        synchronized (lock) {                          // or synchronized(this)
            available++;
        }
    }

    // 4. synchronized static block
    public static void resetSales() {
        synchronized (TicketCounter.class) {
            totalSold = 0;
        }
    }
}`},
    {t:'list', items:[
      'All synchronized instance methods of the <b>same object</b> share one lock: if T1 is in [[purchase()]], T2 cannot enter [[returnTicket()]]’s [[synchronized(this)]] on the same object.',
      'Different objects = different locks: T1 on counter1 and T2 on counter2 run at the same time.',
      'Static synchronized locks the Class object, so it blocks across <b>all</b> instances – but it does not block instance-synchronized methods (different lock).',
      'Blocks are preferred for performance: smaller critical section = less waiting.'
    ]},
    {t:'h', text:'Monitors'},
    {t:'p', html:`A <b>monitor</b> is a synchronization construct (Hoare and Brinch Hansen, 1970s) that bundles <b>shared data</b> with the <b>operations</b> that use it and guarantees:`},
    {t:'list', items:[
      '<b>Mutual exclusion</b> – only one thread can be active inside the monitor at a time; others queue in the <i>entry set</i> (BLOCKED).',
      '<b>Condition synchronization</b> – a thread inside can wait for a condition (it leaves the monitor and goes to the <i>wait set</i>) and be signalled by another thread when the condition may have become true.',
      'The data is private, so the only way to touch it is through the monitor’s synchronized operations (encapsulation).'
    ]},
    {t:'p', html:`In Java every object can act as a monitor: [[synchronized]] gives the mutual exclusion; [[wait()]], [[notify()]], [[notifyAll()]] give condition synchronization. Java uses <b>signal-and-continue</b> semantics: the notifying thread keeps the lock and continues; the woken thread must re-acquire the lock and should re-check its condition (hence [[while]]). A class written this way – private fields, all methods synchronized, waits in while loops – is called a <b>monitor class</b> (e.g. the SingleSlotMailbox).`},
    {t:'h', text:'Reentrancy'},
    {t:'code', title:'A thread can re-enter a lock it already holds', code:`public synchronized void outer() {
    inner();          // same thread already holds 'this' – allowed
}
public synchronized void inner() {
    // JVM keeps a hold count: outer=1, inner=2; lock released when it returns to 0
}`},
    {t:'p', html:`Without reentrancy a thread calling another synchronized method on the same object (or recursion) would deadlock with itself.`},
    {t:'h', text:'Memory visibility'},
    {t:'p', html:`Each CPU core can cache variables. Without synchronization, a thread may keep reading a <b>stale</b> copy. synchronized solves <b>two</b> problems: (1) mutual exclusion and (2) visibility. Exiting a synchronized block <b>flushes</b> changes to main memory; entering one <b>refreshes</b> from main memory. This creates a <b>happens-before</b> relationship: everything T1 did before unlocking is visible to T2 after it locks the same lock.`},
    {t:'h', text:'volatile'},
    {t:'table', head:['Feature','synchronized','volatile'], rows:[
      ['Mutual exclusion','Yes','No'],
      ['Visibility','Yes','Yes – every read goes to main memory'],
      ['Atomic compound actions (count++)','Yes','No – only single reads/writes'],
      ['Can block threads','Yes','Never'],
      ['Applies to','Methods and blocks','Fields only'],
      ['Typical use','Protect shared state','Simple flags: [[running]], [[stopRequested]]']
    ]},
    {t:'code', title:'volatile stop flag', code:`public class Worker {
    private static volatile boolean running = true;   // without volatile the loop may never stop

    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() -> {
            while (running) { /* work */ }
            System.out.println("Stopped");
        });
        t.start();
        Thread.sleep(1000);
        running = false;    // immediately visible to t
    }
}`},
    {t:'h', text:'What not to synchronize on'},
    {t:'list', items:[
      '<b>String literals</b> – interned, so unrelated code locking on "Alice" shares your lock.',
      '<b>Boxed Integers</b> -128..127 – cached, shared objects.',
      '<b>Public fields</b> – outside code can grab your lock and hold it.',
      'Safe choices: [[this]] (for private classes), [[ClassName.class]], or best: [[private final Object lock = new Object();]]'
    ]},
    {t:'h', text:'Pros and cons of synchronized'},
    {t:'table', head:['Advantages','Disadvantages'], rows:[
      ['Simple, built into the language','Cannot try to acquire without blocking (no tryLock)'],
      ['Lock released automatically, even on exception','No timeout, cannot be interrupted while waiting for the lock'],
      ['Reentrant','No fairness guarantee (starvation possible)'],
      ['Gives visibility as well as exclusion','Only one wait set per object (one condition), so notifyAll wakes producers and consumers together']
    ]},
    {t:'exam', title:'Exam-ready points (Mock Q4a “Explain a monitor”, Q5b)', items:[
      'Monitor = shared data + operations + implicit lock; only one thread active inside (mutual exclusion).',
      'Condition synchronization via wait/notify; waiting threads release the lock and sit in the wait set.',
      'Entry set (BLOCKED threads wanting the lock) vs wait set (WAITING threads that called wait).',
      'Java: every object has an intrinsic lock/monitor; synchronized methods/blocks enter it.',
      'Signal-and-continue: notifier keeps lock; woken thread re-acquires lock and re-checks condition in a while loop.',
      'Four forms of synchronized and which lock each uses.',
      'synchronized gives mutual exclusion + visibility (happens-before); volatile gives visibility only.'
    ]},
    {t:'trap', items:[
      'A synchronized instance method does not protect a static field from another instance – use static synchronization for static data.',
      'Locking on a new object each time ([[synchronized(new Object())]]) provides no exclusion at all.'
    ]}
  ],
  quiz: [
    {q:'T1 is executing a synchronized instance method on object A. T2 calls a different synchronized instance method on A.', opts:['T2 runs immediately','T2 is BLOCKED until T1 releases A’s lock','T2 gets an exception','T2 runs because it is a different method'], a:1, why:'All synchronized instance methods of an object share the same lock (this).'},
    {q:'T1 runs static synchronized m1(); T2 runs instance synchronized m2() on an object of the same class.', opts:['T2 must wait','They can run at the same time','Deadlock','Compile error'], a:1, why:'Different locks: Class object vs instance.'},
    {q:'Which keyword is enough for a stop flag read by a worker loop?', opts:['volatile','transient','static','final'], a:0, why:'A single write/read of a boolean needs visibility only.'},
    {q:'Which is NOT a property of a monitor?', opts:['Mutual exclusion','Condition variables / waiting','Allows many threads to modify data at once','Encapsulated shared data'], a:2, why:'A monitor lets only one thread be active inside at a time.'},
    {q:'Why does a synchronized method calling another synchronized method on the same object not deadlock?', opts:['Locks are reentrant','The JVM detects deadlock','The second method is not locked','It does deadlock'], a:0, why:'Intrinsic locks are reentrant – the hold count simply increases.'}
  ]
});
