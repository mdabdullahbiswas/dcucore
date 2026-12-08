/* home-time.js
 * Prayer-time card for the home page.  Needs dcu-time.js (loaded before it).
 * Fills <section id="hpTime">; if that placeholder is missing it creates one after the marquee band.
 *
 * Times are Dhaka times whatever the visitor's own time zone is.
 */
(function () {
  "use strict";
  var DT = window.DCUTime;
  var host = document.getElementById("hpTime");
  if (!DT) { if (host) host.hidden = true; return; }

  if (!host) {
    host = document.createElement("section");
    host.id = "hpTime";
    host.className = "ht";
    var band = document.querySelector(".hp-band");
    var main = document.querySelector("main");
    if (band && band.parentNode) band.parentNode.insertBefore(host, band.nextSibling);
    else if (main && main.parentNode) main.parentNode.insertBefore(host, main);
    else return;
  }

  var root = document.documentElement;
  function lang() { return root.getAttribute("data-lang") === "en" ? "en" : "bn"; }
  function T(bn, en) { return lang() === "en" ? en : bn; }
  function dg(n) { return DT.digits(n, lang()); }

  /* ---------- "now" in Dhaka ---------- */
  var dhakaFmt = null;
  try {
    dhakaFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka", hourCycle: "h23",
      year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric"
    });
  } catch (e) { dhakaFmt = null; }

  function dhakaNow() {
    var n = new Date(), p = {};
    if (dhakaFmt) {
      dhakaFmt.formatToParts(n).forEach(function (o) { if (o.type !== "literal") p[o.type] = +o.value; });
      return { y: p.year, m: p.month, d: p.day, h: (p.hour % 24) + p.minute / 60 + p.second / 3600 };
    }
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate(), h: n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600 };
  }
  function dateOf(now, plusDays) { return new Date(now.y, now.m - 1, now.d + (plusDays || 0)); }

  /* ---------- data ---------- */
  var KEYS = ["fj", "dh", "as", "mg", "is"];
  var ICONS = {
    fj: '<path d="M3 19h18M7 19a5 5 0 0110 0M12 10V5M9.5 7L12 4.5 14.5 7"/>',
    dh: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
    as: '<circle cx="9" cy="9" r="3"/><path d="M9 2.5V4M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1M8 20a4 4 0 010-8 5 5 0 019.5 1.5A3.2 3.2 0 0117 20z"/>',
    mg: '<path d="M3 19h18M7 19a5 5 0 0110 0M12 5v5M9.5 8l2.5 2.5L14.5 8"/>',
    is: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/><path d="M17 3.5v3M15.5 5h3"/>'
  };
  var MOSQUE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5c1.2 1 1.6 2 1.6 3.2a1.6 1.6 0 01-3.2 0c0-1.2.4-2.2 1.6-3.2zM6 21V12a6 6 0 0112 0v9M3 21h18M9 21v-4a3 3 0 016 0v4"/></svg>';
  var ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* "বিকাল ৪:১২" -> {t:"৪:১২", p:"বিকাল"}   |   "4:12 PM" -> {t:"4:12", p:"PM"} */
  function clock(h) {
    var s = DT.fmtTime(h, lang()), a = s.split(" ");
    return lang() === "en" ? { t: a[0], p: a[1] || "" } : { t: a[1] || a[0], p: a[1] ? a[0] : "" };
  }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function hms(sec) {
    sec = Math.max(0, Math.floor(sec));
    return dg(pad2(Math.floor(sec / 3600))) + ":" + dg(pad2(Math.floor(sec / 60) % 60)) + ":" + dg(pad2(sec % 60));
  }

  /* ---------- districts: the list and the remembered choice live in dcu-time.js now (shared with the calendar) ---------- */
  var DIST = DT.DIST;
  function store(k, v) { try { if (v == null) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  var distIdx = DT.getDistrict();
  function applyDistrict() { DT.setDistrict(distIdx); }

  /* ---------- azan notification (works while the page is open) ---------- */
  var azanOn = store("dcu-azan") === "1" && "Notification" in window && Notification.permission === "granted";
  function notify(k) {
    if (!azanOn) return;
    var i = lang() === "en" ? 1 : 0, nm = (k === "dh" && st.jumu) ? T("জুমা", "Jumu‘ah") : DT.PN[k][i];
    var title = T(nm + (/া$/.test(nm) ? "র" : "ের") + " সময় হয়েছে", "It is time for " + nm);
    var body = DIST[distIdx][i] + " • " + clock(st.today[k]).t + " " + clock(st.today[k]).p;
    var o = { body: body, icon: "icon-192.png", tag: "dcu-azan" };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) r.showNotification(title, o); else new Notification(title, o); }, function () { new Notification(title, o); });
      } else new Notification(title, o);
    } catch (e) { /* not allowed here */ }
  }
  function toggleAzan() {
    if (azanOn) { azanOn = false; store("dcu-azan", "0"); rerender(); return; }
    if (!("Notification" in window)) { alert(T("এই ব্রাউজারে নোটিফিকেশন চালু করা যায় না।", "This browser does not support notifications.")); return; }
    Notification.requestPermission().then(function (p) {
      azanOn = p === "granted"; store("dcu-azan", azanOn ? "1" : "0");
      if (p === "denied") alert(T("ব্রাউজারের সেটিংসে নোটিফিকেশনের অনুমতি দিন।", "Allow notifications in your browser settings."));
      rerender();
    });
  }
  function rerender() { render(dhakaNow()); }

  /* ---------- state ---------- */
  var st = { dayKey: "", today: null, tomorrow: null, yesterday: null, rz: false, next: "", prevH: 0, nextH: 0, ex: null, exY: null, cur: "", curEnd: 0, cdH: 0, barA: 0, barB: 1, jumu: false, fbk: "" };
  /* another page or tab changed the district */
  window.addEventListener("dcu:district", function () {
    if (DT.getDistrict() !== distIdx) { distIdx = DT.getDistrict(); st.dayKey = ""; st.nh = null; rerender(); }
  });

  function compute(now) {
    var key = now.y + "-" + now.m + "-" + now.d;
    if (st.dayKey !== key) {
      st.dayKey = key;
      st.today = DT.prayer(dateOf(now, 0));
      st.tomorrow = DT.prayer(dateOf(now, 1));
      st.yesterday = DT.prayer(dateOf(now, -1));
      st.ex = DT.extras(dateOf(now, 0));
      st.exY = DT.extras(dateOf(now, -1));
      st.rz = !!DT.holiday(dateOf(now, 0)).rz;
      st.jumu = dateOf(now, 0).getDay() === 5;
    }
    var next = "", prevH = st.yesterday.is - 24, nextH = 0;
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      if (st.today[k] > now.h) { next = k; nextH = st.today[k]; break; }
      prevH = st.today[k];
    }
    if (!next) { next = "fj"; nextH = st.tomorrow.fj + 24; }

    /* the prayer that is running now and when it ends:
       Fajr -> sunrise, Dhuhr -> Asr, Asr -> Maghrib, Maghrib -> Isha, Isha -> next Fajr.
       Between sunrise and Dhuhr no obligatory prayer is running (cur = ""). */
    var t = st.today, cur = "", curStart = 0, curEnd = 0;
    if (now.h < t.fj)      { cur = "is"; curStart = st.yesterday.is - 24; curEnd = t.fj; }
    else if (now.h < t.sr) { cur = "fj"; curStart = t.fj; curEnd = t.sr; }
    else if (now.h < t.dh) { cur = ""; }
    else if (now.h < t.as) { cur = "dh"; curStart = t.dh; curEnd = t.as; }
    else if (now.h < t.mg) { cur = "as"; curStart = t.as; curEnd = t.mg; }
    else if (now.h < t.is) { cur = "mg"; curStart = t.mg; curEnd = t.is; }
    else                   { cur = "is"; curStart = t.is; curEnd = st.tomorrow.fj + 24; }
    return { next: next, prevH: prevH, nextH: nextH, cur: cur, curStart: curStart, curEnd: curEnd };
  }

  function pname(k) {
    if (k === "dh" && st.jumu) return T("জুমা", "Jumu‘ah");
    return DT.PN[k][lang() === "en" ? 1 : 0];
  }

  /* ---------- date panel: Student Calendar "today" card, embedded directly ----------
   * Same content as the calendar day popup (season photo, status, 3 dates, my events),
   * compacted for the prayer card. Events read from the calendar's own storage (cev). */
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dateHTML(now) {
    var d = dateOf(now, 0), i = lang() === "en" ? 1 : 0;
    var info = DT.holiday(d);
    var kind, title, desc, bc, em, bdg;
    if (info.t === "h") { kind = "hol"; title = info.r[i]; desc = T("আজ সরকারি/বিশ্ববিদ্যালয় ছুটি।", "Public / university holiday today."); bc = "#dc2626"; em = "🎉"; bdg = T("সরকারি ছুটি", "Public holiday"); }
    else if (info.t === "w") { kind = "wk"; title = T("সাপ্তাহিক ছুটি", "Weekly holiday"); desc = T("শুক্র ও শনিবার বিশ্ববিদ্যালয়ের সাপ্তাহিক ছুটি।", "Friday and Saturday are the weekly holidays."); bc = "#b8860b"; em = "🌴"; bdg = T("সাপ্তাহিক ছুটি", "Weekend"); }
    else if (info.rz) { kind = "rz"; title = T("রমজানের দিন", "A day of Ramadan"); desc = T("সংযম, ইবাদত ও দানের পবিত্র মাস রমজান চলছে।", "The blessed month of fasting, worship and charity."); bc = "#0f766e"; em = "🌙"; bdg = T("রমজান মাস", "Ramadan"); }
    else { kind = "wd"; title = T("সাধারণ কর্মদিবস", "Regular working day"); desc = T("এদিনে কোনো সরকারি ছুটি নেই।", "No official holiday on this day."); bc = "#475569"; em = "📚"; bdg = T("কর্মদিবস", "Working day"); }
    var badge = '<span class="ht-badge is-' + kind + '">' + bdg + "</span>";
    var IMG = ["boishakh", "joishtho", "asharh", "srabon", "bhadro", "ashwin", "kartik", "agrahayan", "poush", "magh", "falgun", "choitro"];
    /* my events for today, from the Student Calendar storage */
    var EC = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#9333ea", "#0891b2"], evs = [];
    try {
      var all = JSON.parse(localStorage.cev || "[]"), k = d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(), k2 = d.getMonth() + "-" + d.getDate();
      evs = all.filter(function (e) { return e && (e.r ? String(e.d).slice(String(e.d).indexOf("-") + 1) === k2 : e.d === k); });
    } catch (e) { evs = []; }
    var ev = '<div class="ht-ev"><h5>📌 ' + T("আমার ইভেন্ট", "My events") + "</h5>" +
      (evs.length ? evs.slice(0, 3).map(function (e) {
        return '<span class="ht-evi"><s style="background:' + (EC[e.c] || EC[1]) + '"></s>' + esc(e.t) +
          (e.h ? " <small>• " + T("ছুটি", "holiday") + "</small>" : "") + "</span>";
      }).join("") : '<span class="ht-evn">' + T("আজ কোনো ইভেন্ট নেই", "No events today") + "</span>") +
      '<a class="ht-evadd" href="/dcu-calendar">' + T("＋ ইভেন্ট যোগ করুন", "＋ Add event") + "</a></div>";
    var row = function (ic, lab, val) {
      return '<div class="ht-dr"><i>' + ic + '</i><span><small>' + lab + "</small>" + val + "</span></div>";
    };
    return (
      '<aside class="ht-date ht-scal" aria-label="' + T("আজকের তারিখ", "Today’s date") + '">' +
      '<div class="ht-sph"><img src="' + IMG[info.b.m] + '.jpg" alt="" loading="lazy">' +
      '<div class="ht-sdn"><b>' + dg(d.getDate()) + '</b><div><strong>' + DT.WD[d.getDay()][i] + "</strong>" +
      DT.GM[d.getMonth()][i] + " " + dg(d.getFullYear()) + "</div></div></div>" +
      '<div class="ht-sbd"><div class="ht-sbg"><span class="ht-sbadge" style="--bc:' + bc + '">' + em + " " + bdg + "</span><small>" + T("আজ", "Today") + "</small></div>" +
      '<h3 class="ht-sttl">' + title + '</h3><p class="ht-sds">' + desc + "</p>" +
      '<div class="ht-dpt">' +
      row("🗓", T("ইংরেজি তারিখ", "Gregorian"), dg(d.getDate()) + " " + DT.GM[d.getMonth()][i] + " " + dg(d.getFullYear()) + ", " + DT.WD[d.getDay()][i]) +
      row("🌾", T("বাংলা তারিখ", "Bangla date"), dg(info.b.d) + " " + DT.BM[info.b.m][i] + " " + dg(info.b.y) + " " + T("বঙ্গাব্দ", "BS")) +
      row("☪", T("হিজরি তারিখ", "Hijri date"), dg(info.h.d) + " " + DT.HM[info.h.m][i] + " " + dg(info.h.y) + " " + T("হিজরি", "AH")) +
      "</div>" + ev +
      '<a class="ht-sopen" href="/dcu-calendar">' + T("স্টুডেন্ট ক্যালেন্ডার খুলুন", "Open Student Calendar") + " " + ARROW + "</a>" +
      "</div></aside>" +
      '<div class="ht-line" aria-label="' + T("আজকের তারিখ", "Today’s date") + '">' +
      '<span class="ht-l1">' + DT.WD[d.getDay()][i] + ", " + dg(d.getDate()) + " " + DT.GM[d.getMonth()][i] + " " + dg(d.getFullYear()) + "</span>" +
      "<span>" + dg(info.b.d) + " " + DT.BM[info.b.m][i] + " " + dg(info.b.y) + " " + T("বঙ্গাব্দ", "BS") + "</span>" +
      "<span>" + dg(info.h.d) + " " + DT.HM[info.h.m][i] + " " + dg(info.h.y) + " " + T("হিজরি", "AH") + "</span>" +
      badge + "</div>"
    );
  }

  host.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "SELECT" || !t.closest(".ht-ds")) return;
    distIdx = +t.value;
    applyDistrict(); st.dayKey = ""; st.nh = null; rerender();
    var again = host.querySelector(".ht-ds select"); if (again) again.focus();
  });
  host.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-azan]")) { toggleAzan(); return; }
    var ib = e.target.closest && e.target.closest("[data-info]");
    if (ib) {
      var f = ib.closest(".ht-foot"), on = !f.classList.contains("show-info");
      f.classList.toggle("show-info", on); ib.setAttribute("aria-expanded", on);
      return;
    }
    var mb = e.target.closest && e.target.closest("[data-more]");
    if (mb) {
      moreOpen = !moreOpen;
      mb.setAttribute("aria-expanded", moreOpen);
      mb.classList.toggle("is-open", moreOpen);
      var box = host.querySelector(".ht-more"); if (box) box.hidden = !moreOpen;
    }
  });

  function distSel() {
    var i = lang() === "en" ? 1 : 0;
    return '<label class="ht-ds"><span class="ht-sr">' + T("জেলা", "District") + '</span><select aria-label="' + T("জেলা বাছাই", "Choose district") + '">' +
      DIST.map(function (d, n) { return '<option value="' + n + '"' + (n === distIdx ? " selected" : "") + ">" + d[i] + "</option>"; }).join("") + "</select></label>";
  }
  function azanBtn() {
    var lbl = T(azanOn ? "আজান চালু" : "আজান নোটিফিকেশন", azanOn ? "Azan on" : "Azan alert");
    return '<button type="button" class="ht-az' + (azanOn ? " is-on" : "") + '" data-azan aria-pressed="' + azanOn + '" aria-label="' + lbl + '" title="' + lbl + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/></svg></button>';
  }

  /* ---------- forbidden (makruh) prayer times: red badge while one is running ---------- */
  function activeForbid(now) {
    var f = st.ex && st.ex.forbid;
    if (!f) return null;
    for (var i = 0; i < f.length; i++) if (now.h >= f[i].s && now.h < f[i].e) return f[i];
    return null;
  }
  function forbidHTML(w) {
    if (!w) return "";
    var why = { sr: T("সূর্যোদয়", "sunrise"), zw: T("ঠিক দুপুর", "high noon"), ss: T("সূর্যাস্ত", "sunset") }[w.k] || "";
    var e = clock(w.e);
    return '<div class="ht-fb" role="status" data-e="' + w.e + '"><span class="ht-fb-d" aria-hidden="true"></span><span>' +
      T("এখন নামাজ নিষিদ্ধ সময়", "Prayer not allowed now") + (why ? " (" + why + ")" : "") +
      ' • ' + T("শেষ হবে ", "ends ") + "<b>" + e.t + " " + e.p + "</b></span></div>";
  }

  /* sunrise + sunset: small grey line under the five tiles */
  function sunHTML() {
    var sr = clock(st.today.sr), ss = clock(st.today.mg);
    return '<span class="ht-sun"><span>' + T("সূর্যোদয়", "Sunrise") + " <b>" + (lang() === "en" ? sr.t + " " + sr.p : sr.p + " " + sr.t) + "</b></span>" +
      "<span>" + T("সূর্যাস্ত", "Sunset") + " <b>" + (lang() === "en" ? ss.t + " " + ss.p : ss.p + " " + ss.t) + "</b></span></span>";
  }

  /* ---------- "more times": sehri, iftar, ishraq, chasht, zawal, tahajjud (folded by default) ---------- */
  var moreOpen = false;
  function moreChips(now) {
    var E = st.ex, T0 = st.today;
    /* before Fajr the night we are in started yesterday evening */
    var tj = now.h < T0.fj ? { s: st.exY.tahajjud.s - 24, e: st.exY.tahajjud.e - 24 } : { s: E.tahajjud.s, e: E.tahajjud.e };
    var items = [
      { k: "sehri", n: T("সেহরি শেষ", "Sehri ends"), a: E.sehri.e, rz: 1 },
      { k: "iftar", n: T("ইফতার", "Iftar"), a: E.iftar.s, rz: 1 },
      { k: "ishraq", n: T("ইশরাক", "Ishraq"), a: E.ishraq.s, b: E.ishraq.e },
      { k: "chasht", n: T("চাশত", "Chasht"), a: E.chasht.s, b: E.chasht.e },
      { k: "zawal", n: T("যাওয়াল", "Zawal"), a: E.zawal.s, b: E.zawal.e },
      { k: "tahajjud", n: T("তাহাজ্জুদ", "Tahajjud"), a: tj.s, b: tj.e }
    ];
    var anyOn = items.some(function (x) { return x.b != null && now.h >= x.a && now.h < x.b; });
    var chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    return '<div class="ht-sub"><button type="button" class="ht-mt' + (moreOpen ? " is-open" : "") + (anyOn ? " has-on" : "") + '" data-more aria-expanded="' + moreOpen + '">' +
      '<span class="ht-mt-d" aria-hidden="true"></span>' + T("আরও সময়", "More times") + chev + "</button>" + sunHTML() + "</div>" +
      '<div class="ht-more" role="list" aria-label="' + T("আরও সময়", "More times") + '"' + (moreOpen ? "" : " hidden") + ">" + items.map(function (x) {
      var v;
      if (x.b == null) { var c = clock(x.a); v = c.t + " <small>" + c.p + "</small>"; }
      else { var c1 = clock(x.a), c2 = clock(x.b); v = c1.t + "–" + c2.t + " <small>" + c2.p + "</small>"; }
      var on = x.b != null && now.h >= x.a && now.h < x.b;
      var cls = "ht-m" + (on ? " is-on" : "") + (x.rz && st.rz ? " is-rz" : "");
      return '<div class="' + cls + '" role="listitem" data-s="' + (x.b != null ? x.a : "") + '" data-e="' + (x.b != null ? x.b : "") + '"><span>' + x.n + "</span><b>" + v + "</b></div>";
    }).join("") + "</div>";
  }

  /* ---------- render ---------- */
  var els = {};

  function render(now) {
    var c = compute(now);
    st.next = c.next; st.prevH = c.prevH; st.nextH = c.nextH; st.cur = c.cur;
    var k = c.next, cur = c.cur;
    /* headline = the prayer running now; in the gap after sunrise it falls back to the next prayer */
    var hk = cur || k, hs = cur ? c.curStart : c.nextH, hend = cur ? c.curEnd : c.nextH;
    st.cdH = hend; st.barA = cur ? c.curStart : c.prevH; st.barB = hend;
    var nt = clock(hs), nx = clock(c.nextH % 24);
    var cdLabel = cur
      ? (st.rz && cur === "is" ? T("ইশা ও সেহরি শেষ হতে বাকি", "Until Isha & sehri end") : T(pname(cur) + " শেষ হতে বাকি", "Until " + pname(cur) + " ends"))
      : (st.rz && k === "mg" ? T("ইফতারে বাকি", "Until iftar") : T(pname(k) + " শুরু হতে বাকি", "Until " + pname(k)));
    var kick = cur ? T("চলমান নামাজ", "Current prayer") : T("পরবর্তী নামাজ", "Next prayer");
    var nxLine = cur
      ? '<div class="ht-nx">' + T("পরবর্তী", "Next") + ": <b>" + pname(k) + (c.nextH >= 24 ? " " + T("(কাল)", "(tmrw)") : "") + "</b> " + nx.t + " " + nx.p + "</div>"
      : '<div class="ht-nx">' + T("এখন ফরজ নামাজের ওয়াক্ত নেই", "No obligatory prayer time right now") + "</div>";

    var lis = KEYS.map(function (q) {
      var yest = q === "is" && cur === "is" && now.h < st.today.fj;   /* after midnight, before Fajr: Isha is still last night's */
      var cl = clock(yest ? st.yesterday.is : st.today[q]);
      var cls = q === hk ? " is-next" : (st.today[q] <= now.h && !yest ? " is-past" : "");
      return '<li class="ht-p' + cls + '" data-k="' + q + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[q] + "</svg>" +
        '<span class="ht-pn">' + pname(q) + (yest ? " <small>" + T("(গতকাল)", "(yest.)") + "</small>" : "") + '</span><span class="ht-pt">' + cl.t + '</span><span class="ht-pp">' + cl.p + "</span></li>";
    }).join("");

    var rz = st.rz
      ? '<span class="ht-rz"><span>' + T("সেহরি শেষ", "Sehri ends") + " <b>" + clock(st.today.fj).t + "</b></span><span>" + T("ইফতার", "Iftar") + " <b>" + clock(st.today.mg).t + "</b></span></span>"
      : "";
    var fbw = activeForbid(now); st.fbk = fbw ? fbw.k : "";

    host.innerHTML =
      '<div class="ht-card">' + dateHTML(now) +
      '<div class="ht-main">' +
      '<div class="ht-head">' +
      '<div><span class="ht-kick">' + MOSQUE + kick + "</span>" +
      '<div class="ht-nm"><b>' + pname(hk) + '</b><span class="ht-nt"><i>' + nt.t + "</i><small>" + nt.p + "</small></span></div>" + nxLine + "</div>" +
      '<div class="ht-cd" role="timer"><small>' + cdLabel + '</small><b class="ht-t">' + hms((hend - now.h) * 3600) + "</b></div>" +
      "</div>" + forbidHTML(fbw) +
      '<div class="ht-bar" aria-hidden="true"><i></i></div>' +
      '<ul class="ht-list">' + lis + "</ul>" + moreChips(now) +
      '<div class="ht-foot">' + distSel() + azanBtn() +
      '<button type="button" class="ht-i" data-info aria-expanded="false" aria-label="' + T("আনুমানিক সময়", "Approximate times") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.01"/></svg></button>' +
      '<span class="ht-in">' + T("সময়গুলো আনুমানিক", "Times are approximate") + "</span>" +
      '<span class="ht-sp"></span>' +
      '<a class="ht-link" href="/dcu-calendar">' + T("ক্যালেন্ডার দেখুন", "Open calendar") + ARROW + "</a></div>" +
      "</div></div>";
    host.setAttribute("aria-label", T("নামাজের সময়সূচি", "Prayer times"));
    host.hidden = false;
    els.t = host.querySelector(".ht-t");
    els.bar = host.querySelector(".ht-bar i");
    tick(now);
  }

  function tick(now) {
    if (!els.t) return;
    els.t.textContent = hms((st.cdH - now.h) * 3600);
    var span = st.barB - st.barA, pct = span > 0 ? (now.h - st.barA) / span : 0;
    var ms = host.querySelectorAll(".ht-m[data-s]");
    for (var i = 0; i < ms.length; i++) {
      var a = ms[i].getAttribute("data-s"), b = ms[i].getAttribute("data-e");
      if (a !== "") ms[i].classList.toggle("is-on", now.h >= +a && now.h < +b);
    }
    var mt = host.querySelector(".ht-mt");
    if (mt) mt.classList.toggle("has-on", !!host.querySelector(".ht-m.is-on"));
    var fb = host.querySelector(".ht-fb");
    if (fb && now.h >= +fb.getAttribute("data-e")) fb.parentNode.removeChild(fb);
    els.bar.style.width = Math.min(100, Math.max(0, pct * 100)).toFixed(2) + "%";
  }

  function loop() {
    var now = dhakaNow();
    var dayKey = now.y + "-" + now.m + "-" + now.d;
    /* rebuild when the day changed or the awaited prayer time has arrived; otherwise only tick the clock */
    var arrived = st.nextH < 24 && now.h >= st.nextH, fired = st.next;
    if (arrived && now.h - st.nextH < 0.03) notify(fired);   /* only within ~100 s of the time, not after a long sleep */
    var ended = st.cdH < 24 && now.h >= st.cdH;
    var fw = dayKey === st.dayKey ? activeForbid(now) : null, fk = fw ? fw.k : "";
    if (!els.t || dayKey !== st.dayKey || arrived || ended || fk !== st.fbk) render(now);
    else tick(now);
  }

  render(dhakaNow());
  setInterval(loop, 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loop(); });
  new MutationObserver(function () { render(dhakaNow()); }).observe(root, { attributes: true, attributeFilter: ["data-lang"] });
})();
