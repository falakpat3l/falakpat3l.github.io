// Page behaviour for falakpatel.com. No outside scripts, no tracking.
(function () {
  var root = document.documentElement;
  var BAR = {light: "#f3f7f6", dark: "#070b0b"};

  // ---------- Theme switch: light and dark ----------
  var buttons = document.querySelectorAll(".theme-cycle");
  var bar = document.getElementById("theme-color");
  function other(t) { return t === "dark" ? "light" : "dark"; }
  function paint() {
    var t = root.getAttribute("data-theme");
    if (bar) bar.setAttribute("content", BAR[t]);
    buttons.forEach(function (b) {
      var name = b.querySelector(".tname");
      if (name) name.textContent = t;
      var label = "Colour theme: " + t + ". Switch to " + other(t);
      b.setAttribute("aria-label", label);
      b.setAttribute("aria-pressed", String(t === "dark"));
      b.title = label;
    });
  }
  function setTheme(t, save) {
    if (t !== "light" && t !== "dark") return;
    root.setAttribute("data-theme", t);
    if (save) {
      root.removeAttribute("data-auto");
      try { localStorage.setItem("theme", t); } catch (e) { /* private mode: works for this visit */ }
    }
    paint();
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () { setTheme(other(root.getAttribute("data-theme")), true); });
  });
  // Until a theme is picked, follow the phone or computer when it switches.
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: dark)");
    var follow = function () { if (root.hasAttribute("data-auto")) setTheme(mq.matches ? "dark" : "light", false); };
    if (mq.addEventListener) mq.addEventListener("change", follow);
  }
  paint();

  // ---------- Photo spot: me.jpg, or the initials if it is missing ----------
  var box = document.getElementById("photo");
  if (box) {
    var img = box.querySelector("img");
    var initials = function () {
      var span = document.createElement("span");
      span.className = "ini";
      span.setAttribute("aria-hidden", "true");
      span.textContent = "FP";
      box.replaceChildren(span);
    };
    if (img && img.complete && img.naturalWidth === 0) initials();
    else if (img) img.addEventListener("error", initials);
  }

  // ---------- Menu on phones ----------
  var btn = document.getElementById("menu-btn");
  var drawer = document.getElementById("drawer");
  if (btn && drawer) {
    var setOpen = function (open) {
      drawer.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    btn.addEventListener("click", function () { setOpen(drawer.hidden); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) { setOpen(false); btn.focus(); } });
    document.addEventListener("click", function (e) { if (!drawer.hidden && !e.target.closest(".top")) setOpen(false); });
    if (window.matchMedia) {
      var wide = matchMedia("(min-width: 721px)");
      if (wide.addEventListener) wide.addEventListener("change", function () { if (wide.matches) setOpen(false); });
    }
  }

  // ---------- The pulse line, edge to edge ----------
  // The line in the page is drawn for the text column. Here it is rebuilt to run across the
  // whole screen: more heartbeats and more steps on a wider screen, at the same size as before.
  // A pen writes it from left to right without stopping, like a hospital monitor.
  var NS = "http://www.w3.org/2000/svg";
  // Heartbeats and steps are drawn narrower than they are tall, so a screen fits several of each
  var BEAT = " q7.5 -12 15 0 h8 l3 9 l4.5 -66 l4.5 80 l3.5 -23 h12 q13 -20 26 0";
  var BEAT_W = 76.5, STEP_UP = 26, STEP_DOWN = 28, SPEED = 300;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shape(W, lost, left) {
    // left: where the text column starts, in drawing units
    var end = W - 16, d = "M0 78", split, pos;
    if (lost) {
      split = left + 90;
      d += " H" + split.toFixed(1) + BEAT + " H" + end.toFixed(1);
      return {d: d, a: split - 40, b: split + BEAT_W + 60};
    }
    split = W * 0.52;
    // Spread the heartbeats evenly across the left part of the screen
    var region = split - 10;
    var n = Math.max(1, Math.floor(region / (BEAT_W * 1.25)));
    var gap = (region - n * BEAT_W) / n;
    pos = 5 + gap / 2;
    for (var i = 0; i < n; i++) {
      d += " H" + pos.toFixed(1) + BEAT;
      pos += BEAT_W + gap;
    }
    var from = split + 6, room = end - 30 - from;
    var m = Math.max(1, Math.floor(room / (STEP_UP + STEP_DOWN)));
    d += " H" + from.toFixed(1);
    for (var j = 0; j < m; j++) d += " v-46 h" + STEP_UP + " v46 h" + STEP_DOWN;
    d += " H" + end.toFixed(1);
    return {d: d, a: split - 12, b: split + 10};
  }

  function fractionAt(path, L, x) {
    for (var i = 0; i <= 400; i++) if (path.getPointAtLength(L * i / 400).x >= x) return i / 400;
    return 1;
  }

  document.querySelectorAll(".trace").forEach(function (trace) {
    var svg = trace.querySelector("svg");
    var lines = svg ? svg.querySelectorAll(".line") : [];
    if (!svg || lines.length < 2 || !svg.animate) return;
    var lost = !!trace.closest(".lost");
    var grad = svg.querySelector("linearGradient");
    var stops = grad.querySelectorAll("stop");
    var base = svg.querySelector(".base"), dot = svg.querySelector(".dot"), ring = svg.querySelector(".ring");
    var headA = svg.querySelector(".head");
    var headB = headA.cloneNode(false);
    headA.classList.add("ha"); headB.classList.add("hb");
    svg.insertBefore(headB, ring);
    trace.classList.add("live");
    var running = [], lastW = "";

    function build() {
      var vw = document.documentElement.clientWidth;
      var col = trace.parentElement.getBoundingClientRect();
      var key = String(vw); // only a width change rebuilds it, so a phone hiding its address bar does not restart the line
      if (key === lastW) return;
      lastW = key;
      // Big, like a bedside monitor: about a fifth of the screen's height, and never squashed on a phone
      var vh = window.innerHeight;
      var tall = Math.max(lost ? 90 : 110, Math.min(vw * 0.3, vh * 0.22, 230));
      var unit = tall / 120;
      var W = vw / unit;
      var s = shape(W, lost, col.left / unit);
      svg.setAttribute("viewBox", "0 0 " + W.toFixed(1) + " 120");
      grad.setAttribute("x2", W.toFixed(1));
      stops[1].setAttribute("offset", (s.a / W).toFixed(4));
      stops[2].setAttribute("offset", (s.b / W).toFixed(4));
      if (base) base.setAttribute("x2", W.toFixed(1));
      lines.forEach(function (l) { l.setAttribute("d", s.d); l.style.strokeWidth = (3 / unit).toFixed(2); });
      [dot, ring].forEach(function (c) { c.setAttribute("cx", (W - 16).toFixed(1)); });
      var path = "path(\"" + s.d + "\")";
      headA.style.offsetPath = path; headB.style.offsetPath = path;

      running.forEach(function (a) { a.cancel(); });
      running = [];
      if (still) return;
      var L = lines[0].getTotalLength();
      var t = L / SPEED * 1000;
      var fa = fractionAt(lines[0], L, s.a), fb = fractionAt(lines[0], L, s.b);
      var loop = {duration: t, iterations: Infinity, easing: "linear"};
      var go = function (el, frames, opts) { running.push(el.animate(frames, opts || loop)); };
      go(lines[0], [{strokeDashoffset: 1}, {strokeDashoffset: 0}]);
      go(lines[1], [{strokeDashoffset: -0.03}, {strokeDashoffset: -1.03}]);
      go(headA, [{offsetDistance: "0%", opacity: 1}, {opacity: 1, offset: fa}, {opacity: 0, offset: fb}, {offsetDistance: "100%", opacity: 0}]);
      go(headB, [{offsetDistance: "0%", opacity: 0}, {opacity: 0, offset: fa}, {opacity: 1, offset: fb}, {offsetDistance: "100%", opacity: 1}]);
      go(dot, [{transform: "scale(1.6)"}, {transform: "scale(1)", offset: Math.min(0.12, 700 / t)}, {transform: "scale(1)"}]);
      go(ring, [{opacity: 0.8, transform: "scale(1)"}, {opacity: 0, transform: "scale(3.6)", offset: Math.min(0.3, 1600 / t)}, {opacity: 0, transform: "scale(3.6)"}]);
      var now = document.timeline.currentTime;
      running.forEach(function (a) { a.startTime = now; });
    }

    build();
    var wait;
    window.addEventListener("resize", function () { clearTimeout(wait); wait = setTimeout(build, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastW = ""; build(); });
  });
})();
