/* dcu-lang-early.js
 * Runs parser-blocking in <head>, before first paint. Page text is written
 * "বাংলা|English" inside .t elements; without this, both languages paint
 * first and the page jumps (CLS) when dcu-lang.js later keeps one side.
 * This splits each .t text node as it is parsed and records the pair in
 * window.__dcuEarly so dcu-lang.js can still toggle languages afterwards.
 * Load with:  <script src="/dcu-lang-early.js"></script>  (end of <head>)
 */
(function () {
  "use strict";
  var root = document.documentElement;
  var lang = "bn";
  try {
    var v = localStorage.getItem("dcu-lang");
    if (v === "en" || v === "bn") lang = v;
    else if (root.getAttribute("data-ui-lang") === "en") lang = "en";
  } catch (e) { /* storage blocked */ }
  root.setAttribute("lang", lang);
  root.setAttribute("data-lang", lang);

  var tracked = window.__dcuEarly = [];

  function splitEl(el) {
    if (el.dataset.dcuEarly) return;
    el.dataset.dcuEarly = "1";
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    /* markup on both sides of "|" is left for dcu-lang.js whole-element swap */
    var pipe = nodes.filter(function (t) { return t.data.indexOf("|") >= 0; });
    var other = nodes.some(function (t) {
      return t.data.indexOf("|") < 0 && /\S/.test(t.data);
    });
    if (pipe.length === 1 && other && el.children.length && !el.querySelector(".t")) return;
    pipe.forEach(function (t) {
      var i = t.data.indexOf("|");
      var bn = t.data.slice(0, i), en = t.data.slice(i + 1);
      tracked.push({ node: t, bn: bn, en: en });
      t.data = lang === "en" ? en : bn;
    });
  }

  function process(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.classList && node.classList.contains("t")) splitEl(node);
    if (node.querySelectorAll) node.querySelectorAll(".t").forEach(splitEl);
  }

  var obs = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      m.addedNodes.forEach(process);
    });
  });
  obs.observe(root, { childList: true, subtree: true });

  document.addEventListener("DOMContentLoaded", function () {
    process(document.body);
    obs.disconnect();
  });
})();
