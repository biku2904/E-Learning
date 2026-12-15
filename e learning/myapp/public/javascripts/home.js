
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// ---------- Firebase configuration ----------
const firebaseConfig = {
  apiKey: "AIzaSyCQlNSwwOM75G9Amz_w25rIDoZECl2blu4",
  authDomain: "smart-education-b0b3f.firebaseapp.com",
  projectId: "smart-education-b0b3f",
  storageBucket: "smart-education-b0b3f.firebasestorage.app",
  messagingSenderId: "830971835443",
  appId: "1:830971835443:web:cd905d44b46c4aeddb5f46a",
  measurementId: "G-258T723H7R"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Quiz mode: AI is the default. Set <body data-quiz-mode="engineering"> to use the question bank.
const quizMode = document.body.dataset.quizMode === "engineering" ? "engineering" : "ai";


// ---------- Helpers ----------
function countUp(el, target, {
  duration = 1200,
  decimals = 0,
  suffix = ""
} = {}) {
  if (!el) return;

  const start = performance.now();

  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);

    el.textContent = (target * eased).toFixed(decimals) + suffix;

    if (t < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}


// ---------- Header date chip ----------
const now = new Date();

const dayNum = document.getElementById("dayNum");
const dayName = document.getElementById("dayName");
const monthYear = document.getElementById("monthYear");

if (dayNum) dayNum.textContent = now.getDate();

if (dayName) {
  dayName.textContent =
    now.toLocaleDateString("en-US", { weekday: "long" }) + ",";
}

if (monthYear) {
  monthYear.textContent =
    now.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });
}


// ---------- Big numbers ----------
countUp(document.getElementById("hoursSpent"), 834.6, {
  decimals: 1
});

countUp(document.getElementById("totalActivity"), 49, {
  suffix: "%"
});

document.querySelectorAll("[data-count]").forEach((el) => {
  countUp(el, Number(el.dataset.count));
});


// ---------- By-platform hours ----------
const platformHours = [38, 27, 19, 14, 12];

document.querySelectorAll(".platform li b").forEach((b, i) => {
  if (platformHours[i] !== undefined) {
    countUp(b, platformHours[i], { suffix: " h" });
  }
});


// ---------- Progress rings ----------
const circumference = 2 * Math.PI * 40;

document.querySelectorAll(".ring").forEach((ring) => {
  const value = Number(ring.dataset.value);
  const fg = ring.querySelector(".fg");
  const label = ring.querySelector("span");

  if (!fg || !label) return;

  fg.style.stroke = ring.dataset.color;

  requestAnimationFrame(() => {
    fg.style.strokeDashoffset =
      circumference * (1 - value / 100);
  });

  countUp(label, value, {
    duration: 1300,
    suffix: "%"
  });
});


// ---------- Course progress bar ----------
const courseBar = document.getElementById("courseBar");

if (courseBar) {
  setTimeout(() => {
    courseBar.style.width = courseBar.dataset.value + "%";
  }, 200);
}

const continueBtn = document.getElementById("continueBtn");

if (continueBtn) {
  continueBtn.addEventListener("click", () => {
    alert("Resuming: Build A Navigation Hierarchy");
  });
}


// ---------- Activity area chart ----------
const svg = document.getElementById("chart");
const tooltip = document.getElementById("tooltip");
const chartWrap = document.getElementById("chartWrap");

const W = 300;
const H = 130;

const datasets = {
  Weekly: {
    thisWeek: [30, 65, 45, 82, 40, 70, 35],
    lastWeek: [50, 30, 70, 40, 75, 35, 60],
    highlight: 3
  },

  Monthly: {
    thisWeek: [55, 40, 75, 60, 88, 50, 66],
    lastWeek: [35, 55, 45, 70, 50, 62, 40],
    highlight: 4
  }
};


// Smooth line through points (Catmull-Rom -> Bezier)
function smoothPath(points) {
  let d = `M ${points[0][0]} ${points[0][1]}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;

    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }

  return d;
}


function toPoints(values) {
  const max = 100;

  return values.map((v, i) => [
    (i / (values.length - 1)) * W,
    H - (v / max) * (H - 20) - 5
  ]);
}


function moveTooltip(point, value) {
  if (!tooltip) return;

  tooltip.style.left = (point[0] / W) * 100 + "%";
  tooltip.style.top = (point[1] / H) * 100 + "%";
  tooltip.textContent = value + " Hours";
}


function drawChart(rangeName) {
  if (!svg || !chartWrap) return;

  const dataset = datasets[rangeName];

  if (!dataset) return;

  const { thisWeek, lastWeek, highlight } = dataset;

  const a = toPoints(thisWeek);
  const b = toPoints(lastWeek);

  svg.innerHTML = `
    <defs>
      <linearGradient id="gPurple" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7c4dff" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#7c4dff" stop-opacity="0"/>
      </linearGradient>

      <linearGradient id="gOrange" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f5a623" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#f5a623" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <path
      d="${smoothPath(b)} L ${W} ${H} L 0 ${H} Z"
      fill="url(#gOrange)"
    />

    <path
      d="${smoothPath(b)}"
      fill="none"
      stroke="#f5a623"
      stroke-width="1.5"
      vector-effect="non-scaling-stroke"
    />

    <path
      d="${smoothPath(a)} L ${W} ${H} L 0 ${H} Z"
      fill="url(#gPurple)"
    />

    <path
      d="${smoothPath(a)}"
      fill="none"
      stroke="#7c4dff"
      stroke-width="2"
      vector-effect="non-scaling-stroke"
    />

    <circle
      id="marker"
      r="3.5"
      fill="#7c4dff"
      stroke="#fff"
      stroke-width="1.5"
      cx="${a[highlight][0]}"
      cy="${a[highlight][1]}"
    />
  `;

  moveTooltip(a[highlight], thisWeek[highlight]);

  // Hover interaction: snap to nearest day
  chartWrap.onmousemove = (e) => {
    const rect = chartWrap.getBoundingClientRect();

    const ratio = (e.clientX - rect.left) / rect.width;

    const idx = Math.max(
      0,
      Math.min(
        a.length - 1,
        Math.round(ratio * (a.length - 1))
      )
    );

    const marker = svg.querySelector("#marker");

    if (!marker) return;

    marker.setAttribute("cx", a[idx][0]);
    marker.setAttribute("cy", a[idx][1]);

    moveTooltip(a[idx], thisWeek[idx]);
  };
}


if (svg && chartWrap) {
  drawChart("Weekly");

  const rangeSelect = document.getElementById("rangeSelect");

  if (rangeSelect) {
    rangeSelect.addEventListener("change", (e) => {
      drawChart(e.target.value);
    });
  }
}


// ---------- Sidebar menu ----------
const menuItems = document.querySelectorAll("#menu li");
const pages = document.querySelectorAll(".page");

function showPage(name) {
  const target =
    document.getElementById("page-" + name)
      ? name
      : "dashboard";

  pages.forEach((p) => {
    p.classList.toggle(
      "active",
      p.id === "page-" + target
    );
  });

  menuItems.forEach((li) => {
    li.classList.toggle(
      "active",
      li.dataset.page === target
    );
  });

  // Animate progress bars on the newly shown page
  document
    .querySelectorAll(
      "#page-" + target + " .pbar div[data-value]"
    )
    .forEach((bar) => {
      bar.style.width = "0";

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bar.style.width = bar.dataset.value + "%";
        });
      });
    });
}


menuItems.forEach((li) => {
  li.addEventListener("click", () => {
    location.hash = li.dataset.page;
  });
});

window.addEventListener("hashchange", () => {
  showPage(location.hash.slice(1));
});

showPage(location.hash.slice(1) || "dashboard");


// ---------- Light / dark toggle ----------
document.querySelectorAll("#themeToggle button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll("#themeToggle button")
      .forEach((b) => b.classList.remove("active"));

    btn.classList.add("active");

    document.body.classList.toggle(
      "light",
      btn.dataset.theme === "light"
    );
  });
});


// ---------- Quiz elements ----------
const startScreen = document.getElementById("Quiz-start-screen");
const questionScreen = document.getElementById("quiz-question-screen");
const resultScreen = document.getElementById("quiz-result-screen");

const startBtn = document.getElementById("start-Quiz-btn");
const nextBtn = document.getElementById("next-question-btn");
const previousBtn = document.getElementById("previous-question-btn");
const restartBtn = document.getElementById("restart-Quiz-btn");

const subjectSelect = document.getElementById("quiz-subject");
const loading = document.getElementById("quiz-loading");
const errorBox = document.getElementById("quiz-error");

let questions = [];
let answers = [];
let currentQuestion = 0;
let score = 0;
let quizSubject = "";


// ---------- Generate quiz ----------
async function generateQuiz() {
  if (
    !startBtn ||
    !subjectSelect ||
    !loading ||
    !errorBox ||
    !startScreen ||
    !questionScreen ||
    !resultScreen
  ) {
    console.error("Quiz HTML elements are missing.");
    return;
  }

  quizSubject = subjectSelect.value;

  startBtn.disabled = true;
  loading.style.display = "block";
  errorBox.textContent = "";

  try {
    const response = await fetch("/api/generate-quiz", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "same-origin",
      body: JSON.stringify({
        subject: quizSubject,
        count: 50
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Unable to generate questions."
      );
    }

    if (
      !Array.isArray(data.questions) ||
      data.questions.length !== 50
    ) {
      throw new Error(
        "AI did not return exactly 50 questions."
      );
    }

    questions = data.questions;
    answers = Array(50).fill(null);
    currentQuestion = 0;
    score = 0;

    startScreen.style.display = "none";
    resultScreen.style.display = "none";
    questionScreen.style.display = "block";

    showQuestion();

  } catch (error) {
    errorBox.textContent = error.message;
    console.error("Quiz generation error:", error);

  } finally {
    loading.style.display = "none";
    startBtn.disabled = false;
  }
}


// ---------- Show quiz question ----------
function showQuestion() {
  if (!questions.length) return;

  const q = questions[currentQuestion];

  document.getElementById("question-number").textContent =
    `Question ${currentQuestion + 1} of 50`;

  document.getElementById("Quiz-score").textContent =
    `Score: ${score}`;

  document.getElementById("quiz-subject-name").textContent =
    "Subject: " + quizSubject;

  document.getElementById("question-text").textContent =
    q.question;

  document.getElementById("Quiz-progress-bar").style.width =
    ((currentQuestion + 1) / 50 * 100) + "%";

  const optionsBox = document.getElementById("answer-options");

  optionsBox.innerHTML = "";

  q.options.forEach((option, index) => {
    const button = document.createElement("button");

    button.className = "answer-option";

    button.textContent =
      String.fromCharCode(65 + index) + ". " + option;

    if (answers[currentQuestion] !== null) {
      button.disabled = true;

      if (index === q.answer_index) {
        button.classList.add("correct");

      } else if (index === answers[currentQuestion]) {
        button.classList.add("wrong");
      }
    }

    button.addEventListener("click", () => {
      selectAnswer(index);
    });

    optionsBox.appendChild(button);
  });

  const feedback = document.getElementById("answer-feedback");

  if (answers[currentQuestion] !== null) {
    feedback.textContent =
      answers[currentQuestion] === q.answer_index
        ? "Correct answer! " + q.explanation
        : "Incorrect. Correct answer: " +
          q.options[q.answer_index] +
          ". " +
          q.explanation;
  } else {
    feedback.textContent = "";
  }

  previousBtn.disabled = currentQuestion === 0;

  nextBtn.disabled =
    answers[currentQuestion] === null;

  nextBtn.textContent =
    currentQuestion === 49
      ? "Finish Quiz →"
      : "Next →";
}


// ---------- Select answer ----------
function selectAnswer(index) {
  if (answers[currentQuestion] !== null) return;

  answers[currentQuestion] = index;

  updateScore();
  showQuestion();
}


// ---------- Update score ----------
function updateScore() {
  score = questions.reduce((total, q, index) => {
    return total +
      (answers[index] === q.answer_index ? 1 : 0);
  }, 0);
}


// ---------- Next question ----------
if (quizMode === "ai" && nextBtn) {
  nextBtn.addEventListener("click", () => {
    if (answers[currentQuestion] === null) return;

    if (currentQuestion < 49) {
      currentQuestion++;
      showQuestion();

    } else {
      showResult();
    }
  });
}


// ---------- Previous question ----------
if (quizMode === "ai" && previousBtn) {
  previousBtn.addEventListener("click", () => {
    if (currentQuestion > 0) {
      currentQuestion--;
      showQuestion();
    }
  });
}


// ---------- Show quiz result ----------
function showResult() {
  updateScore();

  const correct = score;
  const wrong = 50 - correct;
  const percentage = Math.round((correct / 50) * 100);

  questionScreen.style.display = "none";
  resultScreen.style.display = "block";

  document.getElementById("final-score").textContent =
    `${correct} / 50`;

  document.getElementById("final-percentage").textContent =
    percentage + "%";

  document.getElementById("correct-count").textContent =
    correct;

  document.getElementById("wrong-count").textContent =
    wrong;

  document.getElementById("result-message").textContent =
    percentage >= 80
      ? "Excellent work! 🎉"
      : percentage >= 50
        ? "Good job! Keep practising."
        : "Keep learning and try again!";
}


// ---------- Quiz buttons ----------
if (quizMode === "ai" && startBtn) {
  startBtn.addEventListener("click", generateQuiz);
}

if (quizMode === "ai" && restartBtn) {
  restartBtn.addEventListener("click", () => {
    resultScreen.style.display = "none";
    startScreen.style.display = "block";

    generateQuiz();
  });
}


// ---------- Digital clock ----------
function updateDigitalClock() {
  const timeElement = document.getElementById("digitalTime");
  const dateElement = document.getElementById("digitalDate");

  if (!timeElement) return;

  const now = new Date();

  timeElement.textContent = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });

  if (dateElement) {
    dateElement.textContent = now.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }
}

updateDigitalClock();
setInterval(updateDigitalClock, 1000);


// ---------- Logout with Express session ----------

// ---------- Logout with Express session ----------

const logoutBtn = document.getElementById("logout");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async (event) => {
    event.preventDefault();

    logoutBtn.disabled = true;

    try {
      // 1. Destroy Express session
      const response = await fetch("/auth/logout", {
        method: "POST",
        credentials: "same-origin"
      });

      if (!response.ok) {
        throw new Error("Server logout failed");
      }

      // 2. Sign out from Firebase
      await signOut(auth);

      // 3. Redirect to login page
      window.location.replace("/");

    } catch (error) {
      console.error("Logout error:", error);

      alert("Unable to logout. Please try again.");

      logoutBtn.disabled = false;
    }
  });
}

// ============================================================
// MERGED FEATURES FROM THE SECOND SCRIPT
// Shared dashboard functions above are reused; duplicate chart,
// clock, counter, navigation and theme initializers are avoided.
// ============================================================
(function mergedDashboardFeatures() {
  const $ = (id) => document.getElementById(id);

  // ---------- Header date and optional schedule date ----------
  function updateScheduleDate() {
    const schedule = $("scheduleDate");
    if (schedule && schedule.options && schedule.options.length) {
      schedule.options[0].textContent = new Date().toLocaleDateString("en-GB", {
        weekday: "short", day: "2-digit", month: "short", year: "numeric"
      });
    }
  }
  updateScheduleDate();

  // ---------- Resource buttons ----------
  document.querySelectorAll("#page-resources button").forEach((btn) => {
    btn.addEventListener("click", () => alert("This file has not been uploaded yet."));
  });

  // ---------- Persistent theme ----------
  const themeButtons = document.querySelectorAll("#themeToggle button");
  function applySavedTheme(theme) {
    document.body.classList.toggle("light", theme === "light");
    themeButtons.forEach((b) => b.classList.toggle("active", b.dataset.theme === theme));
    try { localStorage.setItem("theme", theme); } catch (_) {}
  }
  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applySavedTheme(btn.dataset.theme));
  });
  try {
    applySavedTheme(localStorage.getItem("theme") || "dark");
  } catch (_) {
    applySavedTheme("dark");
  }

  // ---------- Replay progress animations when pages are opened ----------
  const RING_CIRCUMFERENCE = 2 * Math.PI * 40;
  function afterPaint(fn) {
    requestAnimationFrame(() => requestAnimationFrame(fn));
  }
  function animatePageBars(root) {
    if (!root) return;
    root.querySelectorAll(".pbar div[data-value]").forEach((bar) => {
      bar.style.transition = "none";
      bar.style.width = "0";
      void bar.offsetWidth;
      bar.style.transition = "";
      afterPaint(() => { bar.style.width = bar.dataset.value + "%"; });
    });
  }
  function animatePageRings(root) {
    if (!root) return;
    root.querySelectorAll(".ring").forEach((ring) => {
      const fg = ring.querySelector(".fg");
      const label = ring.querySelector("span");
      const value = Number(ring.dataset.value);
      if (!fg || !label || !Number.isFinite(value)) return;
      fg.style.stroke = ring.dataset.color || "";
      fg.style.strokeDasharray = RING_CIRCUMFERENCE;
      fg.style.transition = "none";
      fg.style.strokeDashoffset = RING_CIRCUMFERENCE;
      void fg.getBoundingClientRect();
      fg.style.transition = "";
      afterPaint(() => {
        fg.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - value / 100);
      });
      if (typeof countUp === "function") {
        countUp(label, value, { duration: 1300, suffix: "%" });
      }
    });
  }
  function replayActivePage() {
    const active = document.querySelector(".page.active");
    if (active) {
      animatePageBars(active);
      animatePageRings(active);
    }
  }
  window.addEventListener("hashchange", replayActivePage);
  replayActivePage();

  // ---------- Engineering quiz (selected only by data-quiz-mode) ----------
  if (quizMode === "engineering") {
    const TOTAL_ENG = 10;
    const LEVELS_ENG = ["Easy", "Medium", "Hard"];
    const startScreenEng = $("Quiz-start-screen");
    const questionScreenEng = $("quiz-question-screen");
    const resultScreenEng = $("quiz-result-screen");
    const startBtnEng = $("start-Quiz-btn");
    const nextBtnEng = $("next-question-btn");
    const previousBtnEng = $("previous-question-btn");
    const restartBtnEng = $("restart-Quiz-btn");
    const subjectSelectEng = $("quiz-subject");
    const errorBoxEng = $("quiz-error");

    let engQuestions = [];
    let engAnswers = [];
    let engCurrent = 0;
    let engSubject = "";

    function shuffledCopy(list) {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function startEngineeringQuiz(subject) {
      if (!startScreenEng || !questionScreenEng || !resultScreenEng ||
          !errorBoxEng || !nextBtnEng || !previousBtnEng) return;

      engSubject = subject;
      errorBoxEng.textContent = "";
      const bank = typeof QUIZ_BANK !== "undefined" ? QUIZ_BANK[subject] : null;
      if (!bank || bank.length < TOTAL_ENG) {
        errorBoxEng.textContent = "No questions were found for this subject.";
        return;
      }

      engQuestions = shuffledCopy(bank).slice(0, TOTAL_ENG);
      engAnswers = Array(TOTAL_ENG).fill(null);
      engCurrent = 0;
      startScreenEng.style.display = "none";
      resultScreenEng.style.display = "none";
      questionScreenEng.style.display = "block";
      showEngineeringQuestion();
    }

    function showEngineeringQuestion() {
      const q = engQuestions[engCurrent];
      if (!q) return;
      const answered = engAnswers.filter((a) => a !== null).length;

      $("question-number").textContent = `Question ${engCurrent + 1} of ${TOTAL_ENG}`;
      $("Quiz-score").textContent = `Answered: ${answered} / ${TOTAL_ENG}`;
      $("quiz-subject-name").textContent = `Subject: ${engSubject} · ${q.level} (1 mark)`;
      $("question-text").textContent = q.question;
      $("Quiz-progress-bar").style.width = ((engCurrent + 1) / TOTAL_ENG) * 100 + "%";

      const options = $("answer-options");
      if (!options) return;
      options.innerHTML = "";
      q.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String.fromCharCode(65 + index) + ". " + option;
        if (index === engAnswers[engCurrent]) button.classList.add("selected");
        button.addEventListener("click", () => {
          engAnswers[engCurrent] = index;
          showEngineeringQuestion();
        });
        options.appendChild(button);
      });

      const feedback = $("answer-feedback");
      if (feedback) {
        feedback.className = "";
        feedback.textContent = engAnswers[engCurrent] !== null
          ? "Answer saved. Correct answers and marks appear at the end."
          : "";
      }
      previousBtnEng.disabled = engCurrent === 0;
      nextBtnEng.disabled = engAnswers[engCurrent] === null;
      nextBtnEng.textContent = engCurrent === TOTAL_ENG - 1 ? "Finish Quiz →" : "Next →";
    }

    function engineeringCorrect(index) {
      return engAnswers[index] === engQuestions[index].answer;
    }

    function showEngineeringResult() {
      const correct = engQuestions.filter((_, i) => engineeringCorrect(i)).length;
      const wrong = TOTAL_ENG - correct;
      const percentage = Math.round(correct / TOTAL_ENG * 100);
      questionScreenEng.style.display = "none";
      resultScreenEng.style.display = "block";

      $("final-score").textContent = `${correct} / ${TOTAL_ENG} marks`;
      $("final-percentage").textContent = percentage + "%";
      $("correct-count").textContent = correct;
      $("wrong-count").textContent = wrong;
      $("result-message").textContent = engSubject + ": " +
        (percentage >= 80 ? "Excellent work! 🎉" :
         percentage >= 50 ? "Good job! Keep practising." :
         "Keep learning and try again!");

      const marks = $("quiz-marks");
      if (marks) {
        marks.innerHTML = "";
        LEVELS_ENG.forEach((level) => {
          const indexes = engQuestions.map((q, i) => i).filter((i) => engQuestions[i].level === level);
          const got = indexes.filter(engineeringCorrect).length;
          const row = document.createElement("div");
          row.className = "mark-row";
          const label = document.createElement("span");
          label.textContent = level;
          const value = document.createElement("strong");
          value.textContent = `${got} / ${indexes.length}`;
          row.append(label, value);
          marks.appendChild(row);
        });
      }

      const review = $("quiz-review");
      if (review) {
        review.innerHTML = "";
        const heading = document.createElement("h3");
        heading.textContent = "Answer review";
        review.appendChild(heading);
        engQuestions.forEach((q, i) => {
          const ok = engineeringCorrect(i);
          const chosen = engAnswers[i];
          const item = document.createElement("div");
          item.className = "review-item " + (ok ? "good" : "bad");
          const title = document.createElement("p");
          title.className = "review-q";
          title.textContent = `${i + 1}. [${q.level}] ${q.question}`;
          const mark = document.createElement("span");
          mark.className = "review-mark";
          mark.textContent = ok ? "+1 mark" : "+0 marks";
          title.prepend(mark);
          const yours = document.createElement("p");
          yours.className = "review-line";
          const yoursLabel = document.createElement("b");
          yoursLabel.textContent = "Your answer: ";
          yours.append(yoursLabel, document.createTextNode(
            chosen === null ? "Not answered" :
            String.fromCharCode(65 + chosen) + ". " + q.options[chosen]
          ));
          const answer = document.createElement("p");
          answer.className = "review-line";
          const answerLabel = document.createElement("b");
          answerLabel.textContent = "Correct answer: ";
          answer.append(answerLabel, document.createTextNode(
            String.fromCharCode(65 + q.answer) + ". " + q.options[q.answer]
          ));
          item.append(title, yours, answer);
          review.appendChild(item);
        });
      }

      try {
        const all = JSON.parse(localStorage.getItem("quizResults") || "{}");
        all[engSubject] = { correct, wrong, date: new Date().toLocaleDateString() };
        localStorage.setItem("quizResults", JSON.stringify(all));
      } catch (_) {}
    }

    if (startBtnEng) startBtnEng.addEventListener("click", () => startEngineeringQuiz(subjectSelectEng?.value || ""));
    if (nextBtnEng) nextBtnEng.addEventListener("click", () => {
      if (engAnswers[engCurrent] === null) return;
      if (engCurrent < TOTAL_ENG - 1) {
        engCurrent++;
        showEngineeringQuestion();
      } else {
        showEngineeringResult();
      }
    });
    if (previousBtnEng) previousBtnEng.addEventListener("click", () => {
      if (engCurrent > 0) {
        engCurrent--;
        showEngineeringQuestion();
      }
    });
    if (restartBtnEng) restartBtnEng.addEventListener("click", () => {
      if (resultScreenEng) resultScreenEng.style.display = "none";
      startEngineeringQuiz(engSubject);
    });
  }

  // ---------- Calm Break memory-match game ----------
  const GAME_SYMBOLS = ["🌿", "🌸", "🌊", "⭐", "🍀", "🌙"];
  const BREAK_NUDGE_MS = 10 * 60 * 1000;
  const gameBoard = $("game-board");
  const gameMovesEl = $("gameMoves");
  const gamePairsEl = $("gamePairs");
  const gameMessage = $("game-message");
  const breaksDoneEl = $("breaksDone");
  let gameCards = [];
  let openIndexes = [];
  let matchedCount = 0;
  let moveCount = 0;
  let inputLocked = false;
  let gameId = 0;
  let nudgeTimer = null;

  function shuffleInPlace(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  function getBreaksDone() {
    try { return Number(localStorage.getItem("breaksCompleted")) || 0; }
    catch (_) { return 0; }
  }
  function setBreaksDone(value) {
    try { localStorage.setItem("breaksCompleted", String(value)); } catch (_) {}
  }
  function renderBoard() {
    if (!gameBoard) return;
    gameBoard.innerHTML = "";
    gameCards.forEach((card, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "game-tile";
      tile.disabled = card.matched;
      if (card.matched) {
        tile.classList.add("matched");
        tile.textContent = card.symbol;
      } else if (card.open) {
        tile.classList.add("open");
        tile.textContent = card.symbol;
      } else {
        tile.setAttribute("aria-label", "Hidden card");
      }
      tile.addEventListener("click", () => flipCard(index));
      gameBoard.appendChild(tile);
    });
    if (gameMovesEl) gameMovesEl.textContent = moveCount;
    if (gamePairsEl) gamePairsEl.textContent = `${matchedCount} / ${GAME_SYMBOLS.length}`;
  }
  function finishGame() {
    const total = getBreaksDone() + 1;
    setBreaksDone(total);
    if (breaksDoneEl) breaksDoneEl.textContent = total;
    if (gameMessage) {
      gameMessage.textContent = `Well done! You finished in ${moveCount} moves. Ready to get back to your studies?`;
      gameMessage.classList.add("win");
    }
  }
  function flipCard(index) {
    const card = gameCards[index];
    if (!card || inputLocked || card.open || card.matched) return;
    card.open = true;
    openIndexes.push(index);
    renderBoard();
    if (openIndexes.length < 2) return;

    moveCount++;
    inputLocked = true;
    const [i1, i2] = openIndexes;
    const thisGame = gameId;
    if (gameCards[i1].symbol === gameCards[i2].symbol) {
      gameCards[i1].matched = true;
      gameCards[i2].matched = true;
      matchedCount++;
      openIndexes = [];
      inputLocked = false;
      if (gameMessage) gameMessage.textContent = "Lovely match. Take your time.";
      renderBoard();
      if (matchedCount === GAME_SYMBOLS.length) finishGame();
    } else {
      if (gameMessage) gameMessage.textContent = "Not quite. Try again when you're ready.";
      setTimeout(() => {
        if (thisGame !== gameId) return;
        gameCards[i1].open = false;
        gameCards[i2].open = false;
        openIndexes = [];
        inputLocked = false;
        renderBoard();
      }, 900);
    }
  }
  function showBreakNudge() {
    if (location.hash !== "#game" || matchedCount === GAME_SYMBOLS.length) return;
    if (gameMessage) gameMessage.textContent =
      "You've been playing for a while. When you feel refreshed, head back to your studies.";
  }
  function newBoard() {
    if (!gameBoard) return;
    gameId++;
    gameCards = shuffleInPlace([...GAME_SYMBOLS, ...GAME_SYMBOLS]).map((symbol) => ({
      symbol, open: false, matched: false
    }));
    openIndexes = [];
    matchedCount = 0;
    moveCount = 0;
    inputLocked = false;
    if (gameMessage) {
      gameMessage.textContent = "Tap a card to flip it.";
      gameMessage.classList.remove("win");
    }
    renderBoard();
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(showBreakNudge, BREAK_NUDGE_MS);
  }
  const gameRestart = $("game-restart");
  if (gameRestart) gameRestart.addEventListener("click", newBoard);
  if (breaksDoneEl) breaksDoneEl.textContent = getBreaksDone();
  window.addEventListener("hashchange", () => {
    if (location.hash === "#game") newBoard();
  });
  if (location.hash === "#game") newBoard();

  // ---------- Study Planner and wellbeing check-ins ----------
  const PLANNER_KEYS = {
    tasks: "planner.tasks",
    checkins: "planner.checkins",
    capacity: "planner.capacity"
  };
  const ENERGY_FACTOR = { high: 1, medium: 0.8, low: 0.5 };
  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch (_) { return fallback; }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }
  function localDateStr(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function daysBetween(fromStr, toStr) {
    return Math.round((new Date(toStr + "T00:00:00") - new Date(fromStr + "T00:00:00")) / 86400000);
  }
  function roundHalf(value) { return Math.ceil(value * 2) / 2; }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  let plannerTasks = loadJSON(PLANNER_KEYS.tasks, []);
  let plannerCheckins = loadJSON(PLANNER_KEYS.checkins, []);
  const capacityInput = $("capacity");
  if (capacityInput) capacityInput.value = loadJSON(PLANNER_KEYS.capacity, 3);

  function buildPlan() {
    const today = localDateStr();
    const latest = plannerCheckins[plannerCheckins.length - 1];
    const energy = latest && latest.date === today ? latest.energy : "medium";
    const raw = Math.max(0.5, Number(capacityInput?.value) || 3) * ENERGY_FACTOR[energy];
    const cap = Math.max(0.5, Math.floor(raw * 2) / 2);
    const open = plannerTasks.filter((t) => !t.completed).map((t) => {
      const untilDue = daysBetween(today, t.deadline);
      return {
        ...t,
        remaining: Math.max(0, t.estimate - t.logged),
        daysLeft: Math.max(1, untilDue + 1),
        overdue: untilDue < 0,
        untilDue
      };
    }).sort((a, b) => a.deadline.localeCompare(b.deadline));

    let left = cap;
    const items = open.map((task) => {
      const need = roundHalf(task.remaining / task.daysLeft);
      const todayHours = Math.min(need, left, task.remaining);
      left -= todayHours;
      return { ...task, todayHours };
    });
    return { items, cap, energy };
  }

  function burnoutReport() {
    const recent = plannerCheckins.slice(-7);
    if (recent.length < 3) return { ready: false };
    const avg = (key) => recent.reduce((sum, c) => sum + c[key], 0) / recent.length;
    const sleep = avg("sleep");
    const study = avg("study");
    const mood = avg("mood");
    const today = localDateStr();
    const urgent = plannerTasks.filter((t) =>
      !t.completed && daysBetween(today, t.deadline) <= 3
    ).length;
    const factors = [
      {
        score: sleep < 6 ? 25 : sleep < 7 ? 12 : 0,
        tip: "Your sleep has been short (under 7 hours on average). Aim for 7 to 8 hours and stop studying an hour before bed."
      },
      {
        score: study > 8 ? 25 : study > 6 ? 12 : 0,
        tip: "Study time is high. Split long sessions into 45-minute blocks with real breaks in between."
      },
      {
        score: mood <= 2 ? 25 : mood <= 3 ? 12 : 0,
        tip: "Your mood has been low. Try a Break Game session, and talk to someone you trust."
      },
      {
        score: urgent >= 3 ? 25 : urgent === 2 ? 12 : 0,
        tip: "Several deadlines fall within 3 days. Work on one task at a time, and ask for an extension early if you need one."
      }
    ];
    return {
      ready: true,
      score: factors.reduce((sum, factor) => sum + factor.score, 0),
      days: recent.length,
      tips: factors.filter((factor) => factor.score > 0).map((factor) => factor.tip)
    };
  }

  function renderPlanner() {
    const planList = $("plan-list");
    const taskList = $("task-list");
    const levelEl = $("burnout-level");
    const bar = $("burnout-bar");
    const reportText = $("burnout-text");
    const tips = $("burnout-tips");

    if (planList) {
      const { items, cap, energy } = buildPlan();
      const note = $("plan-note");
      if (note) note.textContent =
        `Energy: ${energy}. Planned study today: ${cap} h. Work is spread across the days left before each deadline, so missed hours move to later days.`;
      planList.innerHTML = items.length ? items.map((task) => {
        const due = task.overdue ? "Overdue" :
          task.untilDue === 0 ? "Due today" :
          `Due in ${task.untilDue} day${task.untilDue === 1 ? "" : "s"}`;
        return `<li><span class="time">${task.todayHours > 0 ? task.todayHours + " h" : "Later"}</span><div><strong>${escapeHTML(task.title)}</strong><small>${due} · ${task.remaining} h left</small></div></li>`;
      }).join("") :
      `<li><div><strong>No open tasks</strong><small>Add a task above to build your plan.</small></div></li>`;
    }

    if (taskList) {
      taskList.innerHTML = plannerTasks.length ? [...plannerTasks]
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .map((task) => `<li><div><strong>${escapeHTML(task.title)}</strong><small>Deadline ${escapeHTML(task.deadline)} · ${task.logged} / ${task.estimate} h logged${task.completed ? " · Completed" : ""}</small></div>${
          task.completed
            ? `<button class="outline sm" data-action="reopen" data-id="${task.id}">Reopen</button>`
            : `<button class="outline sm" data-action="log" data-id="${task.id}">+30 min</button><button class="outline sm" data-action="done" data-id="${task.id}">Done</button>`
        }<button class="outline sm" data-action="remove" data-id="${task.id}">Remove</button></li>`)
        .join("") :
        `<li><div><small>No tasks yet. Add one above.</small></div></li>`;
    }

    if (tips && levelEl && bar && reportText) {
      const report = burnoutReport();
      tips.innerHTML = "";
      if (!report.ready) {
        levelEl.textContent = "Not enough data";
        levelEl.className = "tag t-purple";
        bar.style.width = "0%";
        reportText.textContent = "Save at least 3 daily check-ins to see your wellbeing pattern.";
      } else {
        const low = report.score < 35;
        const medium = report.score >= 35 && report.score < 65;
        levelEl.textContent = low ? "Low risk" : medium ? "Watch closely" : "High risk";
        levelEl.className = "tag " + (low ? "t-green" : medium ? "t-orange" : "t-red");
        bar.style.width = report.score + "%";
        bar.style.background = low ? "var(--green)" : medium ? "var(--orange)" : "var(--red)";
        reportText.textContent = `Score ${report.score} / 100, based on your last ${report.days} check-ins.`;
        const messages = [...report.tips];
        if (!messages.length) messages.push("Your balance looks healthy. Keep your current routine.");
        if (report.score >= 65) messages.push("If this feels like too much for more than two weeks, please talk to a counselor, a teacher, or someone you trust.");
        tips.innerHTML = messages.map((message) => `<li>${escapeHTML(message)}</li>`).join("");
      }
    }
  }

  const taskForm = $("task-form");
  if (taskForm) taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = $("task-title")?.value.trim();
    const deadline = $("task-deadline")?.value;
    const estimate = Number($("task-hours")?.value);
    if (!title || !deadline || !Number.isFinite(estimate) || estimate <= 0) return;
    plannerTasks.push({
      id: Date.now(), title, deadline, estimate, logged: 0, completed: false
    });
    saveJSON(PLANNER_KEYS.tasks, plannerTasks);
    taskForm.reset();
    if ($("task-hours")) $("task-hours").value = 2;
    renderPlanner();
  });

  const checkinForm = $("checkin-form");
  if (checkinForm) checkinForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const entry = {
      date: localDateStr(),
      sleep: Number($("ci-sleep")?.value),
      study: Number($("ci-study")?.value),
      energy: $("ci-energy")?.value || "medium",
      mood: Number($("ci-mood")?.value)
    };
    plannerCheckins = plannerCheckins.filter((item) => item.date !== entry.date);
    plannerCheckins.push(entry);
    plannerCheckins.sort((a, b) => a.date.localeCompare(b.date));
    plannerCheckins = plannerCheckins.slice(-30);
    saveJSON(PLANNER_KEYS.checkins, plannerCheckins);
    renderPlanner();
  });

  if (capacityInput) capacityInput.addEventListener("change", () => {
    saveJSON(PLANNER_KEYS.capacity, Number(capacityInput.value));
    renderPlanner();
  });

  const taskList = $("task-list");
  if (taskList) taskList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    if (action === "remove") {
      plannerTasks = plannerTasks.filter((task) => task.id !== id);
    } else {
      const task = plannerTasks.find((item) => item.id === id);
      if (!task) return;
      if (action === "log") {
        task.logged += 0.5;
        if (task.logged >= task.estimate) task.completed = true;
      } else if (action === "done") {
        task.logged = Math.max(task.logged, task.estimate);
        task.completed = true;
      } else if (action === "reopen") {
        task.completed = false;
      }
    }
    saveJSON(PLANNER_KEYS.tasks, plannerTasks);
    renderPlanner();
  });

  window.addEventListener("hashchange", () => {
    if (location.hash === "#planner") renderPlanner();
  });
  renderPlanner();
})();
