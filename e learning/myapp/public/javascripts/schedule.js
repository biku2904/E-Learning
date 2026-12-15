// ==========================================
// SCHEDULE: weekly timetable (Mon to Sat) and 2027 academic calendar
// Edit the SLOTS and EVENTS lists below to change the timetable or calendar.
// ==========================================
(function () {

  // ---------- Timetable data ----------
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const SUBJECTS = [
    "Mathematics",
    "Engineering Graphics",
    "Engineering Materials",
    "Design Thinking",
    "English",
  ];

  // Slots in chronological order. "class" slots are filled with subjects,
  // "break" slots are fixed. Each day has 7 class periods.
  const SLOTS = [
    { type: "class", label: "Period 1", start: "09:00", end: "09:50" },
    { type: "class", label: "Period 2", start: "09:50", end: "10:40" },
    { type: "break", label: "Short break", start: "10:40", end: "11:00" },
    { type: "class", label: "Period 3", start: "11:00", end: "11:50" },
    { type: "class", label: "Period 4", start: "11:50", end: "12:40" },
    { type: "break", label: "Lunch break", start: "12:40", end: "13:20" },
    { type: "class", label: "Period 5", start: "13:20", end: "14:10" },
    { type: "class", label: "Period 6", start: "14:10", end: "15:00" },
    { type: "break", label: "Short break", start: "15:00", end: "15:20" },
    { type: "class", label: "Period 7", start: "15:20", end: "16:10" },
  ];

  // ---------- Calendar data (2027) ----------
  // type: "holiday" | "exam" | "academic" | "event"
  // These are sample dates. Replace them with your college's official dates.
  const YEAR = 2027;
  const EVENTS = [
    { date: "2027-01-01", title: "New Year's Day", type: "holiday" },
    { date: "2027-01-04", title: "Semester 2 classes begin", type: "academic" },
    { date: "2027-01-26", title: "Republic Day", type: "holiday" },
    { date: "2027-02-22", title: "Mid-semester exams begin", type: "exam" },
    { date: "2027-03-05", title: "Mid-semester exams end", type: "exam" },
    { date: "2027-03-15", title: "Engineering Design Fair", type: "event" },
    { date: "2027-04-26", title: "Last day of classes", type: "academic" },
    { date: "2027-05-03", title: "End-semester exams begin", type: "exam" },
    { date: "2027-05-21", title: "End-semester exams end", type: "exam" },
    { date: "2027-06-01", title: "Semester 3 classes begin", type: "academic" },
    { date: "2027-06-21", title: "International Yoga Day", type: "event" },
    { date: "2027-07-15", title: "Mid-semester exams begin", type: "exam" },
    { date: "2027-07-24", title: "Mid-semester exams end", type: "exam" },
    { date: "2027-08-15", title: "Independence Day", type: "holiday" },
    { date: "2027-08-28", title: "Annual sports day", type: "event" },
    { date: "2027-10-02", title: "Gandhi Jayanti", type: "holiday" },
    { date: "2027-11-22", title: "End-semester exams begin", type: "exam" },
    { date: "2027-12-03", title: "End-semester exams end", type: "exam" },
    { date: "2027-12-15", title: "Results published (tentative)", type: "event" },
    { date: "2027-12-25", title: "Christmas Day", type: "holiday" },
    { date: "2027-12-31", title: "Academic year ends", type: "academic" },
  ];

  const TYPE_LABEL = { holiday: "Holiday", exam: "Exam", academic: "Academic", event: "Event" };
  const MONTHS = ["January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"];
  const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                       "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // ---------- Helpers ----------
  const pad = (n) => String(n).padStart(2, "0");
  function esc(text) {
    return String(text).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function minutesOf(time) {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  }

  // ---------- Timetable ----------
  // Rotates the 5 subjects so every day has all of them across its 7 periods
  function subjectIndex(dayIndex, periodIndex) {
    return (dayIndex + periodIndex) % SUBJECTS.length;
  }

  function renderTimetable() {
    const box = document.getElementById("timetable");
    if (!box) return;

    // Highlight today's column (Mon = 0 ... Sat = 5, Sunday has no column)
    const todayIdx = new Date().getDay() - 1;

    const head = DAYS.map((d, i) =>
      `<th scope="col"${i === todayIdx ? ' class="today"' : ""}>${d}</th>`).join("");

    let periodNo = 0;
    const rows = SLOTS.map((slot) => {
      const time = `${slot.start} – ${slot.end}`;
      const mins = minutesOf(slot.end) - minutesOf(slot.start);

      if (slot.type === "break") {
        return `
          <tr class="tt-break">
            <th scope="row"><span class="tt-time">${time}</span></th>
            <td colspan="${DAYS.length}">${esc(slot.label)} · ${mins} min</td>
          </tr>`;
      }

      const p = periodNo++;
      const cells = DAYS.map((_, i) => {
        const s = subjectIndex(i, p);
        return `<td class="tt-subj s${s}${i === todayIdx ? " today" : ""}">${esc(SUBJECTS[s])}</td>`;
      }).join("");

      return `
        <tr>
          <th scope="row"><span class="tt-period">${slot.label}</span><span class="tt-time">${time} · ${mins} min</span></th>
          ${cells}
        </tr>`;
    }).join("");

    box.innerHTML = `
      <div class="tt-scroll">
        <table class="tt-table">
          <thead><tr><th scope="col">Time</th>${head}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="tt-legend">
        ${SUBJECTS.map((s, i) => `<span><i class="tt-key s${i}"></i>${esc(s)}</span>`).join("")}
      </div>`;
  }

  // ---------- Calendar ----------
  function renderCalendar() {
    const box = document.getElementById("calendar");
    if (!box) return;

    const byDate = {};
    EVENTS.forEach((e) => {
      if (!byDate[e.date]) byDate[e.date] = [];
      byDate[e.date].push(e);
    });

    const months = MONTHS.map((name, m) => {
      const first = new Date(YEAR, m, 1);
      const offset = (first.getDay() + 6) % 7; // Monday first
      const daysInMonth = new Date(YEAR, m + 1, 0).getDate();

      let cells = "";
      for (let i = 0; i < offset; i++) cells += `<span class="cal-blank"></span>`;

      for (let d = 1; d <= daysInMonth; d++) {
        const key = `${YEAR}-${pad(m + 1)}-${pad(d)}`;
        const weekday = new Date(YEAR, m, d).getDay(); // 0 = Sunday, 6 = Saturday
        const evs = byDate[key] || [];
        const dots = evs.map((e) =>
          `<i class="cal-dot t-${e.type}" title="${esc(e.title)}"></i>`).join("");
        const cls = ["cal-day"];
        if (weekday === 0 || weekday === 6) cls.push("weekend");
        if (evs.length) cls.push("has-event");
        cells += `<div class="${cls.join(" ")}"><span>${d}</span><div class="cal-dots">${dots}</div></div>`;
      }

      const list = EVENTS
        .filter((e) => Number(e.date.slice(5, 7)) === m + 1)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((e) => {
          const day = Number(e.date.slice(8, 10));
          return `<li>
            <span class="cal-date">${day} ${MONTH_SHORT[m]}</span>
            <span class="cal-type t-${e.type}">${TYPE_LABEL[e.type]}</span>
            <span class="cal-title">${esc(e.title)}</span>
          </li>`;
        }).join("");

      return `
        <article class="cal-month">
          <h3>${name} <span>${YEAR}</span></h3>
          <div class="cal-weekdays"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
          <div class="cal-grid">${cells}</div>
          <ul class="cal-events">${list || '<li class="cal-none">No events listed</li>'}</ul>
        </article>`;
    }).join("");

    box.innerHTML = `
      <div class="cal-legend">
        ${Object.keys(TYPE_LABEL).map((t) =>
          `<span><i class="cal-dot t-${t}"></i>${TYPE_LABEL[t]}</span>`).join("")}
      </div>
      <div class="cal-year">${months}</div>`;
  }

  renderTimetable();
  renderCalendar();
})();