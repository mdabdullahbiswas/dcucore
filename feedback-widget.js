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
    ".dcufb-btn{position:fixed;right:18px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:9px;min-height:48px;padding:7px 17px 7px 8px;border:1px solid rgba(232,196,108,.75);border-radius:999px;background:linear-gradient(135deg,#06142a,#0a2240 55%,#173d73);color:#fff3cf;font:700 14.5px/1 'Hind Siliguri','Inter',sans-serif;letter-spacing:.1px;cursor:pointer;box-shadow:0 14px 34px rgba(6,20,42,.42),inset 0 1px 0 rgba(255,255,255,.16);transition:transform .25s,box-shadow .25s,border-color .25s}",
    ".dcufb-ic{position:relative;display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff0bd,#e8c46c 46%,#b98a2c);color:#10233f;box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 5px rgba(122,82,0,.35),0 3px 9px rgba(185,138,44,.45)}",
    ".dcufb-ic:after{content:'';position:absolute;inset:-3px;border-radius:50%;border:1px solid rgba(232,196,108,.55)}",
    ".dcufb-ic svg{width:19px;height:19px;display:block}",
    ".dcufb-btn:focus-visible{outline:3px solid rgba(212,175,55,.45);outline-offset:3px}",
    ".dcufb-btn:hover{transform:translateY(-2px);box-shadow:0 16px 36px rgba(10,34,64,.45)}",
    ".dcufb-ov{position:fixed;inset:0;z-index:70;background:rgba(4,12,26,.55);backdrop-filter:blur(4px);display:none;align-items:flex-end;justify-content:center;padding:16px}",
    ".dcufb-ov.on{display:flex}",
    ".dcufb-card{width:min(440px,100%);background:#fffdf7;color:#10233f;border:1px solid rgba(212,175,55,.55);border-radius:20px;padding:22px;box-shadow:0 24px 60px rgba(4,12,26,.45);animation:dcufbUp .35s cubic-bezier(.2,.8,.2,1) both;font-family:'Hind Siliguri','Inter',sans-serif}",
    "@keyframes dcufbUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
    ".dcufb-card h3{margin:0 28px 4px 0;font-size:20px;color:#0a2240}",
    ".dcufb-card p{margin:0 0 14px;color:#5b6b82;font-size:14px;line-height:1.6}",
    ".dcufb-x{float:right;border:0;background:#f1e8cf;color:#0a2240;width:32px;height:32px;border-radius:50%;font-size:16px;cursor:pointer}",
    ".dcufb-stars{display:flex;gap:6px;justify-content:center;margin:6px 0 4px}",
    ".dcufb-stars button{border:0;background:none;font-size:38px;line-height:1;padding:4px;cursor:pointer;color:#d8cfae;transition:transform .15s,color .15s}",
    ".dcufb-stars button:hover{transform:scale(1.15)}",
    ".dcufb-stars button.on{color:#d4af37;text-shadow:0 3px 10px rgba(212,175,55,.5)}",
    ".dcufb-lab{text-align:center;min-height:22px;font-weight:700;color:#8a6d1f;font-size:14px;margin-bottom:10px}",
    ".dcufb-card textarea{width:100%;box-sizing:border-box;min-height:76px;resize:vertical;padding:11px 13px;border:1.5px solid #e3d9bd;border-radius:12px;font:inherit;background:#fff;color:#10233f}",
    ".dcufb-card textarea:focus{outline:0;border-color:#d4af37;box-shadow:0 0 0 4px rgba(212,175,55,.25)}",
    ".dcufb-send{width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:linear-gradient(135deg,#0a2240,#15396b);color:#f6dfa8;font:700 15px 'Hind Siliguri','Inter',sans-serif;cursor:pointer;box-shadow:0 10px 24px rgba(10,34,64,.3)}",
    ".dcufb-send:disabled{opacity:.45;cursor:not-allowed}",
    ".dcufb-note{margin-top:10px!important;text-align:center;font-size:12.5px!important}",
    "@media(max-width:560px){.dcufb-btn{right:14px;bottom:calc(74px + env(safe-area-inset-bottom));min-height:46px;padding:6px 15px 6px 7px;font-size:14px}.dcufb-ov{padding:10px}}",
    "@media(prefers-reduced-motion:reduce){.dcufb-card{animation:none}.dcufb-btn,.dcufb-stars button{transition:none}}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dcufb-btn";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = '<span class="dcufb-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.8a7.8 7.8 0 0 1-11.3 6.9L4 20.2l1.7-4.9A7.8 7.8 0 1 1 20.5 11.8z"/><path d="M8.2 10.2h.01M12 10.2h.01M15.8 10.2h.01" stroke-width="2.6"/><path d="M17.9 3.4l.55 1.45 1.45.55-1.45.55L17.9 7.4l-.55-1.45-1.45-.55 1.45-.55z" fill="currentColor" stroke="none"/></svg></span><span class="dcufb-txt"></span>';
  document.body.appendChild(btn);

  var ov = document.createElement("div");
  ov.className = "dcufb-ov";
  ov.innerHTML =
    '<div class="dcufb-card" role="dialog" aria-modal="true" aria-labelledby="dcufbTitle">' +
    '<button type="button" class="dcufb-x" aria-label="Close">✕</button>' +
    '<h3 id="dcufbTitle"></h3><p class="dcufb-sub"></p>' +
    '<div class="dcufb-stars" role="radiogroup"></div><div class="dcufb-lab"></div>' +
    '<textarea maxlength="600"></textarea>' +
    '<button type="button" class="dcufb-send" disabled></button>' +
    '<p class="dcufb-note"></p></div>';
  document.body.appendChild(ov);

  var rating = 0, currentTool = null;
  var LABELS = [["", ""], ["খারাপ", "Poor"], ["মোটামুটি", "Fair"], ["ভালো", "Good"], ["খুব ভালো", "Very good"], ["অসাধারণ", "Excellent"]];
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
    ov.querySelector(".dcufb-sub").textContent = t(
      "রেটিং দিন, চাইলে ছোট করে লিখুন। আপনার মতামতেই DCUCore আরও ভালো হবে।",
      "Give a rating and, if you like, a short note. Your feedback makes DCUCore better.");
    ov.querySelector("textarea").placeholder = t("আপনার মতামত লিখুন (ঐচ্ছিক)…", "Write your feedback (optional)…");
    ov.querySelector(".dcufb-send").textContent = t("মতামত পাঠান", "Send feedback");
    ov.querySelector(".dcufb-note").textContent = t(
      "পাঠাতে চাপলে মতামতের পেজে রেটিংসহ তৈরি থাকবে।",
      "This opens the feedback page with your rating ready to send.");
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
    rating = 0;
    ov.querySelector("textarea").value = "";
    paint();
    ov.classList.add("on");
    var first = starsEl.querySelector("button");
    if (first) first.focus();
  }
  function close(snooze) {
    ov.classList.remove("on");
    if (snooze && currentTool) {
      try { localStorage.setItem("dcufbSnooze_" + currentTool.id, String(Date.now() + 7 * 864e5)); } catch (e) {}
    }
    btn.focus();
  }
  btn.addEventListener("click", function () { open(toolInfo()); });
  ov.querySelector(".dcufb-x").addEventListener("click", function () { close(true); });
  ov.addEventListener("click", function (e) { if (e.target === ov) close(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ov.classList.contains("on")) close(true);
  });
  starsEl.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-v]");
    if (!b) return;
    rating = +b.dataset.v;
    paint();
  });
  ov.querySelector("textarea").addEventListener("input", paint);
  ov.querySelector(".dcufb-send").addEventListener("click", function () {
    var tool = currentTool || toolInfo();
    var q = new URLSearchParams();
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
