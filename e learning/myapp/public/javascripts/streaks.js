// ==========================================
// STREAKS: attendance and study habits, streaks and badges
// A day counts when the student attends class or studies. Both = a full day.
// ==========================================
(function () {
  const LOG_KEY = "streaks.log";        // { "YYYY-MM-DD": { c: bool, s: bool } }
  const BADGE_KEY = "streaks.badges";   // ids of badges already earned

  const $ = (id) => document.getElementById(id);
  const hero = {
    current: $("st-current"),
    longest: $("st-longest"),
    badges: $("st-badges"),
  };
  const todayNote = $("st-today-note");
  const classBtn = $("st-class");
  const studyBtn = $("st-study");
  const msg = $("st-msg");
  const daysBox = $("st-days");
  const badgeGrid = $("st-badge-grid");

  if (!classBtn) return; // Streaks section not on this page

  // ---------- Storage ----------
  function loadLog() {
    try { return JSON.parse(localStorage.getItem(LOG_KEY)) || {}; } catch (_) { return {}; }
  }
  function saveLog() {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch (_) {}
  }
  function loadEarned() {
    try {
      const raw = localStorage.getItem(BADGE_KEY);
      return raw === null ? null : new Set(JSON.parse(raw));
    } catch (_) { return null; }
  }
  function saveEarned(set) {
    try { localStorage.setItem(BADGE_KEY, JSON.stringify([...set])); } catch (_) {}
  }

  let log = loadLog();

  // ---------- Dates (local time, YYYY-MM-DD) ----------
  function dateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }
  function parseDate(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function isActive(key) {
    const e = log[key];
    return !!e && (e.c || e.s);
  }

  // ---------- Stats ----------
  // Current streak: counts back from today. If today is not logged yet,
  // the streak is still alive from yesterday.
  function currentStreak() {
    let cursor = new Date();
    if (!isActive(dateStr(cursor))) cursor = addDays(cursor, -1);
    let n = 0;
    while (isActive(dateStr(cursor))) {
      n++;
      cursor = addDays(cursor, -1);
    }
    return n;
  }

  function longestStreak() {
    const keys = Object.keys(log).filter(isActive).sort();
    let best = 0, run = 0, prev = null;
    keys.forEach((k) => {
      run = prev && dateStr(addDays(parseDate(prev), 1)) === k ? run + 1 : 1;
      best = Math.max(best, run);
      prev = k;
    });
    return best;
  }

  function totals() {
    const entries = Object.values(log);
    return {
      classDays: entries.filter((e) => e.c).length,
      studyDays: entries.filter((e) => e.s).length,
      fullDays: entries.filter((e) => e.c && e.s).length,
      activeDays: entries.filter((e) => e.c || e.s).length,
    };
  }

  // ---------- Badges ----------
  // progress(stats) returns [current, target]; the badge is earned when current >= target
  const BADGES = [
    { id: "first", icon: "🌱", name: "First Step", desc: "Log your first active day.",
      progress: (s) => [s.activeDays, 1] },
    { id: "streak3", icon: "🔥", name: "Getting Going", desc: "Keep a 3-day streak.",
      progress: (s) => [s.longest, 3] },
    { id: "streak7", icon: "🏅", name: "Week Warrior", desc: "Keep a 7-day streak.",
      progress: (s) => [s.longest, 7] },
    { id: "streak30", icon: "🏆", name: "Monthly Momentum", desc: "Keep a 30-day streak.",
      progress: (s) => [s.longest, 30] },
    { id: "class10", icon: "🎓", name: "Class Regular", desc: "Attend 10 classes.",
      progress: (s) => [s.classDays, 10] },
    { id: "study10", icon: "📚", name: "Study Habit", desc: "Study on 10 days.",
      progress: (s) => [s.studyDays, 10] },
    { id: "full5", icon: "⭐", name: "Full Day Finisher", desc: "Attend class and study on 5 days.",
      progress: (s) => [s.fullDays, 5] },
  ];

  // ---------- Actions ----------
  function toggle(kind) {
    const key = dateStr(new Date());
    const entry = log[key] || { c: false, s: false };
    entry[kind] = !entry[kind];
    if (entry.c || entry.s) log[key] = entry;
    else delete log[key];
    saveLog();
    announceNewBadges();
    renderAll();
  }

  // Shows a message when a badge is earned for the first time
  function announceNewBadges() {
    const s = { ...totals(), longest: longestStreak() };
    const earned = new Set(BADGES.filter((b) => {
      const [cur, target] = b.progress(s);
      return cur >= target;
    }).map((b) => b.id));

    const previous = loadEarned();
    if (previous === null) {
      saveEarned(earned); // first visit: remember without celebrating
      return;
    }
    const fresh = BADGES.filter((b) => earned.has(b.id) && !previous.has(b.id));
    saveEarned(earned);
    if (fresh.length) {
      msg.textContent = "🎉 New badge unlocked: " +
        fresh.map((b) => `${b.icon} ${b.name}`).join(", ") + "!";
    }
  }

  // ---------- Rendering ----------
  function streakMessage(n) {
    if (n === 0) return "Log today to start your streak.";
    if (n < 3) return "Nice start. Keep showing up.";
    if (n < 7) return "You're building a habit. Keep it going!";
    return "Amazing consistency!";
  }

  function renderToday() {
    const e = log[dateStr(new Date())] || { c: false, s: false };
    classBtn.classList.toggle("is-on", e.c);
    studyBtn.classList.toggle("is-on", e.s);
    classBtn.setAttribute("aria-pressed", String(e.c));
    studyBtn.setAttribute("aria-pressed", String(e.s));
    classBtn.textContent = (e.c ? "✔ " : "") + "Attended class";
    studyBtn.textContent = (e.s ? "✔ " : "") + "Studied today";

    const cur = currentStreak();
    todayNote.textContent = e.c && e.s
      ? "Full day. Great work!"
      : streakMessage(cur);
  }

  function renderDays() {
    const today = new Date();
    const cells = [];
    for (let i = 13; i >= 0; i--) {
      const d = addDays(today, -i);
      const key = dateStr(d);
      const e = log[key];
      let cls = "";
      if (e && e.c && e.s) cls = "full";
      else if (e && (e.c || e.s)) cls = "partial";
      if (i === 0) cls += " today";
      const label = d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
      cells.push(`<div class="streak-day ${cls.trim()}" title="${label}"><span>${d.getDate()}</span></div>`);
    }
    daysBox.innerHTML = cells.join("");
  }

  function renderHero(s, streak, longest, earnedCount) {
    hero.current.textContent = streak;
    hero.longest.textContent = longest;
    hero.badges.textContent = `${earnedCount} / ${BADGES.length}`;
  }

  function renderBadges(s) {
    badgeGrid.innerHTML = BADGES.map((b) => {
      const [cur, target] = b.progress(s);
      const done = cur >= target;
      const pct = Math.min(100, Math.round((cur / target) * 100));
      return `
        <div class="badge${done ? " earned" : ""}">
          <span class="badge-icon">${done ? b.icon : "🔒"}</span>
          <strong>${b.name}</strong>
          <small>${b.desc}</small>
          <div class="badge-bar"><div style="width:${pct}%"></div></div>
          <small class="badge-count">${done ? "Earned" : `${Math.min(cur, target)} / ${target}`}</small>
        </div>`;
    }).join("");
  }

  function renderAll() {
    const s = { ...totals(), longest: longestStreak() };
    const streak = currentStreak();
    const earnedCount = BADGES.filter((b) => {
      const [cur, target] = b.progress(s);
      return cur >= target;
    }).length;

    renderHero(s, streak, s.longest, earnedCount);
    renderToday();
    renderDays();
    renderBadges(s);
  }

  // ---------- Events ----------
  classBtn.addEventListener("click", () => toggle("c"));
  studyBtn.addEventListener("click", () => toggle("s"));

  // Redraw when the Streaks page is opened, so the day changes are shown
  window.addEventListener("hashchange", () => {
    if (location.hash === "#streaks") renderAll();
  });

  // ---------- Start ----------
  announceNewBadges();
  renderAll();
})();