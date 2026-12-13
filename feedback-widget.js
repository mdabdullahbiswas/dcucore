/* DCUCore premium feedback + tool rating widget.
   Free, no backend: rating/comment is handed to the existing /feedback
   page prefilled, where the visitor sends it via Gmail/WhatsApp/copy. */
(function () {
  "use strict";
  if (window.__dcuFeedback) return;
  window.__dcuFeedback = 1;
  var path = (location.pathname || "/").replace(/\/index\.html$/i, "/");
  if (/admin/i.test(path) || /\/feedback(\.html)?$/.test(path)) return;

  var TOOLS = {
    "/cover": ["কভার পেজ", "Cover Page"],
    "/cv": ["সিভি স্টুডিও", "CV Studio"],
    "/dcu-calendar": ["স্টুডেন্ট ক্যালেন্ডার", "Student Calendar"],
    "/library": ["লাইব্রেরি", "Library"],
    "/blood": ["ডোনার ডিরেক্টরি", "Donor Directory"],
    "/tools": ["টুলস", "Tools"]
  };
  var HASH_TOOLS = {
    card: ["শেয়ার কার্ড", "Share Card"], frame: ["প্রোফাইল ফ্রেম", "Profile Frame"],
    routine: ["ক্লাস রুটিন", "Class Routine"], cgpa: ["CGPA ক্যালকুলেটর", "CGPA Calculator"],
    exam: ["পরীক্ষা প্ল্যানার", "Exam Planner"], pdf: ["PDF টুলকিট", "PDF Toolkit"],
    calc: ["সায়েন্টিফিক ক্যালকুলেটর", "Scientific Calculator"], result: ["রেজাল্ট", "Results"],
    bus: ["বাস ভাড়া ও রুট", "Bus Fare & Routes"], examroutine: ["পরীক্ষার রুটিন", "Exam Routine"]
  };
  function toolInfo() {
    var key = path.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    if (key === "/tools") {
      var h = (location.hash || "").slice(1);
      if (HASH_TOOLS[h]) return { id: "tools-" + h, bn: HASH_TOOLS[h][0], en: HASH_TOOLS[h][1] };
    }
    if (TOOLS[key]) return { id: key.slice(1), bn: TOOLS[key][0], en: TOOLS[key][1] };
    return null;
  }
  function lang() { return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "bn"; }
  function t(bn, en) { return lang() === "en" ? en : bn; }

  var css = [
    ".dcufb-btn{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:8px;padding:11px 16px;border:1px solid rgba(212,175,55,.65);border-radius:999px;background:linear-gradient(135deg,#06142a,#0a2240 55%,#15396b);color:#f6dfa8;font:700 14px/1 'Hind Siliguri','Inter',sans-serif;cursor:pointer;box-shadow:0 12px 30px rgba(10,34,64,.38);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s cubic-bezier(.22,1,.36,1)}",
    ".dcufb-btn:hover{transform:translateY(-2px);box-shadow:0 16px 36px rgba(10,34,64,.45)}",
    ".dcufb-btn:active{transform:translateY(0) scale(.97);transition-duration:.12s}",
    ".dcufb-btn svg{width:17px;height:17px;flex:none}",
    "@media(max-width:560px){.dcufb-btn{right:12px;bottom:calc(14px + env(safe-area-inset-bottom));width:48px;height:48px;padding:0;justify-content:center;border-radius:50%}.dcufb-btn span{display:none}.dcufb-ov{right:12px;bottom:calc(70px + env(safe-area-inset-bottom))}}",
    ".dcufb-ov{position:fixed;right:20px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:61;display:none;width:min(312px,calc(100vw - 16px));max-width:312px;max-height:calc(100dvh - 84px)}",
    ".dcufb-ov.on{display:block}",
    ".dcufb-card{position:relative;box-sizing:border-box;width:100%;overflow:hidden;background:linear-gradient(160deg,#fffef9,#fff8e6 58%,#fdf1d3);color:#10233f;border:1px solid rgba(212,175,55,.6);border-radius:18px;padding:10px 10px 9px;max-height:calc(100dvh - 84px);overflow-y:auto;overflow-x:hidden;transform-origin:bottom right;will-change:transform,opacity;box-shadow:0 24px 60px rgba(4,12,26,.45),inset 0 1px 0 #fff;animation:dcufbIn .38s cubic-bezier(.22,1.18,.36,1) both;font-family:'Hind Siliguri','Inter',sans-serif}",
    ".dcufb-card::before{content:'';position:absolute;inset:0 0 auto;height:5px;background:linear-gradient(90deg,#0a2240,#d4af37 55%,#f3c76b)}",
    "@keyframes dcufbIn{0%{opacity:0;transform:translateY(14px) scale(.96)}60%{opacity:1}100%{opacity:1;transform:translateY(0) scale(1)}}",
    ".dcufb-ov.closing{pointer-events:none}",
    ".dcufb-ov.closing .dcufb-card{animation:dcufbOut .26s cubic-bezier(.4,0,.8,.4) both}",
    "@keyframes dcufbOut{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(10px) scale(.97)}}",
    ".dcufb-card h3{margin:0 34px 2px 0;font-size:15px;line-height:1.35;color:#0a2240}",
    ".dcufb-x{position:absolute;top:8px;right:8px;border:1px solid rgba(212,175,55,.45);background:rgba(255,255,255,.75);color:#0a2240;width:26px;height:26px;border-radius:50%;font-size:15px;cursor:pointer;transition:transform .2s,background .2s}",
    ".dcufb-x:hover{transform:rotate(90deg);background:#f1e8cf}",
    ".dcufb-sec{display:flex;align-items:center;gap:5px;margin:5px 0 3px;font-size:11.5px;font-weight:700;color:#0a2240}",
    ".dcufb-sec::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(212,175,55,.55),transparent)}",
    ".dcufb-sec i{display:grid;place-items:center;width:16px;height:16px;flex:none;border-radius:50%;background:#0a2240;color:#f6dfa8;font-style:normal;font-size:11px}",
    ".dcufb-stars{display:flex;gap:3px;justify-content:center;padding:4px;border:1px solid rgba(212,175,55,.35);border-radius:12px;background:rgba(255,255,255,.68);box-shadow:inset 0 1px 0 #fff}",
    ".dcufb-stars button{display:grid;place-items:center;width:33px;height:31px;border:1.5px solid #eadfbc;border-radius:10px;background:#fffdf7;font-size:19px;line-height:1;padding:0;cursor:pointer;color:#d8cfae;transition:transform .18s,color .18s,border-color .18s,background .18s,box-shadow .18s}",
    ".dcufb-stars button:hover{transform:translateY(-3px) scale(1.05);border-color:#d4af37}",
    ".dcufb-stars button.on{color:#c99612;border-color:#d4af37;background:linear-gradient(160deg,#fff6d8,#f7df9a);box-shadow:0 8px 18px rgba(212,175,55,.35);text-shadow:0 2px 8px rgba(212,175,55,.45)}",
    ".dcufb-lab{text-align:center;min-height:12px;font-weight:700;color:#8a6d1f;font-size:11px;margin:1px 0 0}",
    ".dcufb-types{display:grid;grid-template-columns:1fr 1fr;gap:4px}",
    ".dcufb-types button{display:flex;align-items:center;gap:6px;min-height:32px;padding:4px 6px;border:1.5px solid #e3d9bd;border-radius:11px;background:rgba(255,255,255,.78);color:#24344d;font:600 12.5px/1.25 'Hind Siliguri','Inter',sans-serif;text-align:left;cursor:pointer;transition:transform .18s,border-color .18s,background .18s,color .18s,box-shadow .18s}",
    ".dcufb-types button:hover{transform:translateY(-2px);border-color:#d4af37;box-shadow:0 8px 18px rgba(10,34,64,.1)}",
    ".dcufb-types button span{display:grid;place-items:center;width:20px;height:20px;flex:none;border-radius:8px;background:#f4ead0;font-size:14px}",
    ".dcufb-types button.on{border-color:#0a2240;background:linear-gradient(135deg,#0a2240,#15396b);color:#f6dfa8;box-shadow:0 10px 22px rgba(10,34,64,.28)}",
    ".dcufb-types button.on span{background:rgba(212,175,55,.25)}",
    ".dcufb-card textarea{width:100%;box-sizing:border-box;min-height:36px;resize:vertical;padding:6px 8px;border:1.5px solid #e3d9bd;border-radius:11px;font:inherit;font-size:13px;line-height:1.35;background:rgba(255,255,255,.9);color:#10233f;transition:border-color .2s,box-shadow .2s}",
    ".dcufb-card textarea:focus{outline:0;border-color:#d4af37;box-shadow:0 0 0 4px rgba(212,175,55,.25)}",
    ".dcufb-count{margin-top:2px;text-align:right;font-size:10.5px;color:#8a94a6}",
    ".dcufb-send{width:100%;margin-top:5px;padding:8px;border:1px solid rgba(255,235,180,.85);border-radius:11px;background:linear-gradient(135deg,#f7e3a1,#e3c15c 38%,#c9a227 72%,#a97e16);color:#07182f;font:800 14px 'Hind Siliguri','Inter',sans-serif;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 14px 28px -10px rgba(169,126,22,.8);transition:transform .2s,filter .2s,opacity .2s}",
    ".dcufb-send:not(:disabled):hover{transform:translateY(-2px);filter:brightness(1.04)}",
    ".dcufb-send:disabled{opacity:.45;cursor:not-allowed}",
    "@media(max-width:560px){.dcufb-btn .dcufb-txt{display:none}.dcufb-btn{padding:13px;border-radius:50%}.dcufb-ov{right:8px;bottom:calc(68px + env(safe-area-inset-bottom));width:min(312px,calc(100vw - 16px))}.dcufb-card{padding:10px 10px 9px}.dcufb-stars button{width:32px;height:30px;font-size:18px}.dcufb-types button{padding:5px 6px;font-size:12.5px}}",
    "@media(prefers-reduced-motion:reduce){.dcufb-card,.dcufb-ov.closing .dcufb-card{animation:none}.dcufb-btn,.dcufb-stars button,.dcufb-types button,.dcufb-x{transition:none}}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dcufb-btn";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg><span class="dcufb-txt"></span>';
  document.body.appendChild(btn);

  var ov = document.createElement("div");
  ov.className = "dcufb-ov";
  ov.innerHTML =
    '<div class="dcufb-card" role="dialog" aria-modal="true" aria-labelledby="dcufbTitle">' +
    '<button type="button" class="dcufb-x" aria-label="Close">✕</button>' +
    '<h3 id="dcufbTitle"></h3>' +
    '<div class="dcufb-sec"><i>১</i><span class="dcufb-sec1"></span></div>' +
    '<div class="dcufb-stars" role="radiogroup"></div><div class="dcufb-lab"></div>' +
    '<div class="dcufb-sec"><i>২</i><span class="dcufb-sec2"></span></div>' +
    '<div class="dcufb-types" role="radiogroup"></div>' +
    '<div class="dcufb-sec"><i>৩</i><span class="dcufb-sec3"></span></div>' +
    '<textarea maxlength="600"></textarea><div class="dcufb-count"></div>' +
    '<button type="button" class="dcufb-send" disabled></button>' +
    '</div>';
  document.body.appendChild(ov);

  var rating = 0, currentTool = null, fbType = 0;
  var LABELS = [["", ""], ["খারাপ", "Poor"], ["মোটামুটি", "Fair"], ["ভালো", "Good"], ["খুব ভালো", "Very good"], ["অসাধারণ", "Excellent"]];
  var TYPES = [
    ["💡", "পরামর্শ", "Suggestion"],
    ["🛠️", "সমস্যা", "Problem"],
    ["✨", "নতুন ফিচার", "New feature"],
    ["❓", "প্রশ্ন", "Question"]
  ];
  var typesEl = ov.querySelector(".dcufb-types");
  TYPES.forEach(function (item, idx) {
    var b = document.createElement("button");
    b.type = "button"; b.dataset.v = idx;
    b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
    b.innerHTML = "<span aria-hidden=\"true\">" + item[0] + "</span><b></b>";
    typesEl.appendChild(b);
  });
  var starsEl = ov.querySelector(".dcufb-stars");
  for (var i = 1; i <= 5; i++) {
    var s = document.createElement("button");
    s.type = "button"; s.textContent = "★"; s.dataset.v = i;
    s.setAttribute("role", "radio"); s.setAttribute("aria-checked", "false");
    starsEl.appendChild(s);
  }
  function paint() {
    btn.querySelector(".dcufb-txt").textContent = t("মতামত দিন", "Give feedback");
    btn.setAttribute("aria-label", t("মতামত দিন", "Give feedback"));
    var name = currentTool ? t(currentTool.bn, currentTool.en) : "DCUCore";
    ov.querySelector("#dcufbTitle").textContent = currentTool
      ? t(name + " কেমন লাগল?", "How was " + name + "?")
      : t("আপনার মতামত দিন", "Share your feedback");
    ov.querySelector(".dcufb-sec1").textContent = t("রেটিং দিন", "Give a rating");
    ov.querySelector(".dcufb-sec2").textContent = t("মতামতের ধরন বাছুন", "Choose feedback type");
    ov.querySelector(".dcufb-sec3").textContent = t("ছোট করে লিখুন (ঐচ্ছিক)", "Write briefly (optional)");
    typesEl.querySelectorAll("button").forEach(function (b) {
      var idx = +b.dataset.v;
      b.querySelector("b").textContent = t(TYPES[idx][1], TYPES[idx][2]);
      b.classList.toggle("on", idx === fbType);
      b.setAttribute("aria-checked", String(idx === fbType));
    });
    ov.querySelector("textarea").placeholder = t("আপনার মতামত লিখুন (ঐচ্ছিক)…", "Write your feedback (optional)…");
    ov.querySelector(".dcufb-count").textContent = ov.querySelector("textarea").value.length + " / 600";
    ov.querySelector(".dcufb-send").textContent = t("মতামত পাঠান  ➤", "Send feedback  ➤");
    ov.querySelector(".dcufb-lab").textContent = rating ? t(LABELS[rating][0], LABELS[rating][1]) : "";
    starsEl.querySelectorAll("button").forEach(function (b) {
      var on = +b.dataset.v <= rating;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", String(+b.dataset.v === rating));
      b.setAttribute("aria-label", b.dataset.v + " / 5");
    });
    ov.querySelector(".dcufb-send").disabled = !(rating || ov.querySelector("textarea").value.trim());
  }
  function open(tool) {
    currentTool = tool || toolInfo();
    rating = 0; fbType = 0;
    ov.querySelector("textarea").value = "";
    paint();
    ov.classList.remove("closing");
    ov.classList.add("on");
    var first = starsEl.querySelector("button");
    if (first) first.focus();
  }
  function close(snooze, refocus) {
    if (!ov.classList.contains("on") || ov.classList.contains("closing")) return;
    ov.classList.add("closing");
    var delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260;
    setTimeout(function () { ov.classList.remove("on", "closing"); }, delay);
    if (snooze && currentTool) {
      try { localStorage.setItem("dcufbSnooze_" + currentTool.id, String(Date.now() + 7 * 864e5)); } catch (e) {}
    }
    if (refocus !== false) btn.focus();
  }
  btn.addEventListener("click", function () { if (ov.classList.contains("on") && !ov.classList.contains("closing")) close(false); else open(toolInfo()); });
  ov.querySelector(".dcufb-x").addEventListener("click", function () { close(true); });
  /* Clicking/tapping anywhere outside the popup closes it (the toggle
     button is excluded so its own click still opens/closes normally). */
  document.addEventListener("pointerdown", function (e) {
    if (!ov.classList.contains("on") || ov.classList.contains("closing")) return;
    if (ov.contains(e.target) || btn.contains(e.target)) return;
    close(true, false);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ov.classList.contains("on")) close(true);
  });
  starsEl.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-v]");
    if (!b) return;
    rating = +b.dataset.v;
    paint();
  });
  typesEl.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-v]");
    if (!b) return;
    fbType = +b.dataset.v;
    paint();
  });
  ov.querySelector("textarea").addEventListener("input", paint);
  ov.querySelector(".dcufb-send").addEventListener("click", function () {
    var tool = currentTool || toolInfo();
    var q = new URLSearchParams();
    q.set("type", String(fbType));
    if (rating) q.set("rating", String(rating));
    if (tool) q.set("tool", tool.en);
    var note = ov.querySelector("textarea").value.trim();
    if (note) q.set("msg", note);
    if (tool) {
      try { localStorage.setItem("dcufbRated_" + tool.id, String(Date.now())); } catch (e) {}
    }
    location.href = "/feedback?" + q.toString();
  });
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
  paint();

  /* rating prompt after real tool use: 40s on a tool page + an interaction,
     at most once per tool per 30 days (dismiss snoozes 7 days). */
  var tool = toolInfo();
  if (tool) {
    var interacted = false, shown = false;
    var mark = function () { interacted = true; };
    document.addEventListener("click", mark, { passive: true });
    document.addEventListener("keydown", mark);
    setTimeout(function () {
      if (shown || !interacted || document.hidden || ov.classList.contains("on")) return;
      try {
        var rated = +localStorage.getItem("dcufbRated_" + tool.id) || 0;
        var snooze = +localStorage.getItem("dcufbSnooze_" + tool.id) || 0;
        if (Date.now() - rated < 30 * 864e5 || Date.now() < snooze) return;
      } catch (e) {}
      shown = true;
      open(toolInfo() || tool);
    }, 40000);
  }
})();
