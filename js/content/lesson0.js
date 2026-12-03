/* Lesson 0 : the Java you need before concurrency */
window.CP = window.CP || {};
CP.lessons = CP.lessons || [];

CP.lessons.push({
  id: 'java0', week: 'Start here', mins: 45,
  title: 'The Java you need first',
  summary: 'Classes and objects, references, interfaces, anonymous classes, lambdas, generics, collections, exceptions, static and final.',
  oneThing: 'Concurrency code is ordinary Java code. If you can read a class, an interface, a lambda, a try/catch/finally and a List<String>, you can read every program in this course.',
  blocks: [
    {t:'analogy', html:`<b>Learning to drive before learning to race.</b> Concurrent programming is like Formula 1 driving: it adds speed, risk and new rules. But steering, braking and changing gears are still the same. This lesson is the steering and braking – the plain Java that every concurrency example uses.`},
    {t:'h', text:'1. Classes and objects'},
    {t:'p', html:`A <b>class</b> is a blueprint. An <b>object</b> is one thing built from that blueprint with [[new]]. Fields hold the object’s data; methods are what it can do; the constructor runs once when the object is created.`},
    {t:'code', title:'A class, a constructor, an object', code:`public class BankAccount {
    private int balance;                     // field (data) – private: only this class can touch it

    public BankAccount(int startingBalance) { // constructor – same name as the class, no return type
        this.balance = startingBalance;      // 'this' = the object being built
    }

    public void deposit(int amount) {        // method (behaviour)
        balance = balance + amount;
    }

    public int getBalance() {
        return balance;
    }
}

// somewhere else:
BankAccount acc = new BankAccount(1000);   // create an object
acc.deposit(500);
System.out.println(acc.getBalance());      // 1500`},
    {t:'h', text:'2. References – the most important idea for this course'},
    {t:'p', html:`A variable like [[acc]] does not hold the object itself; it holds a <b>reference</b> (an address) to the object on the <b>heap</b>. If you give the same reference to two places, both are looking at the <b>same object</b>. In concurrency, “a shared object” simply means two threads hold references to the same object – so a change by one is a change for both.`},
    {t:'code', title:'Two references, one object', code:`BankAccount a = new BankAccount(100);
BankAccount b = a;             // NOT a copy – b points to the same object
b.deposit(50);
System.out.println(a.getBalance());   // 150 – a sees the change

BankAccount c = new BankAccount(100); // a different object
c.deposit(50);                        // a is not affected`},
    {t:'p', html:`<b>Local variables</b> (declared inside a method) live on that method’s stack and belong to whoever is running the method. <b>Fields</b> live inside objects on the heap and can be shared. Keep this in mind: race conditions happen on shared fields, never on local variables.`},
    {t:'h', text:'3. Inheritance and the extends keyword'},
    {t:'code', title:'A subclass reuses and overrides', code:`class Animal {
    public void speak() { System.out.println("..."); }
}

class Dog extends Animal {          // Dog IS-AN Animal
    @Override                       // annotation: "I am replacing the parent's method"
    public void speak() { System.out.println("Woof"); }
}

Animal pet = new Dog();
pet.speak();                        // Woof – the object's real type decides`},
    {t:'p', html:`Java allows a class to extend <b>only one</b> class. Remember this – it is the main reason we prefer [[implements Runnable]] over [[extends Thread]].`},
    {t:'h', text:'4. Interfaces'},
    {t:'p', html:`An <b>interface</b> is a promise: “any class that implements me has these methods”. A class can implement <b>many</b> interfaces. [[Runnable]] (one method: [[run()]]) and [[Callable]] (one method: [[call()]]) are interfaces you will use all the time.`},
    {t:'code', title:'Implementing an interface', code:`interface Greeter {
    void greet(String name);        // no body – just the promise
}

class FriendlyGreeter implements Greeter {
    @Override
    public void greet(String name) {
        System.out.println("Hello " + name);
    }
}

Greeter g = new FriendlyGreeter();  // variable of interface type
g.greet("Nimal");`},
    {t:'h', text:'5. Anonymous classes and lambdas'},
    {t:'p', html:`Sometimes you need an object that implements an interface just once. An <b>anonymous class</b> writes the class and creates the object in one go. If the interface has exactly <b>one</b> abstract method (a <i>functional interface</i>, like Runnable), you can write it even shorter as a <b>lambda</b>: [[(parameters) -> body]].`},
    {t:'code', title:'Three ways to make the same Greeter', code:`// 1. a named class (above)
Greeter g1 = new FriendlyGreeter();

// 2. anonymous class
Greeter g2 = new Greeter() {
    @Override
    public void greet(String name) { System.out.println("Hi " + name); }
};

// 3. lambda – Java works out that this is the greet method
Greeter g3 = name -> System.out.println("Hey " + name);

// a Runnable lambda takes no parameters:
Runnable task = () -> System.out.println("I am a task");
task.run();`},
    {t:'p', html:`<b>Lambda rule you will hit often:</b> a lambda can only use local variables that are <b>effectively final</b> (never changed after being set). That is why loops in this course do [[int id = i;]] before using [[id]] inside a lambda.`},
    {t:'h', text:'6. Generics and collections'},
    {t:'p', html:`The angle brackets say what type a container holds. [[List<String>]] is a list of Strings. Generics only accept object types, so use [[Integer]] not [[int]], [[Double]] not [[double]].`},
    {t:'table', head:['Type','What it is','Common methods'], rows:[
      ['[[List<E>]] / [[ArrayList]]','Ordered, index-based','[[add(e)]], [[get(i)]], [[remove(0)]], [[size()]], [[isEmpty()]]'],
      ['[[Queue<E>]] / [[LinkedList]]','First-in-first-out line','[[add(e)]]/[[offer(e)]] at the back, [[poll()]] from the front, [[peek()]]'],
      ['[[Map<K,V>]] / [[HashMap]]','Key → value lookup','[[put(k,v)]], [[get(k)]], [[getOrDefault(k,d)]], [[containsKey(k)]]']
    ]},
    {t:'code', title:'Collections in action', code:`import java.util.*;

List<String> names = new ArrayList<>();      // <> lets Java infer <String>
names.add("Amal");
names.add("Nimal");
System.out.println(names.get(0));            // Amal

Queue<Integer> line = new LinkedList<>();
line.add(1); line.add(2);
System.out.println(line.poll());             // 1 – removes from the front

Map<String, Integer> marks = new HashMap<>();
marks.put("Amal", 75);
System.out.println(marks.getOrDefault("Kamal", 0));  // 0`},
    {t:'h', text:'7. Exceptions: try, catch, finally'},
    {t:'list', items:[
      'An <b>exception</b> is an error object that is “thrown” and jumps out of the current code until something “catches” it.',
      '<b>Checked</b> exceptions (e.g. [[InterruptedException]], [[IOException]]) must be either caught with [[try/catch]] or declared with [[throws]] in the method signature – the compiler forces you.',
      '<b>Unchecked</b> exceptions (e.g. [[NullPointerException]], [[IllegalStateException]]) do not have to be declared.',
      '[[finally]] runs <b>no matter what</b> – normal finish, exception, even a return. That makes it the place to release locks and permits.'
    ]},
    {t:'code', title:'The pattern you will write a hundred times', code:`try {
    Thread.sleep(500);                       // may throw InterruptedException (checked)
    System.out.println("woke up");
} catch (InterruptedException e) {           // handle it
    Thread.currentThread().interrupt();      // concurrency convention: restore the flag
} finally {
    System.out.println("this always runs");  // cleanup goes here
}

// or pass the problem to the caller:
public void pause() throws InterruptedException {
    Thread.sleep(500);
}`},
    {t:'h', text:'8. static and final'},
    {t:'list', items:[
      '[[static]] field: <b>one copy shared by the whole class</b>, not one per object. Static methods are called on the class: [[Thread.sleep(100)]], [[Math.max(a, b)]].',
      '[[final]] variable: can be assigned only once. [[private final Object lock = new Object();]] means the reference never changes – exactly what you want for a lock.',
      '[[final]] on a class/method prevents extending/overriding.'
    ]},
    {t:'h', text:'9. Method references'},
    {t:'p', html:`[[monitor::readPatientData]] is shorthand for the lambda [[() -> monitor.readPatientData()]]. [[Integer::sum]] means [[(a, b) -> a + b]]. You will see both in later lessons.`},
    {t:'exam', title:'What to be able to do before Lesson 1', items:[
      'Write a class with private fields, a constructor and methods, and create objects with new.',
      'Explain that two variables can reference the same object, and that fields are shared while local variables are not.',
      'Implement an interface in a named class, an anonymous class and a lambda.',
      'Use List, Queue and Map with generics.',
      'Write try/catch/finally and explain checked vs unchecked exceptions.',
      'Explain static (one per class) and final (assigned once).'
    ]},
    {t:'trap', items:[
      '[[List<int>]] does not compile – use [[List<Integer>]].',
      'Java is case-sensitive: [[System.Out]], [[Public class]], [[string]] are all errors.',
      '[[size]] and [[isEmpty]] are methods – write [[size()]] and [[isEmpty()]].',
      'The main method is exactly [[public static void main(String[] args)]].'
    ]}
  ],
  quiz: [
    {q:'BankAccount a = new BankAccount(100); BankAccount b = a; b.deposit(10); What is a.getBalance()?', opts:['100','110','10','Compile error'], a:1, why:'a and b refer to the same object.'},
    {q:'Which can a class do more than once?', opts:['extends','implements','Both','Neither'], a:1, why:'One superclass, many interfaces.'},
    {q:'When does a finally block run?', opts:['Only if no exception','Only if an exception','Always','Only with return'], a:2, why:'finally always runs – that is why we release locks there.'},
    {q:'Which compiles?', opts:['List<int> x','List<Integer> x','List<Integer>() x','list<Integer> x'], a:1, why:'Generics need object types; Java is case-sensitive.'},
    {q:'Runnable r = () -> System.out.println("hi"); What does r.run() do?', opts:['Starts a new thread','Prints hi on the current thread','Nothing','Compile error'], a:1, why:'A Runnable is just an object with a run() method. Only Thread.start() creates a new thread.'}
  ]
});
