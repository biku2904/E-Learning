// ==========================================
// MESSAGES: university notices, club news and performance updates
// Add or edit items in the NOTICES list. Newest items show first.
// date format: "YYYY-MM-DD"
// ==========================================
(function () {

  // ---------- Categories ----------
  const CATEGORIES = {
    university: { label: "University", icon: "🏛️" },
    club: { label: "Club", icon: "🎭" },
    performance: { label: "Performance", icon: "📈" },
  };

  // ---------- Notifications (sample content: replace with real notices) ----------
  const NOTICES = [
    // University announcements
    { id: "u1", category: "university", date: "2026-12-14",
      title: "Mid-semester exam timetable published",
      body: "Check the exam timetable on the notice board or the college portal. Hall tickets are available from 20 December." },
    { id: "u2", category: "university", date: "2026-12-11",
      title: "Winter break: campus closure",
      body: "The campus will be closed from 24 December to 2 January. The library stays open from 9:00 to 13:00." },
    { id: "u3", category: "university", date: "2026-12-09",
      title: "Fee payment deadline extended",
      body: "The semester fee deadline has been extended to 31 December. Late payments will be charged without further notice after that date." },
    { id: "u4", category: "university", date: "2026-12-02",
      title: "Semester 2 registration is open",
      body: "Register for your Semester 2 courses through the student portal before 15 January." },

    // Club news
    { id: "c1", category: "club", date: "2026-12-15", tag: "Robotics Club",
      title: "Line-follower robot workshop",
      body: "Saturday 19 December, 14:00, Lab 3. Bring your laptop. Seats are limited, so sign up at the Robotics Club desk." },
    { id: "c2", category: "club", date: "2026-12-12", tag: "Coding Club",
      title: "Hackathon sign-ups are open",
      body: "A 24-hour team hackathon starts on 9 January. Teams of up to four students can register until 5 January." },
    { id: "c3", category: "club", date: "2026-12-08", tag: "Cultural Club",
      title: "Annual fest auditions",
      body: "Auditions for dance, music and drama are on 18 December in the Main Auditorium, from 16:00 to 18:00." },
    { id: "c4", category: "club", date: "2026-12-05", tag: "Green Campus Club",
      title: "Tree plantation drive",
      body: "Join us on Sunday 13 December at 8:00 near the main gate. Gloves and water will be provided." },

    // Performance updates
    { id: "p1", category: "performance", date: "2026-12-13",
      title: "Engineering Mathematics: Unit 2 test result",
      body: "You scored 18 out of 25. You did well on Laplace transforms. Review eigenvalues before the mid-semester exam." },
    { id: "p2", category: "performance", date: "2026-12-10",
      title: "Attendance update: 92% this month",
      body: "You are above the 75% attendance requirement. Keep it up!" },
    { id: "p3", category: "performance", date: "2026-12-07",
      title: "Streak milestone: 7 days in a row",
      body: "You earned the Week Warrior badge for keeping a 7-day study streak." },
    { id: "p4", category: "performance", date: "2026-11-28",
      title: "Design Thinking project: grade posted",
      body: "Your project grade is now available on the student portal. Check the feedback before the next submission." },
  ];

  const READ_KEY = "notifications.read";
  const DAY_MS = 86400000;

  const chipBox = document.getElementById("nt-chips");
  const listBox = document.getElementById("nt-list");
  const readAllBtn = document.getElementById("nt-readall");
  const unreadBox = document.getElementById("nt-unread");

  if (!listBox) return; // Messages section not on this page

  let filter = "all";
  let read = loadRead();

  // ---------- Storage ----------
  function loadRead() {
    try { return new Set(JSON.parse(localStorage.getItem(READ_KEY)) || []); } catch (_) { return new Set(); }
  }
  function saveRead() {
    try { localStorage.setItem(READ_KEY, JSON.stringify([...read])); } catch (_) {}
  }

  // ---------- Helpers ----------
  function esc(text) {
    return String(text).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  // Parses "YYYY-MM-DD" as a local date (avoids timezone shifts)
  function parseISO(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function todayDate() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  // "Today", "Yesterday", or a full date for older items
  function dayLabel(str) {
    const diff = Math.round((todayDate() - parseISO(str)) / DAY_MS);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return parseISO(str).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function visibleNotices() {
    return NOTICES
      .filter((n) => filter === "all" || n.category === filter)
      .sort((a, b) => b.date.localeCompare(a.date)); // newest first
  }

  // ---------- Rendering ----------
  function renderChips() {
    const counts = { all: NOTICES.length };
    Object.keys(CATEGORIES).forEach((c) => {
      counts[c] = NOTICES.filter((n) => n.category === c).length;
    });
    const chips = [["all", "All"], ...Object.keys(CATEGORIES).map((c) => [c, CATEGORIES[c].label])];
    chipBox.innerHTML = chips.map(([key, label]) =>
      `<button type="button" class="crs-chip${filter === key ? " active" : ""}" data-filter="${key}">${label} (${counts[key] || 0})</button>`
    ).join("");
  }

  function renderUnread() {
    const unread = NOTICES.filter((n) => !read.has(n.id)).length;
    unreadBox.textContent = unread
      ? `${unread} unread`
      : "All caught up";
  }

  function renderList() {
    const items = visibleNotices();
    if (!items.length) {
      listBox.innerHTML = `<p class="notif-empty">No notifications in this category.</p>`;
      return;
    }

    let html = "";
    let lastDay = null;
    items.forEach((n) => {
      if (n.date !== lastDay) {
        html += `<h4 class="notif-day">${esc(dayLabel(n.date))}</h4>`;
        lastDay = n.date;
      }
      const cat = CATEGORIES[n.category];
      const isRead = read.has(n.id);
      const catText = n.tag ? `${cat.label} · ${n.tag}` : cat.label;
      html += `
        <article class="notif c-${n.category}${isRead ? " is-read" : " unread"}" data-id="${esc(n.id)}" tabindex="0">
          <div class="notif-top">
            <span class="notif-cat">${cat.icon} ${esc(catText)}</span>
            ${isRead ? "" : '<span class="notif-new">New</span>'}
          </div>
          <h3>${esc(n.title)}</h3>
          <p>${esc(n.body)}</p>
        </article>`;
    });
    listBox.innerHTML = html;
  }

  function renderAll() {
    renderChips();
    renderUnread();
    renderList();
  }

  // ---------- Events ----------
  chipBox.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-filter]");
    if (!chip) return;
    filter = chip.dataset.filter;
    renderAll();
  });

  // Clicking a notification marks it as read
  function markRead(item) {
    if (!item || !item.dataset.id) return;
    read.add(item.dataset.id);
    saveRead();
    renderAll();
  }
  listBox.addEventListener("click", (e) => markRead(e.target.closest(".notif")));
  listBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      markRead(e.target.closest(".notif"));
    }
  });

  readAllBtn.addEventListener("click", () => {
    NOTICES.forEach((n) => read.add(n.id));
    saveRead();
    renderAll();
  });

  renderAll();
})();