/* Question bank part 2 – coding questions (15-mark style) */
window.CP = window.CP || {};
CP.questions = CP.questions || [];

CP.questions.push(
{ id:'c-webserver', topic:'sem', kind:'code', marks:15, source:'Mock 2023-24 Q8',
  q:`A web server must handle incoming requests but has a limited number of worker threads. To manage concurrency and prevent overload, use semaphores to control access to the worker threads. Write the <b>WebServer</b> [6], <b>RequestHandler</b> [6] and <b>Main</b> [3] classes.`,
  answer:`<p>The Semaphore is initialised with the number of available workers (e.g. 3). Each request acquires a permit before being processed and releases it in finally. Requests beyond the limit wait (or are rejected with tryAcquire).</p>`,
  code:`import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

// ---------- WebServer: owns the shared semaphore ----------
class WebServer {
    private final Semaphore workers;
    private final int maxWorkers;

    public WebServer(int maxWorkers) {
        this.maxWorkers = maxWorkers;
        this.workers = new Semaphore(maxWorkers, true);   // fair: FIFO, no starvation
    }

    public void handleRequest(int requestId) {
        String client = Thread.currentThread().getName();
        try {
            // wait at most 3 s for a free worker, otherwise reject (prevents overload)
            if (!workers.tryAcquire(3, TimeUnit.SECONDS)) {
                System.out.println(client + ": request " + requestId + " REJECTED - server busy");
                return;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
        try {
            System.out.println(client + ": processing request " + requestId
                    + " | free workers = " + workers.availablePermits() + "/" + maxWorkers);
            Thread.sleep(1000);                                 // simulate work
            System.out.println(client + ": finished request " + requestId);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            workers.release();                                  // free the worker
        }
    }
}

// ---------- RequestHandler: one incoming request ----------
class RequestHandler implements Runnable {
    private final WebServer server;
    private final int requestId;

    public RequestHandler(WebServer server, int requestId) {
        this.server = server;
        this.requestId = requestId;
    }

    @Override
    public void run() {
        System.out.println(Thread.currentThread().getName() + ": request " + requestId + " arrived");
        server.handleRequest(requestId);
    }
}

// ---------- Main ----------
public class Main {
    public static void main(String[] args) throws InterruptedException {
        WebServer server = new WebServer(3);          // only 3 worker threads
        Thread[] clients = new Thread[10];
        for (int i = 0; i < clients.length; i++) {
            clients[i] = new Thread(new RequestHandler(server, i + 1), "Client-" + (i + 1));
            clients[i].start();
        }
        for (Thread c : clients) c.join();
        System.out.println("All requests handled");
    }
}`,
  points:['WebServer holds Semaphore initialised to worker count','acquire/tryAcquire before processing','Processing simulated (sleep) with output','release() in finally','InterruptedException handled','RequestHandler implements Runnable with server + id','run() calls server method','Main creates ONE shared server','Main creates & starts many threads','join() / final message','Fairness or overload handling explained']},

{ id:'c-ticketcounter', topic:'waitnotify', kind:'code', marks:15, source:'Formative W2',
  q:`A university has a single-slot ticket counter. A clerk generates one ticket at a time and places it on the counter; a student collects it. The counter holds only one ticket: if full the clerk waits, if empty the student waits. Requirements: TicketCounter class (ticket variable, state flag, place and collect methods using <b>synchronized</b>, <b>wait()</b> and <b>notify()</b>); separate TicketClerk (producer) and Student (consumer) classes – 5 tickets; Thread.sleep() for generation/processing time; Main that creates the counter and threads, starts them and uses join(); meaningful print statements.`,
  answer:`<p>Monitor-style single-slot buffer: a boolean flag records whether the slot is full; each method waits in a while loop on the opposite condition and notifies after changing state.</p>`,
  code:`// ---------- TicketCounter.java (shared resource / monitor) ----------
public class TicketCounter {
    private String ticket;
    private boolean isAvailable = false;

    public synchronized void placeTicket(String newTicket) {
        while (isAvailable) {                                   // counter FULL
            try {
                System.out.println(Thread.currentThread().getName() + " [Clerk]: counter FULL. Waiting...");
                wait();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
        ticket = newTicket;
        isAvailable = true;
        System.out.println(Thread.currentThread().getName() + " [Clerk]: placed " + newTicket);
        notify();                                               // wake the student
    }

    public synchronized String collectTicket() {
        while (!isAvailable) {                                  // counter EMPTY
            try {
                System.out.println(Thread.currentThread().getName() + " [Student]: counter EMPTY. Waiting...");
                wait();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return null;
            }
        }
        String collected = ticket;
        isAvailable = false;
        System.out.println(Thread.currentThread().getName() + " [Student]: collected " + collected);
        notify();                                               // wake the clerk
        return collected;
    }
}

// ---------- TicketClerk.java (producer) ----------
public class TicketClerk implements Runnable {
    private final TicketCounter counter;
    public TicketClerk(TicketCounter counter) { this.counter = counter; }

    @Override
    public void run() {
        for (int i = 1; i <= 5; i++) {
            try {
                System.out.println(Thread.currentThread().getName() + " [Clerk]: generating Ticket #" + i);
                Thread.sleep(300);                              // time to generate
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
            counter.placeTicket("Ticket #" + i);
        }
        System.out.println(Thread.currentThread().getName() + " [Clerk]: completed all 5 tickets");
    }
}

// ---------- Student.java (consumer) ----------
public class Student implements Runnable {
    private final TicketCounter counter;
    public Student(TicketCounter counter) { this.counter = counter; }

    @Override
    public void run() {
        for (int i = 1; i <= 5; i++) {
            counter.collectTicket();
            try {
                System.out.println(Thread.currentThread().getName() + " [Student]: processing ticket...");
                Thread.sleep(500);                              // time to process
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
        System.out.println(Thread.currentThread().getName() + " [Student]: collected all 5 tickets. Done!");
    }
}

// ---------- Main.java ----------
public class Main {
    public static void main(String[] args) {
        TicketCounter counter = new TicketCounter();
        Thread clerk   = new Thread(new TicketClerk(counter), "ClerkThread");
        Thread student = new Thread(new Student(counter), "StudentThread");
        clerk.start();
        student.start();
        try {
            clerk.join();
            student.join();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        System.out.println("Main: event ticket counter closed successfully.");
    }
}`,
  points:['ticket variable + boolean state','placeTicket synchronized','while(isAvailable) wait()','set ticket/flag then notify','collectTicket synchronized with while(!isAvailable) wait()','collect resets flag + notify + return','InterruptedException handled','TicketClerk implements Runnable, 5 tickets, sleep','Student implements Runnable, 5 collects, sleep','Main: one shared counter, two named threads','start() both','join() both + final message','Meaningful prints for waiting/placing/collecting/done']},

{ id:'c-pc-reentrant', topic:'locks', kind:'code', marks:15, source:'Formative W4',
  q:`Implement producer–consumer using <b>ReentrantLock and Condition</b> (no synchronized/wait/notify). Buffer capacity 5; two producers and two consumers; producer waits if full, consumer waits if empty; only one thread modifies the buffer; signal the right threads; try-finally to release the lock; run concurrently.`,
  answer:`<p>One lock with two conditions: producers await on <b>notFull</b>, consumers on <b>notEmpty</b>. After adding, signal notEmpty; after removing, signal notFull.</p>`,
  code:`import java.util.LinkedList;
import java.util.Queue;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

class SharedBuffer {
    private final Queue<Integer> buffer = new LinkedList<>();
    private final int capacity = 5;
    private final Lock lock = new ReentrantLock();
    private final Condition notFull  = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public void produce(int item) throws InterruptedException {
        lock.lock();
        try {
            while (buffer.size() == capacity) {
                System.out.println(Thread.currentThread().getName() + " waits: buffer FULL");
                notFull.await();
            }
            buffer.add(item);
            System.out.println(Thread.currentThread().getName() + " produced " + item
                               + " (size " + buffer.size() + ")");
            notEmpty.signal();                 // an item is available
        } finally {
            lock.unlock();
        }
    }

    public int consume() throws InterruptedException {
        lock.lock();
        try {
            while (buffer.isEmpty()) {
                System.out.println(Thread.currentThread().getName() + " waits: buffer EMPTY");
                notEmpty.await();
            }
            int item = buffer.poll();
            System.out.println(Thread.currentThread().getName() + " consumed " + item
                               + " (size " + buffer.size() + ")");
            notFull.signal();                  // space is available
            return item;
        } finally {
            lock.unlock();
        }
    }
}

class Producer implements Runnable {
    private final SharedBuffer buf; private final int base;
    Producer(SharedBuffer b, int base) { buf = b; this.base = base; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) { buf.produce(base + i); Thread.sleep(100); }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class Consumer implements Runnable {
    private final SharedBuffer buf;
    Consumer(SharedBuffer b) { buf = b; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) { buf.consume(); Thread.sleep(150); }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        SharedBuffer buffer = new SharedBuffer();
        Thread p1 = new Thread(new Producer(buffer, 100), "Producer-1");
        Thread p2 = new Thread(new Producer(buffer, 200), "Producer-2");
        Thread c1 = new Thread(new Consumer(buffer), "Consumer-1");
        Thread c2 = new Thread(new Consumer(buffer), "Consumer-2");
        p1.start(); p2.start(); c1.start(); c2.start();
        p1.join(); p2.join(); c1.join(); c2.join();
        System.out.println("Done");
    }
}`,
  points:['Buffer collection + capacity 5','ReentrantLock created','Two Conditions notFull/notEmpty','lock() before try, unlock() in finally','Producer while(full) notFull.await()','Producer adds + notEmpty.signal','Consumer while(empty) notEmpty.await()','Consumer removes + notFull.signal','No synchronized/wait/notify used','2 producers + 2 consumers created & started','Correct naming/prints','join/clean termination']},

{ id:'c-patient-rw', topic:'rw', kind:'code', marks:15, source:'Formative W5',
  q:`Hospital patient monitoring: PatientMonitor stores heart rate and temperature. Three doctor threads read simultaneously; two nurse threads update; only one nurse at a time and no doctor may read while a nurse updates. Use <b>ReentrantReadWriteLock</b>, Thread.sleep() for delays, and print start/finish messages. (a) readPatientData() (b) updatePatientData() (c) run all five threads (d) explain.`,
  answer:`<p>See the lesson code; key points are the shared read lock and exclusive write lock, each released in finally. (d) Read lock is shared so doctors overlap; write lock is exclusive so it waits for readers to finish and blocks new readers, preventing inconsistent data.</p>`,
  code:`import java.util.concurrent.locks.*;

class PatientMonitor {
    private final int patientId;
    private double heartRate;
    private double temperature;
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);
    private final Lock readLock  = rw.readLock();
    private final Lock writeLock = rw.writeLock();

    public PatientMonitor(int patientId, double heartRate, double temperature) {
        this.patientId = patientId;
        this.heartRate = heartRate;
        this.temperature = temperature;
    }

    // (a)
    public void readPatientData() {
        readLock.lock();
        try {
            System.out.println(Thread.currentThread().getName() + " STARTED reading patient " + patientId);
            Thread.sleep(2000);
            System.out.println(Thread.currentThread().getName() + " FINISHED reading: HR=" + heartRate
                               + ", Temp=" + temperature);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            readLock.unlock();
        }
    }

    // (b)
    public void updatePatientData(double hr, double temp) {
        writeLock.lock();
        try {
            System.out.println(Thread.currentThread().getName() + " STARTED updating patient " + patientId);
            Thread.sleep(2000);
            this.heartRate = hr;
            this.temperature = temp;
            System.out.println(Thread.currentThread().getName() + " FINISHED update: HR=" + hr + ", Temp=" + temp);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            writeLock.unlock();
        }
    }
}

// (c)
public class Main {
    public static void main(String[] args) throws InterruptedException {
        PatientMonitor monitor = new PatientMonitor(101, 72.0, 36.8);
        Thread d1 = new Thread(monitor::readPatientData, "Doctor-1");
        Thread d2 = new Thread(monitor::readPatientData, "Doctor-2");
        Thread d3 = new Thread(monitor::readPatientData, "Doctor-3");
        Thread n1 = new Thread(() -> monitor.updatePatientData(72.5, 37.0), "Nurse-1");
        Thread n2 = new Thread(() -> monitor.updatePatientData(72.8, 37.5), "Nurse-2");
        Thread[] all = {d1, d2, d3, n1, n2};
        for (Thread t : all) t.start();
        for (Thread t : all) t.join();
    }
}
/* (d) The read lock is shared: several doctors can hold it at once because reading does not
   modify data, so there is no race. The write lock is exclusive: a nurse only gets it when no
   reader or writer holds the lock, and while she holds it doctors' readLock.lock() calls block.
   This prevents doctors seeing half-updated values and prevents two nurses overwriting each other. */`,
  points:['Fields heartRate/temperature/id','ReentrantReadWriteLock with readLock/writeLock','readPatientData uses read lock','sleep + start/finish prints','unlock in finally (read)','updatePatientData uses write lock','updates fields inside write lock','unlock in finally (write)','3 doctor threads','2 nurse threads','All started concurrently','Explanation (d) shared vs exclusive']},

{ id:'c-beds', topic:'sem', kind:'code', marks:15, source:'Formative W6',
  q:`An emergency room has 5 treatment beds. Patients arriving when all are occupied must wait. Write a Java program using semaphores: initialise to 5, acquire() when a patient occupies a bed, release() when treatment finishes, never more than 5 treated at once.`,
  answer:`<p>A single counting semaphore with 5 permits models the beds. Optionally track which bed is used with a mutex-protected list.</p>`,
  code:`import java.util.concurrent.Semaphore;

class EmergencyRoom {
    private final Semaphore beds = new Semaphore(5, true);   // 5 beds, fair queue

    public void treatPatient(String patient) {
        try {
            System.out.println(patient + " arrives. Free beds: " + beds.availablePermits());
            beds.acquire();                                     // occupy a bed (waits if 0)
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;                                             // no bed acquired
        }
        try {
            System.out.println(patient + " is being TREATED. Free beds: " + beds.availablePermits());
            Thread.sleep(2000);                                 // treatment time
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            beds.release();                                     // bed becomes free
            System.out.println(patient + " DISCHARGED. Free beds: " + beds.availablePermits());
        }
    }
}

class Patient implements Runnable {
    private final EmergencyRoom er;
    Patient(EmergencyRoom er) { this.er = er; }
    public void run() { er.treatPatient(Thread.currentThread().getName()); }
}

public class Hospital {
    public static void main(String[] args) throws InterruptedException {
        EmergencyRoom er = new EmergencyRoom();
        Thread[] patients = new Thread[8];                      // more patients than beds
        for (int i = 0; i < patients.length; i++) {
            patients[i] = new Thread(new Patient(er), "Patient-" + (i + 1));
            patients[i].start();
        }
        for (Thread p : patients) p.join();
        System.out.println("All patients treated");
    }
}`,
  points:['Semaphore initialised to 5','acquire before treatment','InterruptedException handled without wrong release','Treatment simulated with sleep','release in finally','Patient as Runnable/thread','More patients than beds created','Threads started correctly','join/final output','Prints show waiting/occupancy','Fairness or explanation that max 5 concurrently']},

{ id:'c-3sem-buffer', topic:'sem', kind:'code', marks:15, source:'Lecturer semaphore practical Q2',
  q:`Implement the producer–consumer problem using three semaphores (empty, full, mutex) with a bounded buffer of capacity 5, two producers and two consumers, and statistics (items produced/consumed).`,
  answer:`<p>empty = capacity, full = 0, mutex = 1. Acquire the counting semaphore before the mutex.</p>`,
  code:`import java.util.LinkedList;
import java.util.Queue;
import java.util.concurrent.Semaphore;

class SharedBuffer {
    private final Queue<Integer> buffer = new LinkedList<>();
    private final Semaphore empty;
    private final Semaphore full  = new Semaphore(0, true);
    private final Semaphore mutex = new Semaphore(1, true);
    private int produced = 0, consumed = 0;

    SharedBuffer(int capacity) { empty = new Semaphore(capacity, true); }

    public void produce(int item) throws InterruptedException {
        empty.acquire();                        // wait for a free slot
        mutex.acquire();                        // enter critical section
        try {
            buffer.add(item);
            produced++;
            System.out.println(Thread.currentThread().getName() + " produced " + item
                    + " | size=" + buffer.size() + " | total produced=" + produced);
        } finally {
            mutex.release();                    // leave critical section
        }
        full.release();                         // signal an item is available
    }

    public int consume() throws InterruptedException {
        full.acquire();                         // wait for an item
        mutex.acquire();
        int item;
        try {
            item = buffer.poll();
            consumed++;
            System.out.println(Thread.currentThread().getName() + " consumed " + item
                    + " | size=" + buffer.size() + " | total consumed=" + consumed);
        } finally {
            mutex.release();
        }
        empty.release();                        // signal a slot is free
        return item;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        SharedBuffer buf = new SharedBuffer(5);
        Runnable producer = () -> {
            try {
                for (int i = 1; i <= 10; i++) { buf.produce(i); Thread.sleep(50); }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        };
        Runnable consumer = () -> {
            try {
                for (int i = 1; i <= 10; i++) { buf.consume(); Thread.sleep(80); }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        };
        Thread[] ts = {
            new Thread(producer, "P1"), new Thread(producer, "P2"),
            new Thread(consumer, "C1"), new Thread(consumer, "C2") };
        for (Thread t : ts) t.start();
        for (Thread t : ts) t.join();
    }
}`,
  points:['Queue buffer','empty = capacity','full = 0','mutex = 1','Producer: empty.acquire then mutex.acquire','Producer adds + stats','mutex.release in finally','full.release','Consumer: full then mutex','Consumer removes + empty.release','Multiple producers & consumers started','Correct order explained (deadlock-free)']},

{ id:'c-bank-semaphore', topic:'sem', kind:'code', marks:15, source:'Lecturer semaphore practical Q1',
  q:`Implement a thread-safe banking system using a binary semaphore for concurrent ATM transactions. Support deposit and withdraw with validation, tryAcquire with timeout, transaction count and logging.`,
  answer:`<p>Binary semaphore (1 permit, fair) guards the balance. Use tryAcquire(3, SECONDS) and only release if acquired.</p>`,
  code:`import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

class BankAccount {
    private final String accountNumber;
    private double balance;
    private int transactionCount = 0;
    private final Semaphore accountLock = new Semaphore(1, true);   // binary, fair

    BankAccount(String accountNumber, double initialBalance) {
        this.accountNumber = accountNumber;
        this.balance = initialBalance;
    }

    public boolean deposit(double amount, String atmId) {
        return transact(amount, atmId, true);
    }

    public boolean withdraw(double amount, String atmId) {
        return transact(amount, atmId, false);
    }

    private boolean transact(double amount, String atmId, boolean isDeposit) {
        boolean acquired = false;
        try {
            acquired = accountLock.tryAcquire(3, TimeUnit.SECONDS);
            if (!acquired) {
                System.out.println(atmId + " TIMEOUT - account busy");
                return false;
            }
            if (amount <= 0) {
                System.out.println(atmId + " FAILED - invalid amount");
                return false;
            }
            if (!isDeposit && balance < amount) {
                System.out.println(atmId + " FAILED - insufficient balance");
                return false;
            }
            double old = balance;
            Thread.sleep(500);                                   // processing
            balance = isDeposit ? balance + amount : balance - amount;
            transactionCount++;
            System.out.printf("%s %s %.2f : %.2f -> %.2f%n", atmId,
                    isDeposit ? "DEPOSIT" : "WITHDRAW", amount, old, balance);
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        } finally {
            if (acquired) accountLock.release();                 // only release what we took
        }
    }

    public void printInfo() {
        System.out.printf("Account %s balance %.2f after %d transactions%n",
                accountNumber, balance, transactionCount);
    }
}

class ATM implements Runnable {
    private final String id; private final BankAccount acc; private final boolean dep; private final double amt;
    ATM(String id, BankAccount acc, boolean dep, double amt) { this.id = id; this.acc = acc; this.dep = dep; this.amt = amt; }
    public void run() { if (dep) acc.deposit(amt, id); else acc.withdraw(amt, id); }
}

public class BankingDemo {
    public static void main(String[] args) throws InterruptedException {
        BankAccount acc = new BankAccount("ACC-12345", 1000);
        Thread[] atms = {
            new Thread(new ATM("ATM-1", acc, true, 500)),
            new Thread(new ATM("ATM-2", acc, false, 300)),
            new Thread(new ATM("ATM-3", acc, true, 200)),
            new Thread(new ATM("ATM-4", acc, false, 400)) };
        for (Thread t : atms) t.start();
        for (Thread t : atms) t.join();
        acc.printInfo();   // 1000 + 500 - 300 + 200 - 400 = 1000
    }
}`,
  points:['Binary semaphore Semaphore(1)','Fairness flag','tryAcquire with timeout','Timeout handled','Amount validation','Insufficient balance check','Balance update in critical section','Transaction count','Logging','Release only if acquired, in finally','ATM Runnable','Main starts/joins threads + summary']},

{ id:'c-custom-pool', topic:'custompool', kind:'code', marks:15, source:'Week 8 tutorial Q2',
  q:`An LMS processes assignment uploads. Create SubmissionTask (Runnable, studentId, prints thread name, sleeps 2 s, prints completion). In Main create a ThreadPoolExecutor with core 2, max 4, keepAlive 5 s, ArrayBlockingQueue(3) and CallerRunsPolicy. Submit 9 tasks and shut down gracefully. Explain which thread runs which task.`,
  answer:`<p>Capacity = max 4 + queue 3 = 7. Tasks 1–2 start core threads, 3–5 queue, 6–7 start extra threads, task 8 is run by <b>main</b> (CallerRunsPolicy) – this blocks main for 2 s, during which pool threads finish and take queued tasks, so task 9 is usually queued normally.</p>`,
  code:`import java.util.concurrent.*;

class SubmissionTask implements Runnable {
    private final String studentId;
    SubmissionTask(String studentId) { this.studentId = studentId; }

    @Override
    public void run() {
        System.out.println(Thread.currentThread().getName() + " uploading for " + studentId);
        try {
            Thread.sleep(2000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        System.out.println(Thread.currentThread().getName() + " finished " + studentId);
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
                2,                                   // core
                4,                                   // max
                5, TimeUnit.SECONDS,                 // keepAlive for extra threads
                new ArrayBlockingQueue<>(3),         // bounded queue
                new ThreadPoolExecutor.CallerRunsPolicy());

        for (int i = 1; i <= 9; i++) {
            pool.execute(new SubmissionTask("Student-" + i));
            System.out.println("Submitted Student-" + i + " | pool=" + pool.getPoolSize()
                               + " queue=" + pool.getQueue().size());
        }

        pool.shutdown();                                  // no new tasks; finish queued ones
        if (!pool.awaitTermination(10, TimeUnit.SECONDS)) {
            pool.shutdownNow();
        }
        System.out.println("All submissions processed");
    }
}`,
  points:['SubmissionTask implements Runnable with studentId','run prints thread name + sleeps + completion','core 2','max 4','keepAlive 5 SECONDS','ArrayBlockingQueue(3)','CallerRunsPolicy','Loop submits 9 tasks','shutdown()','awaitTermination/shutdownNow','Explanation of trace (main runs task 8)','Why bounded queue']},

{ id:'c-order-producer-pool', topic:'custompool', kind:'code', marks:15, source:'Week 8 tutorial Q1',
  q:`E-commerce order processing: OrderTask (Runnable, orderId, prints thread + id, sleeps 1 s). A shared ArrayBlockingQueue&lt;Runnable&gt;(10). OrderProducer (Runnable) puts 8 OrderTasks into the queue with put(), 200 ms apart. A ThreadPoolExecutor (core 2, max 4, 60 s) uses the shared queue as its work queue. Start the producer in a separate thread and pre-start core threads. Explain the advantage over newFixedThreadPool().`,
  answer:`<p>Because the executor’s workers take tasks from its work queue, putting tasks directly into that queue makes the pool the consumer. prestartAllCoreThreads() is required because no execute() call will create threads.</p>`,
  code:`import java.util.concurrent.*;

class OrderTask implements Runnable {
    private final String orderId;
    OrderTask(String orderId) { this.orderId = orderId; }
    public void run() {
        System.out.println(Thread.currentThread().getName() + " processing " + orderId);
        try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class OrderProducer implements Runnable {
    private final BlockingQueue<Runnable> queue;
    OrderProducer(BlockingQueue<Runnable> q) { queue = q; }
    public void run() {
        try {
            for (int i = 1; i <= 8; i++) {
                queue.put(new OrderTask("Order-" + i));     // blocks if queue full
                System.out.println("Frontend placed Order-" + i);
                Thread.sleep(200);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Runnable> shared = new ArrayBlockingQueue<>(10);
        ThreadPoolExecutor pool = new ThreadPoolExecutor(2, 4, 60, TimeUnit.SECONDS, shared);

        Thread producer = new Thread(new OrderProducer(shared), "Frontend");
        producer.start();
        pool.prestartAllCoreThreads();      // workers now take from the shared queue

        producer.join();
        pool.shutdown();                     // finish what is queued
        pool.awaitTermination(30, TimeUnit.SECONDS);
    }
}
/* Advantage over newFixedThreadPool(): its LinkedBlockingQueue is unbounded, so a flood of orders
   could exhaust memory. The bounded ArrayBlockingQueue(10) caps memory, makes the producer block
   (put) when the system is overloaded – natural backpressure – and lets us tune core/max/keepAlive. */`,
  points:['OrderTask Runnable','Shared ArrayBlockingQueue(10)','OrderProducer puts 8 tasks with put() and 200 ms delay','ThreadPoolExecutor(2,4,60,SECONDS, shared)','Producer started in separate thread','prestartAllCoreThreads()','Shutdown handling','Advantage explanation: bounded, backpressure, OOM']},

{ id:'c-callable-bills', topic:'callable', kind:'code', marks:15, source:'Week 8 exercise 2',
  q:`Electricity bills: Electricity class (houseID, unit, ratePerUnit, calculateTotalBill()); BillCalculation implements Callable&lt;Double&gt;; Main creates 10 houses with random values, a fixed pool of 3, submits each task, stores Futures in a List, prints each bill with get(), then shuts down.`,
  answer:`<p>See the Callable lesson. Submit all tasks first, then collect results.</p>`,
  code:`import java.util.*;
import java.util.concurrent.*;

class Electricity {
    private final int houseID, unit;
    private final double ratePerUnit;
    Electricity(int houseID, int unit, double ratePerUnit) {
        this.houseID = houseID; this.unit = unit; this.ratePerUnit = ratePerUnit;
    }
    int getHouseID() { return houseID; }
    double calculateTotalBill() { return unit * ratePerUnit; }
}

class BillCalculation implements Callable<Double> {
    private final Electricity house;
    BillCalculation(Electricity house) { this.house = house; }
    @Override
    public Double call() throws Exception {
        System.out.println(Thread.currentThread().getName() + " calculating house " + house.getHouseID());
        return house.calculateTotalBill();
    }
}

public class ElectricityMain {
    public static void main(String[] args) {
        Random rnd = new Random();
        Electricity[] houses = new Electricity[10];
        for (int i = 0; i < houses.length; i++)
            houses[i] = new Electricity(i + 1, 50 + rnd.nextInt(451), 20 + rnd.nextInt(31));

        ExecutorService pool = Executors.newFixedThreadPool(3);
        List<Future<Double>> futures = new ArrayList<>();
        for (Electricity h : houses)
            futures.add(pool.submit(new BillCalculation(h)));

        for (int i = 0; i < futures.size(); i++) {
            try {
                System.out.printf("House %d bill = Rs. %.2f%n", houses[i].getHouseID(), futures.get(i).get());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } catch (ExecutionException e) {
                System.out.println("Calculation failed: " + e.getCause());
            }
        }
        pool.shutdown();
    }
}`,
  points:['Electricity fields + constructor','calculateTotalBill','BillCalculation implements Callable<Double>','call() returns bill','10 objects with random values','newFixedThreadPool(3)','List<Future<Double>>','submit each and store Future','get() each result','Handle InterruptedException/ExecutionException','shutdown()','Output formatting']},

{ id:'c-latch', topic:'coord', kind:'code', marks:10, source:'Week 9 exercise',
  q:`An order can be dispatched only after three verifications run by separate threads: product availability, payment and address. Use a CountDownLatch so the main thread dispatches the order once all three are done. Add a timeout safety net.`,
  answer:`<p>Latch count 3; each verifier counts down in finally; main awaits with timeout.</p>`,
  code:`import java.util.concurrent.*;

public class OrderDispatch {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch latch = new CountDownLatch(3);
        String[] checks = {"Product availability", "Payment", "Address"};

        for (int i = 0; i < checks.length; i++) {
            final String check = checks[i];
            final int delay = (i + 1) * 500;
            new Thread(() -> {
                try {
                    System.out.println(check + " verification started");
                    Thread.sleep(delay);
                    System.out.println(check + " verified");
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    latch.countDown();                       // always count down
                }
            }, check).start();
        }

        boolean ok = latch.await(5, TimeUnit.SECONDS);      // safety net
        if (ok) System.out.println("All checks passed - ORDER DISPATCHED");
        else    System.out.println("Verification timed out - order on hold");
    }
}`,
  points:['CountDownLatch(3)','Three threads for checks','countDown after each check (finally)','main await()','Timeout variant handled','Dispatch message after await','Correct exception handling']},

{ id:'c-barrier', topic:'coord', kind:'code', marks:10, source:'Week 9 exercise',
  q:`Three racers run 3 laps. After each lap a racer must wait until all racers finish that lap. Print a message once per lap when everyone has arrived. Use CyclicBarrier.`,
  answer:`<p>CyclicBarrier(3, action) – reused for every lap; catch BrokenBarrierException.</p>`,
  code:`import java.util.concurrent.*;

public class LapRace {
    public static void main(String[] args) {
        CyclicBarrier barrier = new CyclicBarrier(3,
                () -> System.out.println(">>> All racers completed the lap <<<"));

        for (int r = 1; r <= 3; r++) {
            final int racer = r;
            new Thread(() -> {
                try {
                    for (int lap = 1; lap <= 3; lap++) {
                        Thread.sleep((long) (Math.random() * 1000));
                        System.out.println("Racer " + racer + " finished lap " + lap + ", waiting");
                        barrier.await();                    // barrier resets automatically
                    }
                    System.out.println("Racer " + racer + " finished the race");
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } catch (BrokenBarrierException e) {
                    System.out.println("Barrier broken - race aborted");
                }
            }, "Racer-" + r).start();
        }
    }
}`,
  points:['CyclicBarrier(3, action)','Barrier action prints','Loop over 3 laps','await() each lap','Reuse explained','InterruptedException + BrokenBarrierException','Threads created/started']},

{ id:'c-phaser', topic:'coord', kind:'code', marks:15, source:'Week 10 exercise',
  q:`Three chefs prepare an order in phases: phase 0 preparing ingredients, phase 1 cooking. When chef 1 starts cooking, a fourth chef joins for the cooking phase. After cooking all chefs leave. Use a Phaser and print the phase number.`,
  answer:`<p>register() adds the extra party dynamically; arriveAndDeregister() at the end of each chef’s work.</p>`,
  code:`import java.util.concurrent.Phaser;

public class Kitchen {
    public static void main(String[] args) {
        Phaser phaser = new Phaser(3) {
            @Override
            protected boolean onAdvance(int phase, int parties) {
                System.out.println("=== Phase " + phase + " complete, parties=" + parties + " ===");
                return parties == 0;                         // terminate when everyone left
            }
        };

        for (int i = 1; i <= 3; i++) {
            final int chefId = i;
            new Thread(() -> {
                String me = Thread.currentThread().getName();
                try {
                    System.out.println(me + " preparing ingredients (phase " + phaser.getPhase() + ")");
                    Thread.sleep(500);
                    phaser.arriveAndAwaitAdvance();          // end of phase 0

                    if (chefId == 1) {                        // a helper joins for cooking
                        phaser.register();
                        new Thread(() -> {
                            System.out.println("Chef-4 joined cooking (phase " + phaser.getPhase() + ")");
                            try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                            System.out.println("Chef-4 finished cooking");
                            phaser.arriveAndDeregister();
                        }, "Chef-4").start();
                    }

                    System.out.println(me + " cooking (phase " + phaser.getPhase() + ")");
                    Thread.sleep(500);
                    System.out.println(me + " finished cooking");
                    phaser.arriveAndDeregister();             // done – leave
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }, "Chef-" + i).start();
        }
    }
}`,
  points:['Phaser(3)','Phase 0 work + arriveAndAwaitAdvance','register() for new chef','Extra chef thread works & deregisters','Phase 1 work','arriveAndDeregister at end','getPhase / onAdvance prints','Exception handling','Threads started','Explains dynamic registration']},

{ id:'c-exchanger', topic:'coord', kind:'code', marks:10, source:'Week 10 exercise',
  q:`Order delivery: Order class (orderId, orderName, location, price). Worker 1 should deliver order 1 and worker 2 order 2, but they picked up each other’s orders. Use an Exchanger so they swap.`,
  answer:`<p>Each worker calls exchange() with the order it holds and receives the correct one.</p>`,
  code:`import java.util.concurrent.Exchanger;

class Order {
    final int orderId; final String orderName, location; final double price;
    Order(int id, String name, String loc, double price) {
        orderId = id; orderName = name; location = loc; this.price = price;
    }
    public String toString() { return "Order " + orderId + " (" + orderName + " -> " + location + ", Rs." + price + ")"; }
}

class DeliveryWorker implements Runnable {
    private final Exchanger<Order> exchanger;
    private Order holding;
    DeliveryWorker(Exchanger<Order> ex, Order wrongOrder) { exchanger = ex; holding = wrongOrder; }
    public void run() {
        try {
            System.out.println(Thread.currentThread().getName() + " has " + holding);
            holding = exchanger.exchange(holding);         // wait for partner and swap
            System.out.println(Thread.currentThread().getName() + " now delivers " + holding);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

public class DeliveryService {
    public static void main(String[] args) {
        Exchanger<Order> exchanger = new Exchanger<>();
        Order o1 = new Order(1, "Pizza", "Colombo 03", 2500);
        Order o2 = new Order(2, "Kottu", "Kandy", 1200);
        new Thread(new DeliveryWorker(exchanger, o2), "Worker-1").start();   // has the wrong order
        new Thread(new DeliveryWorker(exchanger, o1), "Worker-2").start();
    }
}`,
  points:['Order class fields','Exchanger<Order> shared','Worker Runnable holding wrong order','exchange() call','Prints before/after','InterruptedException','Two threads started']},

{ id:'c-atomic', topic:'atomic', kind:'code', marks:10, source:'Week 10 exercise',
  q:`(a) Counter class: two threads each call increment() 1000 times; show the race with int and fix it with AtomicInteger. (b) Login system: AtomicBoolean ensures only one thread is logged in at a time.`,
  answer:`<p>(a) int count++ gives &lt; 2000 sometimes; AtomicInteger.incrementAndGet always gives 2000. (b) compareAndSet(false, true).</p>`,
  code:`import java.util.concurrent.atomic.*;

class Counter {
    private final AtomicInteger count = new AtomicInteger(0);
    public void increment() { count.incrementAndGet(); }
    public int get() { return count.get(); }
}

class LoginSystem {
    private final AtomicBoolean loggedIn = new AtomicBoolean(false);
    public void login() {
        String me = Thread.currentThread().getName();
        if (loggedIn.compareAndSet(false, true)) {
            System.out.println(me + " logged in");
            try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            loggedIn.set(false);
            System.out.println(me + " logged out");
        } else {
            System.out.println(me + " could not log in - another user active");
        }
    }
}

public class AtomicDemo {
    public static void main(String[] args) throws InterruptedException {
        Counter c = new Counter();
        Runnable inc = () -> { for (int i = 0; i < 1000; i++) c.increment(); };
        Thread t1 = new Thread(inc), t2 = new Thread(inc);
        t1.start(); t2.start(); t1.join(); t2.join();
        System.out.println("Final count = " + c.get());   // always 2000

        LoginSystem ls = new LoginSystem();
        new Thread(ls::login, "User-1").start();
        new Thread(ls::login, "User-2").start();
    }
}`,
  points:['AtomicInteger field','incrementAndGet','Two threads × 1000','join then print 2000','AtomicBoolean false initially','compareAndSet(false,true)','Reset to false after logout','Explanation of why int fails']},

{ id:'c-chm', topic:'collections', kind:'code', marks:10, source:'Predicted',
  q:`Several threads record user logins in a shared map (username → login count). Write a thread-safe solution with ConcurrentHashMap and explain why put(k, get(k)+1) is still unsafe.`,
  answer:`<p>get-then-put is two separate atomic operations; another thread can update between them → lost update. merge() performs the read-modify-write atomically.</p>`,
  code:`import java.util.concurrent.*;

public class LoginTracker {
    private final ConcurrentHashMap<String, Integer> logins = new ConcurrentHashMap<>();

    public void recordLogin(String user) {
        logins.merge(user, 1, Integer::sum);       // atomic read-modify-write
    }

    public static void main(String[] args) throws InterruptedException {
        LoginTracker tracker = new LoginTracker();
        ExecutorService pool = Executors.newFixedThreadPool(4);
        String[] users = {"amal", "nimal", "kamal"};
        for (int i = 0; i < 300; i++) {
            String u = users[i % 3];
            pool.submit(() -> tracker.recordLogin(u));
        }
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println(tracker.logins);          // {amal=100, nimal=100, kamal=100}
    }
}`,
  points:['ConcurrentHashMap used','merge/compute atomic update','Explains get+put race','Multiple threads/executor','shutdown/await','Correct output']},

{ id:'c-virtual', topic:'virtual', kind:'code', marks:10, source:'Week 9 tutorial',
  q:`A restaurant checks delivery availability for 24 orders; each check waits 250 ms for an external service. Compare a 4-thread fixed pool with one-virtual-thread-per-task, measure the time, and limit the external service to 5 concurrent calls with a Semaphore.`,
  answer:`<p>Pool: 24/4 = 6 rounds × 250 ≈ 1500 ms (or more with the semaphore). Virtual: all wait together; with Semaphore(5): ceil(24/5) = 5 rounds × 250 ≈ 1250 ms.</p>`,
  code:`import java.util.*;
import java.util.concurrent.*;

public class DeliveryBatch {
    static final Semaphore serviceLimit = new Semaphore(5);

    static String check(int order) throws InterruptedException {
        serviceLimit.acquire();
        try {
            Thread.sleep(250);                        // slow API call
            return "Order-" + order + " ok on " + (Thread.currentThread().isVirtual() ? "virtual" : "platform");
        } finally {
            serviceLimit.release();
        }
    }

    static long run(ExecutorService ex) throws Exception {
        long start = System.currentTimeMillis();
        List<Future<String>> results = new ArrayList<>();
        for (int i = 1; i <= 24; i++) {
            int order = i;
            results.add(ex.submit(() -> check(order)));   // submit all first
        }
        for (Future<String> f : results) f.get();          // then collect
        ex.shutdown();
        return System.currentTimeMillis() - start;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("Fixed pool(4): " + run(Executors.newFixedThreadPool(4)) + " ms");
        System.out.println("Virtual:       " + run(Executors.newVirtualThreadPerTaskExecutor()) + " ms");
    }
}`,
  points:['newFixedThreadPool(4)','newVirtualThreadPerTaskExecutor','Submit all then get()','Timing measured','Semaphore(5) acquire/release finally','isVirtual check','Explanation of times']},

{ id:'c-deadlock-fix', topic:'hazards', kind:'code', marks:10, source:'Predicted (harder)',
  q:`Write a program in which two threads transfer money between two accounts and can deadlock. Then fix it using lock ordering.`,
  answer:`<p>transfer(a→b) locks a then b; transfer(b→a) locks b then a → circular wait. Fix: always lock the account with the smaller id first.</p>`,
  code:`class Account {
    final int id; int balance;
    Account(int id, int balance) { this.id = id; this.balance = balance; }
}

public class Transfers {
    // DEADLOCK-PRONE
    static void unsafeTransfer(Account from, Account to, int amt) {
        synchronized (from) {
            sleep(50);
            synchronized (to) { from.balance -= amt; to.balance += amt; }
        }
    }

    // FIXED: global lock ordering by id -> no circular wait
    static void safeTransfer(Account from, Account to, int amt) {
        Account first  = from.id < to.id ? from : to;
        Account second = from.id < to.id ? to : from;
        synchronized (first) {
            sleep(50);
            synchronized (second) {
                if (from.balance >= amt) { from.balance -= amt; to.balance += amt; }
            }
        }
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    public static void main(String[] args) throws InterruptedException {
        Account a = new Account(1, 1000), b = new Account(2, 1000);
        Thread t1 = new Thread(() -> safeTransfer(a, b, 100), "T1");
        Thread t2 = new Thread(() -> safeTransfer(b, a, 200), "T2");
        t1.start(); t2.start(); t1.join(); t2.join();
        System.out.println(a.balance + " " + b.balance);   // 1100 900
    }
}`,
  points:['Two locks acquired in opposite order (deadlock)','Explanation of circular wait','Lock ordering fix','Correct transfer logic','Threads started/joined','Mentions alternative (tryLock)']},

{ id:'c-reentrant-counter', topic:'locks', kind:'code', marks:10, source:'Week 4 tutorial Q3',
  q:`SharedCounter with a ReentrantLock: increment() locks, increments, unlocks in finally; getCount() safely returns the value; CounterTask runs 1000 increments; two threads; join; print final value 2000. Then describe the effect of changing to tryLock().`,
  answer:`<p>With tryLock() a thread that cannot get the lock immediately skips the increment, so the final count may be below 2000 (unless it retries).</p>`,
  code:`import java.util.concurrent.locks.ReentrantLock;

class SharedCounter {
    private int count = 0;
    private final ReentrantLock lock = new ReentrantLock();

    public void increment() {
        lock.lock();
        try {
            count++;
        } finally {
            lock.unlock();
        }
    }

    public int getCount() {
        lock.lock();
        try { return count; }
        finally { lock.unlock(); }
    }
}

class CounterTask implements Runnable {
    private final SharedCounter counter;
    CounterTask(SharedCounter c) { counter = c; }
    public void run() { for (int i = 0; i < 1000; i++) counter.increment(); }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        SharedCounter counter = new SharedCounter();
        Thread t1 = new Thread(new CounterTask(counter), "T1");
        Thread t2 = new Thread(new CounterTask(counter), "T2");
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("Final counter value: " + counter.getCount());   // 2000
    }
}`,
  points:['ReentrantLock field','lock() then try','unlock in finally','getCount locked','CounterTask Runnable 1000 increments','Two threads share one counter','join then print','tryLock explanation']},

{ id:'c-daemon', topic:'sched', kind:'code', marks:8, source:'Week 2 lecture',
  q:`Write a hotel simulation with customer, waiter and chef user threads and a cleaner daemon thread. Explain the output.`,
  answer:`<p>The cleaner is marked daemon before start. When the three user threads finish, the JVM exits even though the cleaner has more iterations – so its output stops early.</p>`,
  code:`public class Hotel {
    static Runnable worker(String action, int times, long pause) {
        return () -> {
            for (int i = 0; i < times; i++) {
                System.out.println(Thread.currentThread().getName() + " is " + action + " " + i);
                try { Thread.sleep(pause); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        };
    }

    public static void main(String[] args) {
        Thread customer = new Thread(worker("ordering", 5, 300), "Customer");
        Thread waiter   = new Thread(worker("serving", 5, 300), "Waiter");
        Thread chef     = new Thread(worker("cooking", 5, 300), "Chef");
        Thread cleaner  = new Thread(worker("cleaning", 10, 1000), "Cleaner");

        cleaner.setDaemon(true);      // background, JVM will not wait for it
        customer.start(); waiter.start(); chef.start(); cleaner.start();
        // After ~1.5 s all user threads end -> JVM exits; cleaner printed only ~2 lines
    }
}`,
  points:['Three user threads','Cleaner setDaemon(true) before start','Loops with sleep','Explanation JVM exits without waiting','Correct start calls']}
);
