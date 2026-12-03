/* Cheat-sheet tables (flashcards now come from defs.js) */
window.CP = window.CP || {};

CP.cheats = [
 { title:'Which tool for which job?', head:['Scenario wording','Use'], rows:[
   ['“only one thread may update at a time”','synchronized / ReentrantLock / AtomicX (single variable)'],
   ['“wait if full, wait if empty” – single slot','synchronized + wait/notify, or 2 semaphores, or BlockingQueue(1)'],
   ['“buffer of N”, two kinds of waiting','ReentrantLock + 2 Conditions / 3 semaphores / ArrayBlockingQueue(N)'],
   ['“at most N at once” (beds, computers, connections, workers)','Counting Semaphore(N)'],
   ['“many readers, few writers”','ReentrantReadWriteLock'],
   ['“wait until X, Y, Z are all done”','CountDownLatch'],
   ['“all wait for each other, every round”','CyclicBarrier'],
   ['“phases” / “join later” / “leave early”','Phaser'],
   ['“swap” between two threads','Exchanger'],
   ['“return a result”','Callable + Future'],
   ['“thousands of tasks”','Thread pool (ThreadPoolExecutor) or virtual threads for I/O'],
   ['“shared counter/flag”','AtomicInteger / AtomicBoolean / volatile flag'],
   ['“shared map/list”','ConcurrentHashMap / CopyOnWriteArrayList']
 ]},
 { title:'Methods that throw InterruptedException', head:['Method','Why'], rows:[
   ['Thread.sleep, join, wait','The thread is waiting and can be interrupted'],
   ['BlockingQueue.put / take','Can block'],
   ['Semaphore.acquire','Can block'],
   ['Condition.await, lock.lockInterruptibly','Can block'],
   ['CountDownLatch.await, CyclicBarrier.await (+BrokenBarrierException), Exchanger.exchange, Future.get (+ExecutionException)','Can block']
 ]},
 { title:'Exceptions you should name in answers', head:['Exception','When'], rows:[
   ['IllegalThreadStateException','start() twice; setDaemon after start'],
   ['IllegalMonitorStateException','wait/notify without the lock; await/signal without the lock; unlock by non-owner'],
   ['IllegalArgumentException','setPriority outside 1–10'],
   ['RejectedExecutionException','Pool saturated (AbortPolicy) or submit after shutdown'],
   ['ExecutionException','Future.get when the task threw'],
   ['TimeoutException','get/await/exchange with timeout expired'],
   ['BrokenBarrierException','Another party at the barrier was interrupted/timed out'],
   ['ConcurrentModificationException','Modifying a normal collection while iterating'],
   ['OutOfMemoryError','Too many threads or unbounded queue growth']
 ]},
 { title:'Queue method matrix', head:['','Throws','Special value','Blocks','Timeout'], rows:[
   ['Insert','add(e)','offer(e) → false','put(e)','offer(e,t,u)'],
   ['Remove','remove()','poll() → null','take()','poll(t,u)'],
   ['Examine','element()','peek()','–','–']
 ]},
 { title:'Built-in pools', head:['Factory','core','max','queue','keepAlive'], rows:[
   ['newFixedThreadPool(n)','n','n','LinkedBlockingQueue (unbounded)','0'],
   ['newCachedThreadPool()','0','Integer.MAX_VALUE','SynchronousQueue','60 s'],
   ['newSingleThreadExecutor()','1','1','LinkedBlockingQueue','0'],
   ['newScheduledThreadPool(n)','n','MAX','DelayedWorkQueue','–'],
   ['newVirtualThreadPerTaskExecutor()','–','–','new virtual thread per task','–']
 ]},
 { title:'Old-style vs java.util.concurrent', head:['Concept','Monitor style','Lock style','Semaphore style'], rows:[
   ['Enter critical section','synchronized','lock.lock()','mutex.acquire()'],
   ['Leave','end of block','lock.unlock() in finally','mutex.release()'],
   ['Wait for condition','wait()','cond.await()','counting.acquire()'],
   ['Signal one','notify()','cond.signal()','counting.release()'],
   ['Signal all','notifyAll()','cond.signalAll()','release(n)']
 ]},
 { title:'Answer-writing formula for 10–15 mark theory questions', head:['Step','What to write'], rows:[
   ['1. Define','One precise sentence using the key terms.'],
   ['2. Mechanism','How it works internally (lock, counter, queue, states).'],
   ['3. Java API','Class + the 3–5 key methods with one-line meaning each.'],
   ['4. Example','A real-world scenario + a short code fragment.'],
   ['5. Pitfalls','Exceptions, deadlock/starvation risks, while-loop, finally.'],
   ['6. Compare','When to use it vs the alternative.']
 ]}
];
