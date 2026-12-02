/* Lessons 13–18 : Weeks 8–10 */
window.CP = window.CP || {};
CP.lessons = CP.lessons || [];

CP.lessons.push({
  id: 'custompool', week: 'Week 8', mins: 40,
  title: 'Custom ThreadPoolExecutor and rejection policies',
  summary: 'The 7 constructor parameters, the 4-step task flow, work queues, the 4 rejection policies, bounded queues.',
  oneThing: 'New task → (1) fewer than core threads? start a core thread; (2) else put it in the queue; (3) queue full? start an extra thread up to max; (4) max reached and queue full → rejection policy.',
  blocks: [
    {t:'analogy', html:`<b>A bank branch.</b> 2 permanent tellers (core). Customers who arrive while both are busy sit in 3 waiting chairs (queue). Only when every chair is full does the manager call in temporary tellers, up to 4 in total (max). Temporary tellers go home after 60 s with nobody to serve (keepAlive). If chairs and tellers are all full, the guard applies the door policy (rejection).`},
    {t:'viz', id:'pool'},
    {t:'h', text:'Constructor parameters'},
    {t:'code', title:'Full constructor', code:`ThreadPoolExecutor pool = new ThreadPoolExecutor(
    2,                                   // corePoolSize  – threads kept even when idle
    4,                                   // maximumPoolSize – upper limit of threads
    60L, TimeUnit.SECONDS,               // keepAliveTime + unit – idle time before EXTRA threads die
    new ArrayBlockingQueue<>(3),         // workQueue – holds waiting tasks (bounded!)
    Executors.defaultThreadFactory(),    // threadFactory – how threads are created/named (optional)
    new ThreadPoolExecutor.CallerRunsPolicy() // handler – what to do with rejected tasks (optional)
);
pool.prestartAllCoreThreads();           // optional: create core threads now, not on first task`},
    {t:'h', text:'The 4-step flow (learn this exactly)'},
    {t:'list', items:[
      '<b>1.</b> If running threads &lt; corePoolSize → create a new core thread for this task (even if other core threads are idle).',
      '<b>2.</b> Otherwise → try to add the task to the work queue.',
      '<b>3.</b> If the queue is full and threads &lt; maximumPoolSize → create a new (non-core) thread that runs <b>this new task</b> immediately (not the head of the queue!).',
      '<b>4.</b> If the queue is full and threads = max → the task is <b>rejected</b> → the RejectedExecutionHandler is called.'
    ]},
    {t:'h', text:'Worked trace: core 2, max 4, queue 3, 9 long tasks'},
    {t:'table', head:['Task','Action','Threads','Queue'], rows:[
      ['T1','new core thread 1','1','–'],['T2','new core thread 2','2','–'],
      ['T3','queued','2','T3'],['T4','queued','2','T3 T4'],['T5','queued','2','T3 T4 T5 (full)'],
      ['T6','queue full → extra thread 3 runs T6','3','T3 T4 T5'],['T7','extra thread 4 runs T7','4','T3 T4 T5'],
      ['T8','queue full + max reached → <b>rejected</b>','4','T3 T4 T5'],['T9','rejected','4','T3 T4 T5']
    ]},
    {t:'p', html:`Capacity = max + queue = 4 + 3 = 7 tasks before rejection. Note the order: T6 and T7 start before T3–T5 even though they arrived later.`},
    {t:'h', text:'Work queues'},
    {t:'table', head:['Queue','Effect on the pool'], rows:[
      ['[[ArrayBlockingQueue(n)]]','Bounded: once full, extra threads up to max, then rejection. Prevents OOM. <b>Recommended</b>.'],
      ['[[LinkedBlockingQueue()]] (unbounded)','Never full → max pool size is never used, nothing is rejected; queue can grow to OOM.'],
      ['[[SynchronousQueue]]','No storage: every task needs a free thread immediately, so new threads are created up to max (cached pool).'],
      ['[[PriorityBlockingQueue]]','Tasks ordered by priority (tasks must be Comparable).']
    ]},
    {t:'h', text:'Rejection policies'},
    {t:'table', head:['Policy','On overload','Good for'], rows:[
      ['[[AbortPolicy]] (default)','Throws [[RejectedExecutionException]] to the submitter.','Critical work where failure must be noticed and handled.'],
      ['[[CallerRunsPolicy]]','The <b>submitting thread</b> (e.g. main) runs the task itself. This slows the submitter down – natural <b>backpressure</b>.','Do not lose tasks; throttle producers.'],
      ['[[DiscardPolicy]]','Silently drops the new task.','Non-critical telemetry, metrics pings.'],
      ['[[DiscardOldestPolicy]]','Drops the oldest task in the queue (head), then retries submitting the new one.','Real-time feeds where fresh data matters more than stale.']
    ]},
    {t:'code', title:'Custom pool with CallerRunsPolicy and graceful shutdown (Week 8 exercise)', code:`import java.util.concurrent.*;

class BookingTicket implements Runnable {
    private final int customerId;
    BookingTicket(int id) { customerId = id; }
    public void run() {
        System.out.println(Thread.currentThread().getName() + " booking for customer " + customerId);
        try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        System.out.println(Thread.currentThread().getName() + " finished customer " + customerId);
    }
}

public class BookingMain {
    public static void main(String[] args) throws InterruptedException {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
            2, 4, 5, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(5),
            new ThreadPoolExecutor.CallerRunsPolicy());

        for (int i = 0; i < 20; i++) pool.execute(new BookingTicket(i));
        // some tasks print "main booking for customer ..." – CallerRunsPolicy

        pool.shutdown();
        boolean done = pool.awaitTermination(2, TimeUnit.SECONDS);
        System.out.println(done ? "Terminated in time" : "Still running after 2 seconds");
    }
}`},
    {t:'code', title:'Naming threads with a ThreadFactory', code:`AtomicInteger n = new AtomicInteger(1);
ThreadFactory factory = r -> new Thread(r, "OrderWorker-" + n.getAndIncrement());`},
    {t:'h', text:'Why a bounded queue instead of newFixedThreadPool()?'},
    {t:'list', items:[
      'newFixedThreadPool uses an <b>unbounded</b> LinkedBlockingQueue: under heavy load the queue keeps growing until OutOfMemoryError.',
      'A bounded queue caps memory use and makes overload visible (rejection / CallerRuns backpressure).',
      'Lets the pool actually grow from core to max during peaks, then shrink back after keepAlive.',
      'Fully configurable: thread names, policies, monitoring ([[getPoolSize()]], [[getActiveCount()]], [[getQueue().size()]], [[getCompletedTaskCount()]]).'
    ]},
    {t:'exam', title:'Exam-ready points', items:[
      'List and explain the parameters: corePoolSize, maximumPoolSize, keepAliveTime, unit, workQueue, threadFactory, handler.',
      'State the 4-step submission algorithm in order.',
      'Extra threads beyond core are only created when the queue is full.',
      'Four rejection policies and their behaviour.',
      'Prefer bounded queues in production to avoid OOM; CallerRunsPolicy gives backpressure.'
    ]},
    {t:'trap', items:[
      'With AbortPolicy and a plain loop, the first rejection throws an exception that stops the loop – later tasks are never submitted unless you catch it.',
      'With an unbounded queue, setting max &gt; core does nothing.'
    ]}
  ],
  quiz: [
    {q:'core=2, max=5, queue=ArrayBlockingQueue(10). 8 long tasks submitted at once. How many threads?', opts:['2','5','8','10'], a:0, why:'2 core threads; tasks 3–8 fit in the queue (6 ≤ 10), so no extra threads are created.'},
    {q:'core=1, max=2, queue capacity 1. 4 tasks at once, AbortPolicy. Result?', opts:['All run','T1 core, T2 queued, T3 extra thread, T4 rejected (exception)','T4 queued','T3 rejected'], a:1, why:'Capacity = max + queue = 3.'},
    {q:'Which policy runs the task in the thread that called execute()?', opts:['AbortPolicy','DiscardPolicy','CallerRunsPolicy','DiscardOldestPolicy'], a:2, why:'It provides backpressure by occupying the caller.'},
    {q:'Why does newFixedThreadPool never reject tasks?', opts:['It has infinite threads','Its LinkedBlockingQueue is unbounded','It uses CallerRuns','It discards silently'], a:1, why:'The queue never becomes full.'}
  ]
});

CP.lessons.push({
  id: 'callable', week: 'Week 8', mins: 30,
  title: 'Callable, Future, invokeAll and invokeAny',
  summary: 'Returning results from threads, Future methods, collecting many results, batch execution.',
  oneThing: 'Runnable = run(), no result, no checked exceptions. Callable<V> = call(), returns V and may throw. submit(callable) gives a Future; future.get() waits for the result.',
  blocks: [
    {t:'analogy', html:`<b>The coffee shop receipt.</b> You order (submit a Callable) and get a receipt with a number (the Future). You can do other things, check whether it is ready ([[isDone()]]), cancel the order, or stand at the counter until it arrives ([[get()]]).`},
    {t:'table', head:['','Runnable','Callable<V>'], rows:[
      ['Method','[[void run()]]','[[V call() throws Exception]]'],
      ['Returns a value','No','Yes'],
      ['Checked exceptions','Cannot throw','Can throw'],
      ['Used with','Thread, execute(), submit()','submit(), invokeAll(), invokeAny() – not directly with new Thread()'],
      ['Since','Java 1.0','Java 5']
    ]},
    {t:'h', text:'Future<V>'},
    {t:'table', head:['Method','Meaning'], rows:[
      ['[[get()]]','Waits (blocks) until the result is ready and returns it.'],
      ['[[get(timeout, unit)]]','Waits at most the timeout; throws [[TimeoutException]].'],
      ['[[isDone()]]','true if finished normally, with an exception, or cancelled.'],
      ['[[cancel(mayInterrupt)]]','Attempts to cancel; true interrupts a running task.'],
      ['[[isCancelled()]]','true if cancelled before completing.'],
      ['Exceptions','get() wraps task exceptions in [[ExecutionException]]; can also throw InterruptedException, CancellationException.']
    ]},
    {t:'code', title:'Electricity bills (Week 8 exercise)', code:`import java.util.*;
import java.util.concurrent.*;

class Electricity {
    int houseID, unit; double ratePerUnit;
    Electricity(int id, int unit, double rate) { houseID = id; this.unit = unit; ratePerUnit = rate; }
    double calculateTotalBill() { return unit * ratePerUnit; }
}

class BillCalculation implements Callable<Double> {
    private final Electricity e;
    BillCalculation(Electricity e) { this.e = e; }
    @Override
    public Double call() {
        return e.calculateTotalBill();
    }
}

public class ElectricityMain {
    public static void main(String[] args) throws InterruptedException, ExecutionException {
        Random r = new Random();
        Electricity[] houses = new Electricity[10];
        for (int i = 0; i < 10; i++)
            houses[i] = new Electricity(i + 1, 50 + r.nextInt(250), 10 + r.nextInt(40));

        ExecutorService pool = Executors.newFixedThreadPool(3);
        List<Future<Double>> results = new ArrayList<>();
        for (Electricity h : houses)
            results.add(pool.submit(new BillCalculation(h)));   // submit ALL first

        for (int i = 0; i < results.size(); i++)
            System.out.println("House " + houses[i].houseID + " bill = " + results.get(i).get());

        pool.shutdown();
    }
}`},
    {t:'p', html:`Submit everything first, <i>then</i> call get(). Calling get() straight after each submit would wait for each task before submitting the next – sequential again. Printing in submission order does not mean the tasks finished in that order.`},
    {t:'h', text:'invokeAll vs invokeAny'},
    {t:'table', head:['','invokeAll(tasks)','invokeAny(tasks)'], rows:[
      ['Accepts','Collection of Callables','Collection of Callables'],
      ['Waits for','All tasks to complete','The first task to complete successfully'],
      ['Returns','[[List<Future<T>>]] (same order as input)','[[T]] – the result itself'],
      ['Other tasks','All run to completion','Remaining ones are cancelled'],
      ['Duration','As long as the slowest task','As long as the fastest successful task'],
      ['If all fail','Futures hold the exceptions','Throws ExecutionException'],
      ['Example','Calculate every bill','Ask 3 mirror servers, use whichever answers first']
    ]},
    {t:'code', title:'invokeAll and invokeAny', code:`List<Callable<String>> tasks = List.of(
    () -> { Thread.sleep(300); return "Server A"; },
    () -> { Thread.sleep(100); return "Server B"; },
    () -> { Thread.sleep(200); return "Server C"; });

ExecutorService pool = Executors.newFixedThreadPool(3);

List<Future<String>> all = pool.invokeAll(tasks);   // blocks ~300 ms
for (Future<String> f : all) System.out.println(f.get());   // A, B, C

String fastest = pool.invokeAny(tasks);              // blocks ~100 ms
System.out.println(fastest);                          // Server B

pool.shutdown();`},
    {t:'exam', title:'Exam-ready points', items:[
      'Callable returns a value and can throw checked exceptions; Runnable cannot.',
      'Future represents the pending result; get blocks; get(timeout); isDone; cancel; isCancelled.',
      'ExecutionException wraps exceptions thrown by the task.',
      'invokeAll → List<Future>, waits for all; invokeAny → single result of first successful, cancels the rest.',
      'Both are ExecutorService methods and accept only Callables.'
    ]},
    {t:'trap', items:['[[new Thread(callable)]] does not compile – Thread only accepts Runnable (wrap it in a FutureTask if needed).', 'submit(Runnable) returns Future<?> whose get() returns null.']}
  ],
  quiz: [
    {q:'Which method returns the result of a single fastest successful task?', opts:['invokeAll','invokeAny','submit','execute'], a:1, why:'invokeAny returns T and cancels the others.'},
    {q:'Future.get() on an unfinished task…', opts:['returns null','blocks until done','throws immediately','cancels it'], a:1, why:'get() is blocking.'},
    {q:'call() throws an IOException. What does future.get() throw?', opts:['IOException','ExecutionException wrapping it','Nothing','RuntimeException'], a:1, why:'The cause is available through getCause().'}
  ]
});

CP.lessons.push({
  id: 'virtual', week: 'Week 8–9', mins: 35,
  title: 'Virtual threads (Java 21)',
  summary: 'Platform vs virtual threads, carrier threads, mounting/unmounting, pinning, 5 ways to create, when to use.',
  oneThing: 'A virtual thread is a lightweight thread managed by the JVM. Many virtual threads share a few platform “carrier” threads; when a virtual thread blocks on I/O it unmounts and frees its carrier. Great for many waiting (I/O) tasks; no help for CPU-heavy work.',
  blocks: [
    {t:'analogy', html:`<b>Baristas and coffee machines.</b> A platform thread is a barista who stands in front of the machine for the whole 3-minute brew. Virtual threads are orders: while one order brews (waits for I/O) the barista (carrier) steps away and starts another order. Four baristas can keep hundreds of orders moving.`},
    {t:'viz', id:'vthreads'},
    {t:'table', head:['Feature','Platform thread','Virtual thread'], rows:[
      ['Managed by','OS (wrapped by JVM)','JVM'],
      ['Mapping','1 : 1 with an OS thread for its whole life','Many virtual : few carrier (platform) threads (M : N)'],
      ['Memory','~1 MB fixed stack','A few hundred bytes–KB; stack grows on the heap'],
      ['Creation cost','High','Very low – millions possible'],
      ['Blocking I/O','Blocks the OS thread','Unmounts, carrier runs another virtual thread'],
      ['Daemon','Your choice','Always daemon'],
      ['Priority','Settable','Always NORM_PRIORITY (setPriority ignored)'],
      ['Pool them?','Yes (expensive)','<b>Never</b> – create one per task'],
      ['Best for','CPU-bound work, long-lived threads','Many concurrent I/O-bound tasks (HTTP calls, DB queries)']
    ]},
    {t:'h', text:'How it works'},
    {t:'list', items:[
      'Available as a permanent feature from <b>Java 21</b> (JEP 444, Project Loom).',
      'The JVM schedules virtual threads onto a small pool of platform threads called <b>carrier threads</b> (a ForkJoinPool sized to the number of CPU cores).',
      '<b>Mount</b>: a virtual thread is attached to a carrier to run. <b>Unmount</b>: when it blocks (sleep, I/O, BlockingQueue.take, lock wait) its stack is saved to the heap and the carrier becomes free for another virtual thread.',
      'When the blocking operation completes, the virtual thread becomes runnable and waits for any free carrier.',
      '<b>Pinning</b>: in Java 21 a virtual thread cannot unmount while inside a [[synchronized]] block/method or a native call – it keeps (pins) its carrier while blocking. Fix: use [[ReentrantLock]] instead of synchronized around blocking code. (Java 24 removed most synchronized pinning, but know the Java 21 rule for the exam.)',
      'They do not make CPU work faster: CPU-bound tasks are limited by the number of cores.'
    ]},
    {t:'h', text:'Five ways to create'},
    {t:'code', title:'Creating virtual threads', code:`// 1. start immediately
Thread v1 = Thread.startVirtualThread(() -> System.out.println("v1"));

// 2. builder, named, started immediately
Thread v2 = Thread.ofVirtual().name("Order-1").start(() -> System.out.println("v2"));

// 3. builder, create now, start later
Thread v3 = Thread.ofVirtual().name("Order-2").unstarted(() -> System.out.println("v3"));
v3.start();

// 4. executor: one NEW virtual thread per task (not a pool)
try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        int id = i;
        ex.submit(() -> { Thread.sleep(1000); return id; });   // 10,000 sleeping tasks ≈ 1 s total
    }
}   // try-with-resources: close() waits for all tasks

// 5. factory
ThreadFactory f = Thread.ofVirtual().name("worker-", 0).factory();
Thread v5 = f.newThread(() -> System.out.println("v5"));
v5.start();

// virtual threads are daemon -> join so main does not exit first
v1.join(); v2.join(); v3.join(); v5.join();
System.out.println(v1.isVirtual());   // true`},
    {t:'list', items:[
      '“Nothing prints” bug: virtual threads are daemon, so main ends and the JVM exits – call [[join()]].',
      'Virtual threads have no name by default ([[getName()]] returns an empty string) – use [[.name(...)]].',
      'To limit a shared resource (e.g. external API allows 10 calls) use a [[Semaphore(10)]], not a small pool.'
    ]},
    {t:'code', title:'Limit concurrent calls with a Semaphore (Week 9 tutorial)', code:`Semaphore limit = new Semaphore(10);
try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 1; i <= 100; i++) {
        int order = i;
        ex.submit(() -> {
            limit.acquire();
            try { return deliveryService.check(order); }   // at most 10 at a time
            finally { limit.release(); }
        });
    }
}`},
    {t:'h', text:'Fixed pool vs virtual: 24 tasks that each wait 250 ms'},
    {t:'p', html:`[[newFixedThreadPool(4)]]: 24 ÷ 4 = 6 rounds × 250 ms ≈ <b>1500 ms</b>. [[newVirtualThreadPerTaskExecutor()]]: all 24 wait together ≈ <b>250 ms</b>.`},
    {t:'exam', title:'Exam-ready points', items:[
      'Definition: lightweight JVM-managed threads (Java 21) multiplexed on carrier platform threads.',
      'Platform thread = 1:1 OS thread, ~1 MB stack, expensive; virtual = cheap, millions possible.',
      'Blocking I/O unmounts the virtual thread so the carrier serves others → high throughput for I/O-bound work.',
      'Not for CPU-bound work; never pool; always daemon; pinning with synchronized (use ReentrantLock).',
      'Creation: startVirtualThread, ofVirtual().start, ofVirtual().unstarted, newVirtualThreadPerTaskExecutor, ofVirtual().factory.'
    ]}
  ],
  quiz: [
    {q:'A virtual thread calls Thread.sleep(1000). Its carrier…', opts:['sleeps too','is released to run other virtual threads','is destroyed','throws'], a:1, why:'The virtual thread unmounts.'},
    {q:'main starts a virtual thread and immediately returns. Output?', opts:['Always printed','Possibly nothing – virtual threads are daemon','Exception','Deadlock'], a:1, why:'JVM exits when only daemon threads remain.'},
    {q:'Best workload for virtual threads?', opts:['Video encoding','10,000 HTTP requests waiting on remote servers','Matrix multiplication','Cryptographic hashing'], a:1, why:'Waiting-heavy (I/O-bound) tasks benefit most.'},
    {q:'What causes pinning in Java 21?', opts:['ReentrantLock','Blocking inside synchronized','Semaphore','sleep outside locks'], a:1, why:'Inside synchronized the virtual thread cannot unmount.'}
  ]
});

CP.lessons.push({
  id: 'coord', week: 'Week 9–10', mins: 45,
  title: 'CountDownLatch, CyclicBarrier, Phaser and Exchanger',
  summary: 'Advanced synchronizers: wait for events, meet at a point, multi-phase coordination, swap data.',
  oneThing: 'Latch: “wait until N things are done” (one-shot). Barrier: “all N threads wait for each other, then go together” (reusable). Phaser: a barrier with phases and parties that can join/leave. Exchanger: two threads swap objects.',
  blocks: [
    {t:'analogy', html:`<b>Latch:</b> a manager approves the project only after 3 employees finish their parts. <b>Barrier:</b> 3 racers wait at the start line until all are ready, then start together – every lap. <b>Phaser:</b> a group project with phases (research → slides → presentation) where a new member can join after phase 1. <b>Exchanger:</b> two delivery riders who picked up each other’s parcels meet and swap.`},
    {t:'viz', id:'coord'},
    {t:'h', text:'CountDownLatch'},
    {t:'list', items:[
      '[[new CountDownLatch(3)]] – count starts at 3.',
      '[[countDown()]] – decrement (does not block; workers continue).',
      '[[await()]] – block until count reaches 0. [[await(5, TimeUnit.SECONDS)]] returns false on timeout – a safety net if a worker never counts down.',
      '[[getCount()]]. Once 0 it stays 0 – <b>not reusable</b>.'
    ]},
    {t:'code', title:'Order dispatch after 3 verifications', code:`import java.util.concurrent.CountDownLatch;

public class OrderDispatch {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch latch = new CountDownLatch(3);
        String[] checks = {"Product availability", "Payment", "Address"};

        for (String c : checks) {
            new Thread(() -> {
                System.out.println(c + " verifying...");
                try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                System.out.println(c + " verified");
                latch.countDown();                  // count-1
            }, c).start();
        }

        latch.await();                              // main waits until count == 0
        System.out.println("Order dispatched");
    }
}`},
    {t:'h', text:'CyclicBarrier'},
    {t:'list', items:[
      '[[new CyclicBarrier(3)]] or [[new CyclicBarrier(3, barrierAction)]] – the action runs once (by the last arriving thread) each time the barrier trips.',
      '[[await()]] – thread waits until all 3 parties have called await(); then all are released together.',
      '<b>Cyclic</b> = reusable: after tripping it resets automatically for the next round (laps).',
      'await() throws [[InterruptedException]] and [[BrokenBarrierException]] – if any waiting thread is interrupted or times out, the barrier is <b>broken</b> and every other waiting thread gets BrokenBarrierException so nobody waits forever.',
      '[[await(timeout, unit)]] throws [[TimeoutException]]. Also [[reset()]], [[getNumberWaiting()]], [[isBroken()]].'
    ]},
    {t:'code', title:'Race with 3 laps and a barrier action', code:`import java.util.concurrent.*;

public class Race {
    public static void main(String[] args) {
        CyclicBarrier barrier = new CyclicBarrier(3,
            () -> System.out.println("--- all racers finished the lap ---"));

        for (int r = 1; r <= 3; r++) {
            int id = r;
            new Thread(() -> {
                try {
                    for (int lap = 1; lap <= 3; lap++) {
                        Thread.sleep(id * 300L);
                        System.out.println("Racer " + id + " finished lap " + lap);
                        barrier.await();          // wait for the others, barrier resets each lap
                    }
                } catch (InterruptedException | BrokenBarrierException e) {
                    Thread.currentThread().interrupt();
                }
            }, "Racer-" + id).start();
        }
    }
}`},
    {t:'h', text:'Phaser'},
    {t:'list', items:[
      '[[new Phaser(3)]] – 3 registered parties, phase number starts at 0.',
      '[[arriveAndAwaitAdvance()]] – arrive and wait for the others (like barrier.await()).',
      '[[arrive()]] – arrive without waiting (non-blocking, like countDown).',
      '[[arriveAndDeregister()]] – arrive and leave; the number of parties decreases.',
      '[[register()]] / [[bulkRegister(n)]] – add parties dynamically (CyclicBarrier cannot).',
      '[[awaitAdvance(phase)]] – wait for a phase to finish without being a party (e.g. a manager).',
      '[[getPhase()]], [[getRegisteredParties()]]; override [[onAdvance(phase, parties)]] for a barrier action – return true to terminate. The phaser terminates when registered parties reach 0.'
    ]},
    {t:'code', title:'Presentation in three phases', code:`import java.util.concurrent.Phaser;

public class Presentation {
    public static void main(String[] args) {
        Phaser phaser = new Phaser(3);
        for (int i = 1; i <= 3; i++) {
            new Thread(() -> {
                String me = Thread.currentThread().getName();
                try {
                    System.out.println(me + " collecting data");      // phase 0
                    Thread.sleep(1000);
                    phaser.arriveAndAwaitAdvance();

                    System.out.println(me + " preparing slides");     // phase 1
                    Thread.sleep(1000);
                    phaser.arriveAndAwaitAdvance();

                    System.out.println(me + " presenting");           // phase 2
                    Thread.sleep(1000);
                    phaser.arriveAndDeregister();                     // done – leave
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }, "Student-" + i).start();
        }
    }
}
// To add a chef mid-way: phaser.register(); new Thread(... phaser.arriveAndDeregister()).start();`},
    {t:'h', text:'Exchanger'},
    {t:'list', items:[
      '[[Exchanger<V>]] – a meeting point where exactly <b>two</b> threads swap objects.',
      '[[V exchange(V mine)]] – blocks until a partner arrives, then returns the partner’s object.',
      '[[exchange(x, timeout, unit)]] – throws [[TimeoutException]] if no partner arrives.',
      'With 4 threads they pair up two by two, but you cannot choose who pairs with whom.',
      'Uses: double buffering (filler thread swaps a full buffer for an empty one), genetic algorithms, swapping parcels.'
    ]},
    {t:'code', title:'Two delivery workers swap parcels', code:`import java.util.concurrent.Exchanger;

public class ParcelSwap {
    public static void main(String[] args) {
        Exchanger<String> exchanger = new Exchanger<>();

        new Thread(() -> {
            try {
                String got = exchanger.exchange("Package B");   // worker 1 holds B by mistake
                System.out.println("Worker 1 now has " + got);  // Package A
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }, "Worker-1").start();

        new Thread(() -> {
            try {
                String got = exchanger.exchange("Package A");
                System.out.println("Worker 2 now has " + got);  // Package B
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }, "Worker-2").start();
    }
}`},
    {t:'h', text:'Comparison'},
    {t:'table', head:['Feature','join()','CountDownLatch','CyclicBarrier','Phaser','Exchanger'], rows:[
      ['Waits for','A thread to terminate','Count to reach 0','N threads to arrive','All registered parties per phase','One partner'],
      ['Who waits','Caller','One or more waiters (separate from workers)','The workers themselves','The parties (or awaitAdvance)','Both threads'],
      ['Reusable','–','No','Yes','Yes (many phases)','Yes'],
      ['Parties change at runtime','–','No','No (fixed)','Yes','Always 2'],
      ['Non-blocking arrival','–','countDown()','No','arrive()','No'],
      ['Barrier action','–','No','Yes (constructor)','onAdvance()','–']
    ]},
    {t:'exam', title:'Exam-ready points', items:[
      'CountDownLatch: one-shot; countDown by workers, await by waiter; await with timeout as safety net.',
      'CyclicBarrier: fixed parties wait for each other; reusable; barrier action; BrokenBarrierException.',
      'Phaser: dynamic parties (register/bulkRegister/arriveAndDeregister), multiple phases, arrive vs arriveAndAwaitAdvance.',
      'Exchanger: two threads swap data at a synchronization point via exchange().',
      'Pick the tool from the scenario wording: “after all X complete” → latch; “wait for each other each round” → barrier; “phases / join later” → phaser; “swap” → exchanger.'
    ]}
  ],
  quiz: [
    {q:'Manager must wait until 3 employees finish; employees do not wait for each other.', opts:['CyclicBarrier','CountDownLatch','Exchanger','Semaphore'], a:1, why:'Workers countDown and carry on; only the manager awaits.'},
    {q:'Racers must wait for each other at the end of EVERY lap.', opts:['CountDownLatch','CyclicBarrier','Exchanger','Future'], a:1, why:'The barrier is reusable each lap.'},
    {q:'A new racer must join after lap 2.', opts:['CyclicBarrier','Phaser','CountDownLatch','join()'], a:1, why:'Only Phaser supports dynamic registration.'},
    {q:'One thread waiting at a CyclicBarrier is interrupted. The others get…', opts:['Nothing','BrokenBarrierException','TimeoutException','They wait forever'], a:1, why:'The barrier breaks so nobody waits forever.'},
    {q:'Which Phaser method lets a thread finish its last phase and leave?', opts:['arrive()','arriveAndAwaitAdvance()','arriveAndDeregister()','register()'], a:2, why:'It reduces the registered parties.'}
  ]
});

CP.lessons.push({
  id: 'atomic', week: 'Week 10', mins: 25,
  title: 'Atomic variables and CAS',
  summary: 'AtomicInteger, AtomicBoolean, AtomicReference, compare-and-set, method pairs like incrementAndGet vs getAndIncrement.',
  oneThing: 'Atomic classes make single-variable updates thread-safe without locks using compare-and-swap (CAS): “set it to new only if it still equals expected, otherwise retry”.',
  blocks: [
    {t:'analogy', html:`<b>Editing a shared notice.</b> You note the version you read (v10). When saving, the board checks “is it still v10?”. If someone saved v11 meanwhile, your save is rejected and you re-read and try again. Nobody is ever locked out – they just retry.`},
    {t:'viz', id:'race'},
    {t:'h', text:'Compare-and-swap'},
    {t:'list', items:[
      'CAS(expected, new): atomically – if current == expected, set to new and return true; else return false and change nothing.',
      'A thread reads the value, computes the new value, tries CAS, and retries in a loop if it failed.',
      'Implemented by a single CPU instruction → <b>lock-free</b>: no blocking, no context switches, no deadlock.',
      'Package [[java.util.concurrent.atomic]]: AtomicInteger, AtomicLong, AtomicBoolean, AtomicReference, AtomicIntegerArray (and LongAdder for very high contention counters).'
    ]},
    {t:'h', text:'AtomicInteger methods'},
    {t:'table', head:['Method','Returns','Example (value 4)'], rows:[
      ['[[new AtomicInteger()]] / [[(5)]]','–','starts at 0 / 5'],
      ['[[get()]] / [[set(v)]]','value / void','4'],
      ['[[incrementAndGet()]]','new value','value 5, returns 5 (like ++x)'],
      ['[[getAndIncrement()]]','old value','returns 4, value 5 (like x++)'],
      ['[[decrementAndGet()]] / [[getAndDecrement()]]','new / old','3 / 4'],
      ['[[addAndGet(5)]]','new value','9'],
      ['[[getAndAdd(5)]]','old value','4 (value becomes 9)'],
      ['[[compareAndSet(4, 10)]]','boolean','true, value 10 (false if value ≠ 4)'],
      ['[[getAndSet(7)]]','old value','4, value 7'],
      ['[[updateAndGet(x -> x * 2)]]','new value','8']
    ]},
    {t:'code', title:'Counter with AtomicInteger', code:`import java.util.concurrent.atomic.AtomicInteger;

class Counter {
    private final AtomicInteger count = new AtomicInteger(0);
    public void increment() { count.incrementAndGet(); }   // atomic, no lock
    public int get() { return count.get(); }
}
// two threads × 1000 increments -> always 2000`},
    {t:'code', title:'AtomicBoolean: only one login at a time', code:`import java.util.concurrent.atomic.AtomicBoolean;

class LoginSystem {
    private final AtomicBoolean loggedIn = new AtomicBoolean(false);

    public void login() {
        if (loggedIn.compareAndSet(false, true)) {        // only one thread wins
            System.out.println(Thread.currentThread().getName() + " logged in");
            try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            loggedIn.set(false);                          // logout
            System.out.println(Thread.currentThread().getName() + " logged out");
        } else {
            System.out.println(Thread.currentThread().getName() + " – someone is already logged in");
        }
    }
}`},
    {t:'code', title:'AtomicReference: shared user status', code:`import java.util.concurrent.atomic.AtomicReference;

AtomicReference<String> status = new AtomicReference<>("OFFLINE");

status.compareAndSet("OFFLINE", "ONLINE");   // thread 1
status.compareAndSet("ONLINE", "BUSY");      // thread 2
status.compareAndSet("BUSY", "OFFLINE");     // thread 3
// compareAndSet compares REFERENCES (==), works here because literals are interned`},
    {t:'table', head:['','synchronized','volatile','Atomic'], rows:[
      ['Mutual exclusion / atomic compound op','Yes (any block)','No','Yes, for one variable'],
      ['Visibility','Yes','Yes','Yes'],
      ['Blocking','Yes','No','No (lock-free, retries)'],
      ['Multiple variables together','Yes','No','No – use a lock'],
      ['Performance','Lower under contention','Fast','Fast for single updates']
    ]},
    {t:'exam', title:'Exam-ready points', items:[
      'Atomic variables provide thread-safe, lock-free single-variable operations.',
      'Based on CAS: update only if the value still equals the expected value; retry on failure.',
      'incrementAndGet returns the new value; getAndIncrement returns the old value.',
      'AtomicBoolean.compareAndSet(false, true) for “only one thread may do this”.',
      'AtomicReference for objects (reference equality).',
      'Limit: cannot keep two different variables consistent together – use a lock.'
    ]}
  ],
  quiz: [
    {q:'value = 4. x = a.getAndIncrement(); What are x and value?', opts:['x=5, value=5','x=4, value=5','x=4, value=4','x=5, value=4'], a:1, why:'getAndX returns the old value.'},
    {q:'value = 10. a.compareAndSet(5, 20) returns…', opts:['true, value 20','false, value 10','true, value 5','exception'], a:1, why:'Current value is not the expected 5.'},
    {q:'Why are atomics usually faster than synchronized for a counter?', opts:['They skip memory visibility','They are lock-free CAS – no blocking or context switch','They use more threads','They are not thread-safe'], a:1, why:'Failed CAS just retries.'}
  ]
});

CP.lessons.push({
  id: 'collections', week: 'Week 10', mins: 35,
  title: 'Concurrent collections',
  summary: 'Why normal collections break, ConcurrentHashMap, CopyOnWriteArrayList, ArrayBlockingQueue, LinkedBlockingQueue, ConcurrentLinkedQueue.',
  oneThing: 'Normal ArrayList/HashMap are not thread-safe. Use ConcurrentHashMap for shared maps, CopyOnWriteArrayList for read-mostly lists, BlockingQueues for producer–consumer and ConcurrentLinkedQueue for a non-blocking queue.',
  blocks: [
    {t:'analogy', html:`<b>A shared register book.</b> If everyone writes in one notebook at once, entries get scribbled over (HashMap). ConcurrentHashMap is a book where each page has its own pen – different pages can be written at once. CopyOnWriteArrayList is a printed notice: readers read freely; to change it you print a whole new copy and swap it on the board.`},
    {t:'h', text:'What goes wrong with normal collections'},
    {t:'list', items:[
      'Lost updates and corrupted internal structure (e.g. HashMap resize gone wrong).',
      'Race conditions on check-then-act (“if (!map.containsKey(k)) map.put(k, v)”).',
      '[[ConcurrentModificationException]] when one thread iterates while another modifies.',
      'Inconsistent views – readers see half-updated data.',
      'Old fixes: [[Hashtable]], [[Vector]], [[Collections.synchronizedMap/List]] – they lock the <b>whole</b> collection for every call → poor scalability, and iteration still needs manual locking.'
    ]},
    {t:'h', text:'ConcurrentHashMap'},
    {t:'list', items:[
      'Thread-safe map with high concurrency. Java 8+: reads are lock-free (volatile reads); writes use CAS for empty buckets and lock <b>only the bucket being changed</b> (fine-grained). (Java 7 used 16 lock “segments”.)',
      'Atomic compound methods: [[putIfAbsent]], [[computeIfAbsent]], [[compute]], [[merge]], [[replace(k, old, new)]], [[remove(k, v)]].',
      'Iterators are <b>weakly consistent</b> – never throw ConcurrentModificationException.',
      '<b>No null</b> keys or values (null would be ambiguous: absent or null?).',
      '[[size()]] is an estimate under concurrent updates.'
    ]},
    {t:'code', title:'Counting logins safely', code:`import java.util.concurrent.*;

ConcurrentHashMap<String, Integer> logins = new ConcurrentHashMap<>();

// WRONG even with ConcurrentHashMap – check-then-act is two calls:
// logins.put(user, logins.getOrDefault(user, 0) + 1);

// RIGHT – one atomic call
logins.merge(user, 1, Integer::sum);
// or
logins.compute(user, (k, v) -> v == null ? 1 : v + 1);`},
    {t:'h', text:'CopyOnWriteArrayList'},
    {t:'list', items:[
      'Every write ([[add]], [[set]], [[remove]]) copies the whole underlying array, modifies the copy, then swaps the volatile reference.',
      'Reads need no lock; many threads read simultaneously (similar idea to a read-write lock).',
      'Iterators work on a <b>snapshot</b> – no ConcurrentModificationException, but they do not see later changes; [[iterator.remove()]] is unsupported.',
      'Great for read-heavy, rarely modified lists (event listeners, configuration). Bad for write-heavy lists (copying is O(n) each time).',
      'Methods: [[add(e)]], [[add(index, e)]], [[addAll]], [[addIfAbsent]], [[remove(index)]], [[remove(obj)]], [[removeAll]], [[replaceAll]].'
    ]},
    {t:'h', text:'Queues'},
    {t:'table', head:['Queue','Bounded?','Blocking?','Internals / notes'], rows:[
      ['[[ArrayBlockingQueue]]','Yes (capacity required)','Yes','Circular array, ONE ReentrantLock, two Conditions notEmpty/notFull, FIFO, optional fairness.'],
      ['[[LinkedBlockingQueue]]','Optional (default Integer.MAX_VALUE)','Yes','Linked nodes, TWO locks (putLock, takeLock) so producers and consumers do not block each other.'],
      ['[[ConcurrentLinkedQueue]]','No','No','Lock-free (CAS) linked queue; [[offer]]/[[poll]] never block; poll returns null when empty; size() is O(n).'],
      ['[[PriorityBlockingQueue]]','No','take blocks','Priority order.'],
      ['[[SynchronousQueue]]','0 capacity','Yes','Direct hand-off.']
    ]},
    {t:'table', head:['ArrayBlockingQueue','Behaviour when full / empty'], rows:[
      ['[[add(e)]]','Full → IllegalStateException'],
      ['[[offer(e)]]','Full → returns false, no wait'],
      ['[[put(e)]]','Full → waits for space'],
      ['[[poll()]]','Empty → returns null'],
      ['[[take()]]','Empty → waits for an element']
    ]},
    {t:'table', head:['Choose…','When…'], rows:[
      ['ConcurrentHashMap','Shared cache, counters, sessions accessed by many threads'],
      ['CopyOnWriteArrayList','Many readers, very few writers'],
      ['ArrayBlockingQueue','Bounded producer–consumer, backpressure'],
      ['LinkedBlockingQueue','High-throughput producer–consumer'],
      ['ConcurrentLinkedQueue','Non-blocking task queue where threads should never wait']
    ]},
    {t:'exam', title:'Exam-ready points', items:[
      'Normal collections are not thread-safe: corruption, lost updates, CME.',
      'ConcurrentHashMap: bucket-level locking + CAS, lock-free reads, atomic merge/compute/putIfAbsent, no nulls, weakly consistent iterators.',
      'CopyOnWriteArrayList: copy on every write, lock-free reads, snapshot iterators, read-heavy use.',
      'ArrayBlockingQueue: bounded, ReentrantLock + notFull/notEmpty conditions; add/offer/put and remove/poll/take differences.',
      'ConcurrentLinkedQueue: unbounded non-blocking CAS queue.'
    ]}
  ],
  quiz: [
    {q:'Which collection makes a full copy of the array on every add()?', opts:['ConcurrentHashMap','CopyOnWriteArrayList','ArrayBlockingQueue','ConcurrentLinkedQueue'], a:1, why:'That is the copy-on-write strategy.'},
    {q:'map.put("k", null) on a ConcurrentHashMap…', opts:['stores null','NullPointerException','ignored','CME'], a:1, why:'Nulls are not permitted.'},
    {q:'Thread-safe way to increment a count in a ConcurrentHashMap?', opts:['put(k, get(k)+1)','merge(k, 1, Integer::sum)','synchronized on a String','containsKey then put'], a:1, why:'merge is a single atomic operation.'},
    {q:'offer(e) on a full ArrayBlockingQueue…', opts:['blocks','returns false','throws IllegalStateException','replaces head'], a:1, why:'offer is the non-blocking, no-exception variant.'}
  ]
});
