// ==========================================
// COURSES: course list, detail view and study materials
// ==========================================
(function () {

  // ---------- Course data (edit or add courses here) ----------
  // quiz = subject name in the Quiz dropdown, or null if there is no quiz for it
  const COURSES = [
    { id: "maths", name: "Engineering Mathematics", icon: "📐", color: "#6366f1", category: "Core Science", level: "Year 1",
      topics: ["Calculus", "Linear Algebra", "Differential Equations", "Probability & Statistics"], quiz: "Engineering Mathematics" },
    { id: "physics", name: "Engineering Physics", icon: "⚡", color: "#f59e0b", category: "Core Science", level: "Year 1",
      topics: ["Mechanics", "Optics", "Thermodynamics", "Electromagnetism"], quiz: "Engineering Physics" },
    { id: "chemistry", name: "Engineering Chemistry", icon: "🧪", color: "#10b981", category: "Core Science", level: "Year 1",
      topics: ["Atomic Structure", "Electrochemistry", "Organic Chemistry", "Corrosion"], quiz: "Engineering Chemistry" },
    { id: "c", name: "C Programming", icon: "💻", color: "#3b82f6", category: "Programming", level: "Year 1",
      topics: ["Pointers", "Arrays & Strings", "Functions", "File Handling"], quiz: "C Programming" },
    { id: "cpp", name: "C++ Programming", icon: "⌨️", color: "#8b5cf6", category: "Programming", level: "Year 1",
      topics: ["Classes & Objects", "Inheritance", "Templates", "STL"], quiz: "C++ Programming" },
    { id: "python", name: "Python Programming", icon: "🐍", color: "#22c55e", category: "Programming", level: "Year 1",
      topics: ["Data Types", "Loops & Functions", "Lists & Dictionaries", "OOP"], quiz: "Python Programming" },
    { id: "web", name: "Web Development", icon: "🌐", color: "#ec4899", category: "Programming", level: "Year 2",
      topics: ["HTML", "CSS Layout", "JavaScript", "APIs"], quiz: "Web Development" },
    { id: "dsa", name: "Data Structures & Algorithms", icon: "🌳", color: "#14b8a6", category: "Computer Science", level: "Year 2",
      topics: ["Arrays & Linked Lists", "Stacks & Queues", "Trees", "Graphs & Sorting"], quiz: null },
    { id: "dbms", name: "Database Management Systems", icon: "🗄️", color: "#0ea5e9", category: "Computer Science", level: "Year 2",
      topics: ["SQL Queries", "Normalization", "Transactions", "Indexing"], quiz: "Database Management Systems" },
    { id: "os", name: "Operating Systems", icon: "🖥️", color: "#64748b", category: "Computer Science", level: "Year 2",
      topics: ["Processes", "CPU Scheduling", "Memory Management", "Deadlocks"], quiz: null },
    { id: "networks", name: "Computer Networks", icon: "📡", color: "#06b6d4", category: "Computer Science", level: "Year 3",
      topics: ["OSI Model", "TCP/IP", "Routing", "Network Security"], quiz: "Computer Networks" },
    { id: "ai", name: "AI & Machine Learning", icon: "🤖", color: "#a855f7", category: "Computer Science", level: "Year 3",
      topics: ["Search", "Regression", "Neural Networks", "Classification"], quiz: "Artificial Intelligence and Machine Learning" },
    { id: "electrical", name: "Electrical Engineering", icon: "🔌", color: "#f97316", category: "Engineering", level: "Year 2",
      topics: ["Circuit Analysis", "AC Circuits", "Transformers", "Electrical Machines"], quiz: "Electrical Engineering" },
    { id: "mech", name: "Mechanical Engineering", icon: "⚙️", color: "#ef4444", category: "Engineering", level: "Year 2",
      topics: ["Statics", "Dynamics", "Strength of Materials", "Heat Transfer"], quiz: "Mechanical Engineering" },
    { id: "eng-mech", name: "Engineering Mechanics", icon: "🏗️", color: "#dc2626", category: "Engineering", level: "Year 1",
      topics: ["Forces & Equilibrium", "Friction", "Centroids & Moments of Inertia", "Virtual Work"], quiz: null },
    { id: "fluid", name: "Fluid Mechanics", icon: "💧", color: "#0284c7", category: "Engineering", level: "Year 2",
      topics: ["Fluid Properties", "Hydrostatics", "Bernoulli's Equation", "Pipe Flow"], quiz: null },
    { id: "thermo", name: "Thermodynamics", icon: "🔥", color: "#ea580c", category: "Engineering", level: "Year 2",
      topics: ["Laws of Thermodynamics", "Entropy", "Heat Engines", "Refrigeration Cycles"], quiz: null },
    { id: "digital", name: "Digital Electronics", icon: "🔢", color: "#84cc16", category: "Engineering", level: "Year 2",
      topics: ["Logic Gates", "Boolean Algebra", "Combinational Circuits", "Flip-Flops & Counters"], quiz: null },
    { id: "control", name: "Control Systems", icon: "🎛️", color: "#7c3aed", category: "Engineering", level: "Year 3",
      topics: ["Transfer Functions", "Block Diagrams", "Stability", "PID Controllers"], quiz: null },
    { id: "civil", name: "Civil Engineering Materials", icon: "🧱", color: "#a16207", category: "Engineering", level: "Year 2",
      topics: ["Cement & Concrete", "Steel", "Bricks & Masonry", "Soil Properties"], quiz: null },
  ];

  const DONE_KEY = "crs.completed";

  const listView = document.getElementById("crs-list-view");
  const detailView = document.getElementById("crs-detail-view");
  const grid = document.getElementById("crs-grid");
  const detail = document.getElementById("crs-detail");
  const chipBox = document.getElementById("crs-chips");
  const searchInput = document.getElementById("crs-search");
  const backBtn = document.getElementById("crs-back");

  if (!grid) return; // Courses section not on this page

  let done = loadDone();
  let category = "All";
  let query = "";
  let current = null;

  // ---------- Helpers ----------
  function loadDone() {
    try { return JSON.parse(localStorage.getItem(DONE_KEY)) || {}; } catch (_) { return {}; }
  }
  function saveDone() {
    try { localStorage.setItem(DONE_KEY, JSON.stringify(done)); } catch (_) {}
  }
  function h(text) {
    return String(text).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function searchUrl(q) { return "https://www.google.com/search?q=" + encodeURIComponent(q); }
  function videoUrl(q) { return "https://www.youtube.com/results?search_query=" + encodeURIComponent(q); }

  // Study materials for a course: notes and a video per unit, plus exam papers
  function materialsOf(course) {
    const list = [];
    course.topics.forEach((topic, unit) => {
      list.push({
        key: `${course.id}|${unit}|notes`, unit, kind: "Notes",
        title: `${topic}: study notes`, meta: "PDF · lecture notes",
        url: searchUrl(`${course.name} ${topic} notes pdf`),
      });
      list.push({
        key: `${course.id}|${unit}|video`, unit, kind: "Video",
        title: `${topic} explained`, meta: "Video lesson",
        url: videoUrl(`${course.name} ${topic}`),
      });
    });
    list.push({
      key: `${course.id}|practice|papers`, unit: "practice", kind: "Practice",
      title: "Previous-year question papers", meta: "Exam preparation",
      url: searchUrl(`${course.name} previous year question papers pdf`),
    });
    return list;
  }

  function progressOf(course) {
    const mats = materialsOf(course);
    const got = mats.filter((m) => done[m.key]).length;
    return Math.round((got / mats.length) * 100);
  }

  // Grows bars from 0 to their data-w value (the CSS transition does the animation)
  function animateBars(root) {
    root.querySelectorAll("[data-w]").forEach((el) => {
      el.style.width = "0%";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.width = el.dataset.w + "%";
      }));
    });
  }

  // ---------- Category chips ----------
  function renderChips() {
    const cats = ["All", ...new Set(COURSES.map((c) => c.category))];
    chipBox.innerHTML = cats.map((c) =>
      `<button type="button" class="crs-chip${c === category ? " active" : ""}" data-cat="${h(c)}">${h(c)}</button>`
    ).join("");
  }

  // ---------- Course grid ----------
  function renderGrid() {
    const q = query.trim().toLowerCase();
    const items = COURSES.filter((c) =>
      (category === "All" || c.category === category) &&
      (!q || c.name.toLowerCase().includes(q) || c.topics.some((t) => t.toLowerCase().includes(q)))
    );

    // Skip the entrance animation while typing so the cards don't jump on every keystroke
    grid.classList.toggle("no-anim", q.length > 0);

    if (!items.length) {
      grid.innerHTML = `<p class="crs-empty">No courses match your search.</p>`;
      return;
    }

    grid.innerHTML = items.map((c, i) => {
      const p = progressOf(c);
      return `
        <button type="button" class="crs-card" data-id="${h(c.id)}" style="--c:${c.color};--d:${i * 55}ms">
          <div class="crs-card-top">
            <span class="crs-icon">${c.icon}</span>
            <span class="crs-cat">${h(c.category)}</span>
          </div>
          <h4>${h(c.name)}</h4>
          <p class="crs-meta">${h(c.level)} · ${materialsOf(c).length} study materials</p>
          <div class="crs-mini"><div data-w="${p}"></div></div>
          <div class="crs-card-foot"><span>${p}% complete</span><span class="crs-arrow">→</span></div>
        </button>`;
    }).join("");

    animateBars(grid);
  }

  // ---------- Course detail ----------
  function matHtml(m, i) {
    const isDone = !!done[m.key];
    return `
      <div class="crs-mat${isDone ? " is-done" : ""}" style="--i:${i}">
        <button type="button" class="crs-check" data-toggle="${h(m.key)}" aria-label="Mark as complete">${isDone ? "✓" : ""}</button>
        <span class="crs-kind k-${m.kind.toLowerCase()}">${m.kind}</span>
        <div class="crs-mat-info"><strong>${h(m.title)}</strong><small>${h(m.meta)}</small></div>
        <a class="outline sm" href="${h(m.url)}" target="_blank" rel="noopener">Open ↗</a>
      </div>`;
  }

  function renderDetail() {
    const c = current;
    const p = progressOf(c);
    const mats = materialsOf(c);

    const units = c.topics.map((topic, u) => {
      const items = mats.filter((m) => m.unit === u);
      return `
        <section class="crs-unit" style="--i:${u}">
          <h3><span>Unit ${u + 1}</span>${h(topic)}</h3>
          <div class="crs-mats">${items.map((m, i) => matHtml(m, i)).join("")}</div>
        </section>`;
    }).join("");

    const practice = mats.filter((m) => m.unit === "practice");

    detail.innerHTML = `
      <header class="crs-hero" style="--c:${c.color}">
        <span class="crs-hero-icon">${c.icon}</span>
        <div>
          <small>${h(c.category)} · ${h(c.level)}</small>
          <h2>${h(c.name)}</h2>
          <p>${c.topics.map((t) => h(t)).join(" · ")}</p>
        </div>
      </header>

      <div class="crs-progress">
        <span>Your progress</span>
        <div class="crs-bar"><div id="crs-bar-fill" data-w="${p}"></div></div>
        <b id="crs-pct">${p}%</b>
      </div>

      <div class="crs-actions">
        ${c.quiz ? `<button type="button" class="Quiz-btn crs-quiz" data-quiz="${h(c.quiz)}">Take the ${h(c.name)} quiz →</button>` : ""}
      </div>

      ${units}

      <section class="crs-unit" style="--i:${c.topics.length}">
        <h3><span>Practice</span>Exam preparation</h3>
        <div class="crs-mats">${practice.map((m, i) => matHtml(m, i)).join("")}</div>
      </section>`;

    animateBars(detail);
  }

  function openCourse(id) {
    current = COURSES.find((c) => c.id === id);
    if (!current) return;
    renderDetail();
    listView.classList.remove("active");
    detailView.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Shows the course list. Called when the page opens and when "Courses" is clicked.
  function showList() {
    current = null;
    detailView.classList.remove("active");
    listView.classList.add("active");
    renderGrid();
  }

  // Ticks a material as done, pops the checkmark and updates the progress bar
  function toggleMaterial(btn) {
    const key = btn.dataset.toggle;
    if (done[key]) delete done[key];
    else done[key] = true;
    saveDone();

    const isDone = !!done[key];
    btn.closest(".crs-mat").classList.toggle("is-done", isDone);
    btn.textContent = isDone ? "✓" : "";

    btn.classList.remove("pop");
    void btn.offsetWidth; // restart the animation
    btn.classList.add("pop");

    const p = progressOf(current);
    document.getElementById("crs-bar-fill").style.width = p + "%";
    document.getElementById("crs-pct").textContent = p + "%";
  }

  // Opens the Quiz page with the matching subject already selected
  function openQuiz(subject) {
    const select = document.getElementById("quiz-subject");
    if (select) select.value = subject;
    location.hash = "Quiz";
  }

  // ---------- Events ----------
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".crs-card");
    if (!card) return;

    // Ripple from the click point, then open the course
    const rect = card.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const ripple = document.createElement("span");
    ripple.className = "crs-ripple";
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = e.clientX - rect.left - size / 2 + "px";
    ripple.style.top = e.clientY - rect.top - size / 2 + "px";
    card.appendChild(ripple);

    setTimeout(() => openCourse(card.dataset.id), 200);
  });

  detail.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-toggle]");
    if (toggle) return toggleMaterial(toggle);

    const quiz = e.target.closest("[data-quiz]");
    if (quiz) openQuiz(quiz.dataset.quiz);
  });

  chipBox.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    category = chip.dataset.cat;
    chipBox.querySelectorAll(".crs-chip").forEach((c) => c.classList.toggle("active", c === chip));
    renderGrid();
  });

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    renderGrid();
  });

  backBtn.addEventListener("click", showList);

  // Clicking "Courses" in the sidebar always shows the list, even if the hash doesn't change
  document.querySelectorAll('#menu li[data-page="courses"]').forEach((li) => {
    li.addEventListener("click", showList);
  });

  // Returning to the Courses page from the URL (hash) also shows the list
  window.addEventListener("hashchange", () => {
    if (location.hash === "#courses") showList();
  });

  // ---------- Start ----------
  renderChips();
  if (location.hash === "#courses") showList();
  else renderGrid(); // page is hidden; the list is redrawn when it opens
})();