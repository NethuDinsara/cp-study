/* Code lab.
   bug   : lines ending with  ⟪explanation⟫  are the buggy lines (marker is stripped when shown)
   fill  : ⟦answer|alternative⟧ becomes an input box; any listed answer is accepted (spaces ignored)
   predict: multiple choice about behaviour/output */
window.CP = window.CP || {};
CP.lab = [

{ id:'b-formative-w1', type:'bug', topic:'create', title:'Formative W1 answer – find the mistakes',
  intro:'This is a real student answer for “create a thread by extending Thread / implementing Runnable”. Click every line that would not compile or does not do what was intended.',
  code:`Public class NumberThread extends Thread {⟪"Public" must be lowercase "public" – Java is case-sensitive.⟫
    public NumberThread() {
    }
    @Override
    public void run() {
        System.out.println(Thread.currentThread().getName());
    }
}

public class NumberRunnable implements Runnable {
    public numRunnable() {}⟪Constructor name must match the class name (NumberRunnable); otherwise it is an invalid method declaration with no return type.⟫
    @Override
    public void run() {}⟪Empty body {} – the println below is now outside any method. Remove the {}.⟫
        System.out.println(Thread.currentThread.getName());⟪currentThread is a method – needs () : Thread.currentThread().getName()⟫
    }

class Main {
    public void static main(String[] args) {⟪Modifier order is wrong: must be public static void main.⟫
        Thread numThread = new Thread();⟪Creates a plain empty Thread – should be new NumberThread(); this thread runs nothing.⟫
        numThread.start()⟪Missing semicolon.⟫
        Thread numRun = new Thread(new NumberRunnable());
        numRun.start();
    }
}`},

{ id:'b-formative-w4', type:'bug', topic:'locks', title:'Formative W4 – ReentrantLock producer–consumer',
  intro:'A submitted answer for the ReentrantLock + Condition question. Find every bug (compile errors and logic errors).',
  code:`public class ProducerConsumer {
    private <List> String orders;⟪Invalid generic syntax. Should be: private List<String> orders;⟫
    private int maxCapacity = 5;
    private final Lock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public ProducerConsumer() { orders = new ArrayList<>(maxCapacity); }

    public void produce(String item) {
        lock.lock();
        try {
            while (orders.size == maxCapacity) {⟪size is a method: orders.size()⟫
                System.Out.println("Waiting to produce...");⟪System.out – lowercase "out".⟫
                notFull.await();
            }
            orders.add(item);
            notEmpty.signalAll();
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        } finally {
            lock.unlock();
        }
    }

    public void Consume() {⟪Method is called consume() in main – Java is case-sensitive (use lowercase consume).⟫
        lock.lock();
        try {
            while (orders.isEmpty) {⟪isEmpty is a method: orders.isEmpty()⟫
                notEmpty.await();
            }
            String item = orders.remove(0);
            notFull.signalAll();
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        } finally {
            lock.unlock();
        }
    }
}

public class Main {
    public static void main(String[] args) {
        ProducerConsumer pc = new ProducerConsumer();
        Thread[] producers = new Thread[2];
        Thread[] consumers = new Thread[2];
        for (int i = 0; i < 2; i++) {
            producers[i] = new Thread(() -> {
                for (int j = 0; j < 5; j++) pc.produce("Food");
            }, "producer" + (i + 1));
        }
        for (int i = 0; i < 2; i++) {
            consumers[i] = new Thread(() -> {
                for (int j = 0; j < 5; j++) pc.consume();
            }, "producer" + (i + 1));⟪Consumer threads are named "producer…" – misleading output. Use "consumer" + (i + 1).⟫
        }
        for (Thread producers : producer) {⟪Variables swapped: should be for (Thread producer : producers)⟫
            producer.start();
        }
        for (Thread consumers : consumer) {⟪Should be for (Thread consumer : consumers)⟫
            consumer.start();
        }
    }
}`},

{ id:'b-formative-w6', type:'bug', topic:'sem', title:'Formative W6 – treatment beds with semaphores',
  intro:'Find the problems in this semaphore answer.',
  code:`class TreatmentBeds {
    private final Semaphore emptySlots = new Semaphore(5, true);
    private final Semaphore occupiedSlots = new Semaphore(0, true);
    private final Semaphore mutex = new Semaphore(1, true);
    private List<int> list = new ArrayList<>();⟪Generics cannot use primitives – List<Integer>.⟫

    public void getBed(int patientID) {
        try {
            emptySlots.acquire();
            mutex.acquire();
            list.add(patientID);
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        } finally {
            occupiedSlots.release();⟪Released in finally even if acquire() was interrupted – creates permits that do not correspond to a patient. Release only after a successful add (and mutex should be released before signalling).⟫
            mutex.release();⟪mutex is released even if mutex.acquire() never succeeded (e.g. interrupted while waiting on emptySlots) – this would add an extra mutex permit and break mutual exclusion.⟫
        }
    }

    public void removeBed() {
        try {
            occupiedSlots.acquire();
            mutex.acquire();
            int patient = list.remove(0);
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        } finally {
            emptySlots.release();
            mutex.release();
        }
    }
}

class Main {
    public static void main(String[] args) {
        TreatmentBeds treatment = new TreatmentBeds();
        Thread[] newPatients = new Thread[6];
        for (new : newPatients) {⟪Not valid Java. Should create threads: newPatients[i] = new Thread(() -> treatment.getBed(id), "Patient-" + id);⟫
            treatment.getBed(newPatients[]);⟪Invalid array access and the method is called on main, not inside a thread – no concurrency.⟫
        }
        for (Thread n : newPatients) {
            new.start();⟪"new" is a keyword – should be n.start().⟫
        }
    }
}`},

{ id:'b-wait-outside', type:'bug', topic:'waitnotify', title:'Mailbox that crashes',
  intro:'This mailbox throws exceptions or behaves wrongly. Find the bugs.',
  code:`public class Mailbox {
    private final Object lock = new Object();
    private Integer slot;
    private boolean available = false;

    public void put(int value) throws InterruptedException {⟪Not synchronized on anything – wait()/notify() below would throw IllegalMonitorStateException.⟫
        if (available) {⟪Must be while, not if – spurious wakeups / another producer may fill the slot first.⟫
            wait();
        }
        slot = value;
        available = true;
        notifyAll();
    }

    public int get() throws InterruptedException {
        synchronized (lock) {
            while (!available) {
                wait();⟪Waiting on "this" while holding "lock" → IllegalMonitorStateException. Use lock.wait().⟫
            }
            available = false;
            lock.notifyAll();
            return slot;
        }
    }
}`},

{ id:'b-lock-try', type:'bug', topic:'locks', title:'ReentrantLock misuse',
  intro:'Find the three mistakes.',
  code:`class Inventory {
    private int stock = 10;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition hasStock = lock.newCondition();

    public void remove() throws InterruptedException {
        lock.lock();
        while (stock == 0) {
            hasStock.wait();⟪Condition uses await(), not wait(). wait() here throws IllegalMonitorStateException.⟫
        }
        stock--;
        lock.unlock();⟪unlock() not in a finally block – if an exception occurs the lock is never released.⟫
    }

    public void add() {
        try {
            lock.lock();⟪lock() should be called before try; if it is inside try and fails, finally would unlock a lock never held.⟫
            stock++;
            hasStock.signal();
        } finally {
            lock.unlock();
        }
    }
}`},

{ id:'b-semaphore-order', type:'bug', topic:'sem', title:'Bounded buffer that deadlocks',
  intro:'Under load this program freezes. Click the line(s) responsible.',
  code:`class Buffer {
    private final Queue<Integer> q = new LinkedList<>();
    private final Semaphore empty = new Semaphore(5);
    private final Semaphore full  = new Semaphore(5);⟪full must start at 0 – no items exist yet, otherwise consumers poll an empty queue (null).⟫
    private final Semaphore mutex = new Semaphore(1);

    public void produce(int x) throws InterruptedException {
        mutex.acquire();⟪Acquiring mutex BEFORE empty: when the buffer is full the producer sleeps holding mutex and consumers can never enter → deadlock.⟫
        empty.acquire();
        q.add(x);
        mutex.release();
        full.release();
    }

    public int consume() throws InterruptedException {
        full.acquire();
        mutex.acquire();
        int x = q.poll();
        mutex.release();
        full.release();⟪Should release empty (a slot was freed), not full.⟫
        return x;
    }
}`},

{ id:'b-pool', type:'bug', topic:'pools', title:'Executor that never ends',
  intro:'The program prints all results but the JVM never exits, and some work is wasted. Find the bugs.',
  code:`public class Reports {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Future<Integer>> results = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            int id = i;
            Future<Integer> f = pool.submit(() -> id * id);
            System.out.println(f.get());⟪Calling get() right after submit blocks until that task finishes – tasks run one after another. Submit all, then collect.⟫
            results.add(f);
        }
        Thread t = new Thread(() -> 42);⟪Thread only accepts a Runnable; a lambda returning a value is a Callable – compile error.⟫
        System.out.println("done");
    }⟪Missing pool.shutdown() – the non-daemon pool threads keep the JVM alive forever.⟫
}`},

{ id:'b-daemon', type:'bug', topic:'sched', title:'Daemon and priority mistakes',
  intro:'Find the lines that throw an exception at runtime.',
  code:`public class Background {
    public static void main(String[] args) {
        Thread logger = new Thread(() -> System.out.println("logging"));
        logger.start();
        logger.setDaemon(true);⟪setDaemon after start() → IllegalThreadStateException. Call it before start().⟫
        Thread worker = new Thread(() -> System.out.println("work"));
        worker.setPriority(11);⟪Priority must be 1–10 → IllegalArgumentException.⟫
        worker.start();
        worker.start();⟪A thread can only be started once → IllegalThreadStateException.⟫
    }
}`},

{ id:'b-chm', type:'bug', topic:'collections', title:'Not-so-thread-safe map',
  intro:'This login counter uses a concurrent map but still loses counts. Find the problems.',
  code:`public class Logins {
    private final Map<String, Integer> counts = new HashMap<>();⟪HashMap is not thread-safe – use ConcurrentHashMap.⟫
    private final List<String> listeners = new ArrayList<>();

    public void login(String user) {
        int c = counts.getOrDefault(user, 0);
        counts.put(user, c + 1);⟪get then put is check-then-act – two threads can read the same value and lose an update. Use counts.merge(user, 1, Integer::sum).⟫
        for (String l : listeners) notify(l);⟪Iterating a plain ArrayList while another thread adds a listener → ConcurrentModificationException. Use CopyOnWriteArrayList for read-mostly listener lists.⟫
    }
}`},

/* ---------------- fill in the blanks ---------------- */
{ id:'f-ticket', type:'fill', topic:'waitnotify', title:'Fill in: single-slot monitor',
  intro:'Complete the synchronized single-slot buffer.',
  code:`public ⟦synchronized⟧ void put(String item) throws InterruptedException {
    ⟦while⟧ (available) {
        ⟦wait()⟧;
    }
    slot = item;
    available = ⟦true⟧;
    ⟦notifyAll()|notify()⟧;
}

public synchronized String take() throws ⟦InterruptedException⟧ {
    while (⟦!available⟧) {
        wait();
    }
    available = false;
    notifyAll();
    return slot;
}`},

{ id:'f-reentrant', type:'fill', topic:'locks', title:'Fill in: ReentrantLock + Condition',
  intro:'Complete the producer method.',
  code:`private final Lock lock = new ⟦ReentrantLock⟧();
private final Condition notFull = lock.⟦newCondition()⟧;
private final Condition notEmpty = lock.newCondition();

public void produce(int x) throws InterruptedException {
    lock.⟦lock()⟧;
    try {
        while (queue.size() == CAPACITY) {
            notFull.⟦await()⟧;
        }
        queue.add(x);
        notEmpty.⟦signal()|signalAll()⟧;
    } ⟦finally⟧ {
        lock.⟦unlock()⟧;
    }
}`},

{ id:'f-semaphore', type:'fill', topic:'sem', title:'Fill in: three-semaphore buffer',
  intro:'Capacity is 10.',
  code:`Semaphore empty = new Semaphore(⟦10⟧);
Semaphore full  = new Semaphore(⟦0⟧);
Semaphore mutex = new Semaphore(⟦1⟧);

void produce(int x) throws InterruptedException {
    ⟦empty⟧.acquire();
    ⟦mutex⟧.acquire();
    buffer.add(x);
    mutex.⟦release()⟧;
    ⟦full⟧.release();
}

int consume() throws InterruptedException {
    ⟦full⟧.acquire();
    mutex.acquire();
    int x = buffer.poll();
    mutex.release();
    ⟦empty⟧.release();
    return x;
}`},

{ id:'f-rw', type:'fill', topic:'rw', title:'Fill in: ReadWriteLock',
  intro:'Complete the reader and writer.',
  code:`private final ReadWriteLock rw = new ⟦ReentrantReadWriteLock⟧(true);

public double read() {
    rw.⟦readLock()⟧.lock();
    try {
        return value;
    } finally {
        rw.readLock().⟦unlock()⟧;
    }
}

public void write(double v) {
    rw.⟦writeLock()⟧.lock();
    try {
        value = v;
    } finally {
        rw.writeLock().unlock();
    }
}`},

{ id:'f-pool', type:'fill', topic:'custompool', title:'Fill in: custom ThreadPoolExecutor',
  intro:'core 2, max 4, keep-alive 30 seconds, bounded queue of 5, run rejected tasks in the caller.',
  code:`ThreadPoolExecutor pool = new ⟦ThreadPoolExecutor⟧(
    ⟦2⟧,
    ⟦4⟧,
    30, TimeUnit.⟦SECONDS⟧,
    new ⟦ArrayBlockingQueue⟧<>(5),
    new ThreadPoolExecutor.⟦CallerRunsPolicy⟧());

for (int i = 0; i < 20; i++) pool.⟦execute|submit⟧(new Task(i));

pool.⟦shutdown()⟧;
pool.⟦awaitTermination⟧(10, TimeUnit.SECONDS);`},

{ id:'f-callable', type:'fill', topic:'callable', title:'Fill in: Callable and Future',
  intro:'Complete the bill calculator.',
  code:`class Bill implements ⟦Callable⟧<Double> {
    public Double ⟦call()⟧ throws Exception {
        return units * rate;
    }
}

ExecutorService ex = Executors.⟦newFixedThreadPool⟧(3);
⟦Future⟧<Double> f = ex.⟦submit⟧(new Bill());
double amount = f.⟦get()⟧;          // blocks until ready
ex.shutdown();`},

{ id:'f-latch-barrier', type:'fill', topic:'coord', title:'Fill in: latch, barrier, phaser',
  intro:'Use the right methods.',
  code:`CountDownLatch latch = new CountDownLatch(3);
// each worker when done:
latch.⟦countDown()⟧;
// manager:
latch.⟦await()⟧;

CyclicBarrier barrier = new CyclicBarrier(3, () -> System.out.println("lap done"));
// each racer at the end of a lap:
barrier.⟦await()⟧;   // throws InterruptedException and ⟦BrokenBarrierException⟧

Phaser phaser = new Phaser(3);
phaser.⟦arriveAndAwaitAdvance()⟧;   // finish phase, wait for others
phaser.⟦register()⟧;                // add one more party
phaser.⟦arriveAndDeregister()⟧;     // finish and leave`},

{ id:'f-virtual', type:'fill', topic:'virtual', title:'Fill in: virtual threads',
  intro:'Create, name and wait for virtual threads.',
  code:`Thread v = Thread.⟦ofVirtual()⟧.name("Order-1").⟦start⟧(() -> process());
v.⟦join()⟧;     // virtual threads are daemon – wait for it

try (ExecutorService ex = Executors.⟦newVirtualThreadPerTaskExecutor()⟧) {
    for (int i = 0; i < 10_000; i++) ex.submit(() -> callApi());
}
System.out.println(v.⟦isVirtual()⟧);   // true`},

{ id:'f-atomic', type:'fill', topic:'atomic', title:'Fill in: atomics',
  intro:'Value starts at 4.',
  code:`AtomicInteger a = new AtomicInteger(4);
int x = a.⟦getAndIncrement()⟧;   // x == 4, a == 5
int y = a.⟦incrementAndGet()⟧;   // y == 6, a == 6
boolean ok = a.⟦compareAndSet⟧(6, 10); // true, a == 10

AtomicBoolean busy = new AtomicBoolean(⟦false⟧);
if (busy.compareAndSet(false, ⟦true⟧)) { /* only one thread gets here */ }`},

{ id:'f-start', type:'fill', topic:'create', title:'Fill in: start three threads properly',
  intro:'Mock Q3(b) fix.',
  code:`manager.⟦start()⟧;
worker_1.⟦start()⟧;
worker_2.⟦start()⟧;
manager.⟦join()⟧;       // main waits for manager to finish
Thread t = new Thread(new Task(), "Worker");   // Task implements ⟦Runnable⟧
t.⟦setDaemon⟧(true);    // must be called before start()`},

/* ---------------- predict the behaviour ---------------- */
{ id:'p-run', type:'predict', topic:'create', title:'What does it print?',
  code:`Thread t = new Thread(() ->
    System.out.println(Thread.currentThread().getName()), "Worker");
t.run();
t.start();`,
  q:'Output (in order)?', opts:['Worker, Worker','main, Worker','Worker, main','main, main'], a:1,
  why:'run() executes on main. start() then creates the Worker thread. (start after run is fine: the thread was still NEW.)'},

{ id:'p-join', type:'predict', topic:'create', title:'Will "Done" print last?',
  code:`Thread t = new Thread(() -> {
    for (int i = 1; i <= 3; i++) System.out.println(i);
});
t.start();
System.out.println("Done");`,
  q:'Which is guaranteed?', opts:['Done is printed last','Done is printed first','1,2,3 always appear in order but Done can be anywhere among them','It deadlocks'], a:2,
  why:'Within one thread the order is fixed; between threads it is not. Add t.join() before printing Done to guarantee it is last.'},

{ id:'p-count', type:'predict', topic:'race', title:'Final count?',
  code:`class C { int n = 0; void inc() { n++; } }
C c = new C();
Runnable r = () -> { for (int i = 0; i < 100_000; i++) c.inc(); };
Thread a = new Thread(r), b = new Thread(r);
a.start(); b.start(); a.join(); b.join();
System.out.println(c.n);`,
  q:'What is printed?', opts:['Always 200000','Usually less than 200000','Always 100000','Compile error'], a:1,
  why:'n++ is not atomic – lost updates. Fix with synchronized inc() or AtomicInteger.'},

{ id:'p-sleep-lock', type:'predict', topic:'waitnotify', title:'sleep inside synchronized',
  code:`synchronized void a() throws InterruptedException {
    Thread.sleep(2000);
}
synchronized void b() { System.out.println("b"); }
// T1 calls a() and T2 calls b() on the same object, T1 first`,
  q:'When does T2 print "b"?', opts:['Immediately','After about 2 seconds','Never','Only after notify()'], a:1,
  why:'sleep does not release the lock, so T2 is BLOCKED until a() returns.'},

{ id:'p-wait-lock', type:'predict', topic:'waitnotify', title:'wait inside synchronized',
  code:`synchronized void a() throws InterruptedException {
    wait();
}
synchronized void b() { System.out.println("b"); notify(); }
// T1 calls a(), then T2 calls b() on the same object`,
  q:'What happens?', opts:['T2 blocks forever','T2 prints "b" and T1 later continues','IllegalMonitorStateException','T1 prints b'], a:1,
  why:'wait releases the monitor, so T2 can enter b(); notify wakes T1, which continues after re-acquiring the lock.'},

{ id:'p-pool-trace', type:'predict', topic:'custompool', title:'How many threads?',
  code:`new ThreadPoolExecutor(3, 6, 60, TimeUnit.SECONDS,
                       new ArrayBlockingQueue<>(4));
// 12 long-running tasks submitted at once, default policy`,
  q:'Result?', opts:['3 threads, 9 queued','6 threads, 4 queued, 2 rejected','6 threads, 6 queued','12 threads'], a:1,
  why:'3 core; next 4 queued; queue full → extra threads for tasks 8–10 (6 total); tasks 11–12 rejected with RejectedExecutionException (the first one stops the loop if not caught).'},

{ id:'p-fixed-reject', type:'predict', topic:'pools', title:'Fixed pool rejection',
  code:`ExecutorService ex = Executors.newFixedThreadPool(2);
for (int i = 0; i < 1000; i++) ex.execute(longTask);`,
  q:'How many tasks are rejected?', opts:['998','0','2','500'], a:1,
  why:'The fixed pool’s LinkedBlockingQueue is unbounded – nothing is rejected (but memory can grow).'},

{ id:'p-latch', type:'predict', topic:'coord', title:'Latch count',
  code:`CountDownLatch l = new CountDownLatch(3);
l.countDown(); l.countDown();
boolean ok = l.await(1, TimeUnit.SECONDS);
System.out.println(ok + " " + l.getCount());`,
  q:'Output?', opts:['true 0','false 1','true 1','blocks forever'], a:1,
  why:'Count is 1, so the timed await returns false after 1 second.'},

{ id:'p-atomic', type:'predict', topic:'atomic', title:'Atomic arithmetic',
  code:`AtomicInteger a = new AtomicInteger(5);
System.out.print(a.getAndAdd(3) + " ");
System.out.print(a.addAndGet(2) + " ");
System.out.print(a.compareAndSet(9, 0) + " ");
System.out.print(a.get());`,
  q:'Output?', opts:['5 10 false 10','8 10 true 0','5 10 true 0','5 7 false 7'], a:0,
  why:'getAndAdd returns old 5 (value 8); addAndGet → 10; CAS expects 9 but value is 10 → false; value stays 10.'},

{ id:'p-virtual', type:'predict', topic:'virtual', title:'Virtual thread and main',
  code:`public static void main(String[] args) {
    Thread.ofVirtual().start(() -> {
        try { Thread.sleep(100); } catch (InterruptedException e) {}
        System.out.println("hello");
    });
}`,
  q:'Output?', opts:['hello','Probably nothing','Exception','hello twice'], a:1,
  why:'Virtual threads are daemon; main ends and the JVM exits before the sleep is over.'},

{ id:'p-barrier', type:'predict', topic:'coord', title:'Barrier with too few parties',
  code:`CyclicBarrier b = new CyclicBarrier(3);
// only 2 threads ever call b.await()`,
  q:'What happens?', opts:['Both continue','Both wait forever','Exception immediately','One continues'], a:1,
  why:'The barrier needs 3 parties. Use await(timeout) to avoid this – a timeout breaks the barrier.'},

{ id:'p-states', type:'predict', topic:'lifecycle', title:'Which state?',
  code:`Thread t = new Thread(() -> {
    synchronized (lock) { }
});
synchronized (lock) {
    t.start();
    Thread.sleep(200);
    System.out.println(t.getState());
}`,
  q:'Printed state?', opts:['RUNNABLE','WAITING','BLOCKED','TIMED_WAITING'], a:2,
  why:'main holds the lock, so t is waiting to enter the synchronized block.'},

{ id:'p-cow', type:'predict', topic:'collections', title:'Iterating while adding',
  code:`List<Integer> list = new CopyOnWriteArrayList<>(List.of(1, 2, 3));
for (Integer x : list) {
    if (x == 1) list.add(99);
}
System.out.println(list.size());`,
  q:'Output?', opts:['ConcurrentModificationException','4','3','Infinite loop'], a:1,
  why:'The iterator uses a snapshot; the add creates a new array. With ArrayList this would throw CME.'}
];
