/* DCUCore premium Messenger chat button — opens Page Messenger (m.me/dcucore) */
(function () {
  "use strict";
  if (window.__dcuMessenger) return;
  window.__dcuMessenger = true;
  var isEn = function () { return document.documentElement.lang === "en" || localStorage.getItem("dcuLang") === "en"; };
  var css = [
    ".dcumsg-wrap{position:fixed;right:20px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:59;display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:'Hind Siliguri','Inter',sans-serif}",
    ".dcumsg-btn{position:relative;display:flex;align-items:center;padding:11px;border-radius:50%;text-decoration:none;color:#fff;font:700 14.5px/1 'Hind Siliguri','Inter',sans-serif;background:linear-gradient(135deg,#00b2ff,#006aff 45%,#a334fa 80%,#ff5280);box-shadow:0 14px 34px rgba(0,106,255,.42),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s}",
    ".dcumsg-btn:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 20px 42px rgba(163,52,250,.45),inset 0 1px 0 rgba(255,255,255,.4)}",
    ".dcumsg-btn:active{transform:scale(.97)}",
    ".dcumsg-ico{width:32px;height:32px;flex:none;filter:drop-shadow(0 2px 5px rgba(0,0,0,.25))}",
    ".dcumsg-dot{position:absolute;top:-2px;right:-2px;width:13px;height:13px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)}",
    ".dcumsg-dot::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(34,197,94,.55);animation:dcumsgPulse 2s ease-out infinite}",
    "@keyframes dcumsgPulse{0%{transform:scale(.55);opacity:1}100%{transform:scale(1.25);opacity:0}}",
    ".dcumsg-card{max-width:262px;background:linear-gradient(160deg,#ffffff,#fdf6e3);border:1px solid rgba(212,175,55,.55);border-radius:18px 18px 6px 18px;padding:13px 15px;box-shadow:0 18px 44px rgba(10,34,64,.28);color:#0a2240;opacity:0;transform:translateY(10px) scale(.96);transform-origin:bottom right;pointer-events:none;transition:opacity .45s cubic-bezier(.22,1,.36,1),transform .45s cubic-bezier(.22,1,.36,1)}",
    ".dcumsg-card.show{opacity:1;transform:none;pointer-events:auto}",
    ".dcumsg-card b{display:block;font-size:14.5px;margin-bottom:3px}",
    ".dcumsg-card p{margin:0;font-size:13px;line-height:1.55;color:#41506b}",
    ".dcumsg-x{position:absolute;top:6px;right:8px;border:0;background:none;color:#8a94a6;font-size:15px;cursor:pointer;padding:2px 4px}",
    ".dcumsg-card{position:relative}",
    "@media(max-width:560px){.dcumsg-wrap{right:12px;bottom:calc(70px + env(safe-area-inset-bottom))}.dcumsg-btn{padding:9px;border-radius:50%}.dcumsg-txt{display:none}.dcumsg-ico{width:28px;height:28px}.dcumsg-card{display:none}}",
    "@media(prefers-reduced-motion:reduce){.dcumsg-dot::after{animation:none}.dcumsg-btn,.dcumsg-card{transition:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var en = isEn();
  var wrap = document.createElement("div");
  wrap.className = "dcumsg-wrap";
  wrap.innerHTML =
    '<div class="dcumsg-card" id="dcuMsgCard"><button class="dcumsg-x" aria-label="Close">&times;</button>' +
    "<b>" + (en ? "Assalamu Alaikum!" : "আসসালামু আলাইকুম!") + "</b>" +
    "<p>" + (en ? "Have a question? Message us on Messenger — we reply as soon as possible." : "কোনো প্রশ্ন থাকলে Messenger-এ মেসেজ করুন, যত দ্রুত সম্ভব উত্তর দেব ইনশাআল্লাহ।") + "</p></div>" +
    '<a class="dcumsg-btn" href="https://m.me/dcucore" target="_blank" rel="noopener" aria-label="' + (en ? "Message DCUCore on Messenger" : "Messenger-এ DCUCore-কে মেসেজ করুন") + '">' +
    '<svg class="dcumsg-ico" viewBox="0 0 36 36" aria-hidden="true"><path fill="#fff" d="M18 3.5C9.8 3.5 3.2 9.6 3.2 17.1c0 4.3 2.1 8.1 5.5 10.6v5.4c0 .8.9 1.4 1.7 1l4.6-2c.9.3 1.9.4 3 .4 8.2 0 14.8-6.1 14.8-13.6S26.2 3.5 18 3.5zm8.9 10.1-4.6 7.3c-.6.9-1.8 1.2-2.8.6l-3.6-2.7c-.3-.2-.7-.2-1 0l-4.9 3.7c-.6.5-1.5-.3-1-1l4.6-7.3c.6-.9 1.8-1.2 2.8-.6l3.6 2.7c.3.2.7.2 1 0l4.9-3.7c.6-.5 1.5.3 1 1z"/></svg>' +
    '<span class="dcumsg-dot"></span></a>';
  document.body.appendChild(wrap);
  var card = wrap.querySelector(".dcumsg-card");
  /* Keep the popup in the page language when the visitor toggles বাংলা/English
     without reloading (the text above is only the initial paint). */
  var paintLang = function () {
    var e = isEn();
    card.querySelector("b").textContent = e ? "Assalamu Alaikum!" : "আসসালামু আলাইকুম!";
    card.querySelector("p").textContent = e
      ? "Have a question? Message us on Messenger — we reply as soon as possible."
      : "কোনো প্রশ্ন থাকলে Messenger-এ মেসেজ করুন, যত দ্রুত সম্ভব উত্তর দেব ইনশাআল্লাহ।";
    wrap.querySelector(".dcumsg-btn").setAttribute("aria-label",
      e ? "Message DCUCore on Messenger" : "Messenger-এ DCUCore-কে মেসেজ করুন");
  };
  if (window.MutationObserver) {
    new MutationObserver(paintLang).observe(document.documentElement,
      { attributes: true, attributeFilter: ["lang"] });
  }
  var hide = function () { card.classList.remove("show"); try { sessionStorage.setItem("dcuMsgCard", "1"); } catch (e) {} };
  wrap.querySelector(".dcumsg-x").addEventListener("click", hide);
  wrap.querySelector(".dcumsg-btn").addEventListener("click", hide);
  var seen = false;
  try { seen = sessionStorage.getItem("dcuMsgCard") === "1"; } catch (e) {}
  if (!seen) setTimeout(function () { card.classList.add("show"); setTimeout(hide, 12000); }, 3500);
})();
