/* Lessons 7–12 : Weeks 2–6 coordination */
window.CP = window.CP || {};
CP.lessons = CP.lessons || [];

CP.lessons.push({
  id: 'waitnotify', week: 'Week 2–3', mins: 45,
  title: 'wait / notify and the producer–consumer problem',
  summary: 'wait(), notify(), notifyAll(), why while not if, single-slot and multi-slot buffers.',
  oneThing: 'wait() releases the lock and sleeps until notified; notify() wakes one waiter; notifyAll() wakes all. Always call them inside synchronized on the same object, and always wait inside a while loop that re-checks the condition.',
  blocks: [
    {t:'analogy', html:`<b>The waiter and the chef.</b> The waiter (producer) puts an order slip on a hook that holds one slip. If the hook is already full he must <i>wait</i>. The chef (consumer) takes the slip; if the hook is empty she must <i>wait</i>. Each one rings the bell (<i>notify</i>) after changing the hook so the other wakes up.`},
    {t:'viz', id:'buffer'},
    {t:'h', text:'The producer–consumer problem'},
    {t:'list', items:[
      'One or more <b>producers</b> create items and put them into a shared <b>buffer</b>; one or more <b>consumers</b> take items out.',
      'Rules: (1) producer waits if the buffer is <b>full</b>; (2) consumer waits if the buffer is <b>empty</b>; (3) only one thread modifies the buffer at a time.',
      '<b>Single-slot</b> (mailbox): buffer holds one item – a [[boolean available]] flag is enough.',
      '<b>Multi-slot / bounded buffer</b>: buffer holds N items – use a [[List]]/[[Queue]] and check [[size() == CAPACITY]] / [[isEmpty()]].',
      'Mutual exclusion alone (synchronized) is not enough – we also need threads to <b>wait and signal</b> (condition synchronization).'
    ]},
    {t:'h', text:'wait, notify, notifyAll'},
    {t:'table', head:['Method','What it does','When to use'], rows:[
      ['[[wait()]]','Releases the object’s lock and puts the thread in the WAITING state (wait set) until notified/interrupted; then it re-acquires the lock before returning.','When the condition the thread needs is not true yet (buffer full/empty).'],
      ['[[wait(ms)]]','Same but gives up after ms (TIMED_WAITING).','To avoid waiting forever.'],
      ['[[notify()]]','Wakes <b>one arbitrary</b> thread waiting on that object. You cannot choose which.','Only when all waiters are equivalent and any one can proceed (e.g. one producer + one consumer).'],
      ['[[notifyAll()]]','Wakes <b>all</b> threads waiting on that object; they compete for the lock, one wins, the others go BLOCKED then re-check.','Safer default, especially with several producers and consumers sharing one wait set.']
    ]},
    {t:'list', items:[
      'They are methods of [[Object]], not Thread – every object has a wait set.',
      'Must be called while holding that object’s lock (inside synchronized on the same object), otherwise [[IllegalMonitorStateException]].',
      'wait() throws [[InterruptedException]] (checked) – catch it or declare it.',
      'notify() does not release the lock immediately – the lock is released when the notifier leaves the synchronized block.',
      'If nobody is waiting, notify() does nothing (the signal is lost, it is not stored).'
    ]},
    {t:'h', text:'Why while, not if?'},
    {t:'list', items:[
      '<b>Spurious wakeup</b> – a thread can wake from wait() without being notified.',
      '<b>Stolen condition</b> – with several consumers, a woken consumer may find another consumer already took the item.',
      'With notifyAll() producers wake producers too; they must re-check and go back to waiting.',
      'A [[while]] loop re-checks the condition after every wakeup; an [[if]] checks only once and may proceed when the buffer is still full/empty → corruption or exceptions.'
    ]},
    {t:'code', title:'Single-slot mailbox (formative W2: TicketCounter)', code:`public class TicketCounter {
    private String ticket;
    private boolean isAvailable = false;          // is there a ticket on the counter?

    public synchronized void placeTicket(String t) throws InterruptedException {
        while (isAvailable) {                      // counter full -> clerk waits
            System.out.println(Thread.currentThread().getName() + ": counter FULL, waiting");
            wait();                                // releases the lock
        }
        ticket = t;
        isAvailable = true;
        System.out.println(Thread.currentThread().getName() + ": placed " + t);
        notifyAll();                               // wake the student
    }

    public synchronized String collectTicket() throws InterruptedException {
        while (!isAvailable) {                     // counter empty -> student waits
            System.out.println(Thread.currentThread().getName() + ": counter EMPTY, waiting");
            wait();
        }
        String t = ticket;
        isAvailable = false;
        System.out.println(Thread.currentThread().getName() + ": collected " + t);
        notifyAll();                               // wake the clerk
        return t;
    }
}`},
    {t:'code', title:'Multi-slot bounded buffer with synchronized', code:`import java.util.LinkedList;
import java.util.Queue;

public class OrderCounter {
    private final Queue<String> orders = new LinkedList<>();
    private final int CAPACITY = 3;

    public synchronized void placeOrder(String order) throws InterruptedException {
        while (orders.size() == CAPACITY) wait();      // full
        orders.add(order);
        System.out.println(Thread.currentThread().getName() + " placed " + order);
        notifyAll();
    }

    public synchronized String takeOrder() throws InterruptedException {
        while (orders.isEmpty()) wait();                // empty
        String order = orders.poll();                   // FIFO
        System.out.println(Thread.currentThread().getName() + " took " + order);
        notifyAll();
        return order;
    }
}`},
    {t:'code', title:'Producer, consumer and Main', code:`// uses the TicketCounter monitor class above
class TicketClerk implements Runnable {               // producer
    private final TicketCounter counter;
    TicketClerk(TicketCounter c) { counter = c; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                System.out.println("Clerk generating Ticket #" + i);
                Thread.sleep(300);                       // time to generate
                counter.placeTicket("Ticket #" + i);
            }
            System.out.println("Clerk finished");
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class Student implements Runnable {                    // consumer
    private final TicketCounter counter;
    Student(TicketCounter c) { counter = c; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                counter.collectTicket();
                Thread.sleep(500);                       // time to process
            }
            System.out.println("Student collected all tickets");
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        TicketCounter counter = new TicketCounter();     // ONE shared object
        Thread clerk   = new Thread(new TicketClerk(counter), "Clerk");
        Thread student = new Thread(new Student(counter), "Student");
        clerk.start();
        student.start();
        clerk.join();
        student.join();
        System.out.println("Counter closed");
    }
}`},
    {t:'h', text:'wait() vs sleep()'},
    {t:'table', head:['','wait()','sleep()'], rows:[
      ['Class','Object (instance method)','Thread (static method)'],
      ['Releases lock?','Yes','No'],
      ['Must hold lock?','Yes, inside synchronized','No'],
      ['Woken by','notify/notifyAll, timeout, interrupt','Time expiring, interrupt'],
      ['Purpose','Coordination between threads','Pause / simulate time']
    ]},
    {t:'exam', title:'Exam-ready points (Mock Q7b – 9 marks)', items:[
      'wait(): called inside synchronized; releases monitor; thread goes to WAITING in the object’s wait set until notify/notifyAll/interrupt; re-acquires lock before continuing.',
      'notify(): wakes one arbitrary waiting thread on the same object; the lock is released only when the notifier exits the block.',
      'notifyAll(): wakes all waiting threads; they compete for the lock; others go back to waiting after re-checking.',
      'All three must be called while holding the object’s lock, else IllegalMonitorStateException.',
      'Use wait() when a condition is not met (buffer full/empty).',
      'Use notify() when any single waiter can proceed and all waiters are of the same kind (efficient).',
      'Use notifyAll() when waiters wait for different conditions (producers & consumers in one wait set) to avoid a missed signal/deadlock.',
      'Always wait inside a while loop because of spurious wakeups and changed conditions.',
      'Example: single-slot producer–consumer.'
    ]},
    {t:'trap', items:[
      'Calling [[wait()]] on [[this]] inside [[synchronized(lock)]] → IllegalMonitorStateException. Wait and notify on the object you locked.',
      'Forgetting to notify → the other thread waits forever.',
      'Using notify() with 2 producers + 2 consumers can wake the wrong kind (a producer wakes a producer) and everyone ends up waiting.'
    ]}
  ],
  quiz: [
    {q:'What happens if wait() is called outside a synchronized block?', opts:['Thread waits normally','IllegalMonitorStateException','Compile error','InterruptedException'], a:1, why:'The thread must own the object’s monitor to call wait/notify.'},
    {q:'Why use while(!available) wait(); instead of if?', opts:['It is faster','To re-check the condition after spurious wakeups or when another thread took the item','if is not allowed with wait','To avoid InterruptedException'], a:1, why:'When the thread wakes up the condition may still be false.'},
    {q:'Producer calls notify() inside a synchronized method. When does the consumer actually continue?', opts:['Immediately','After the producer exits the synchronized method and the consumer re-acquires the lock','Never','After 1 second'], a:1, why:'notify does not release the lock.'},
    {q:'2 producers and 2 consumers share one object and use notify(). Risk?', opts:['None','A producer may wake another producer; signals get “wasted” and all threads can end up waiting','Data race','Compile error'], a:1, why:'One wait set holds both kinds of thread – notifyAll (or Conditions) avoids this.'},
    {q:'Which statement about wait() is true?', opts:['It is a Thread static method','It keeps the lock','It releases the lock and must be called while holding it','It needs no exception handling'], a:2, why:'wait releases the monitor; sleep does not.'}
  ]
});

CP.lessons.push({
  id: 'locks', week: 'Week 3–4', mins: 45,
  title: 'BlockingQueue and ReentrantLock with Conditions',
  summary: 'BlockingQueue put/take, ReentrantLock lock/unlock/tryLock, Conditions await/signal, fairness, comparison table.',
  oneThing: 'BlockingQueue does all the waiting for you (put blocks when full, take blocks when empty). ReentrantLock is a manual lock: lock() at the start, unlock() in finally, with separate Condition objects (notFull, notEmpty) for waiting.',
  blocks: [
    {t:'analogy', html:`<b>Three ways to run the kitchen hook.</b> synchronized = a single shared bell that wakes everybody. ReentrantLock + Conditions = two separate bells, one for waiters (“space free”) and one for chefs (“order ready”). BlockingQueue = an automatic conveyor belt that stops and starts by itself.`},
    {t:'h', text:'BlockingQueue'},
    {t:'p', html:`A thread-safe queue from [[java.util.concurrent]] that handles locking, waiting and signalling internally.`},
    {t:'table', head:['Action','Throws exception','Returns special value','Blocks','Times out'], rows:[
      ['Insert','[[add(e)]] → IllegalStateException if full','[[offer(e)]] → false','[[put(e)]]','[[offer(e, t, unit)]]'],
      ['Remove','[[remove()]] → NoSuchElementException','[[poll()]] → null','[[take()]]','[[poll(t, unit)]]'],
      ['Examine','[[element()]]','[[peek()]]','–','–']
    ]},
    {t:'table', head:['Implementation','Notes'], rows:[
      ['[[ArrayBlockingQueue]]','Bounded (capacity required), array based, one lock, optional fairness.'],
      ['[[LinkedBlockingQueue]]','Optionally bounded (default Integer.MAX_VALUE), separate put/take locks, high throughput.'],
      ['[[PriorityBlockingQueue]]','Unbounded, ordered by priority.'],
      ['[[SynchronousQueue]]','Zero capacity – each put waits for a take (direct hand-off).']
    ]},
    {t:'code', title:'Producer–consumer with BlockingQueue', code:`import java.util.concurrent.*;

public class ParkingSystem {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> buffer = new ArrayBlockingQueue<>(8);   // capacity 8

        Thread sensor = new Thread(() -> {                // producer
            try {
                for (int i = 1; i <= 5; i++) {
                    buffer.put("Vehicle-" + i);           // blocks if full
                    System.out.println("Detected Vehicle-" + i);
                    Thread.sleep(200);
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }, "Sensor");

        Thread manager = new Thread(() -> {               // consumer
            try {
                for (int i = 1; i <= 5; i++) {
                    String v = buffer.take();             // blocks if empty
                    System.out.println("Processed " + v);
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }, "Manager");

        sensor.start(); manager.start();
        sensor.join();  manager.join();
    }
}`},
    {t:'p', html:`Single-slot vs multi-slot with a BlockingQueue: just change the capacity ([[new ArrayBlockingQueue<>(1)]]). No [[while]], no [[wait]], no [[notify]] needed. put/take still throw InterruptedException because a blocked thread can be interrupted.`},
    {t:'h', text:'ReentrantLock'},
    {t:'list', items:[
      'From [[java.util.concurrent.locks]]. An explicit lock object: [[lock.lock()]] … [[lock.unlock()]].',
      '<b>Reentrant</b>: the holding thread can lock it again (hold count).',
      '<b>Always unlock in finally</b> – if an exception skips unlock(), the lock is held forever and other threads block forever (deadlock-like).',
      '[[tryLock()]] – returns true/false immediately instead of waiting. [[tryLock(2, TimeUnit.SECONDS)]] – waits at most 2 s.',
      '[[lockInterruptibly()]] – waiting for the lock can be cancelled by interrupt.',
      '<b>Fairness</b>: [[new ReentrantLock(true)]] gives the lock to the longest-waiting thread (FIFO) – prevents starvation, lower throughput. Default is unfair.',
      '<b>Conditions</b>: [[lock.newCondition()]] creates separate wait sets. [[await()]] = wait, [[signal()]] = notify, [[signalAll()]] = notifyAll.'
    ]},
    {t:'code', title:'Producer–consumer with ReentrantLock + Condition (formative W4, corrected)', code:`import java.util.*;
import java.util.concurrent.locks.*;

class ProducerConsumer {
    private final List<String> orders = new ArrayList<>();
    private final int maxCapacity = 5;
    private final Lock lock = new ReentrantLock(true);           // fair lock
    private final Condition notFull  = lock.newCondition();      // producers wait here
    private final Condition notEmpty = lock.newCondition();      // consumers wait here

    public void produce(String item) throws InterruptedException {
        lock.lock();
        try {
            while (orders.size() == maxCapacity) {
                System.out.println(Thread.currentThread().getName() + " waiting – buffer full");
                notFull.await();                     // releases lock while waiting
            }
            orders.add(item);
            System.out.println(Thread.currentThread().getName() + " produced " + item
                               + " size=" + orders.size());
            notEmpty.signalAll();                    // wake consumers only
        } finally {
            lock.unlock();                           // ALWAYS in finally
        }
    }

    public String consume() throws InterruptedException {
        lock.lock();
        try {
            while (orders.isEmpty()) {
                System.out.println(Thread.currentThread().getName() + " waiting – buffer empty");
                notEmpty.await();
            }
            String item = orders.remove(0);
            System.out.println(Thread.currentThread().getName() + " consumed " + item);
            notFull.signalAll();                     // wake producers only
            return item;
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
            final int id = i + 1;
            producers[i] = new Thread(() -> {
                try { for (int j = 1; j <= 5; j++) pc.produce("Food-" + id + "-" + j); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Producer-" + id);
            consumers[i] = new Thread(() -> {
                try { for (int j = 1; j <= 5; j++) pc.consume(); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Consumer-" + id);
        }
        for (Thread p : producers) p.start();
        for (Thread c : consumers) c.start();
    }
}`},
    {t:'code', title:'tryLock – do something else instead of waiting', code:`if (lock.tryLock()) {               // or lock.tryLock(1, TimeUnit.SECONDS)
    try {
        count++;
    } finally {
        lock.unlock();                 // only unlock if we got it
    }
} else {
    System.out.println(Thread.currentThread().getName() + " could not get lock, skipping");
}
// With tryLock() some increments may be skipped, so the final count can be < 2000.`},
    {t:'h', text:'Comparison (Week 4 tutorial table)'},
    {t:'table', head:['Feature','synchronized','ReentrantLock','BlockingQueue'], rows:[
      ['Type','Keyword (intrinsic lock)','Class / explicit lock','Thread-safe collection'],
      ['Mutual exclusion','Automatic','Manual lock()/unlock()','Internal (hidden)'],
      ['Waiting & signalling','wait / notify / notifyAll (one wait set)','Condition await / signal (many conditions)','Automatic with put / take'],
      ['Unlocking','Automatic at block end','Must unlock in finally','Not your job'],
      ['tryLock / timeout','No','Yes','offer/poll with timeout'],
      ['Interruptible wait for lock','No','lockInterruptibly()','put/take are interruptible'],
      ['Fairness option','No','Yes (true)','ArrayBlockingQueue(cap, true)'],
      ['Best for','Simple critical sections','Complex locking, multiple conditions, timeouts','Producer–consumer hand-off']
    ]},
    {t:'exam', title:'Exam-ready points', items:[
      'BlockingQueue: put blocks when full, take blocks when empty; no manual synchronization; capacity decides single/multi slot.',
      'ReentrantLock: explicit lock/unlock; unlock in finally; reentrant; tryLock; lockInterruptibly; fairness flag.',
      'Condition objects give separate wait sets (notFull / notEmpty) so producers only wake consumers and vice versa.',
      'await() releases the lock like wait(); use while loops around await().',
      'Fair lock = FIFO, prevents starvation, lower throughput.'
    ]},
    {t:'trap', items:[
      'Calling [[await()]] without holding the lock → IllegalMonitorStateException.',
      'Using [[notify()]] / [[wait()]] with a ReentrantLock is wrong – use the Condition methods.',
      '[[lock.lock()]] goes <b>before</b> [[try]], not inside it (if lock() failed inside try, finally would unlock a lock you never held).',
      'Formative W4 code had these bugs: [[private <List> String orders]], [[orders.size]] without (), [[System.Out]], method [[Consume]] called as [[consume]], consumer threads named “producer”, for-each variables swapped.'
    ]}
  ],
  quiz: [
    {q:'Which BlockingQueue method waits when the queue is full?', opts:['add','offer','put','poll'], a:2, why:'put blocks; add throws; offer returns false.'},
    {q:'Why put unlock() in finally?', opts:['Style only','So the lock is released even if an exception occurs','finally runs first','Required by compiler'], a:1, why:'Otherwise an exception leaves the lock held forever.'},
    {q:'Advantage of two Conditions (notFull, notEmpty) over wait/notifyAll?', opts:['Producers wake only consumers and vice versa','They do not need a lock','They are faster than CPU','They prevent all exceptions'], a:0, why:'Separate wait sets avoid waking the wrong kind of thread.'},
    {q:'tryLock() when the lock is busy…', opts:['Blocks forever','Returns false immediately','Throws exception','Steals the lock'], a:1, why:'It is non-blocking.'},
    {q:'poll() on an empty queue returns…', opts:['Blocks','null','Exception','0'], a:1, why:'poll returns null; take blocks; remove throws.'}
  ]
});

CP.lessons.push({
  id: 'rw', week: 'Week 4–5', mins: 30,
  title: 'Readers–writers and ReadWriteLock',
  summary: 'The readers–writers problem, its three versions, starvation, ReentrantReadWriteLock.',
  oneThing: 'Many readers may read together, but a writer needs the resource alone. ReentrantReadWriteLock gives a shared read lock and an exclusive write lock.',
  blocks: [
    {t:'analogy', html:`<b>The notice board.</b> Any number of students can read the exam results board at once. When the lecturer is pinning up new results, nobody should read (they might see half-updated marks) and no second lecturer may pin at the same time.`},
    {t:'viz', id:'rw'},
    {t:'h', text:'The problem'},
    {t:'list', items:[
      'A shared resource (file, database record, patient data) is used by <b>readers</b> (only look) and <b>writers</b> (modify).',
      'Rule 1: many readers can read at the same time (reading does not change data).',
      'Rule 2: a writer needs <b>exclusive</b> access – no readers and no other writers.',
      'Rule 3: while a writer is writing, readers must wait (otherwise they see inconsistent, half-written data).',
      'Concurrency issues to solve: <b>mutual exclusion</b> for writers, <b>maximising concurrency</b> for readers, avoiding <b>race conditions/inconsistent reads</b>, and preventing <b>starvation</b> of either side.',
      'Why not just synchronized / ReentrantLock / BlockingQueue? They allow only one thread at a time, so readers would block each other unnecessarily.'
    ]},
    {t:'table', head:['Version','Rule','Who can starve'], rows:[
      ['First readers–writers (reader preference)','No reader waits unless a writer is already writing.','Writers (a steady stream of readers keeps them out)'],
      ['Second readers–writers (writer preference)','Once a writer is waiting, no new readers may start.','Readers'],
      ['FIFO / fair compromise','Threads are served in arrival order; consecutive readers still read together.','Nobody']
    ]},
    {t:'code', title:'First readers–writers with synchronized (Week 5 tutorial)', code:`public class SharedFile {
    private int readCount = 0;
    private boolean writing = false;
    private String content = "v0";

    public synchronized void startRead() throws InterruptedException {
        while (writing) wait();          // only wait if a writer is writing
        readCount++;
    }
    public synchronized void endRead() {
        readCount--;
        if (readCount == 0) notifyAll(); // last reader lets writers in
    }
    public synchronized void startWrite() throws InterruptedException {
        while (writing || readCount > 0) wait();
        writing = true;
    }
    public synchronized void endWrite() {
        writing = false;
        notifyAll();
    }

    public String read() throws InterruptedException {
        startRead();
        try { return content; }          // reading happens OUTSIDE the monitor – readers overlap
        finally { endRead(); }
    }
    public void write(String s) throws InterruptedException {
        startWrite();
        try { content = s; }
        finally { endWrite(); }
    }
}`},
    {t:'h', text:'ReentrantReadWriteLock'},
    {t:'code', title:'PatientMonitor (formative W5)', code:`import java.util.concurrent.locks.*;

class PatientMonitor {
    private final int patientId;
    private double heartRate, temperature;
    private final ReadWriteLock rwLock = new ReentrantReadWriteLock(true); // fair
    private final Lock readLock  = rwLock.readLock();
    private final Lock writeLock = rwLock.writeLock();

    PatientMonitor(int id, double hr, double temp) {
        patientId = id; heartRate = hr; temperature = temp;
    }

    public void readPatientData() {
        readLock.lock();                         // shared: many doctors at once
        try {
            System.out.println(Thread.currentThread().getName() + " started reading " + patientId);
            Thread.sleep(2000);
            System.out.println(Thread.currentThread().getName() + " read HR=" + heartRate
                               + " Temp=" + temperature);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            readLock.unlock();
        }
    }

    public void updatePatientData(double hr, double temp) {
        writeLock.lock();                        // exclusive: no doctors, no other nurse
        try {
            System.out.println(Thread.currentThread().getName() + " started updating");
            Thread.sleep(2000);
            heartRate = hr; temperature = temp;
            System.out.println(Thread.currentThread().getName() + " updated HR=" + hr + " Temp=" + temp);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            writeLock.unlock();
        }
    }
}

public class Main {
    public static void main(String[] args) {
        PatientMonitor m = new PatientMonitor(101, 72.0, 36.8);
        for (int i = 1; i <= 3; i++)
            new Thread(m::readPatientData, "Doctor-" + i).start();
        new Thread(() -> m.updatePatientData(72.5, 37.0), "Nurse-1").start();
        new Thread(() -> m.updatePatientData(72.8, 37.5), "Nurse-2").start();
    }
}`},
    {t:'list', items:[
      'Read lock: shared – held by many threads as long as no thread holds the write lock.',
      'Write lock: exclusive – only granted when no readers and no writer hold the lock.',
      '<b>Downgrading</b> allowed: holding the write lock, acquire the read lock, then release the write lock.',
      '<b>Upgrading</b> not allowed: a thread holding the read lock that asks for the write lock deadlocks itself.',
      '[[new ReentrantReadWriteLock(true)]] = fair (closest to the FIFO compromise). Default unfair.',
      'Best when reads are much more frequent than writes.'
    ]},
    {t:'exam', title:'Exam-ready points (Mock Q7a – 6 marks; formative W5 part d)', items:[
      'Shared data accessed by readers (read only) and writers (modify).',
      'Multiple readers may access concurrently because reading does not change state – no race condition.',
      'Writer needs exclusive access: no other writer (lost updates) and no reader (inconsistent/partial data).',
      'Must ensure mutual exclusion for writers while allowing reader concurrency.',
      'Must avoid starvation: reader-preference starves writers, writer-preference starves readers; fairness/FIFO solves it.',
      'Java solution: ReentrantReadWriteLock – read lock shared, write lock exclusive, always unlock in finally.',
      'Doctors can read simultaneously because the read lock is shared; they cannot read while a nurse updates because the write lock is exclusive and blocks read-lock acquisition, preventing inconsistent data.'
    ]},
    {t:'trap', items:['Do not do the reading inside a synchronized method in the hand-written version – that would make readers exclusive again.']}
  ],
  quiz: [
    {q:'Three readers hold the read lock. A writer calls writeLock.lock().', opts:['It enters immediately','It waits until all readers release','Readers are kicked out','Exception'], a:1, why:'The write lock is exclusive.'},
    {q:'In the first readers–writers problem, who can starve?', opts:['Readers','Writers','Nobody','Both always'], a:1, why:'Readers keep arriving and keep the readCount above 0.'},
    {q:'Thread holds the read lock and calls writeLock().lock().', opts:['Upgrade succeeds','Deadlock (it waits for itself)','Exception','Read lock is released automatically'], a:1, why:'ReentrantReadWriteLock does not support upgrading.'}
  ]
});

CP.lessons.push({
  id: 'sem', week: 'Week 5–6', mins: 55,
  title: 'Semaphores',
  summary: 'Dijkstra’s P/V, acquire/release, binary vs counting vs mutex, fairness, tryAcquire, single-slot (2 semaphores) and multi-slot (3 semaphores) buffers, resource pools.',
  oneThing: 'A semaphore is a counter of permits. acquire() takes a permit (waits if 0); release() gives one back and wakes a waiter. Permits = how many threads may use the resource at once.',
  blocks: [
    {t:'analogy', html:`<b>The car park with a gatekeeper.</b> The gatekeeper has N passes. Each car takes a pass to enter (<i>acquire</i>). With no passes left, cars queue and wait. When a car leaves it returns its pass (<i>release</i>) and the next car in the queue gets it.`},
    {t:'viz', id:'semaphore'},
    {t:'h', text:'Theory'},
    {t:'list', items:[
      'A <b>semaphore</b> is a synchronization primitive – an integer counter that can only be changed by atomic operations – used to control access to shared resources.',
      'Invented by <b>Edsger W. Dijkstra (1965)</b> to solve the critical-section problem. Name: Greek <i>sema</i> (sign) + <i>phore</i> (bearer), like railway signals.',
      '<b>P()</b> (Dutch <i>proberen</i>, “to test”) = wait / down / [[acquire()]]: if counter &gt; 0 decrement and continue, else block.',
      '<b>V()</b> (Dutch <i>verhogen</i>, “to increment”) = signal / up / [[release()]]: increment counter and wake one waiting thread.',
      'Invariant: the counter is never negative (S ≥ 0).',
      'Blocked threads wait efficiently in a queue – no busy-waiting.',
      'In Java: [[java.util.concurrent.Semaphore]], built on AbstractQueuedSynchronizer (AQS); gives happens-before visibility.'
    ]},
    {t:'h', text:'Operations you can perform (Mock Q4b – 7 marks)'},
    {t:'table', head:['Operation','Effect'], rows:[
      ['[[new Semaphore(n)]] / [[new Semaphore(n, true)]]','Initialise with n permits; [[true]] = fair (FIFO).'],
      ['[[acquire()]]','P/wait: take 1 permit, block if none. Throws InterruptedException.'],
      ['[[acquire(k)]]','Take k permits atomically.'],
      ['[[acquireUninterruptibly()]]','Acquire, ignoring interrupts.'],
      ['[[tryAcquire()]]','Take a permit only if available now; returns true/false, never blocks.'],
      ['[[tryAcquire(timeout, unit)]]','Wait at most the timeout; returns false on timeout.'],
      ['[[release()]] / [[release(k)]]','V/signal: return permit(s) and wake waiter(s).'],
      ['[[availablePermits()]]','Current number of free permits.'],
      ['[[drainPermits()]]','Take all available permits, return how many.'],
      ['[[getQueueLength()]], [[hasQueuedThreads()]], [[isFair()]]','Monitoring.']
    ]},
    {t:'h', text:'Binary vs counting vs mutex'},
    {t:'table', head:['','Counting semaphore','Binary semaphore','Mutex (ReentrantLock / synchronized)'], rows:[
      ['Permits','0 … N','0 or 1','Locked / unlocked'],
      ['Purpose','Limit access to N identical resources (pool)','Mutual exclusion or signalling between threads','Mutual exclusion'],
      ['Ownership','None','None – <b>any thread can release</b>','Owned – only the locking thread can unlock'],
      ['Reentrant','No','No (acquiring twice blocks itself)','Yes'],
      ['Examples','DB connection pool, 5 hospital beds, 3 lab computers, web server workers','Protecting a buffer (mutex semaphore), producer/consumer handshakes','Bank account updates']
    ]},
    {t:'h', text:'Fairness'},
    {t:'list', items:[
      '<b>Fair</b> [[new Semaphore(n, true)]]: FIFO – permits go to threads in the order they called acquire(). No starvation, predictable, about 10–20% slower.',
      '<b>Unfair</b> (default): a newly arriving thread can “barge” ahead of waiting threads. Higher throughput, but starvation possible under high contention.',
      'Rule of thumb: start unfair; use fair when starvation must be prevented (ticket booking, user-facing allocation).'
    ]},
    {t:'h', text:'Pattern 1: resource pool (counting)'},
    {t:'code', title:'Treatment beds (formative W6, corrected)', code:`import java.util.concurrent.Semaphore;

class TreatmentBeds {
    private final Semaphore beds = new Semaphore(5, true);    // 5 beds, fair

    public void treat(String patient) {
        try {
            beds.acquire();                                    // occupy a bed (waits if all 5 taken)
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;                                            // never got a bed -> don't release
        }
        try {
            System.out.println(patient + " occupies a bed. Free beds: " + beds.availablePermits());
            Thread.sleep(2000);                                // treatment
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            System.out.println(patient + " leaves the bed");
            beds.release();                                    // free the bed
        }
    }
}

public class Hospital {
    public static void main(String[] args) {
        TreatmentBeds er = new TreatmentBeds();
        for (int i = 1; i <= 8; i++) {
            String name = "Patient-" + i;
            new Thread(() -> er.treat(name), name).start();    // at most 5 treated at once
        }
    }
}`},
    {t:'h', text:'Pattern 2: single slot with two semaphores (signalling)'},
    {t:'code', title:'Two semaphores decide whose turn it is', code:`class SharedBuffer {
    private final Semaphore itemNotAvailable = new Semaphore(1); // producer may put
    private final Semaphore itemAvailable    = new Semaphore(0); // consumer may take
    private String item;

    public void add(String newItem) throws InterruptedException {
        itemNotAvailable.acquire();      // wait for empty slot (1 -> 0)
        item = newItem;
        System.out.println("Added " + newItem);
        itemAvailable.release();         // signal consumer   (0 -> 1)
    }

    public String remove() throws InterruptedException {
        itemAvailable.acquire();         // wait for an item
        String out = item;
        System.out.println("Removed " + out);
        itemNotAvailable.release();      // signal producer
        return out;
    }
}`},
    {t:'p', html:`Why not one semaphore? A single binary semaphore only gives mutual exclusion – it cannot say <i>whose turn</i> it is, so a producer could add twice in a row and overwrite an item.`},
    {t:'h', text:'Pattern 3: bounded buffer with three semaphores'},
    {t:'code', title:'empty / full / mutex', code:`import java.util.*;
import java.util.concurrent.Semaphore;

class BoundedBuffer {
    private final Queue<Integer> buffer = new LinkedList<>();
    private final Semaphore empty = new Semaphore(5, true);  // free slots   (starts at capacity)
    private final Semaphore full  = new Semaphore(0, true);  // filled slots (starts at 0)
    private final Semaphore mutex = new Semaphore(1, true);  // binary – protects the queue

    public void produce(int item) throws InterruptedException {
        empty.acquire();          // 1. wait for a free slot
        mutex.acquire();          // 2. enter critical section
        try {
            buffer.add(item);     // 3. add
            System.out.println(Thread.currentThread().getName() + " produced " + item);
        } finally {
            mutex.release();      // 4. leave critical section
        }
        full.release();           // 5. one more filled slot
    }

    public int consume() throws InterruptedException {
        full.acquire();           // wait for an item
        mutex.acquire();
        int item;
        try {
            item = buffer.poll();
            System.out.println(Thread.currentThread().getName() + " consumed " + item);
        } finally {
            mutex.release();
        }
        empty.release();          // one more free slot
        return item;
    }
}`},
    {t:'list', items:[
      '<b>Order matters</b>: acquire the counting semaphore (empty/full) <b>before</b> mutex. If a producer took mutex first and then blocked on empty, it would hold mutex and the consumer could never enter → <b>deadlock</b>.',
      'empty + full always add up to the capacity (when no thread is mid-operation).',
      'Release in [[finally]] only what you successfully acquired. The formative W6 answer released [[occupiedSlots]] and [[mutex]] in finally even when [[acquire()]] was interrupted – that creates extra permits.'
    ]},
    {t:'h', text:'Semaphore vs boolean flag'},
    {t:'p', html:`A plain boolean “isFree” is not atomic (check-then-set race), gives no waiting queue (threads must busy-wait) and cannot count several resources. A semaphore is atomic, blocks efficiently and counts.`},
    {t:'exam', title:'Exam-ready points', items:[
      'Definition + Dijkstra 1965 + integer counter of permits.',
      'acquire/P: decrement if > 0 else block; release/V: increment and wake a waiter; atomic; never negative.',
      'Counting (N permits, resource pools) vs binary (1 permit, mutual exclusion/signalling).',
      'Binary semaphore vs mutex: no ownership, any thread can release, not reentrant.',
      'Fair (FIFO, no starvation, slower) vs unfair (barging, faster).',
      'tryAcquire for non-blocking/timeout behaviour.',
      'Three-semaphore bounded buffer: empty=N, full=0, mutex=1; counting semaphore before mutex to avoid deadlock; release in finally.'
    ]},
    {t:'trap', items:[
      'Calling release() more times than acquire() increases permits beyond the original count – Java does not stop you.',
      'Wrong initial values (full=N, empty=0) make consumers read from an empty buffer.',
      'Do not put the whole method body (including acquire) inside try with release in finally unless you track whether acquire succeeded.'
    ]}
  ],
  quiz: [
    {q:'Semaphore(3). Five threads call acquire() and none release. How many are blocked?', opts:['0','2','3','5'], a:1, why:'3 permits are taken; the 4th and 5th wait.'},
    {q:'Initial values in the 3-semaphore buffer with capacity 10?', opts:['empty=0, full=10, mutex=1','empty=10, full=0, mutex=1','empty=10, full=10, mutex=0','all 1'], a:1, why:'All slots start empty, none full, mutex unlocked.'},
    {q:'Producer: mutex.acquire(); empty.acquire(); … Buffer is full. What happens?', opts:['Works fine','Deadlock – producer sleeps holding the mutex','Exception','Consumer overrides'], a:1, why:'The consumer needs mutex to make space, but the producer is holding it.'},
    {q:'Which is true of a binary semaphore but NOT of ReentrantLock?', opts:['Reentrant','Any thread can release it','Only owner can unlock','Has conditions'], a:1, why:'Semaphores have no owner.'},
    {q:'tryAcquire() returns false. What should the thread do?', opts:['Call release()','Skip/handle the unavailable case without entering the critical section','Retry forever with acquire()','Throw InterruptedException'], a:1, why:'It did not get a permit, so it must not use the resource or release.'}
  ]
});

CP.lessons.push({
  id: 'hazards', week: 'Weeks 1–6', mins: 25,
  title: 'Deadlock, starvation and livelock',
  summary: 'Liveness problems: the four Coffman conditions, prevention, starvation causes, livelock.',
  oneThing: 'Deadlock = threads wait for each other forever (circular wait). Starvation = one thread never gets its turn. Livelock = threads keep reacting to each other but make no progress.',
  blocks: [
    {t:'analogy', html:`<b>Deadlock:</b> two cars meet on a one-lane bridge and neither reverses. <b>Livelock:</b> two people in a corridor both step aside the same way, again and again. <b>Starvation:</b> a polite person at a busy bus stop never manages to board because others keep pushing in.`},
    {t:'viz', id:'deadlock'},
    {t:'h', text:'Deadlock'},
    {t:'p', html:`Two or more threads are blocked forever, each waiting for a resource held by another thread in the set.`},
    {t:'code', title:'Classic two-lock deadlock', code:`Object lockA = new Object(), lockB = new Object();

Thread t1 = new Thread(() -> {
    synchronized (lockA) {
        sleep(100);
        synchronized (lockB) { System.out.println("T1 has both"); }  // waits for T2
    }
});
Thread t2 = new Thread(() -> {
    synchronized (lockB) {
        sleep(100);
        synchronized (lockA) { System.out.println("T2 has both"); }  // waits for T1
    }
});
// FIX: both threads lock in the same global order – A then B.`},
    {t:'table', head:['Coffman condition (all four needed)','How to break it'], rows:[
      ['<b>Mutual exclusion</b> – the resource can be held by only one thread.','Use shareable resources where possible (read locks, immutable data).'],
      ['<b>Hold and wait</b> – a thread holds one resource while waiting for another.','Acquire all resources at once, or release what you hold before waiting.'],
      ['<b>No preemption</b> – a resource cannot be taken away.','Use [[tryLock(timeout)]] and back off/release if you cannot get the next lock.'],
      ['<b>Circular wait</b> – a cycle T1→T2→…→T1.','<b>Lock ordering</b>: always acquire locks in the same global order.']
    ]},
    {t:'list', items:[
      'Other deadlock sources in this module: forgetting [[unlock()]]/[[release()]]; mutex acquired before empty/full in the semaphore buffer; everyone calling [[wait()]] with nobody to notify; a read lock trying to upgrade to a write lock.',
      'Detection: thread dumps ([[jstack]]), [[ThreadMXBean.findDeadlockedThreads()]].',
      'Classic example: <b>Dining philosophers</b> – five philosophers, five forks; if each picks up the left fork first, all wait for the right fork forever. Fix: one philosopher picks right first (ordering), or a Semaphore(4) “waiter” limits diners.'
    ]},
    {t:'h', text:'Starvation'},
    {t:'list', items:[
      'A thread is ready to run but is <b>perpetually denied</b> the resource/CPU it needs, while others keep getting it.',
      'Causes: unfair locks/semaphores (barging), low priority threads always losing to high priority ones, a greedy thread holding a lock for a long time, reader preference in readers–writers (writers starve).',
      'Fixes: fair locks/semaphores ([[true]] flag – FIFO), avoid relying on priorities, keep critical sections short, writer-preference or FIFO RW lock.'
    ]},
    {t:'h', text:'Livelock'},
    {t:'list', items:[
      'Threads are not blocked – they keep changing state in response to each other – but no useful progress is made.',
      'Example: two threads using tryLock that both release and retry at exactly the same moments.',
      'Fix: add randomised back-off / retry delays, or an ordering rule.'
    ]},
    {t:'table', head:['','Deadlock','Livelock','Starvation'], rows:[
      ['Threads blocked?','Yes, forever','No, busy','The victim waits; others run'],
      ['Progress?','None','None','Others progress, victim does not'],
      ['Typical fix','Lock ordering, tryLock timeout','Random back-off','Fairness']
    ]},
    {t:'h', text:'Safety vs liveness'},
    {t:'p', html:`<b>Safety</b>: “nothing bad happens” (no race conditions, no corrupted data) – achieved by mutual exclusion. <b>Liveness</b>: “something good eventually happens” (no deadlock, livelock or starvation). Adding locks improves safety but can harm liveness.`},
    {t:'exam', title:'Exam-ready points (Mock Q1 b, e)', items:[
      'Deadlock: set of threads each blocked waiting for a resource held by another – none can proceed.',
      'Four necessary conditions: mutual exclusion, hold and wait, no preemption, circular wait.',
      'Prevention: lock ordering, tryLock with timeout, acquire all at once, avoid nested locks.',
      'Starvation: a thread is indefinitely denied access because others are continually favoured; fix with fairness.',
      'Livelock: active but no progress; fix with random back-off.'
    ]}
  ],
  quiz: [
    {q:'Which change removes the circular-wait condition?', opts:['Make all locks fair','Acquire locks in the same global order','Use volatile','Increase priority'], a:1, why:'A consistent order makes a cycle impossible.'},
    {q:'An unfair lock under heavy load leaves one thread waiting for minutes. This is…', opts:['Deadlock','Starvation','Livelock','Race condition'], a:1, why:'Others progress; this one keeps losing.'},
    {q:'Which is NOT a Coffman condition?', opts:['Hold and wait','Circular wait','Preemption allowed','Mutual exclusion'], a:2, why:'The condition is NO preemption.'}
  ]
});

CP.lessons.push({
  id: 'pools', week: 'Week 6–7', mins: 45,
  title: 'Thread pools and the Executor framework',
  summary: 'Why not one thread per task (with numbers), Executor / ExecutorService / Executors / ThreadPoolExecutor, the four built-in pools, shutdown.',
  oneThing: 'A thread pool creates a few worker threads once and reuses them for many tasks taken from a queue. Use Executors factory methods (or ThreadPoolExecutor directly), submit tasks, and always shut the pool down.',
  blocks: [
    {t:'analogy', html:`<b>The restaurant kitchen.</b> Hiring a new chef for every order and firing them after one dish is absurd – you would spend more time hiring than cooking, and with 10,000 orders the kitchen would explode. Instead keep 5 chefs (the pool) and a ticket rail (the queue). Each chef finishes a dish and takes the next ticket.`},
    {t:'h', text:'Why one thread per task fails (formative W7 – include numbers)'},
    {t:'table', head:['Problem','Numbers to quote'], rows:[
      ['<b>Memory consumption</b>','Each platform thread reserves ~1 MB stack + OS overhead ≈ 1.2 MB. 10,000 threads × 1.2 MB ≈ <b>12 GB</b> of RAM → OutOfMemoryError.'],
      ['<b>Creation/destruction overhead</b>','Creating a thread ≈ 50–100 µs on Linux (200–300 µs on Windows); destroying ≈ 20–50 µs. 10,000 × 100 µs = <b>1 second</b> just creating threads – a 10 µs task costs 5–10× more to start than to run.'],
      ['<b>Context-switch overhead</b>','1–10 µs per switch. 10,000 threads on 8 cores → constant switching; the CPU spends more time switching than working.'],
      ['<b>OS limits / instability</b>','~30,000–60,000 threads per process max; beyond that “unable to create native thread”, the server becomes unresponsive and requests time out.']
    ]},
    {t:'p', html:`With a pool of 20 threads: 20 × 1.2 MB = 24 MB (≈500× less), created once in ~2 ms, little switching, predictable performance.`},
    {t:'h', text:'How a pool works'},
    {t:'list', items:[
      'A fixed set of worker threads is created and kept alive.',
      'Tasks (Runnable/Callable) are submitted and stored in a <b>work queue</b> (a BlockingQueue).',
      'An idle worker takes the next task from the queue and runs it; busy workers leave tasks queued.',
      'When a worker finishes it is <b>reused</b> for the next task instead of terminating.',
      'This is itself a <b>producer–consumer</b> system: submitters produce tasks, workers consume them.'
    ]},
    {t:'h', text:'The framework (java.util.concurrent)'},
    {t:'table', head:['Type','What it is','Key methods'], rows:[
      ['[[Executor]] (interface)','Simplest abstraction – decouples task submission from how it runs.','[[execute(Runnable)]] – no return value'],
      ['[[ExecutorService]] (interface, extends Executor)','Adds lifecycle management and results.','[[submit()]] → Future, [[invokeAll]], [[invokeAny]], [[shutdown]], [[shutdownNow]], [[awaitTermination]], [[isShutdown]], [[isTerminated]]'],
      ['[[ThreadPoolExecutor]] (class)','The real implementation: core/max size, queue, rejection policy.','constructor with 5–7 parameters'],
      ['[[ScheduledExecutorService]]','Delayed and periodic tasks.','[[schedule]], [[scheduleAtFixedRate]], [[scheduleWithFixedDelay]]'],
      ['[[Executors]] (utility class)','Factory of ready-made pools. Not an interface!','[[newFixedThreadPool]], [[newCachedThreadPool]], [[newSingleThreadExecutor]], [[newScheduledThreadPool]], [[newVirtualThreadPerTaskExecutor]]']
    ]},
    {t:'h', text:'The built-in pools'},
    {t:'table', head:['Factory','core','max','queue','keepAlive','Use for','Risk'], rows:[
      ['[[newFixedThreadPool(n)]]','n','n','Unbounded LinkedBlockingQueue','0','Steady load with controlled resources (CPU-bound: n ≈ cores)','Queue grows forever → OOM'],
      ['[[newCachedThreadPool()]]','0','Integer.MAX_VALUE','SynchronousQueue (direct hand-off)','60 s','Many short-lived, bursty tasks','Thousands of threads for long tasks → OOM'],
      ['[[newSingleThreadExecutor()]]','1','1','Unbounded LinkedBlockingQueue','0','Strict sequential FIFO order (event logs, order feeds)','Queue grows; no parallelism'],
      ['[[newScheduledThreadPool(n)]]','n','MAX','DelayedWorkQueue','–','Timers, periodic jobs (reports, heartbeats)','–']
    ]},
    {t:'code', title:'Using a fixed pool', code:`import java.util.concurrent.*;

public class FixedPoolDemo {
    public static void main(String[] args) throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(3);   // 3 reusable workers

        for (int i = 1; i <= 10; i++) {
            int taskId = i;
            pool.execute(() -> {
                System.out.println("Task " + taskId + " run by " + Thread.currentThread().getName());
                try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
        }
        // Names printed: pool-1-thread-1 .. pool-1-thread-3 only – threads are reused

        pool.shutdown();                                   // stop accepting new tasks
        if (!pool.awaitTermination(10, TimeUnit.SECONDS)) {
            pool.shutdownNow();                            // force if too slow
        }
    }
}`},
    {t:'code', title:'Scheduled pool', code:`ScheduledExecutorService s = Executors.newScheduledThreadPool(2);
s.schedule(() -> System.out.println("once after 2s"), 2, TimeUnit.SECONDS);
s.scheduleAtFixedRate(() -> System.out.println("every 1s"), 0, 1, TimeUnit.SECONDS);
// fixed RATE: start times are 1s apart; fixed DELAY: 1s gap after each run ends
s.scheduleWithFixedDelay(() -> System.out.println("1s after previous finished"), 0, 1, TimeUnit.SECONDS);`},
    {t:'h', text:'Shutting down'},
    {t:'table', head:['Method','Behaviour'], rows:[
      ['[[shutdown()]]','Graceful: no new tasks accepted; already-submitted tasks (running and queued) finish. Does not wait.'],
      ['[[shutdownNow()]]','Forceful: interrupts running tasks, returns the list of tasks that never started.'],
      ['[[awaitTermination(t, unit)]]','Blocks the caller until all tasks finish or the timeout passes; returns true if terminated.'],
      ['Not calling shutdown','Worker threads are non-daemon, so the JVM <b>never exits</b>.'],
      ['Submitting after shutdown','[[RejectedExecutionException]]']
    ]},
    {t:'h', text:'execute() vs submit()'},
    {t:'table', head:['','execute()','submit()'], rows:[
      ['Declared in','Executor','ExecutorService'],
      ['Accepts','Runnable only','Runnable or Callable'],
      ['Returns','void','Future (result, status, cancel)'],
      ['Exceptions','Thrown in the worker thread (printed; worker replaced)','Captured inside the Future; rethrown as ExecutionException by get()']
    ]},
    {t:'exam', title:'Exam-ready points (formative W7 Q1)', items:[
      'Three problems with thread-per-task with numbers: memory (~1 MB stack each, 10k → ~12 GB), creation cost (50–100 µs each, 10k → ~1 s), context switching (1–10 µs per switch, CPU thrashing), OS thread limit/OOM.',
      'Thread pool = pre-created reusable workers + task queue; bounded resource usage; better throughput and response time.',
      'Fixed: n threads, unbounded queue – predictable steady workloads/CPU-bound; risk queue growth.',
      'Cached: 0 core, unlimited max, SynchronousQueue, 60 s idle timeout – short bursty async tasks; risk thread explosion with long tasks.',
      'Always shutdown(); optionally awaitTermination/shutdownNow.'
    ]},
    {t:'trap', items:[
      '[[Executors]] is a class of factory methods; [[Executor]] and [[ExecutorService]] are interfaces.',
      'A scheduled pool is not “one thread” – that is [[newSingleThreadScheduledExecutor()]].'
    ]}
  ],
  quiz: [
    {q:'Which pool uses a SynchronousQueue and can grow without limit?', opts:['Fixed','Cached','Single','Scheduled'], a:1, why:'Cached hands tasks directly to threads and creates new threads when none are idle.'},
    {q:'You forget to call shutdown(). What happens after all tasks finish?', opts:['JVM exits','JVM keeps running (idle non-daemon workers)','Exception','Tasks rerun'], a:1, why:'Pool threads are non-daemon and stay alive waiting for work.'},
    {q:'Which needs strict FIFO one-at-a-time processing of bank transactions?', opts:['newCachedThreadPool','newFixedThreadPool(8)','newSingleThreadExecutor','newScheduledThreadPool'], a:2, why:'One worker guarantees sequential order.'},
    {q:'shutdownNow() returns…', opts:['void','boolean','List<Runnable> of tasks that never ran','Future'], a:2, why:'It drains the queue and returns the unstarted tasks.'}
  ]
});
