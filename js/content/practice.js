/* Coding path: exercises in order, from the first class to full concurrent programs.
   checks: [regex, label] – run on the learner's code with comments removed. */
window.CP = window.CP || {};
CP.practice = {

java0:[
 { id:'j0-1', title:'Your first class', run:'Main',
   task:`Write a class [[Student]] with private fields [[name]] (String) and [[marks]] (int), a constructor that sets both, and a method [[isPass()]] that returns true when marks are 40 or more. In [[main]] create two students and print whether each passed.`,
   starter:`class Student {
    // fields

    // constructor

    // isPass()
}

public class Main {
    public static void main(String[] args) {
        // create two Student objects and print isPass()
    }
}`,
   hints:['A constructor has the same name as the class and no return type.','Use this.name = name; inside the constructor.','return marks >= 40;'],
   solution:`class Student {
    private String name;
    private int marks;

    public Student(String name, int marks) {
        this.name = name;
        this.marks = marks;
    }

    public boolean isPass() {
        return marks >= 40;
    }

    public String getName() { return name; }
}

public class Main {
    public static void main(String[] args) {
        Student a = new Student("Amal", 72);
        Student b = new Student("Nimal", 35);
        System.out.println(a.getName() + " passed? " + a.isPass());
        System.out.println(b.getName() + " passed? " + b.isPass());
    }
}`,
   checks:[[/class\s+Student/,'declares class Student'],[/private\s+String\s+name/,'private String name field'],[/private\s+int\s+marks/,'private int marks field'],[/Student\s*\(\s*String\s+\w+\s*,\s*int\s+\w+\s*\)/,'constructor Student(String, int)'],[/boolean\s+isPass\s*\(\s*\)/,'boolean isPass() method'],[/>=\s*40/,'checks marks >= 40'],[/new\s+Student\s*\(/,'creates objects with new']] },
 { id:'j0-2', title:'One interface, three implementations', run:'Main',
   task:`Use Java’s [[Runnable]] interface. Make one task as a named class [[HelloTask]], one as an anonymous class and one as a lambda. Call [[run()]] on each (no threads yet – just objects).`,
   starter:`class HelloTask implements Runnable {
    // override run()
}

public class Main {
    public static void main(String[] args) {
        Runnable r1 = new HelloTask();
        Runnable r2 = // anonymous class
        Runnable r3 = // lambda
        r1.run();
        r2.run();
        r3.run();
    }
}`,
   hints:['Anonymous class: new Runnable() { @Override public void run() { ... } };','Lambda with no parameters: () -> System.out.println("...")'],
   solution:`class HelloTask implements Runnable {
    @Override
    public void run() {
        System.out.println("Hello from a named class");
    }
}

public class Main {
    public static void main(String[] args) {
        Runnable r1 = new HelloTask();
        Runnable r2 = new Runnable() {
            @Override
            public void run() {
                System.out.println("Hello from an anonymous class");
            }
        };
        Runnable r3 = () -> System.out.println("Hello from a lambda");
        r1.run();
        r2.run();
        r3.run();
    }
}`,
   checks:[[/implements\s+Runnable/,'a class implements Runnable'],[/new\s+Runnable\s*\(\s*\)\s*\{/,'anonymous class new Runnable() { … }'],[/\(\s*\)\s*->/,'a lambda () -> …'],[/public\s+void\s+run\s*\(\s*\)/,'overrides public void run()']] },
 { id:'j0-3', title:'Collections and try/finally', run:'Main',
   task:`Create a [[Queue<String>]] of three orders, then remove and print them one by one with [[poll()]] until it is empty. Put the loop inside [[try]] and print “Kitchen closed” in a [[finally]] block. Also pause 100 ms between orders with [[Thread.sleep]] and catch [[InterruptedException]].`,
   starter:`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Queue<String> orders = new LinkedList<>();
        // add three orders

        try {
            // while not empty: poll, print, sleep 100 ms
        } catch (InterruptedException e) {
            // restore the interrupt flag
        } finally {
            // print "Kitchen closed"
        }
    }
}`,
   hints:['while (!orders.isEmpty()) { ... }','Thread.currentThread().interrupt(); inside catch'],
   solution:`import java.util.*;

public class Main {
    public static void main(String[] args) {
        Queue<String> orders = new LinkedList<>();
        orders.add("Kottu");
        orders.add("Rice");
        orders.add("Hoppers");
        try {
            while (!orders.isEmpty()) {
                System.out.println("Cooking " + orders.poll());
                Thread.sleep(100);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            System.out.println("Kitchen closed");
        }
    }
}`,
   checks:[[/Queue\s*<\s*String\s*>/,'Queue<String>'],[/\.poll\s*\(\s*\)/,'uses poll()'],[/isEmpty\s*\(\s*\)/,'checks isEmpty()'],[/Thread\.sleep\s*\(/,'Thread.sleep'],[/catch\s*\(\s*InterruptedException/,'catches InterruptedException'],[/finally\s*\{/,'has a finally block']] }
],

basics:[
 { id:'b-1', title:'Which thread am I?', run:'Main',
   task:`Print the name of the thread that runs [[main]], its priority and whether it is a daemon. (Methods: [[Thread.currentThread()]], [[getName()]], [[getPriority()]], [[isDaemon()]].)`,
   starter:`public class Main {
    public static void main(String[] args) {
        Thread me = // the current thread
        // print name, priority, isDaemon
    }
}`,
   hints:['Thread me = Thread.currentThread();'],
   solution:`public class Main {
    public static void main(String[] args) {
        Thread me = Thread.currentThread();
        System.out.println("Name: " + me.getName());        // main
        System.out.println("Priority: " + me.getPriority()); // 5
        System.out.println("Daemon? " + me.isDaemon());      // false
    }
}`,
   checks:[[/Thread\.currentThread\s*\(\s*\)/,'Thread.currentThread()'],[/getName\s*\(\s*\)/,'getName()'],[/getPriority\s*\(\s*\)/,'getPriority()'],[/isDaemon\s*\(\s*\)/,'isDaemon()']] }
],

create:[
 { id:'c-1', title:'Two threads by extending Thread', run:'Main',
   task:`Write [[NumberThread extends Thread]] whose [[run()]] prints its name and the numbers 1 to 5. Start two of them called “Worker-1” and “Worker-2”. Run it several times and notice the output order changes.`,
   starter:`class NumberThread extends Thread {
    public NumberThread(String name) {
        // pass the name to Thread's constructor
    }

    @Override
    public void run() {
        // print getName() + " - " + i for i = 1..5
    }
}

public class Main {
    public static void main(String[] args) {
        // create and START two NumberThreads
    }
}`,
   hints:['super(name); in the constructor','t1.start(); not t1.run();'],
   solution:`class NumberThread extends Thread {
    public NumberThread(String name) {
        super(name);
    }

    @Override
    public void run() {
        for (int i = 1; i <= 5; i++) {
            System.out.println(getName() + " - " + i);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        NumberThread t1 = new NumberThread("Worker-1");
        NumberThread t2 = new NumberThread("Worker-2");
        t1.start();
        t2.start();
    }
}`,
   checks:[[/extends\s+Thread/,'extends Thread'],[/super\s*\(\s*\w+\s*\)/,'calls super(name)'],[/void\s+run\s*\(\s*\)/,'overrides run()'],[/for\s*\(/,'loops 1..5'],[/\.start\s*\(\s*\)/,'calls start()'],[/^(?![\s\S]*\b\w+\.run\s*\(\s*\)\s*;)/,'does not call run() directly']] },
 { id:'c-2', title:'Runnable, lambda and join()', run:'Main',
   task:`Write a [[PrintTask implements Runnable]] that prints the current thread’s name three times. Start one thread with it and a second thread with a lambda. Use [[join()]] so that “All done” is always printed last.`,
   starter:`class PrintTask implements Runnable {
    @Override
    public void run() {
        // print Thread.currentThread().getName() three times
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(/* PrintTask */, "A");
        Thread b = new Thread(/* lambda */, "B");
        // start both, join both, print "All done"
    }
}`,
   hints:['new Thread(new PrintTask(), "A")','a.join(); b.join(); before the final print'],
   solution:`class PrintTask implements Runnable {
    @Override
    public void run() {
        for (int i = 0; i < 3; i++) {
            System.out.println(Thread.currentThread().getName() + " working");
        }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(new PrintTask(), "A");
        Thread b = new Thread(() -> {
            for (int i = 0; i < 3; i++) {
                System.out.println(Thread.currentThread().getName() + " working");
            }
        }, "B");
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println("All done");
    }
}`,
   checks:[[/implements\s+Runnable/,'implements Runnable'],[/new\s+Thread\s*\(\s*new\s+PrintTask/,'passes PrintTask to a Thread'],[/->/,'uses a lambda'],[/\.join\s*\(\s*\)/,'calls join()'],[/Thread\.currentThread\s*\(\s*\)\s*\.getName/,'prints Thread.currentThread().getName()']] },
 { id:'c-3', title:'Prove start() and run() are different', run:'Main',
   task:`Create one thread named “Helper” whose task prints [[Thread.currentThread().getName()]]. Call [[run()]] first, then [[start()]], and explain in a comment why the two lines print different names.`,
   starter:`public class Main {
    public static void main(String[] args) {
        Thread t = new Thread(() -> System.out.println("Running on: " + Thread.currentThread().getName()), "Helper");
        // call run(), then start()
        // comment: why are the names different?
    }
}`,
   hints:['run() → “main”, start() → “Helper”'],
   solution:`public class Main {
    public static void main(String[] args) {
        Thread t = new Thread(() -> System.out.println("Running on: " + Thread.currentThread().getName()), "Helper");
        t.run();    // prints "main": run() is a normal method call on the current thread
        t.start();  // prints "Helper": start() creates a new thread which calls run()
    }
}`,
   checks:[[/\.run\s*\(\s*\)/,'calls run()'],[/\.start\s*\(\s*\)/,'calls start()']] }
],

race:[
 { id:'r-1', title:'See the race with your own eyes', run:'Main',
   task:`Write [[Counter]] with an int field and [[increment()]] that does [[count++]]. Start two threads that each call increment() 100,000 times on the <b>same</b> Counter, join them, and print the result. Run it a few times – the result is usually below 200000.`,
   starter:`class Counter {
    private int count = 0;
    public void increment() { count++; }
    public int get() { return count; }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Counter c = new Counter();
        Runnable job = // lambda: loop 100000 times calling c.increment()
        // two threads, start, join, print c.get()
    }
}`,
   hints:['Both threads must use the same Counter object c.','Runnable job = () -> { for (int i = 0; i < 100_000; i++) c.increment(); };'],
   solution:`class Counter {
    private int count = 0;
    public void increment() { count++; }
    public int get() { return count; }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Counter c = new Counter();
        Runnable job = () -> {
            for (int i = 0; i < 100_000; i++) c.increment();
        };
        Thread t1 = new Thread(job);
        Thread t2 = new Thread(job);
        t1.start(); t2.start();
        t1.join();  t2.join();
        System.out.println("Expected 200000, got " + c.get());
    }
}`,
   checks:[[/count\s*\+\+/,'count++'],[/100_?000/,'100000 iterations'],[/\.start\s*\(\s*\)/,'starts threads'],[/\.join\s*\(\s*\)/,'joins before printing']] },
 { id:'r-2', title:'Fix it with synchronized', run:'Main',
   task:`Copy your counter and make [[increment()]] and [[get()]] [[synchronized]]. Now the answer must always be 200000. Add a comment naming the critical section.`,
   starter:`class SafeCounter {
    private int count = 0;
    // synchronized increment()
    // synchronized get()
}`,
   hints:['public synchronized void increment() { count++; }'],
   solution:`class SafeCounter {
    private int count = 0;
    public synchronized void increment() { count++; }   // critical section: count++
    public synchronized int get() { return count; }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        SafeCounter c = new SafeCounter();
        Runnable job = () -> { for (int i = 0; i < 100_000; i++) c.increment(); };
        Thread t1 = new Thread(job), t2 = new Thread(job);
        t1.start(); t2.start();
        t1.join();  t2.join();
        System.out.println(c.get());   // always 200000
    }
}`,
   checks:[[/synchronized\s+void\s+increment/,'synchronized increment()'],[/synchronized\s+int\s+get/,'synchronized get()']] },
 { id:'r-3', title:'Thread-safe BankAccount (mock Q5b)', run:'Main',
   task:`Write [[BankAccount]] with [[deposit]], [[withdraw]] and [[getBalance]], all synchronized. withdraw must refuse if the balance is too small – the check and the subtraction must be inside the same synchronized method. Two threads each try to withdraw 700 from 1000; print the final balance (must be 300).`,
   starter:`class BankAccount {
    private int balance;
    public BankAccount(int start) { balance = start; }
    // synchronized deposit, withdraw, getBalance
}`,
   hints:['if (amount > 0 && balance >= amount) balance -= amount;'],
   solution:`class BankAccount {
    private int balance;
    public BankAccount(int start) { balance = start; }

    public synchronized void deposit(int amount) {
        if (amount > 0) balance += amount;
    }

    public synchronized void withdraw(int amount) {
        if (amount > 0 && balance >= amount) {
            balance -= amount;
            System.out.println(Thread.currentThread().getName() + " withdrew " + amount);
        } else {
            System.out.println(Thread.currentThread().getName() + " refused - insufficient funds");
        }
    }

    public synchronized int getBalance() { return balance; }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BankAccount acc = new BankAccount(1000);
        Thread wife = new Thread(() -> acc.withdraw(700), "Wife");
        Thread husband = new Thread(() -> acc.withdraw(700), "Husband");
        wife.start(); husband.start();
        wife.join(); husband.join();
        System.out.println("Balance: " + acc.getBalance());
    }
}`,
   checks:[[/synchronized\s+void\s+withdraw/,'synchronized withdraw'],[/synchronized\s+void\s+deposit/,'synchronized deposit'],[/synchronized\s+int\s+getBalance/,'synchronized getBalance'],[/balance\s*>=\s*amount|amount\s*<=\s*balance/,'checks balance >= amount'],[/balance\s*-=\s*amount|balance\s*=\s*balance\s*-\s*amount/,'subtracts in withdraw']] }
],

sched:[
 { id:'s-1', title:'Hotel with a daemon cleaner', run:'Hotel',
   task:`Create three user threads (Customer, Waiter, Chef) that each print 3 lines with 300 ms sleeps, and a Cleaner thread that prints 10 lines with 1000 ms sleeps. Make the cleaner a daemon. Observe that the program ends before the cleaner finishes.`,
   starter:`public class Hotel {
    public static void main(String[] args) {
        // Runnable helper that prints and sleeps
        // create 4 threads, setDaemon(true) on the cleaner BEFORE start
    }
}`,
   hints:['cleaner.setDaemon(true); must come before cleaner.start();'],
   solution:`public class Hotel {
    static Runnable work(String action, int times, long pause) {
        return () -> {
            for (int i = 1; i <= times; i++) {
                System.out.println(Thread.currentThread().getName() + " " + action + " " + i);
                try { Thread.sleep(pause); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        };
    }

    public static void main(String[] args) {
        Thread customer = new Thread(work("orders", 3, 300), "Customer");
        Thread waiter   = new Thread(work("serves", 3, 300), "Waiter");
        Thread chef     = new Thread(work("cooks", 3, 300), "Chef");
        Thread cleaner  = new Thread(work("cleans", 10, 1000), "Cleaner");
        cleaner.setDaemon(true);
        customer.start(); waiter.start(); chef.start(); cleaner.start();
    }
}`,
   checks:[[/setDaemon\s*\(\s*true\s*\)/,'setDaemon(true)'],[/setDaemon\s*\(\s*true\s*\)[\s\S]*\.start\s*\(/,'setDaemon before start'],[/Thread\.sleep/,'uses sleep']] },
 { id:'s-2', title:'Priorities and a thread group', run:'Main',
   task:`Create a [[ThreadGroup]] called “Workers”, put two threads in it, give one MAX_PRIORITY and one MIN_PRIORITY, start them, then print the group’s [[activeCount()]].`,
   starter:`public class Main {
    public static void main(String[] args) {
        ThreadGroup g = // new group
        Runnable task = () -> System.out.println(Thread.currentThread().getName() + " p=" + Thread.currentThread().getPriority());
        // new Thread(g, task, "High") ...
    }
}`,
   hints:['new Thread(g, task, "High")','high.setPriority(Thread.MAX_PRIORITY);'],
   solution:`public class Main {
    public static void main(String[] args) {
        ThreadGroup g = new ThreadGroup("Workers");
        Runnable task = () -> System.out.println(Thread.currentThread().getName() + " p=" + Thread.currentThread().getPriority());
        Thread high = new Thread(g, task, "High");
        Thread low  = new Thread(g, task, "Low");
        high.setPriority(Thread.MAX_PRIORITY);
        low.setPriority(Thread.MIN_PRIORITY);
        high.start();
        low.start();
        System.out.println("Active in " + g.getName() + ": " + g.activeCount());
    }
}`,
   checks:[[/new\s+ThreadGroup\s*\(/,'creates a ThreadGroup'],[/new\s+Thread\s*\(\s*\w+\s*,/,'passes the group to Thread'],[/MAX_PRIORITY/,'MAX_PRIORITY'],[/MIN_PRIORITY/,'MIN_PRIORITY'],[/activeCount\s*\(\s*\)/,'activeCount()']] }
],

lifecycle:[
 { id:'l-1', title:'Print the states', run:'Main',
   task:`Create a thread that sleeps 500 ms. Print its state before start (NEW), straight after start (RUNNABLE), 100 ms later (TIMED_WAITING), and after join (TERMINATED).`,
   starter:`public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() -> {
            // sleep 500 ms
        });
        // print t.getState() at four moments
    }
}`,
   hints:['Thread.sleep(100) in main before the third print.'],
   solution:`public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() -> {
            try { Thread.sleep(500); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        System.out.println(t.getState());   // NEW
        t.start();
        System.out.println(t.getState());   // RUNNABLE
        Thread.sleep(100);
        System.out.println(t.getState());   // TIMED_WAITING
        t.join();
        System.out.println(t.getState());   // TERMINATED
    }
}`,
   checks:[[/getState\s*\(\s*\)/,'getState()'],[/\.start\s*\(\s*\)/,'start()'],[/\.join\s*\(\s*\)/,'join()'],[/Thread\.sleep\s*\(\s*500/,'thread sleeps 500']] },
 { id:'l-2', title:'Catch a thread in BLOCKED', run:'Main',
   task:`Make [[main]] hold [[synchronized (lock)]] while it starts a thread that also tries [[synchronized (lock)]]. Inside main’s block, sleep 200 ms and print the other thread’s state – it should be BLOCKED.`,
   starter:`public class Main {
    public static void main(String[] args) throws InterruptedException {
        Object lock = new Object();
        Thread t = new Thread(() -> {
            synchronized (lock) { System.out.println("got the lock"); }
        });
        // hold the lock, start t, sleep, print state
    }
}`,
   hints:['synchronized (lock) { t.start(); Thread.sleep(200); System.out.println(t.getState()); }'],
   solution:`public class Main {
    public static void main(String[] args) throws InterruptedException {
        Object lock = new Object();
        Thread t = new Thread(() -> {
            synchronized (lock) { System.out.println("got the lock"); }
        });
        synchronized (lock) {
            t.start();
            Thread.sleep(200);
            System.out.println(t.getState());   // BLOCKED
        }
        t.join();
    }
}`,
   checks:[[/synchronized\s*\(\s*lock\s*\)/,'synchronized (lock)'],[/getState/,'prints getState()'],[/Thread\.sleep/,'sleeps while holding the lock']] }
],

sync:[
 { id:'y-1', title:'Four forms of synchronized', run:'Main',
   task:`Write [[TicketCounter]] that uses all four forms: a synchronized instance method [[purchase()]], a static synchronized method [[recordSale()]], an instance block using a private lock object in [[returnTicket()]], and a static block on [[TicketCounter.class]] in [[resetSales()]].`,
   starter:`class TicketCounter {
    private int available = 10;
    private static int totalSold = 0;
    private final Object lock = new Object();
    // four methods
}`,
   hints:['public static synchronized void recordSale()','synchronized (TicketCounter.class) { ... }'],
   solution:`class TicketCounter {
    private int available = 10;
    private static int totalSold = 0;
    private final Object lock = new Object();

    public synchronized void purchase() {               // locks this
        if (available > 0) available--;
    }
    public static synchronized void recordSale() {      // locks TicketCounter.class
        totalSold++;
    }
    public void returnTicket() {
        synchronized (lock) {                           // locks the private object
            available++;
        }
    }
    public static void resetSales() {
        synchronized (TicketCounter.class) {            // locks the class object
            totalSold = 0;
        }
    }
    public synchronized int getAvailable() { return available; }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        TicketCounter tc = new TicketCounter();
        Thread a = new Thread(() -> { tc.purchase(); TicketCounter.recordSale(); });
        Thread b = new Thread(tc::returnTicket);
        a.start(); b.start(); a.join(); b.join();
        System.out.println(tc.getAvailable());   // 10
    }
}`,
   checks:[[/synchronized\s+void\s+purchase/,'synchronized instance method'],[/static\s+synchronized\s+void\s+recordSale|synchronized\s+static\s+void\s+recordSale/,'static synchronized method'],[/synchronized\s*\(\s*lock\s*\)/,'synchronized (lock) block'],[/synchronized\s*\(\s*TicketCounter\.class\s*\)/,'synchronized (TicketCounter.class) block']] },
 { id:'y-2', title:'A volatile stop flag', run:'Main',
   task:`A worker thread loops [[while (running)]] counting iterations. After 500 ms main sets [[running = false]]. Declare the flag so the worker is guaranteed to see the change, then print the count after joining.`,
   starter:`public class Main {
    private static boolean running = true;   // fix this declaration
    public static void main(String[] args) throws InterruptedException {
        // worker loop, sleep 500, set running = false, join
    }
}`,
   hints:['private static volatile boolean running = true;'],
   solution:`public class Main {
    private static volatile boolean running = true;
    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            long n = 0;
            while (running) n++;
            System.out.println("Stopped after " + n + " loops");
        });
        worker.start();
        Thread.sleep(500);
        running = false;
        worker.join();
    }
}`,
   checks:[[/volatile\s+boolean\s+running/,'volatile boolean running'],[/while\s*\(\s*running\s*\)/,'loops while (running)'],[/running\s*=\s*false/,'sets running = false'],[/\.join\s*\(\s*\)/,'joins worker']] }
],

waitnotify:[
 { id:'w-1', title:'Single-slot TicketCounter (formative W2)', run:'Main',
   task:`Write the monitor class [[TicketCounter]] with [[placeTicket(String)]] and [[collectTicket()]] using synchronized, a boolean flag, [[while]] + [[wait()]], and [[notify()]]. Then a [[TicketClerk]] producer (5 tickets, 300 ms) and a [[Student]] consumer (500 ms), and a Main that starts and joins both.`,
   starter:`class TicketCounter {
    private String ticket;
    private boolean isAvailable = false;

    public synchronized void placeTicket(String t) throws InterruptedException {
        // while full: wait
        // store, set flag, notify
    }

    public synchronized String collectTicket() throws InterruptedException {
        // while empty: wait
        // take, clear flag, notify, return
        return null;
    }
}

// TicketClerk implements Runnable ...
// Student implements Runnable ...
// public class Main ...`,
   hints:['while (isAvailable) wait();','while (!isAvailable) wait();','Both threads get the SAME TicketCounter object in their constructors.'],
   solution:`class TicketCounter {
    private String ticket;
    private boolean isAvailable = false;

    public synchronized void placeTicket(String t) throws InterruptedException {
        while (isAvailable) {
            System.out.println("Counter full - clerk waits");
            wait();
        }
        ticket = t;
        isAvailable = true;
        System.out.println("Placed " + t);
        notify();
    }

    public synchronized String collectTicket() throws InterruptedException {
        while (!isAvailable) {
            System.out.println("Counter empty - student waits");
            wait();
        }
        isAvailable = false;
        System.out.println("Collected " + ticket);
        notify();
        return ticket;
    }
}

class TicketClerk implements Runnable {
    private final TicketCounter counter;
    TicketClerk(TicketCounter c) { counter = c; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                Thread.sleep(300);
                counter.placeTicket("Ticket #" + i);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class Student implements Runnable {
    private final TicketCounter counter;
    Student(TicketCounter c) { counter = c; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                counter.collectTicket();
                Thread.sleep(500);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        TicketCounter counter = new TicketCounter();
        Thread clerk = new Thread(new TicketClerk(counter), "Clerk");
        Thread student = new Thread(new Student(counter), "Student");
        clerk.start(); student.start();
        clerk.join(); student.join();
        System.out.println("Counter closed");
    }
}`,
   checks:[[/synchronized\s+void\s+placeTicket/,'synchronized placeTicket'],[/synchronized\s+String\s+collectTicket/,'synchronized collectTicket'],[/while\s*\(\s*isAvailable\s*\)/,'while (isAvailable) in place'],[/while\s*\(\s*!\s*isAvailable\s*\)/,'while (!isAvailable) in collect'],[/wait\s*\(\s*\)/,'wait()'],[/notify(All)?\s*\(\s*\)/,'notify() / notifyAll()'],[/implements\s+Runnable[\s\S]*implements\s+Runnable/,'two Runnable classes'],[/\.join\s*\(\s*\)/,'main joins']] },
 { id:'w-2', title:'Bounded buffer of 3 with notifyAll', run:'Main',
   task:`Change the single slot into a [[Queue<String>]] with capacity 3. Use [[while (orders.size() == CAPACITY)]] and [[while (orders.isEmpty())]] with [[notifyAll()]]. Run 2 waiters (producers) and 2 chefs (consumers), 4 orders each.`,
   starter:`import java.util.*;

class OrderCounter {
    private final Queue<String> orders = new LinkedList<>();
    private final int CAPACITY = 3;
    // placeOrder, takeOrder
}`,
   hints:['With several producers and consumers use notifyAll(), not notify().'],
   solution:`import java.util.*;

class OrderCounter {
    private final Queue<String> orders = new LinkedList<>();
    private final int CAPACITY = 3;

    public synchronized void placeOrder(String o) throws InterruptedException {
        while (orders.size() == CAPACITY) wait();
        orders.add(o);
        System.out.println(Thread.currentThread().getName() + " placed " + o + " (" + orders.size() + ")");
        notifyAll();
    }

    public synchronized String takeOrder() throws InterruptedException {
        while (orders.isEmpty()) wait();
        String o = orders.poll();
        System.out.println(Thread.currentThread().getName() + " took " + o + " (" + orders.size() + ")");
        notifyAll();
        return o;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        OrderCounter c = new OrderCounter();
        List<Thread> all = new ArrayList<>();
        for (int w = 1; w <= 2; w++) {
            int id = w;
            all.add(new Thread(() -> {
                try { for (int i = 1; i <= 4; i++) c.placeOrder("W" + id + "-" + i); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Waiter-" + w));
            all.add(new Thread(() -> {
                try { for (int i = 1; i <= 4; i++) { c.takeOrder(); Thread.sleep(100); } }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Chef-" + w));
        }
        for (Thread t : all) t.start();
        for (Thread t : all) t.join();
    }
}`,
   checks:[[/Queue\s*<\s*String\s*>/,'Queue<String> buffer'],[/while\s*\(\s*orders\.size\s*\(\s*\)\s*==\s*CAPACITY\s*\)/,'while full'],[/while\s*\(\s*orders\.isEmpty\s*\(\s*\)\s*\)/,'while empty'],[/notifyAll\s*\(\s*\)/,'notifyAll()'],[/synchronized/,'synchronized methods']] }
],

locks:[
 { id:'k-1', title:'Producer–consumer with BlockingQueue', run:'ParkingSystem',
   task:`Use [[ArrayBlockingQueue<String>(8)]]. A Sensor thread [[put]]s 5 vehicles; a Manager thread [[take]]s 5. No synchronized, no wait/notify.`,
   starter:`import java.util.concurrent.*;

public class ParkingSystem {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> buffer = // capacity 8
        // sensor thread: put; manager thread: take
    }
}`,
   hints:['buffer.put("Vehicle-" + i);','String v = buffer.take();'],
   solution:`import java.util.concurrent.*;

public class ParkingSystem {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> buffer = new ArrayBlockingQueue<>(8);
        Thread sensor = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) {
                    buffer.put("Vehicle-" + i);
                    System.out.println("Detected Vehicle-" + i);
                    Thread.sleep(100);
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }, "Sensor");
        Thread manager = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) System.out.println("Processed " + buffer.take());
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }, "Manager");
        sensor.start(); manager.start();
        sensor.join(); manager.join();
    }
}`,
   checks:[[/ArrayBlockingQueue\s*<\s*>?\s*\(\s*8\s*\)|ArrayBlockingQueue<String>\s*\(\s*8\s*\)/,'ArrayBlockingQueue(8)'],[/\.put\s*\(/,'put()'],[/\.take\s*\(\s*\)/,'take()'],[/^(?![\s\S]*\bwait\s*\(\s*\))/,'no wait() needed']] },
 { id:'k-2', title:'Counter with ReentrantLock', run:'Main',
   task:`Rewrite the shared counter using a [[ReentrantLock]]: [[lock()]] before [[try]], [[unlock()]] in [[finally]]. Two threads × 1000 increments must give 2000.`,
   starter:`import java.util.concurrent.locks.ReentrantLock;

class SharedCounter {
    private int count = 0;
    private final ReentrantLock lock = new ReentrantLock();
    // increment() and getCount()
}`,
   hints:['lock.lock(); try { count++; } finally { lock.unlock(); }'],
   solution:`import java.util.concurrent.locks.ReentrantLock;

class SharedCounter {
    private int count = 0;
    private final ReentrantLock lock = new ReentrantLock();

    public void increment() {
        lock.lock();
        try { count++; }
        finally { lock.unlock(); }
    }

    public int getCount() {
        lock.lock();
        try { return count; }
        finally { lock.unlock(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        SharedCounter c = new SharedCounter();
        Runnable job = () -> { for (int i = 0; i < 1000; i++) c.increment(); };
        Thread t1 = new Thread(job), t2 = new Thread(job);
        t1.start(); t2.start(); t1.join(); t2.join();
        System.out.println(c.getCount());   // 2000
    }
}`,
   checks:[[/new\s+ReentrantLock\s*\(/,'creates a ReentrantLock'],[/\.lock\s*\(\s*\)\s*;\s*try/,'lock() immediately before try'],[/finally\s*\{\s*\w+\.unlock\s*\(\s*\)/,'unlock() in finally']] },
 { id:'k-3', title:'Buffer with two Conditions (formative W4)', run:'Main',
   task:`Capacity-5 buffer with one ReentrantLock and two Conditions [[notFull]] and [[notEmpty]]. Producers [[await]] on notFull and [[signal]] notEmpty; consumers the opposite. Run 2 producers and 2 consumers.`,
   starter:`import java.util.*;
import java.util.concurrent.locks.*;

class Buffer {
    private final Queue<Integer> q = new LinkedList<>();
    private final int CAP = 5;
    private final Lock lock = new ReentrantLock();
    // two conditions, produce(), consume()
}`,
   hints:['private final Condition notFull = lock.newCondition();','while (q.size() == CAP) notFull.await();'],
   solution:`import java.util.*;
import java.util.concurrent.locks.*;

class Buffer {
    private final Queue<Integer> q = new LinkedList<>();
    private final int CAP = 5;
    private final Lock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public void produce(int x) throws InterruptedException {
        lock.lock();
        try {
            while (q.size() == CAP) notFull.await();
            q.add(x);
            System.out.println(Thread.currentThread().getName() + " produced " + x);
            notEmpty.signal();
        } finally { lock.unlock(); }
    }

    public int consume() throws InterruptedException {
        lock.lock();
        try {
            while (q.isEmpty()) notEmpty.await();
            int x = q.poll();
            System.out.println(Thread.currentThread().getName() + " consumed " + x);
            notFull.signal();
            return x;
        } finally { lock.unlock(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Buffer b = new Buffer();
        Thread[] ts = new Thread[4];
        for (int i = 0; i < 2; i++) {
            int base = (i + 1) * 100;
            ts[i] = new Thread(() -> {
                try { for (int j = 1; j <= 5; j++) b.produce(base + j); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Producer-" + (i + 1));
            ts[i + 2] = new Thread(() -> {
                try { for (int j = 1; j <= 5; j++) b.consume(); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Consumer-" + (i + 1));
        }
        for (Thread t : ts) t.start();
        for (Thread t : ts) t.join();
    }
}`,
   checks:[[/newCondition\s*\(\s*\)[\s\S]*newCondition\s*\(\s*\)/,'two Conditions from newCondition()'],[/while\s*\(.*\)\s*\w+\.await\s*\(\s*\)/,'await() inside while'],[/\.signal(All)?\s*\(\s*\)/,'signal() / signalAll()'],[/finally\s*\{\s*\w+\.unlock/,'unlock() in finally'],[/^(?![\s\S]*\bsynchronized\b)/,'no synchronized used']] }
],

rw:[
 { id:'rw-1', title:'PatientMonitor with ReadWriteLock (formative W5)', run:'Main',
   task:`[[PatientMonitor]] keeps heartRate and temperature. [[readPatientData()]] uses the read lock; [[updatePatientData(hr, temp)]] uses the write lock; both sleep 1 s and print start/finish. Start 3 doctors and 2 nurses. Doctors should overlap; nurses never.`,
   starter:`import java.util.concurrent.locks.*;

class PatientMonitor {
    private double heartRate = 72, temperature = 36.8;
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);
    // readPatientData(), updatePatientData()
}`,
   hints:['rw.readLock().lock(); try { ... } finally { rw.readLock().unlock(); }'],
   solution:`import java.util.concurrent.locks.*;

class PatientMonitor {
    private double heartRate = 72, temperature = 36.8;
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);

    public void readPatientData() {
        rw.readLock().lock();
        try {
            System.out.println(Thread.currentThread().getName() + " starts reading");
            Thread.sleep(1000);
            System.out.println(Thread.currentThread().getName() + " read HR=" + heartRate + " T=" + temperature);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            rw.readLock().unlock();
        }
    }

    public void updatePatientData(double hr, double temp) {
        rw.writeLock().lock();
        try {
            System.out.println(Thread.currentThread().getName() + " starts updating");
            Thread.sleep(1000);
            heartRate = hr; temperature = temp;
            System.out.println(Thread.currentThread().getName() + " updated");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            rw.writeLock().unlock();
        }
    }
}

public class Main {
    public static void main(String[] args) {
        PatientMonitor m = new PatientMonitor();
        for (int i = 1; i <= 3; i++) new Thread(m::readPatientData, "Doctor-" + i).start();
        new Thread(() -> m.updatePatientData(75, 37.0), "Nurse-1").start();
        new Thread(() -> m.updatePatientData(78, 37.4), "Nurse-2").start();
    }
}`,
   checks:[[/ReentrantReadWriteLock/,'ReentrantReadWriteLock'],[/readLock\s*\(\s*\)\s*\.lock/,'readLock().lock()'],[/writeLock\s*\(\s*\)\s*\.lock/,'writeLock().lock()'],[/finally\s*\{[^}]*readLock\s*\(\s*\)\s*\.unlock/,'read unlock in finally'],[/finally\s*\{[^}]*writeLock\s*\(\s*\)\s*\.unlock/,'write unlock in finally']] }
],

sem:[
 { id:'se-1', title:'Five treatment beds (formative W6)', run:'Hospital',
   task:`An ER has 5 beds. Use [[Semaphore(5, true)]]. Each of 8 patient threads acquires a bed, is treated for 1 s, and releases the bed in finally. Print free beds with [[availablePermits()]].`,
   starter:`import java.util.concurrent.Semaphore;

class EmergencyRoom {
    private final Semaphore beds = // 5 permits, fair
    public void treat(String patient) {
        // acquire, then try { treat } finally { release }
    }
}`,
   hints:['If acquire() is interrupted, return without releasing – you never got a bed.'],
   solution:`import java.util.concurrent.Semaphore;

class EmergencyRoom {
    private final Semaphore beds = new Semaphore(5, true);

    public void treat(String patient) {
        try {
            beds.acquire();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
        try {
            System.out.println(patient + " in a bed. Free: " + beds.availablePermits());
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            beds.release();
            System.out.println(patient + " discharged");
        }
    }
}

public class Hospital {
    public static void main(String[] args) {
        EmergencyRoom er = new EmergencyRoom();
        for (int i = 1; i <= 8; i++) {
            String name = "Patient-" + i;
            new Thread(() -> er.treat(name), name).start();
        }
    }
}`,
   checks:[[/new\s+Semaphore\s*\(\s*5/,'Semaphore with 5 permits'],[/\.acquire\s*\(\s*\)/,'acquire()'],[/finally\s*\{[\s\S]*?\.release\s*\(\s*\)/,'release() in finally'],[/availablePermits\s*\(\s*\)/,'availablePermits()']] },
 { id:'se-2', title:'Single slot with two semaphores', run:'Main',
   task:`Make a one-item buffer using only semaphores: [[itemNotAvailable = new Semaphore(1)]] (producer may put) and [[itemAvailable = new Semaphore(0)]] (consumer may take). Producer adds 1..5, consumer removes 5 times. Items must alternate perfectly.`,
   starter:`import java.util.concurrent.Semaphore;

class SharedBuffer {
    private final Semaphore itemNotAvailable = new Semaphore(1);
    private final Semaphore itemAvailable = new Semaphore(0);
    private int item;
    // add(int), remove()
}`,
   hints:['add: itemNotAvailable.acquire(); item = x; itemAvailable.release();'],
   solution:`import java.util.concurrent.Semaphore;

class SharedBuffer {
    private final Semaphore itemNotAvailable = new Semaphore(1);
    private final Semaphore itemAvailable = new Semaphore(0);
    private int item;

    public void add(int x) throws InterruptedException {
        itemNotAvailable.acquire();
        item = x;
        System.out.println("Added " + x);
        itemAvailable.release();
    }

    public int remove() throws InterruptedException {
        itemAvailable.acquire();
        int x = item;
        System.out.println("Removed " + x);
        itemNotAvailable.release();
        return x;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        SharedBuffer b = new SharedBuffer();
        Thread p = new Thread(() -> { try { for (int i = 1; i <= 5; i++) b.add(i); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } });
        Thread c = new Thread(() -> { try { for (int i = 1; i <= 5; i++) b.remove(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } });
        p.start(); c.start(); p.join(); c.join();
    }
}`,
   checks:[[/new\s+Semaphore\s*\(\s*1\s*\)/,'Semaphore(1)'],[/new\s+Semaphore\s*\(\s*0\s*\)/,'Semaphore(0)'],[/itemNotAvailable\.acquire/,'producer acquires itemNotAvailable'],[/itemAvailable\.release/,'producer releases itemAvailable'],[/itemAvailable\.acquire/,'consumer acquires itemAvailable']] },
 { id:'se-3', title:'Bounded buffer with three semaphores', run:'Main',
   task:`Capacity 5. [[empty = 5]], [[full = 0]], [[mutex = 1]]. Producer: empty → mutex → add → mutex → full. Consumer: full → mutex → remove → mutex → empty. Two producers, two consumers, 5 items each.`,
   starter:`import java.util.*;
import java.util.concurrent.Semaphore;

class BoundedBuffer {
    private final Queue<Integer> q = new LinkedList<>();
    // empty, full, mutex
    // produce(int), consume()
}`,
   hints:['Always acquire empty/full BEFORE mutex, otherwise deadlock.'],
   solution:`import java.util.*;
import java.util.concurrent.Semaphore;

class BoundedBuffer {
    private final Queue<Integer> q = new LinkedList<>();
    private final Semaphore empty = new Semaphore(5);
    private final Semaphore full = new Semaphore(0);
    private final Semaphore mutex = new Semaphore(1);

    public void produce(int x) throws InterruptedException {
        empty.acquire();
        mutex.acquire();
        try { q.add(x); System.out.println(Thread.currentThread().getName() + " produced " + x); }
        finally { mutex.release(); }
        full.release();
    }

    public int consume() throws InterruptedException {
        full.acquire();
        mutex.acquire();
        int x;
        try { x = q.poll(); System.out.println(Thread.currentThread().getName() + " consumed " + x); }
        finally { mutex.release(); }
        empty.release();
        return x;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BoundedBuffer b = new BoundedBuffer();
        Runnable prod = () -> { try { for (int i = 1; i <= 5; i++) b.produce(i); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } };
        Runnable cons = () -> { try { for (int i = 1; i <= 5; i++) b.consume(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } };
        Thread[] ts = { new Thread(prod, "P1"), new Thread(prod, "P2"), new Thread(cons, "C1"), new Thread(cons, "C2") };
        for (Thread t : ts) t.start();
        for (Thread t : ts) t.join();
    }
}`,
   checks:[[/empty\s*=\s*new\s+Semaphore\s*\(\s*5/,'empty = Semaphore(5)'],[/full\s*=\s*new\s+Semaphore\s*\(\s*0/,'full = Semaphore(0)'],[/mutex\s*=\s*new\s+Semaphore\s*\(\s*1/,'mutex = Semaphore(1)'],[/empty\.acquire\s*\(\s*\)\s*;\s*mutex\.acquire/,'empty.acquire() before mutex.acquire()'],[/full\.acquire\s*\(\s*\)\s*;\s*mutex\.acquire/,'full.acquire() before mutex.acquire()'],[/full\.release/,'full.release() after producing'],[/empty\.release/,'empty.release() after consuming']] },
 { id:'se-4', title:'Web server limited to 3 workers (mock Q8)', run:'Main',
   task:`Write [[WebServer]] (holds a Semaphore with 3 permits and [[handleRequest(int id)]]), [[RequestHandler implements Runnable]], and [[Main]] that sends 10 requests. Use [[tryAcquire(3, TimeUnit.SECONDS)]] and reject when it returns false.`,
   starter:`import java.util.concurrent.*;

class WebServer { }
class RequestHandler implements Runnable { }
public class Main { }`,
   hints:['Only release if you acquired.','Main creates ONE WebServer and passes it to every RequestHandler.'],
   solution:`import java.util.concurrent.*;

class WebServer {
    private final Semaphore workers = new Semaphore(3, true);

    public void handleRequest(int id) {
        boolean got = false;
        try {
            got = workers.tryAcquire(3, TimeUnit.SECONDS);
            if (!got) {
                System.out.println("Request " + id + " rejected - server busy");
                return;
            }
            System.out.println("Request " + id + " processing, free workers " + workers.availablePermits());
            Thread.sleep(1000);
            System.out.println("Request " + id + " done");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            if (got) workers.release();
        }
    }
}

class RequestHandler implements Runnable {
    private final WebServer server;
    private final int id;
    RequestHandler(WebServer server, int id) { this.server = server; this.id = id; }
    public void run() { server.handleRequest(id); }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        WebServer server = new WebServer();
        Thread[] clients = new Thread[10];
        for (int i = 0; i < 10; i++) {
            clients[i] = new Thread(new RequestHandler(server, i + 1), "Client-" + (i + 1));
            clients[i].start();
        }
        for (Thread c : clients) c.join();
    }
}`,
   checks:[[/new\s+Semaphore\s*\(\s*3/,'Semaphore with 3 permits'],[/tryAcquire\s*\(/,'tryAcquire'],[/class\s+RequestHandler\s+implements\s+Runnable/,'RequestHandler implements Runnable'],[/finally\s*\{[\s\S]*?release\s*\(\s*\)/,'release() in finally'],[/new\s+RequestHandler\s*\(/,'Main creates handlers'],[/\.start\s*\(\s*\)/,'starts threads']] }
],

hazards:[
 { id:'h-1', title:'Create a deadlock, then fix it', run:'Main',
   task:`Write [[transfer(from, to, amount)]] that locks [[from]] then [[to]]. T1 transfers a→b and T2 b→a at the same time – it deadlocks. Fix it by always locking the account with the smaller id first.`,
   starter:`class Account {
    final int id; int balance;
    Account(int id, int balance) { this.id = id; this.balance = balance; }
}

public class Main {
    static void transfer(Account from, Account to, int amount) {
        // lock in a fixed global order
    }
    public static void main(String[] args) throws InterruptedException { }
}`,
   hints:['Account first = from.id < to.id ? from : to;'],
   solution:`class Account {
    final int id; int balance;
    Account(int id, int balance) { this.id = id; this.balance = balance; }
}

public class Main {
    static void transfer(Account from, Account to, int amount) {
        Account first = from.id < to.id ? from : to;
        Account second = from.id < to.id ? to : from;
        synchronized (first) {
            try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            synchronized (second) {
                if (from.balance >= amount) {
                    from.balance -= amount;
                    to.balance += amount;
                }
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account a = new Account(1, 1000), b = new Account(2, 1000);
        Thread t1 = new Thread(() -> transfer(a, b, 100));
        Thread t2 = new Thread(() -> transfer(b, a, 300));
        t1.start(); t2.start(); t1.join(); t2.join();
        System.out.println(a.balance + " " + b.balance);   // 1200 800
    }
}`,
   checks:[[/synchronized\s*\(\s*first\s*\)|synchronized\s*\(\s*\w+\s*\)[\s\S]*synchronized\s*\(/,'nested synchronized blocks'],[/\.id\s*<|<\s*\w+\.id/,'orders locks by id'],[/\.join\s*\(\s*\)/,'joins threads']] }
],

pools:[
 { id:'p-1', title:'Ten tasks, three workers', run:'Main',
   task:`Create [[Executors.newFixedThreadPool(3)]], submit 10 tasks that print their id and the worker name and sleep 300 ms, then [[shutdown()]] and [[awaitTermination]]. Notice only 3 thread names appear.`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ExecutorService pool = // fixed pool of 3
        // submit 10 tasks, shutdown, awaitTermination
    }
}`,
   hints:['int id = i; inside the loop so the lambda can use it.'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(3);
        for (int i = 1; i <= 10; i++) {
            int id = i;
            pool.execute(() -> {
                System.out.println("Task " + id + " on " + Thread.currentThread().getName());
                try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
        }
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);
        System.out.println("All tasks finished");
    }
}`,
   checks:[[/newFixedThreadPool\s*\(\s*3\s*\)/,'newFixedThreadPool(3)'],[/\.(execute|submit)\s*\(/,'execute/submit tasks'],[/\.shutdown\s*\(\s*\)/,'shutdown()'],[/awaitTermination\s*\(/,'awaitTermination']] },
 { id:'p-2', title:'A scheduled heartbeat', run:'Main',
   task:`Use [[newScheduledThreadPool(1)]] to print “heartbeat” every 500 ms starting immediately, let it run for 2 seconds, then shut the scheduler down.`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ScheduledExecutorService s = // ...
        // scheduleAtFixedRate, sleep 2000, shutdown
    }
}`,
   hints:['s.scheduleAtFixedRate(task, 0, 500, TimeUnit.MILLISECONDS);'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ScheduledExecutorService s = Executors.newScheduledThreadPool(1);
        s.scheduleAtFixedRate(() -> System.out.println("heartbeat"), 0, 500, TimeUnit.MILLISECONDS);
        Thread.sleep(2000);
        s.shutdown();
    }
}`,
   checks:[[/newScheduledThreadPool\s*\(/,'newScheduledThreadPool'],[/scheduleAtFixedRate\s*\(/,'scheduleAtFixedRate'],[/\.shutdown\s*\(\s*\)/,'shutdown()']] }
],

custompool:[
 { id:'cp-1', title:'LMS uploads with CallerRunsPolicy (Week 8 tutorial)', run:'Main',
   task:`Build a [[ThreadPoolExecutor(2, 4, 5, SECONDS, new ArrayBlockingQueue<>(3), new CallerRunsPolicy())]]. Submit 9 [[SubmissionTask]]s that sleep 1 s and print the thread name. Shut down gracefully. Find the line printed by “main” and explain it in a comment.`,
   starter:`import java.util.concurrent.*;

class SubmissionTask implements Runnable {
    private final String studentId;
    SubmissionTask(String id) { studentId = id; }
    public void run() { /* print thread + id, sleep 1 s */ }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // the pool, 9 tasks, shutdown + awaitTermination
    }
}`,
   hints:['Capacity = max 4 + queue 3 = 7, so task 8 is rejected → CallerRunsPolicy runs it on main.'],
   solution:`import java.util.concurrent.*;

class SubmissionTask implements Runnable {
    private final String studentId;
    SubmissionTask(String id) { studentId = id; }
    public void run() {
        System.out.println(Thread.currentThread().getName() + " uploading " + studentId);
        try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
            2, 4, 5, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(3),
            new ThreadPoolExecutor.CallerRunsPolicy());
        for (int i = 1; i <= 9; i++) pool.execute(new SubmissionTask("Student-" + i));
        // Student-8 prints "main": 4 threads busy + 3 queued = full, so the caller runs it
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);
    }
}`,
   checks:[[/new\s+ThreadPoolExecutor\s*\(/,'new ThreadPoolExecutor'],[/ArrayBlockingQueue\s*<\s*>\s*\(\s*3\s*\)/,'ArrayBlockingQueue<>(3)'],[/CallerRunsPolicy/,'CallerRunsPolicy'],[/TimeUnit\.SECONDS/,'TimeUnit.SECONDS'],[/\.shutdown\s*\(\s*\)/,'shutdown()'],[/awaitTermination/,'awaitTermination']] },
 { id:'cp-2', title:'Catch the AbortPolicy rejection', run:'Main',
   task:`Same pool but with the default [[AbortPolicy]] and a [[try/catch (RejectedExecutionException e)]] around each [[execute]], so all 9 submissions are attempted and rejected ones are reported.`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(2, 4, 5, TimeUnit.SECONDS, new ArrayBlockingQueue<>(3));
        // loop with try/catch
    }
}`,
   hints:['catch (RejectedExecutionException e) { System.out.println("Task " + id + " rejected"); }'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(2, 4, 5, TimeUnit.SECONDS, new ArrayBlockingQueue<>(3));
        for (int i = 1; i <= 9; i++) {
            int id = i;
            try {
                pool.execute(() -> {
                    try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                    System.out.println("Task " + id + " done by " + Thread.currentThread().getName());
                });
            } catch (RejectedExecutionException e) {
                System.out.println("Task " + id + " rejected");
            }
        }
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);
    }
}`,
   checks:[[/catch\s*\(\s*RejectedExecutionException/,'catches RejectedExecutionException'],[/new\s+ThreadPoolExecutor/,'ThreadPoolExecutor'],[/\.shutdown\s*\(\s*\)/,'shutdown()']] }
],

callable:[
 { id:'ca-1', title:'Electricity bills with Callable', run:'Main',
   task:`[[BillCalculation implements Callable<Double>]] returns units × rate. Submit 5 bills to a fixed pool of 3, keep the [[Future<Double>]]s in a list, then print each [[get()]]. Submit all first, collect after.`,
   starter:`import java.util.*;
import java.util.concurrent.*;

class BillCalculation implements Callable<Double> {
    private final int units; private final double rate;
    BillCalculation(int units, double rate) { this.units = units; this.rate = rate; }
    // call()
}`,
   hints:['List<Future<Double>> futures = new ArrayList<>();','futures.add(pool.submit(new BillCalculation(...)));'],
   solution:`import java.util.*;
import java.util.concurrent.*;

class BillCalculation implements Callable<Double> {
    private final int units; private final double rate;
    BillCalculation(int units, double rate) { this.units = units; this.rate = rate; }
    @Override
    public Double call() {
        return units * rate;
    }
}

public class Main {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(3);
        List<Future<Double>> futures = new ArrayList<>();
        int[] units = {120, 80, 300, 45, 210};
        for (int u : units) futures.add(pool.submit(new BillCalculation(u, 25.0)));
        for (int i = 0; i < futures.size(); i++)
            System.out.println("House " + (i + 1) + ": Rs. " + futures.get(i).get());
        pool.shutdown();
    }
}`,
   checks:[[/implements\s+Callable\s*<\s*Double\s*>/,'implements Callable<Double>'],[/Double\s+call\s*\(\s*\)/,'Double call()'],[/Future\s*<\s*Double\s*>/,'Future<Double>'],[/\.submit\s*\(/,'submit()'],[/\.get\s*\(\s*\)/,'get()'],[/\.shutdown\s*\(\s*\)/,'shutdown()']] },
 { id:'ca-2', title:'invokeAll vs invokeAny', run:'Main',
   task:`Make three Callables that sleep 300, 100 and 200 ms and return “A”, “B”, “C”. Print all results with [[invokeAll]], then print the fastest with [[invokeAny]].`,
   starter:`import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        List<Callable<String>> tasks = List.of(/* three lambdas */);
        ExecutorService pool = Executors.newFixedThreadPool(3);
        // invokeAll, invokeAny, shutdown
    }
}`,
   hints:['() -> { Thread.sleep(300); return "A"; }'],
   solution:`import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        List<Callable<String>> tasks = List.of(
            () -> { Thread.sleep(300); return "A"; },
            () -> { Thread.sleep(100); return "B"; },
            () -> { Thread.sleep(200); return "C"; });
        ExecutorService pool = Executors.newFixedThreadPool(3);
        for (Future<String> f : pool.invokeAll(tasks)) System.out.println(f.get());   // A B C
        System.out.println("Fastest: " + pool.invokeAny(tasks));                      // B
        pool.shutdown();
    }
}`,
   checks:[[/Callable\s*<\s*String\s*>/,'Callable<String>'],[/invokeAll\s*\(/,'invokeAll'],[/invokeAny\s*\(/,'invokeAny'],[/\.shutdown\s*\(\s*\)/,'shutdown()']] }
],

virtual:[
 { id:'v-1', title:'Your first virtual threads', run:'Main',
   task:`Start a virtual thread with [[Thread.startVirtualThread]] and a named one with [[Thread.ofVirtual().name("Order-1").start(...)]]. Print [[isVirtual()]] from inside each. Remember to [[join()]] – virtual threads are daemon.`,
   starter:`public class Main {
    public static void main(String[] args) throws InterruptedException {
        // two virtual threads, join both
    }
}`,
   hints:['Thread v1 = Thread.startVirtualThread(() -> ...);'],
   solution:`public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread v1 = Thread.startVirtualThread(() ->
            System.out.println("v1 virtual? " + Thread.currentThread().isVirtual()));
        Thread v2 = Thread.ofVirtual().name("Order-1").start(() ->
            System.out.println(Thread.currentThread().getName() + " virtual? " + Thread.currentThread().isVirtual()));
        v1.join();
        v2.join();
    }
}`,
   checks:[[/startVirtualThread\s*\(/,'Thread.startVirtualThread'],[/ofVirtual\s*\(\s*\)/,'Thread.ofVirtual()'],[/isVirtual\s*\(\s*\)/,'isVirtual()'],[/\.join\s*\(\s*\)/,'join()']] },
 { id:'v-2', title:'10,000 sleeping tasks in about a second', run:'Main',
   task:`Use [[Executors.newVirtualThreadPerTaskExecutor()]] in try-with-resources to submit 10,000 tasks that each sleep 1 s. Measure the time with [[System.currentTimeMillis()]].`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        long start = System.currentTimeMillis();
        // try (ExecutorService ex = ...) { submit 10_000 tasks }
        System.out.println("Took " + (System.currentTimeMillis() - start) + " ms");
    }
}`,
   hints:['The executor’s close() at the end of try waits for all tasks.'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        long start = System.currentTimeMillis();
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                ex.submit(() -> {
                    Thread.sleep(1000);
                    return null;
                });
            }
        }
        System.out.println("Took " + (System.currentTimeMillis() - start) + " ms");   // ~1000-1500
    }
}`,
   checks:[[/newVirtualThreadPerTaskExecutor\s*\(\s*\)/,'newVirtualThreadPerTaskExecutor()'],[/try\s*\(\s*\w+\s+\w+\s*=/,'try-with-resources'],[/10_?000/,'10,000 tasks'],[/currentTimeMillis/,'measures time']] }
],

coord:[
 { id:'co-1', title:'Dispatch after three checks (CountDownLatch)', run:'Main',
   task:`Three threads verify stock, payment and address (sleep 300–900 ms) and call [[countDown()]] in finally. Main calls [[await(5, TimeUnit.SECONDS)]] and prints “Order dispatched” or “On hold”.`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch latch = // 3
        // three verifier threads, then await with timeout
    }
}`,
   hints:['boolean ok = latch.await(5, TimeUnit.SECONDS);'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch latch = new CountDownLatch(3);
        String[] checks = {"Stock", "Payment", "Address"};
        for (int i = 0; i < 3; i++) {
            String c = checks[i];
            int delay = (i + 1) * 300;
            new Thread(() -> {
                try {
                    Thread.sleep(delay);
                    System.out.println(c + " verified");
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    latch.countDown();
                }
            }).start();
        }
        boolean ok = latch.await(5, TimeUnit.SECONDS);
        System.out.println(ok ? "Order dispatched" : "On hold");
    }
}`,
   checks:[[/new\s+CountDownLatch\s*\(\s*3\s*\)/,'CountDownLatch(3)'],[/finally\s*\{[\s\S]*?countDown\s*\(\s*\)/,'countDown() in finally'],[/\.await\s*\(\s*5\s*,\s*TimeUnit\.SECONDS\s*\)/,'await(5, TimeUnit.SECONDS)']] },
 { id:'co-2', title:'Three laps (CyclicBarrier)', run:'Main',
   task:`Three racers run 3 laps. Use [[new CyclicBarrier(3, action)]] so all wait at the end of each lap and the action prints “Lap complete”. Catch [[BrokenBarrierException]].`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        CyclicBarrier barrier = // 3 parties + barrier action
        // 3 racer threads with a 3-lap loop calling await()
    }
}`,
   hints:['catch (InterruptedException | BrokenBarrierException e)'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        CyclicBarrier barrier = new CyclicBarrier(3, () -> System.out.println("--- Lap complete ---"));
        for (int r = 1; r <= 3; r++) {
            int id = r;
            new Thread(() -> {
                try {
                    for (int lap = 1; lap <= 3; lap++) {
                        Thread.sleep(id * 200L);
                        System.out.println("Racer " + id + " finished lap " + lap);
                        barrier.await();
                    }
                } catch (InterruptedException | BrokenBarrierException e) {
                    Thread.currentThread().interrupt();
                }
            }).start();
        }
    }
}`,
   checks:[[/new\s+CyclicBarrier\s*\(\s*3\s*,/,'CyclicBarrier(3, action)'],[/\.await\s*\(\s*\)/,'await()'],[/BrokenBarrierException/,'handles BrokenBarrierException'],[/for\s*\(\s*int\s+lap/,'loop over laps']] },
 { id:'co-3', title:'Group project in phases (Phaser)', run:'Main',
   task:`Three students: phase 0 research, phase 1 slides, phase 2 present. Use [[arriveAndAwaitAdvance()]] between phases and [[arriveAndDeregister()]] at the end. Print [[getPhase()]].`,
   starter:`import java.util.concurrent.Phaser;

public class Main {
    public static void main(String[] args) {
        Phaser phaser = new Phaser(3);
        // 3 student threads
    }
}`,
   hints:['System.out.println(name + " research, phase " + phaser.getPhase());'],
   solution:`import java.util.concurrent.Phaser;

public class Main {
    public static void main(String[] args) {
        Phaser phaser = new Phaser(3);
        for (int i = 1; i <= 3; i++) {
            new Thread(() -> {
                String me = Thread.currentThread().getName();
                System.out.println(me + " research (phase " + phaser.getPhase() + ")");
                phaser.arriveAndAwaitAdvance();
                System.out.println(me + " slides (phase " + phaser.getPhase() + ")");
                phaser.arriveAndAwaitAdvance();
                System.out.println(me + " presents (phase " + phaser.getPhase() + ")");
                phaser.arriveAndDeregister();
            }, "Student-" + i).start();
        }
    }
}`,
   checks:[[/new\s+Phaser\s*\(\s*3\s*\)/,'Phaser(3)'],[/arriveAndAwaitAdvance\s*\(\s*\)/,'arriveAndAwaitAdvance()'],[/arriveAndDeregister\s*\(\s*\)/,'arriveAndDeregister()'],[/getPhase\s*\(\s*\)/,'getPhase()']] },
 { id:'co-4', title:'Swap parcels (Exchanger)', run:'Main',
   task:`Two delivery workers each hold the other’s parcel. Use an [[Exchanger<String>]] so they swap with [[exchange()]] and print what they now carry.`,
   starter:`import java.util.concurrent.Exchanger;

public class Main {
    public static void main(String[] args) {
        Exchanger<String> ex = new Exchanger<>();
        // two threads calling ex.exchange(...)
    }
}`,
   hints:['String got = ex.exchange("Parcel B");'],
   solution:`import java.util.concurrent.Exchanger;

public class Main {
    public static void main(String[] args) {
        Exchanger<String> ex = new Exchanger<>();
        new Thread(() -> {
            try { System.out.println("Worker-1 now has " + ex.exchange("Parcel B")); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }).start();
        new Thread(() -> {
            try { System.out.println("Worker-2 now has " + ex.exchange("Parcel A")); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }).start();
    }
}`,
   checks:[[/Exchanger\s*<\s*String\s*>/,'Exchanger<String>'],[/\.exchange\s*\(/,'exchange()'],[/InterruptedException/,'handles InterruptedException']] }
],

atomic:[
 { id:'a-1', title:'AtomicInteger counter', run:'Main',
   task:`Replace the synchronized counter with [[AtomicInteger]] and [[incrementAndGet()]]. Two threads × 100,000 increments → always 200000. No synchronized anywhere.`,
   starter:`import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger count = // ...
    }
}`,
   hints:['count.incrementAndGet();'],
   solution:`import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger count = new AtomicInteger(0);
        Runnable job = () -> { for (int i = 0; i < 100_000; i++) count.incrementAndGet(); };
        Thread t1 = new Thread(job), t2 = new Thread(job);
        t1.start(); t2.start(); t1.join(); t2.join();
        System.out.println(count.get());   // 200000
    }
}`,
   checks:[[/new\s+AtomicInteger\s*\(/,'AtomicInteger'],[/incrementAndGet\s*\(\s*\)|getAndIncrement\s*\(\s*\)/,'atomic increment'],[/^(?![\s\S]*\bsynchronized\b)/,'no synchronized']] },
 { id:'a-2', title:'Only one login at a time (AtomicBoolean)', run:'Main',
   task:`[[LoginSystem.login()]] uses [[compareAndSet(false, true)]]: the winner prints “logged in”, sleeps 300 ms, then sets false; losers print “someone is already logged in”. Start 3 user threads.`,
   starter:`import java.util.concurrent.atomic.AtomicBoolean;

class LoginSystem {
    private final AtomicBoolean loggedIn = new AtomicBoolean(false);
    public void login() { }
}`,
   hints:['if (loggedIn.compareAndSet(false, true)) { ... loggedIn.set(false); }'],
   solution:`import java.util.concurrent.atomic.AtomicBoolean;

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
            System.out.println(me + ": someone is already logged in");
        }
    }
}

public class Main {
    public static void main(String[] args) {
        LoginSystem ls = new LoginSystem();
        for (int i = 1; i <= 3; i++) new Thread(ls::login, "User-" + i).start();
    }
}`,
   checks:[[/AtomicBoolean\s*\(\s*false\s*\)/,'AtomicBoolean(false)'],[/compareAndSet\s*\(\s*false\s*,\s*true\s*\)/,'compareAndSet(false, true)'],[/\.set\s*\(\s*false\s*\)/,'resets to false']] }
],

collections:[
 { id:'cl-1', title:'Count logins with ConcurrentHashMap', run:'Main',
   task:`Four pool threads record 300 logins for three users in a [[ConcurrentHashMap<String,Integer>]] using [[merge(user, 1, Integer::sum)]]. Print the map – every user must have exactly 100.`,
   starter:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, Integer> logins = new ConcurrentHashMap<>();
        // pool of 4, 300 submissions, shutdown, await, print
    }
}`,
   hints:['logins.merge(u, 1, Integer::sum);'],
   solution:`import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, Integer> logins = new ConcurrentHashMap<>();
        String[] users = {"amal", "nimal", "kamal"};
        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int i = 0; i < 300; i++) {
            String u = users[i % 3];
            pool.submit(() -> logins.merge(u, 1, Integer::sum));
        }
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println(logins);
    }
}`,
   checks:[[/ConcurrentHashMap/,'ConcurrentHashMap'],[/\.merge\s*\(|\.compute\s*\(/,'atomic merge/compute'],[/Integer::sum/,'Integer::sum'],[/\.shutdown\s*\(\s*\)/,'shutdown()']] },
 { id:'cl-2', title:'Listeners in a CopyOnWriteArrayList', run:'Main',
   task:`Store event-listener names in a [[CopyOnWriteArrayList<String>]]. While iterating over it, add a new listener inside the loop. Show that there is no ConcurrentModificationException and explain in a comment why the loop does not see the new item.`,
   starter:`import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        List<String> listeners = new CopyOnWriteArrayList<>(List.of("email", "sms"));
        // for-each and add inside
    }
}`,
   hints:['The iterator uses a snapshot of the array taken when the loop started.'],
   solution:`import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        List<String> listeners = new CopyOnWriteArrayList<>(List.of("email", "sms"));
        for (String l : listeners) {
            System.out.println("Notify " + l);
            if (l.equals("email")) listeners.add("push");   // fine: the loop iterates a snapshot
        }
        System.out.println(listeners);   // [email, sms, push]
    }
}`,
   checks:[[/CopyOnWriteArrayList/,'CopyOnWriteArrayList'],[/for\s*\(\s*String\s+\w+\s*:/,'for-each loop'],[/\.add\s*\(/,'adds during iteration']] }
]
};
