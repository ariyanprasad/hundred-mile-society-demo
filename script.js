// Hundred Mile Society — demo concept
// Images ship as base64 text assets (assets/<name>.jpg.b64) so the whole
// site can live in a GitHub repo; this loader turns them back into photos.
(function () {
  "use strict";

  var cache = {};
  function loadAsset(name) {
    if (!cache[name]) {
      cache[name] = fetch("assets/" + name + ".jpg.b64")
        .then(function (r) { if (!r.ok) throw new Error(name); return r.text(); })
        .then(function (b64) { return "data:image/jpeg;base64," + b64.trim(); });
    }
    return cache[name];
  }
  document.querySelectorAll("img[data-asset]").forEach(function (img) {
    loadAsset(img.dataset.asset).then(function (src) { img.src = src; }).catch(function () {});
  });

  // Mobile menu
  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.querySelector(".nav-links");
  menuBtn.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  navLinks.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { navLinks.classList.remove("open"); });
  });

  // Marquee: duplicate track for a seamless loop
  var track = document.getElementById("marqueeTrack");
  track.innerHTML += track.innerHTML;

  // Scroll reveals
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  // Animated counters
  var counted = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      counted.unobserve(e.target);
      var target = +e.target.dataset.count, start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1200, 1);
        e.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-count]").forEach(function (el) { counted.observe(el); });

  // Chapters interactive
  var chapters = [
    { badge: "Where it began", title: "1–10 Miles · IC Colony, Borivali",
      text: "The first ten Miles, and the incline sessions that gave the society its legs. A handful of people, early alarms, and a simple idea: show up together.",
      note: "Chapter complete. The streets remember.", img: "group", alt: "The society in the early chapter days", done: 10 },
    { badge: "The society grows", title: "11–20 Miles · Thakur Village",
      text: "Ten more Miles on the east side — new streets, new faces, same starting-line energy. Mid-week sessions, working days, and still they showed up.",
      note: "Chapter complete. Thakur Village still hosts mid-week seshs.", img: "thakur", alt: "Mid-week session, Thakur Village", done: 10 },
    { badge: "Happening now", title: "21–30 Miles · Malad",
      text: "We're in Malad now. Mile 22 and Mile 23 were Malad West community runs — 3K, 5K and 10K options — and the next Mile could be your first.",
      note: "You don't need to have done Miles 1–20 to show up. Every Mile is a fresh starting line.", img: "mile23", alt: "Mile 23 community run, Malad West", done: 3 }
  ];
  var chapterImg = document.getElementById("chapterImg");
  function showChapter(i) {
    var c = chapters[i];
    document.querySelectorAll(".chapter-tab").forEach(function (t, j) {
      t.classList.toggle("active", i === j);
      t.setAttribute("aria-selected", i === j);
    });
    document.getElementById("chapterBadge").textContent = c.badge;
    document.getElementById("chapterTitle").textContent = c.title;
    document.getElementById("chapterText").textContent = c.text;
    document.getElementById("chapterNote").textContent = c.note;
    chapterImg.alt = c.alt;
    loadAsset(c.img).then(function (src) { chapterImg.src = src; });
    var trackEl = document.getElementById("mileTrack");
    trackEl.innerHTML = "";
    for (var m = 0; m < 10; m++) {
      var dot = document.createElement("span");
      dot.className = "mile-dot" + (m < c.done ? " done" : "");
      trackEl.appendChild(dot);
    }
  }
  document.querySelectorAll(".chapter-tab").forEach(function (tab) {
    tab.addEventListener("click", function () { showChapter(+tab.dataset.chapter); });
  });
  showChapter(2);

  // First-run finder
  var pace = null, goal = null;
  var answers = {
    "walk-easy": ["Start with the 3K walk", "Walk the whole thing, chat the whole way, coffee after. That's a real HMS morning."],
    "walk-push": ["3K, with jog intervals", "Walk most of it, jog the bits that feel good. Nobody is timing you."],
    "walk-big": ["5K at walking pace", "A bigger morning, still zero pressure. Walkers finish with the group, not behind it."],
    "jog-easy": ["Easy 3K jog", "Conversational pace, meet people, leave wanting more."],
    "jog-push": ["The 5K", "The society's sweet spot — a proper push with company the whole way."],
    "jog-big": ["5K now, 10K soon", "Do the 5K this run. The 10K will still be there next Mile, and so will we."],
    "run-easy": ["Social 5K", "Easy miles, good people. Save the effort for coffee conversation."],
    "run-push": ["The 10K", "Full community-run distance with 3K and 5K friends around you."],
    "run-big": ["10K + help a beginner", "Run your 10K, then cheer the last walkers home. That's the society way."]
  };
  function finder() {
    if (!pace || !goal) return;
    var a = answers[pace + "-" + goal];
    var box = document.getElementById("finderResult");
    box.innerHTML = "";
    var strong = document.createElement("strong"); strong.textContent = a[0];
    var span = document.createElement("span");
    span.textContent = a[1] + " Next run: 23 December — join the WhatsApp community for the meeting point.";
    box.appendChild(strong); box.appendChild(span);
  }
  function chipGroup(id, key) {
    document.querySelectorAll("#" + id + " .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        document.querySelectorAll("#" + id + " .chip").forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        if (key === "pace") pace = chip.dataset.pace; else goal = chip.dataset.goal;
        finder();
      });
    });
  }
  chipGroup("paceChips", "pace");
  chipGroup("goalChips", "goal");

  // Gallery lightbox
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCap = document.getElementById("lightboxCap");
  document.querySelectorAll("#galleryGrid figure").forEach(function (fig) {
    fig.addEventListener("click", function () {
      var img = fig.querySelector("img");
      lbImg.src = img.src; lbImg.alt = img.alt;
      lbCap.textContent = fig.querySelector("figcaption").textContent;
      lightbox.hidden = false;
    });
  });
  function closeLb() { lightbox.hidden = true; }
  document.getElementById("lightboxClose").addEventListener("click", closeLb);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });

  // Reel wall — real thumbnails, original permalinks
  var reels = [
    ["reel1", "https://www.instagram.com/reel/Dg-gDpfIVh9/"],
    ["reel2", "https://www.instagram.com/reel/Dg1jkfJBTwK/"],
    ["reel3", "https://www.instagram.com/reel/Dg2TxsHIo1M/"],
    ["reel4", "https://www.instagram.com/reel/Dg6fKeqo0iy/"],
    ["reel5", "https://www.instagram.com/reel/Dg79TvjBju6/"],
    ["reel6", "https://www.instagram.com/reel/Dg_g1zysjOJ/"]
  ];
  var wall = document.getElementById("reelWall");
  reels.forEach(function (r) {
    var a = document.createElement("a");
    a.className = "reel-card reveal"; a.href = r[1]; a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Watch this Hundred Mile Society reel on Instagram");
    var img = document.createElement("img"); img.alt = "Hundred Mile Society reel thumbnail";
    loadAsset(r[0]).then(function (src) { img.src = src; });
    var play = document.createElement("span"); play.className = "play";
    play.innerHTML = "<span>▶</span>";
    a.appendChild(img); a.appendChild(play); wall.appendChild(a);
    io.observe(a);
  });

  // Locations tabs
  var locations = [
    ["Malad", "Miles 21–30 · happening now", "The current chapter. Mile 22 and Mile 23 ran through Malad West with 3K, 5K and 10K options. Next run: 23 December."],
    ["Kandivali", "Mahaveer Nagar, Kandivali West", "Home of the 20 December Run & Masti — a beginner-friendly 3K/5K with games and brownies after."],
    ["Borivali", "IC Colony · Chapter 01", "Where it began: Miles 1–10 and the incline sessions that gave the society its legs."],
    ["Thakur Village", "Chapter 02 · Miles 11–20", "Ten Miles on the east side, plus mid-week sessions. It was a working day — they still showed up."],
    ["Dahisar", "On the horizon", "The society moves Malad → Dahisar, chapter by chapter. Every new neighbourhood is a new starting line."]
  ];
  var locTabs = document.getElementById("locTabs");
  var locPanel = document.getElementById("locPanel");
  function showLoc(i) {
    locTabs.querySelectorAll(".loc-tab").forEach(function (t, j) { t.classList.toggle("active", i === j); });
    locPanel.innerHTML = "";
    var h = document.createElement("h3"); h.textContent = locations[i][0] + " — " + locations[i][1];
    var p = document.createElement("p"); p.textContent = locations[i][2];
    locPanel.appendChild(h); locPanel.appendChild(p);
  }
  locations.forEach(function (loc, i) {
    var b = document.createElement("button");
    b.className = "loc-tab"; b.textContent = loc[0];
    b.addEventListener("click", function () { showLoc(i); });
    locTabs.appendChild(b);
  });
  showLoc(0);

  // FAQ accordion
  document.querySelectorAll(".acc-item").forEach(function (item) {
    var btn = item.querySelector(".acc-btn");
    var body = item.querySelector(".acc-body");
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0";
    });
  });
})();
