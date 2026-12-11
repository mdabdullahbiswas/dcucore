/* DCUCore download button progress: pill -> circular progress -> done check */
(function () {
  "use strict";
  if (window.__dcuDlProgress) return;
  window.__dcuDlProgress = true;

  var css = document.createElement("style");
  css.textContent =
    ".dcu-dl-anim{position:relative!important;overflow:hidden!important;transition:width .45s cubic-bezier(.22,1,.36,1),border-radius .45s,background .3s!important;border-radius:999px!important}" +
    ".dcu-dl-anim .dcu-dl-ring{display:flex;align-items:center;justify-content:center;gap:6px}" +
    ".dcu-dl-anim svg{transform:rotate(-90deg)}" +
    ".dcu-dl-anim .dcu-dl-bar{transition:stroke-dashoffset .12s linear}" +
    ".dcu-dl-done{background:linear-gradient(135deg,#16a34a,#15803d)!important;color:#fff!important}" +
    "@media (prefers-reduced-motion:reduce){.dcu-dl-anim{transition:none!important}}";
  (document.head || document.documentElement).appendChild(css);

  var SEL = '#pdfBtn,#pdfBtn2,#cdl,#rpn,#rpf,#fdl,[data-vw="download"],a[download]';

  function isDownloadBtn(el) {
    if (!el || el.dataset.dcuDlBusy) return false;
    if (el.matches && el.matches(SEL)) return true;
    if (el.tagName === "BUTTON" && /ডাউনলোড|Download/i.test(el.textContent || "") &&
        !/শেয়ার|Share|কপি|Copy/i.test(el.textContent || "")) return true;
    return false;
  }

  function animate(btn) {
    btn.dataset.dcuDlBusy = "1";
    var original = btn.innerHTML;
    var rect = btn.getBoundingClientRect();
    var h = Math.max(40, Math.round(rect.height));
    var prevWidth = btn.style.width, prevMin = btn.style.minWidth;
    btn.classList.add("dcu-dl-anim");
    btn.style.width = Math.round(rect.width) + "px";
    btn.setAttribute("aria-busy", "true");
    // shrink pill to circle
    requestAnimationFrame(function () {
      btn.style.width = h + "px";
      btn.style.minWidth = h + "px";
      btn.innerHTML =
        '<span class="dcu-dl-ring"><svg width="26" height="26" viewBox="0 0 36 36">' +
        '<circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4"/>' +
        '<circle class="dcu-dl-bar" cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="94.2"/>' +
        '</svg></span>';
      var bar = btn.querySelector(".dcu-dl-bar");
      var start = Date.now(), dur = 1400;
      (function tick() {
        var p = Math.min(1, (Date.now() - start) / dur);
        // ease-out so it feels like real progress slowing near end
        var e = 1 - Math.pow(1 - p, 2);
        if (bar) bar.style.strokeDashoffset = String(94.2 * (1 - e));
        if (p < 1) { requestAnimationFrame(tick); return; }
        // done state: expand pill with check
        btn.classList.add("dcu-dl-done");
        btn.style.width = Math.round(rect.width) + "px";
        btn.innerHTML = '<span class="dcu-dl-ring">✓ Done</span>';
        setTimeout(function () {
          btn.innerHTML = original;
          btn.classList.remove("dcu-dl-anim", "dcu-dl-done");
          btn.style.width = prevWidth;
          btn.style.minWidth = prevMin;
          btn.removeAttribute("aria-busy");
          delete btn.dataset.dcuDlBusy;
        }, 1100);
      })();
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("button,a") : null;
    if (isDownloadBtn(btn)) animate(btn);
  }, true);
})();
