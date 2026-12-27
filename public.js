// Public site only: hides the two original dashboard boxes that show personal amounts
// ("What I own" with the 1 Sep positions, and the "Will I reach ₹5 Cr?" calculator). Percentages only (Shubham, 28 Dec 2026).
(function () {
  var HIDE = [/^What I own$/, /^Will I reach/];
  function sweep() {
    var root = document.getElementById("root");
    if (!root) return;
    root.querySelectorAll("div").forEach(function (d) {
      if (d.children.length === 0 && HIDE.some(function (r) { return r.test(d.textContent.trim()); }) && d.parentElement) {
        d.parentElement.style.display = "none";
      }
    });
  }
  new MutationObserver(sweep).observe(document.documentElement, { childList: true, subtree: true });
  sweep();
})();
