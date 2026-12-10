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
})();
