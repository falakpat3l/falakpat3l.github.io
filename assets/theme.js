// Runs in the <head>, before the page draws, so the colour never flashes.
// 1. Pick the theme: a choice saved on this site wins, otherwise follow the
//    phone or computer (light or dark).
// 2. If another site loads this page inside a frame, hide it (stops clickjacking,
//    since GitHub Pages cannot send the header that blocks framing).
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  // Older versions of the site had night, paper and clinic.
  if (saved === "night") saved = "dark";
  if (saved === "paper" || saved === "clinic") saved = "light";
  if (saved !== "light" && saved !== "dark") {
    saved = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.setAttribute("data-auto", "1");
  }
  root.setAttribute("data-theme", saved);
  try { if (window.top !== window.self) root.setAttribute("data-framed", "1"); }
  catch (e) { root.setAttribute("data-framed", "1"); }
})();
