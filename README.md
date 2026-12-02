# Thread Lanes – Concurrent Programming revision

An interactive, beginner-friendly study site for **6SENG006 Concurrent Programming (Java)**, Weeks 1–10.

- **18 lessons** in syllabus order: analogy → plain explanation → Java code → exam-ready points → common traps → quick quiz → exam questions on that topic
- **9 simulators**: race condition / synchronized / CAS, thread life cycle, producer–consumer (wait/notify, Conditions, semaphores, BlockingQueue, plus the `if` vs `while` bug), readers–writers policies, semaphore car park (fair vs unfair), deadlock, ThreadPoolExecutor tracer (core / max / queue / rejection policies), platform vs virtual threads, CountDownLatch / CyclicBarrier / Phaser
- **Question bank**: the 2023-24 mock, formatives, lecturer’s semaphore questions, tutorials and harder predicted questions – model answers written as mark points, plus a tick-box marking checklist
- **Code lab**: bug hunts (including real formative answers), fill-in-the-blank and predict-the-output drills
- **Timed mock exam** with self-marking and score history
- **Flashcards**, **cheat sheet**, global search (`Ctrl K` or `/`), dark mode
- Progress is saved in your browser (localStorage). Nothing is sent anywhere.

It is plain HTML, CSS and JavaScript – no build step, no dependencies.

## Run it locally

Double-click `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Vercel

1. Create a new GitHub repository and push this folder:
   ```bash
   git init
   git add .
   git commit -m "Concurrent programming study site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. On vercel.com choose **Add New → Project**, import the repository.
3. Framework preset: **Other**. Leave Build Command and Output Directory empty (root directory `./`).
4. Click **Deploy**. Every later `git push` redeploys automatically.

## Where to edit content

| What | File |
|---|---|
| Lessons Weeks 1–3 / 3–6 / 8–10 | `js/content/lessons1.js`, `lessons2.js`, `lessons3.js` |
| Theory questions / coding questions | `js/content/questions1.js`, `questions2.js` |
| Code lab drills | `js/content/lab.js` |
| Flashcards and cheat-sheet tables | `js/content/cards.js` |
| Simulators | `js/viz.js` |
| Mock exam | `js/exam.js` |
| App shell, routing, search | `js/app.js` |

In lesson text, wrap code in double square brackets – `[[notifyAll()]]` – and it renders as inline code.
