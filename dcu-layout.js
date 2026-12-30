/* dcu-layout.js
 * Shared premium header + footer for every DCUCore page.
 * Fills the existing <div id="hdr"> and <div id="ftr"> placeholders.
 * Load with:  <script src="dcu-layout.js" defer></script>
 */
(function () {
  "use strict";

  var THEME_KEY = "site-theme";
  var root = document.documentElement;

  /* ---------- current page ---------- */
  /* maps a clean path (/cover#lab, /tools#cgpa, /blood) or an href to its page file */
  function pageOfPath(p) {
    p = String(p || "").split("#")[0].split("?")[0].replace(/\/+$/, "");
    if (/^\/?cover(\/|\.html$|$)/.test(p)) return "cover.html";
    if (/^\/?tools(\/|\.html$|$)/.test(p)) return "tools.html";
    var last = (p.split("/").pop() || "").toLowerCase();
    if (!last || last === "index.html") return "index.html";
    return /\.html?$/.test(last) ? last : last + ".html";
  }
  var file = pageOfPath(location.pathname);

  function isCurrent(href) {
    return pageOfPath(href) === file;
  }

  /* hash part of an href: "/tools#cgpa" -> "cgpa" */
  function hashOf(href) {
    var i = String(href).indexOf("#");
    return i < 0 ? "" : String(href).slice(i + 1);
  }

  /* ---------- data ---------- */
  var NAV = [
    { href: "/", label: "হোম", en: "Home" },
    { href: "/cover", label: "কভার পেজ", en: "Cover Page" }
  ];

  /* grouped menus: keeps the top bar short (Home · Cover · Tools · Campus · More) */
  var GROUPS = [
    { id: "campus", bn: "ক্যাম্পাস", en: "Campus", items: [
      { href: "/jobs", bn: "চাকরি ও ইন্টার্নশিপ", en: "Jobs & Internships" },
      { href: "/library", bn: "লাইব্রেরি", en: "Library" },
      { href: "/admission", bn: "ভর্তি গাইড", en: "Admission Guide" },
      { href: "/guide", bn: "টুল গাইড", en: "Tools Guide" }
    ] },
    { id: "more", bn: "আরও", en: "More", right: true, items: [
      { href: "/faq", bn: "প্রশ্নোত্তর", en: "FAQ" },
      { href: "/feedback", bn: "মতামত দিন", en: "Give Feedback" },
      { href: "/support", bn: "সাহায্য করুন", en: "Support Us" },
      { href: "/about", bn: "আমাদের সম্পর্কে", en: "About" }
    ] }
  ];

  var TOOLS = [
    { href: "/tools#card", bn: "শেয়ার কার্ড", en: "Share Card" },
    { href: "/tools#routine", bn: "ক্লাস রুটিন", en: "Class Routine" },
    { href: "/tools#cgpa", bn: "CGPA ক্যালকুলেটর", en: "CGPA Calculator" },
    { href: "/tools#exam", bn: "পরীক্ষা প্ল্যানার", en: "Exam Planner" },
    { href: "/dcu-calendar", bn: "স্টুডেন্ট ক্যালেন্ডার", en: "Student Calendar" },
    { href: "/cv", bn: "সিভি স্টুডিও", en: "CV Studio" },
    { href: "/tools#frame", bn: "প্রোফাইল ফ্রেম", en: "Profile Frame" },
    { href: "/tools#pdf", bn: "PDF টুলকিট", en: "PDF Toolkit" },
    { href: "/tools#calc", bn: "সায়েন্টিফিক ক্যালকুলেটর", en: "Scientific Calculator" },
    { href: "/tools#result", bn: "রেজাল্ট", en: "Results Portal" },
    { href: "/tools#bus", bn: "বাস ভাড়া ও রুট", en: "Bus Fare & Routes" },
    { href: "/tools#examroutine", bn: "পরীক্ষার রুটিন", en: "Exam Routine" }
  ];

  /* tools mega menu: groups + per-tool icon / one-line description.
     NEW badge rule: give a new tool added:"YYYY-MM-DD" (the day it was added);
     the badge shows automatically for 10 days, then disappears on its own. */
  var TOOL_GROUPS = [
    { id: "study", bn: "পড়াশোনা", en: "Study" },
    { id: "career", bn: "ক্যারিয়ার", en: "Career" },
    { id: "util", bn: "ইউটিলিটি", en: "Utilities" }
  ];
  var TOOL_META = {
    "/tools#routine": { g: "study", d: ["ক্লাস রুটিন বানিয়ে ডাউনলোড করুন", "Design & download your routine"],
      ic: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2.5v3M16 2.5v3M8 13h2M12 13h4M8 17h5"/>' },
    "/tools#cgpa": { g: "study", d: ["সেমিস্টার ধরে মোট CGPA হিসাব", "Work out your cumulative CGPA"],
      ic: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' },
    "/tools#exam": { g: "study", d: ["পরীক্ষা, টপিক ও ফোকাস টাইমার", "Exams, topics & focus timer"],
      ic: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>' },
    "/dcu-calendar": { g: "study", d: ["বাংলা ও ইংরেজি তারিখসহ ক্যালেন্ডার", "Calendar with Bangla & English dates"],
      ic: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>' },
    "/cv": { g: "career", d: ["৬টি টেমপ্লেটে সিভি বানান", "Build a CV with 6 templates"],
      ic: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/><circle cx="10.5" cy="12.5" r="1.6"/><path d="M8 17c.4-1.4 1.3-2 2.5-2s2.1.6 2.5 2"/>' },
    "/tools#pdf": { g: "career", d: ["ছবি থেকে PDF বানান", "Turn images into a PDF"],
      ic: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M8.5 17l2-3 1.5 2 1.2-1.4 1.3 2.4"/>' },
    "/tools#card": { g: "util", d: ["পরিচয়ের কার্ড বানিয়ে শেয়ার করুন", "Make a card and share it"],
      ic: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.8-2.4 3-2.4s2.4.8 3 2.4M14.5 10h4M14.5 13.5h3"/>' },
    "/tools#frame": { g: "util", d: ["প্রোফাইল ছবির জন্য গোল ফ্রেম", "Round frame for your profile photo"],
      ic: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18c1-2.6 3-3.6 5.5-3.6s4.5 1 5.5 3.6"/>' },
    "/tools#calc": { g: "util", d: ["ফ্র্যাকশন ও ডিগ্রি মোডসহ", "With fraction & degree modes"],
      ic: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>' },
    "/tools#bus": { g: "util", added: "2026-12-10", d: ["কোথা থেকে কোথায় কত ভাড়া, কোন বাস চলে", "Fares and which bus to take"],
      ic: '<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M7 21l1.5-4M17 21l-1.5-4"/><circle cx="8" cy="14.5" r=".6"/><circle cx="16" cy="14.5" r=".6"/>' },
    "/tools#examroutine": { g: "util", added: "2026-12-06", d: ["আজ কার কার পরীক্ষা, অফিসিয়াল রুটিন", "Official exam routines, who has exams today"],
      ic: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8 14h4M8 17h7"/>' },
    "/tools#result": { g: "util", d: ["ঢাবি অধিভুক্ত ৭ কলেজের ফল", "Results of 7 DU-affiliated colleges"],
      ic: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6.5h9M11 12.5h9M11 18.5h9"/>' }
  };

  var ICON_CHEVRON =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var ICON_BURGER =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var ICON_SEARCH =
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>';
  var ICON_MOON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>';
  var ICON_SUN =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* bilingual text: CSS shows .cvx-bn or .cvx-en depending on <html data-lang> */
  function bi(bn, en) {
    return '<span class="cvx-bn">' + esc(bn) + '</span><span class="cvx-en">' + esc(en) + "</span>";
  }

  /* ---------- cover types (menu under "কভার পেজ" on every page) ---------- */
var COVER_TYPES = [{"v": "assignment", "en": "Assignment", "bn": "অ্যাসাইনমেন্ট", "ic": "<path d=\"M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z\"/><path d=\"M14 3v5h5M9 13h6M9 17h4\"/>"}, {"v": "lab", "en": "Lab Report", "bn": "ল্যাব রিপোর্ট", "ic": "<path d=\"M9 3h6M10 3v6L5 19a2 2 0 001.8 3h10.4A2 2 0 0019 19l-5-10V3\"/><path d=\"M7.5 15h9\"/>"}, {"v": "presentation", "en": "Presentation", "bn": "প্রেজেন্টেশন", "ic": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M12 16v4M8 20h8M7 12l3-3 3 2 4-4\"/>"}, {"v": "project", "en": "Project", "bn": "প্রজেক্ট", "ic": "<path d=\"M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z\"/><path d=\"M3 11h18\"/>"}, {"v": "thesis", "en": "Thesis", "bn": "থিসিস", "ic": "<path d=\"M2 9l10-5 10 5-10 5z\"/><path d=\"M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6\"/>"}, {"v": "quiz", "en": "Quiz", "bn": "কুইজ", "ic": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.6a2.6 2.6 0 015.1.6c0 1.8-2.6 2.2-2.6 3.8M12 17.2h.01\"/>"}, {"v": "exam", "en": "Exam", "bn": "পরীক্ষা", "ic": "<path d=\"M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z\"/><path d=\"M14 3v5h5\"/><path d=\"M9 13l1.8 1.8L15 11\"/>"}, {"v": "declaration", "en": "Declaration", "bn": "ঘোষণাপত্র", "ic": "<path d=\"M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z\"/><path d=\"M8.8 12l2.4 2.4 4.2-4.6\"/>"}, {"v": "approval", "en": "Approval", "bn": "অনুমোদনপত্র", "ic": "<circle cx=\"12\" cy=\"9\" r=\"5.5\"/><path d=\"M8.7 13.6L7.5 21l4.5-2.6 4.5 2.6-1.2-7.4\"/><path d=\"M9.6 9l1.7 1.7L14.5 7.4\"/>"}, {"v": "acknowledgment", "en": "Acknowledgment", "bn": "কৃতজ্ঞতা স্বীকার", "ic": "<path d=\"M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0112 7.6a4.2 4.2 0 017.5 2.6c0 5.7-7.5 10.3-7.5 10.3z\"/>"}, {"v": "contents", "en": "Contents", "bn": "সূচিপত্র", "ic": "<path d=\"M9 6h11M9 12h11M9 18h11\"/><path d=\"M4.5 6h.01M4.5 12h.01M4.5 18h.01\"/>"}];

  /* ---------- cover dropdown (same behaviour as Tools) ---------- */
  function coverDD() {
    var active = file === "cover.html";
    var items = COVER_TYPES.map(function (t, i) {
      return (
        '<a href="/cover#' + t.v + '" role="menuitemradio" data-cvx-v="' + t.v + '" style="--i:' + i + '">' +
        '<span class="cvx-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        t.ic + "</svg></span>" +
        "<b><span class=\"cvx-bn\">" + esc(t.bn) + "</span><span class=\"cvx-en\">" + esc(t.en) + "</span></b></a>"
      );
    }).join("");
    return (
      '<div class="dl-dd dl-cvx" data-dl-cvd>' +
      '<button type="button" class="dl-dd-btn"' + (active ? ' aria-current="page"' : "") +
      ' aria-haspopup="true" aria-expanded="false"><span class="cvx-bn">কভার পেজ</span><span class="cvx-en">Cover Page</span> ' +
      ICON_CHEVRON + "</button>" +
      '<div class="dl-menu dl-menu-cvx" role="menu">' + items + "</div></div>"
    );
  }

  /* ---------- group dropdown (Campus / More) ---------- */
  function groupDD(g) {
    var active = g.items.some(function (t) { return isCurrent(t.href); });
    var items = g.items.map(function (t, i) {
      var on = isCurrent(t.href);
      return (
        '<a href="' + t.href + '"' + (t.ext ? ' target="_blank" rel="noopener"' : "") + ' role="menuitem" style="--i:' + i + '"' + (on ? ' class="on" aria-current="page"' : "") + "><b>" +
        '<span class="cvx-bn">' + esc(t.bn) + '</span><span class="cvx-en">' + esc(t.en) + "</span></b></a>"
      );
    }).join("");
    return (
      '<div class="dl-dd dl-grp" data-dl-grp="' + g.id + '">' +
      '<button type="button" class="dl-dd-btn"' + (active ? ' aria-current="page"' : "") +
      ' aria-haspopup="true" aria-expanded="false">' + bi(g.bn, g.en) + " " + ICON_CHEVRON + "</button>" +
      '<div class="dl-menu dl-menu-grp' + (g.right ? " dl-menu-r" : "") + '" role="menu">' + items + "</div></div>"
    );
  }

  /* NEW badge: visible for 10 days from the tool's added date (Asia/Dhaka), then auto-hides */
  function isNewTool(m) {
    if (!m || !m.added) return false;
    var added = new Date(m.added + "T00:00:00+06:00").getTime();
    if (isNaN(added)) return false;
    var age = Date.now() - added;
    return age < 10 * 24 * 60 * 60 * 1000;
  }

  /* ---------- header markup ---------- */
  function headerHTML() {
    var links = NAV.map(function (n) {
      if (n.href === "/cover") return coverDD();
      var cur = isCurrent(n.href) ? ' aria-current="page"' : "";
      return '<a href="' + n.href + '"' + cur + ">" + bi(n.label, n.en) + "</a>";
    });

    // insert the tools dropdown after the "কভার পেজ" link (index 1)
    var toolsActive = file === "tools.html";
    var seq = 0;
    var cols = TOOL_GROUPS.map(function (g) {
      var list = TOOLS.filter(function (t) { return TOOL_META[t.href] && TOOL_META[t.href].g === g.id; }).map(function (t) {
        var m = TOOL_META[t.href];
        return (
          '<a href="' + t.href + '" role="menuitem" style="--i:' + (seq++) + '" data-dl-href="' + t.href + '">' +
          '<span class="cvx-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + m.ic + "</svg></span>" +
          '<b><span class="mg-t">' + bi(t.bn, t.en) + (isNewTool(m) ? '<i class="mg-new">NEW</i>' : "") + "</span>" +
          "</b></a>"
        );
      }).join("");
      return '<div class="dl-mg" role="group"><p class="dl-mgh">' + bi(g.bn, g.en) + "</p>" + list + "</div>";
    }).join("");
    var dd =
      '<div class="dl-dd" data-dl-dd>' +
      '<button type="button" class="dl-dd-btn"' + (toolsActive ? ' aria-current="page"' : "") +
      ' aria-haspopup="true" aria-expanded="false">' + bi("টুলস", "Tools") + " " + ICON_CHEVRON + "</button>" +
      '<div class="dl-menu dl-menu-mega" role="menu">' + cols + "</div></div>";

    links.splice(2, 0, dd);
    GROUPS.forEach(function (g) { links.push(groupDD(g)); });

    return (
      '<div class="dl-bar">' +
      '<a class="dl-brand" href="/" aria-label="DCUCore — হোম">' +
      '<img src="logo.webp" alt="" width="38" height="38" onerror="this.style.display=\'none\'">' +
      '<span class="dl-brand-txt"><b>DCUCore</b><small>শিক্ষার্থী টুলকিট</small></span></a>' +
      '<nav class="dl-nav" id="dlNav" aria-label="প্রধান নেভিগেশন">' + links.join("") + "</nav>" +
      '<div class="dl-actions">' +
      '<button type="button" class="dl-icon-btn dl-search" data-dl-search aria-label="সার্চ করুন" aria-haspopup="dialog" aria-expanded="false" title="সার্চ (Ctrl+K)">' +
      ICON_SEARCH + "</button>" +
      '<button type="button" class="dl-icon-btn dl-theme" data-dl-theme aria-label="থিম পরিবর্তন করুন" aria-pressed="false" title="থিম পরিবর্তন">' +
      ICON_MOON + "</button>" +
      '<button type="button" class="dl-icon-btn dl-burger" data-dl-burger aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="dlNav">' +
      ICON_BURGER + "</button>" +
      "</div></div>"
    );
  }

  /* ---------- footer markup ---------- */
  function footerHTML() {
    /* Minimal professional footer: only key destinations here; the full
       catalogue stays in the header menus / Tools page. Legal links live
       in the bottom bar beside the copyright + disclaimer. */
    var toolLinks = [
      ["/cover", "কভার পেজ", "Cover Page"],
      ["/cv", "সিভি স্টুডিও", "CV Studio"],
      ["/tools#cgpa", "CGPA ক্যালকুলেটর", "CGPA Calculator"],
      ["/tools", "সব টুলস", "All Tools"]
    ];
    var siteLinks = [
      ["/about", "আমাদের সম্পর্কে", "About"],
      ["/faq", "প্রশ্নোত্তর", "FAQ"],
      ["/feedback", "মতামত দিন", "Give Feedback"],
      ["/contact", "যোগাযোগ", "Contact"]
    ];
    function col(bn, en, list) {
      return (
        "<div><h4>" + bi(bn, en) + "</h4>" +
        list.map(function (l) { return '<a href="' + l[0] + '"' + (l[3] ? ' target="_blank" rel="noopener"' : "") + ">" + bi(l[1], l[2]) + "</a>"; }).join("") +
        "</div>"
      );
    }
    return (
      '<footer class="dl-foot">' +
      '<div class="dl-foot-in">' +
      '<div class="dl-foot-brand"><img src="logo.webp" alt="" width="52" height="52" onerror="this.style.display=\'none\'">' +
      "<div><b>DCUCore</b>" +
      "<p>" + bi(
        "ঢাকা সেন্ট্রাল ইউনিভার্সিটির শিক্ষার্থীদের জন্য বিনামূল্যের ডিজিটাল টুলকিট।",
        "A free digital toolkit for Dhaka Central University students."
      ) + "</p>" +
      '<div style="display:flex;gap:10px;margin-top:12px">' +
      '<a class="dl-soc" href="https://www.facebook.com/dcucore" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>' +
      '<a class="dl-soc" href="https://www.youtube.com/@dcucore" target="_blank" rel="noopener" aria-label="YouTube" title="YouTube"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0000" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81z"/><path fill="#fff" d="M9.55 15.57V8.43L15.82 12z"/></svg></a>' +
      '<a class="dl-soc" href="https://instagram.com/dcucore" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="dlIgG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".6" stop-color="#d62976"/><stop offset=".85" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><path fill="url(#dlIgG)" d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2M12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.9A6.1 6.1 0 1 0 18.1 12 6.1 6.1 0 0 0 12 5.9zm0 10.1A4 4 0 1 1 16 12a4 4 0 0 1-4 4zm7.8-10.4a1.4 1.4 0 1 1-2.9 0 1.4 1.4 0 0 1 2.9 0z"/></svg></a>' +
      '<a class="dl-soc" href="https://whatsapp.com/channel/0029VbAHe0gA2pLIWaEOtM06" target="_blank" rel="noopener" aria-label="WhatsApp Channel" title="WhatsApp Channel"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6zm0-21.6C5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6A11.7 11.7 0 0 0 12 23.8c6.5 0 11.8-5.3 11.8-11.8S18.5.2 12 .2z"/></svg></a>' +
      "</div>" +
      "</div></div>" +
      col("টুলস", "Tools", toolLinks) +
      col("সাইট", "Site", siteLinks) +
      "</div>" +
      '<div class="dl-foot-bar"><span class="dl-copy">© <span data-dl-year></span> DCUCore · <a class="dl-dev-link" href="/about">Md Abdullah Biswas</a></span>' +
      '<span class="dl-legal"><a href="/privacy">' + bi("গোপনীয়তা নীতি", "Privacy Policy") + '</a><a href="/terms">' + bi("ব্যবহারের শর্ত", "Terms of Use") + "</a></span>" +
      '<span class="dl-disc">' + bi(
        "এটি একটি শিক্ষার্থী-উদ্যোগ, কোনো সরকারি বা প্রাতিষ্ঠানিক ওয়েবসাইট নয়।",
        "A student initiative — not an official or institutional website."
      ) + "</span></div>" +
      "</footer>"
    );
  }

  /* ---------- theme ---------- */
  function isDark() {
    return root.getAttribute("data-theme") === "dark";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (document.body) document.body.classList.toggle("dark", theme === "dark");
    var btn = document.querySelector("[data-dl-theme]");
    if (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      btn.innerHTML = theme === "dark" ? ICON_SUN : ICON_MOON;
    }
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage blocked */ }
    }
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    if (saved === "dark" || saved === "light") applyTheme(saved, false);
    else applyTheme(isDark() ? "dark" : "light", false);

    var btn = document.querySelector("[data-dl-theme]");
    if (btn) {
      btn.addEventListener("click", function () {
        applyTheme(isDark() ? "light" : "dark", true);
      });
    }
  }

  /* ---------- nav behaviour ---------- */
  function initNav() {
    var host = document.getElementById("hdr");
    if (!host) return;

    var nav = host.querySelector("#dlNav");
    var burger = host.querySelector("[data-dl-burger]");
    var dd = host.querySelector("[data-dl-dd]");
    var ddBtn = dd && dd.querySelector(".dl-dd-btn");
    var cvd = host.querySelector("[data-dl-cvd]");
    var cvdBtn = cvd && cvd.querySelector(".dl-dd-btn");
    var grps = Array.prototype.slice.call(host.querySelectorAll("[data-dl-grp]"));

    function setGrp(w, open) {
      if (open) {
        if (dd) setDd(false);
        setCvd(false);
        grps.forEach(function (o) { if (o !== w) setGrp(o, false); });
        w.classList.remove("dl-closed");
      } else if (w.classList.contains("open")) { w.classList.add("dl-closed"); }
      w.classList.toggle("open", open);
      if (!open) { w.removeAttribute("data-hov"); w.removeAttribute("data-pin"); }
      w.querySelector(".dl-dd-btn").setAttribute("aria-expanded", String(open));
    }
    function closeGrps() { grps.forEach(function (w) { setGrp(w, false); }); }

    function setMenu(open) {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "মেনু বন্ধ করুন" : "মেনু খুলুন");
      if (!open) { if (dd) setDd(false); setCvd(false); closeGrps(); }
    }

    function setDd(open) {
      if (!dd) return;
      if (open) { setCvd(false); closeGrps(); dd.classList.remove("dl-closed"); }
      else if (dd.classList.contains("open")) { dd.classList.add("dl-closed"); }
      dd.classList.toggle("open", open);
      if (!open) { dd.removeAttribute("data-hov"); dd.removeAttribute("data-pin"); }
      ddBtn.setAttribute("aria-expanded", String(open));
    }

    function markActive() { refreshCurrent(); }

    function setCvd(open) {
      if (!cvd) return;
      if (open) { if (dd) setDd(false); closeGrps(); cvd.classList.remove("dl-closed"); markActive(); }
      else if (cvd.classList.contains("open")) { cvd.classList.add("dl-closed"); }
      cvd.classList.toggle("open", open);
      if (!open) { cvd.removeAttribute("data-hov"); cvd.removeAttribute("data-pin"); }
      cvdBtn.setAttribute("aria-expanded", String(open));
    }

    if (cvdBtn) {
      cvdBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setCvd(!cvd.classList.contains("open"));
      });
      cvd.querySelector(".dl-menu-cvx").addEventListener("click", function (e) {
        var a = e.target.closest("a[data-cvx-v]");
        if (!a) return;
        if (file === "cover.html") {
          /* already on the cover page: pick the type here without a reload */
          e.preventDefault();
          var v = a.getAttribute("data-cvx-v");
          var t = document.querySelector('#ctList .ct-tab[data-v="' + v + '"]');
          if (t) t.click();
          try { history.replaceState(null, "", "/cover#" + v); } catch (x) {}
          setCvd(false);
          cvd._closedAt = Date.now();
        }
      });
    }

    burger.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(!nav.classList.contains("is-open"));
    });

    if (ddBtn) {
      ddBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setDd(!dd.classList.contains("open"));
      });
    }

    grps.forEach(function (w) {
      w.querySelector(".dl-dd-btn").addEventListener("click", function (e) {
        e.stopPropagation();
        setGrp(w, !w.classList.contains("open"));
      });
    });

    document.addEventListener("click", function (e) {
      if (!host.contains(e.target)) {
        setMenu(false);
        setDd(false);
        setCvd(false);
        closeGrps();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        setMenu(false);
        setDd(false);
        setCvd(false);
        closeGrps();
      }
    });

    /* close the mobile menu after a real link is chosen */
    nav.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (a && !(dd && ddBtn === a) && !(cvdBtn === a)) setMenu(false);
      var menuWrap = e.target.closest && e.target.closest("[data-dl-dd], [data-dl-cvd], [data-dl-grp]");
      if (a && menuWrap && menuWrap.contains(a)) {
        menuWrap.classList.add("dl-closed");
        menuWrap._closedAt = Date.now();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      }
    });
    /* desktop: hover opens (short close delay), click pins, item-click / outside-click / Esc / scroll closes */
    var hoverMQ = window.matchMedia("(hover: hover) and (min-width: 961px)");
    [dd, cvd].concat(grps).forEach(function (w) {
      if (!w) return;
      var timer = null;
      var isCv = w === cvd;
      function setW(o) { if (isCv) setCvd(o); else if (w === dd) setDd(o); else setGrp(w, o); }
      w.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch" || !hoverMQ.matches) return;
        clearTimeout(timer);
        if (Date.now() - (w._closedAt || 0) < 450) return;
        w.classList.remove("dl-closed");
        if (w.classList.contains("open")) return;
        setW(true);
        w.setAttribute("data-hov", "");
      });
      w.addEventListener("pointerleave", function (e) {
        w.classList.remove("dl-closed");
        if (e.pointerType === "touch" || !hoverMQ.matches) return;
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (w.hasAttribute("data-hov")) { w.removeAttribute("data-hov"); setW(false); }
        }, 220);
      });
      w.addEventListener("click", function (e) {
        if (e.target.closest(".dl-dd-btn") && w.hasAttribute("data-hov")) { w.removeAttribute("data-hov"); w.setAttribute("data-pin", ""); }
      }, true);
    });
    function closeAllDd() {
      [dd, cvd].concat(grps).forEach(function (w) { if (w) { w.removeAttribute("data-hov"); w.removeAttribute("data-pin"); } });
      setDd(false); setCvd(false); closeGrps();
    }
    window.addEventListener("scroll", function () {
      if ((dd && dd.classList.contains("open")) || (cvd && cvd.classList.contains("open")) || grps.some(function (w) { return w.classList.contains("open"); })) closeAllDd();
    }, { passive: true });
  }

  /* ---------- header effects: shrink on scroll + sliding active pill ---------- */
  function initHeaderFx() {
    var host = document.getElementById("hdr");
    if (!host) return;

    /* shrink with hysteresis so it never flickers near the threshold */
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        var on = host.classList.contains("is-scrolled");
        if (!on && y > 24) host.classList.add("is-scrolled");
        else if (on && y < 6) host.classList.remove("is-scrolled");
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var nav = host.querySelector("#dlNav");
    if (!nav) return;
    var ind = document.createElement("span");
    ind.className = "dl-ind";
    ind.setAttribute("aria-hidden", "true");
    nav.insertBefore(ind, nav.firstChild);
    nav.classList.add("dl-has-ind");

    var hov = null, ready = false, raf = 0;
    var SEL_REST = ":scope > a[aria-current=\"page\"], :scope > .dl-dd > .dl-dd-btn[aria-current=\"page\"]";

    function restEl() {
      return nav.querySelector(":scope > .dl-dd.open > .dl-dd-btn") || nav.querySelector(SEL_REST);
    }

    function place() {
      raf = 0;
      var t = hov || restEl();
      if (window.innerWidth <= 960 || !t) { ind.style.opacity = "0"; return; }
      var n = nav.getBoundingClientRect(), r = t.getBoundingClientRect();
      ind.style.width = r.width + "px";
      ind.style.height = r.height + "px";
      ind.style.transform = "translate(" + (r.left - n.left) + "px," + (r.top - n.top) + "px)";
      ind.style.opacity = "1";
      ind.classList.toggle("is-hov", !!hov && hov !== restEl());
      if (!ready) {
        ready = true;
        requestAnimationFrame(function () { ind.classList.add("dl-ind-on"); });
      }
    }
    function sync() { if (!raf) raf = requestAnimationFrame(place); }

    function targetOf(el) {
      var dd = el.closest && el.closest(".dl-dd");
      if (dd && nav.contains(dd)) return dd.querySelector(".dl-dd-btn");
      var a = el.closest && el.closest("a");
      return a && a.parentNode === nav ? a : null;
    }

    nav.addEventListener("pointerover", function (e) {
      if (e.pointerType === "touch") return;
      var t = targetOf(e.target);
      if (t && t !== hov) { hov = t; sync(); }
    });
    nav.addEventListener("pointerleave", function () { hov = null; sync(); });
    nav.addEventListener("focusin", function (e) { var t = targetOf(e.target); if (t) { hov = t; sync(); } });
    nav.addEventListener("focusout", function () { hov = null; sync(); });

    /* re-place when anything that can move or re-label the items changes */
    new MutationObserver(sync).observe(nav, { attributes: true, subtree: true, attributeFilter: ["class", "aria-current", "aria-expanded"] });
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    window.addEventListener("resize", sync);
    window.addEventListener("load", sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    sync();
  }

  /* ---------- current location: highlight the matching menu item ---------- */
  /* tools: the page shows the tab named by #hash (unknown/empty -> card), same as tools.html */
  var TOOL_IDS = ["card", "frame", "routine", "cgpa", "exam", "pdf", "calc", "result", "bus", "examroutine"];

  function activeTab() {
    var h = (location.hash || "").slice(1);
    return TOOL_IDS.indexOf(h) >= 0 ? h : "card";
  }

  function activeTool() {
    var hit = null;
    TOOLS.forEach(function (t) {
      var h = hashOf(t.href);
      var ok = h ? (file === "tools.html" && h === activeTab()) : pageOfPath(t.href) === file;
      if (ok && !hit) hit = t;
    });
    return hit;
  }

  function activeCover() {
    if (file !== "cover.html") return null;
    var el = document.querySelector('#ctList .ct-tab[aria-checked="true"]');
    var v = el ? el.getAttribute("data-v") : (location.hash || "").slice(1);
    for (var i = 0; i < COVER_TYPES.length; i++) if (COVER_TYPES[i].v === v) return COVER_TYPES[i];
    return null;
  }

  function refreshCurrent() {
    var host = document.getElementById("hdr");
    if (!host) return;
    var tool = activeTool();
    var cover = activeCover();

    host.querySelectorAll("[data-dl-href]").forEach(function (a) {
      var on = tool !== null && a.getAttribute("data-dl-href") === tool.href;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });

    host.querySelectorAll("[data-cvx-v]").forEach(function (a) {
      var on = !!cover && a.getAttribute("data-cvx-v") === cover.v;
      a.classList.toggle("on", on);
      a.setAttribute("aria-checked", String(on));
    });
  }

  function initCurrent() {
    window.addEventListener("hashchange", refreshCurrent);
    window.addEventListener("popstate", refreshCurrent);
    /* tabs may change the page without a hash event: re-check after any click */
    document.addEventListener("click", function () {
      setTimeout(refreshCurrent, 0);
      setTimeout(refreshCurrent, 300);
    }, true);
    refreshCurrent();
  }

  /* ---------- tools tab strip (shown on the calendar and CV pages too) ---------- */
  var TOOL_TABS = [
    { id: "card", href: "/tools#card", bn: "শেয়ার কার্ড", en: "Share Card" },
    { id: "frame", href: "/tools#frame", bn: "প্রোফাইল ফ্রেম", en: "Profile Frame" },
    { id: "cv", href: "/cv", bn: "সিভি স্টুডিও", en: "CV Studio" },
    { id: "routine", href: "/tools#routine", bn: "ক্লাস রুটিন", en: "Class Routine" },
    { id: "cgpa", href: "/tools#cgpa", bn: "CGPA ক্যালকুলেটর", en: "CGPA Calculator" },
    { id: "exam", href: "/tools#exam", bn: "পরীক্ষা প্ল্যানার", en: "Exam Planner" },
    { id: "calendar", href: "/dcu-calendar", bn: "স্টুডেন্ট ক্যালেন্ডার", en: "Student Calendar" },
    { id: "pdf", href: "/tools#pdf", bn: "PDF টুলকিট", en: "PDF Toolkit" },
    { id: "calc", href: "/tools#calc", bn: "সায়েন্টিফিক ক্যালকুলেটর", en: "Scientific Calculator" },
    { id: "result", href: "/tools#result", bn: "রেজাল্ট", en: "Results" },
    { id: "bus", href: "/tools#bus", bn: "বাস ভাড়া ও রুট", en: "Bus Fare & Routes" },
    { id: "examroutine", href: "/tools#examroutine", bn: "পরীক্ষার রুটিন", en: "Exam Routine" }
  ];

  function mountToolTabs(hdr) {
    var here = file === "cv.html" ? "cv" : file === "dcu-calendar.html" ? "calendar" : null;
    if (!here || document.querySelector(".dl-tabs")) return;
    /* same-frame swap with the reserved space so content never jumps */
    var reserve = document.querySelector(".dl-strip-reserve");
    if (reserve) reserve.remove();
    /* same privacy line as the tools page, above the tabs */
    var note = document.createElement("div");
    note.className = "dl-pv";
    note.innerHTML = "🔒 <b>" + bi("আপনার তথ্য শুধু আপনার ডিভাইসে থাকে।", "Your data stays only on your device.") + "</b> " +
      bi("এখানে দেওয়া সব তথ্য, ছবি ও ফাইল আপনার ব্রাউজারেই প্রসেস ও সংরক্ষিত হয়; কোনো সার্ভারে পাঠানো হয় না, তাই কেউ চাইলেও তা দেখতে পারে না।",
         "Everything you enter, including photos and files, is processed and saved in your browser only. Nothing is sent to a server, so nobody else can see it.");
    hdr.parentNode.insertBefore(note, hdr.nextSibling);
    var nav = document.createElement("nav");
    nav.className = "dl-tabs";
    nav.setAttribute("aria-label", "টুলস");
    nav.innerHTML = TOOL_TABS.map(function (t) {
      return '<a href="' + t.href + '"' + (t.id === here ? ' aria-current="page" class="on"' : "") + ">" +
        bi(t.bn, t.en) + "</a>";
    }).join("");
    hdr.parentNode.insertBefore(nav, note.nextSibling);
    enhanceToolStrip(nav);
    keepActiveVisible(nav);
  }

  /* white rounded bar + icon pills + gold selected + right arrow (screenshot style) */
  var STRIP_ICONS = {
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.8 16.5c.7-1.5 4.7-1.5 5.4 0M14 9.5h4M14 13h4"/>',
    frame: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.4-3.2 4-4.5 7-4.5s5.6 1.3 7 4.5"/>',
    cv: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    routine: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17h7"/>',
    cgpa: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    exam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pdf: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 15h6M12 12v6"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/>',
    result: '<path d="M5 3h14v18l-2.3-1.6L14.4 21l-2.4-1.6L9.6 21l-2.3-1.6L5 21z"/><path d="M9 8h6M9 12h6"/>',
    bus: '<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 10h16M7 21v-4M17 21v-4"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
    examroutine: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/>'
  };
  function stripIcon(el) {
    var key = el.getAttribute("data-t") || "";
    if (!key) {
      var href = el.getAttribute("href") || "";
      if (href.indexOf("#") > -1) key = href.split("#")[1];
      else if (href.indexOf("/cv") > -1) key = "cv";
      else if (href.indexOf("calendar") > -1) key = "calendar";
    }
    var path = STRIP_ICONS[key] || STRIP_ICONS.card;
    return '<span class="dl-strip-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + path + "</svg></span>";
  }
  function enhanceToolStrip(strip) {
    if (!strip || strip.dataset.fadeReady) return;
    strip.dataset.fadeReady = "1";
    strip.querySelectorAll("a,button").forEach(function (el) {
      if (el.querySelector(".dl-strip-ic")) return;
      el.innerHTML = el.innerHTML.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\s*/gu, "");
      el.insertAdjacentHTML("afterbegin", stripIcon(el));
    });
    var wrap = document.createElement("div");
    wrap.className = "dl-strip-wrap";
    strip.parentNode.insertBefore(wrap, strip);
    wrap.appendChild(strip);
    var arrow = document.createElement("button");
    arrow.type = "button";
    arrow.className = "dl-strip-arrow";
    arrow.setAttribute("aria-label", "আরও টুল দেখুন");
    arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    wrap.appendChild(arrow);
    var prog = document.createElement("span");
    prog.className = "dl-strip-prog";
    prog.innerHTML = "<i></i>";
    wrap.appendChild(prog);
    arrow.addEventListener("click", function () {
      var max = strip.scrollWidth - strip.clientWidth;
      var target = strip.scrollLeft >= max - 4 ? 0 : Math.min(max, strip.scrollLeft + strip.clientWidth * 0.72);
      strip.scrollTo({ left: target, behavior: "smooth" });
    });
    var update = function () {
      var max = strip.scrollWidth - strip.clientWidth;
      strip.classList.toggle("can-left", strip.scrollLeft > 4);
      strip.classList.toggle("can-right", strip.scrollLeft < max - 4);
      wrap.classList.toggle("no-scroll", max <= 4);
      wrap.classList.toggle("at-end", max > 4 && strip.scrollLeft >= max - 4);
      var ratio = max > 0 ? (strip.clientWidth + strip.scrollLeft) / strip.scrollWidth : 1;
      prog.firstChild.style.width = Math.max(12, Math.min(100, ratio * 100)) + "%";
    };
    strip.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
    if (document.fonts) document.fonts.ready.then(update);
    requestAnimationFrame(update);
    setTimeout(update, 200);
  }

  /* on a narrow screen the strip scrolls sideways: bring the current tab into view */
  function keepActiveVisible(strip) {
    var go = function () {
      var a = strip.querySelector(".on");
      if (!a) return;
      var sr = strip.getBoundingClientRect(), ar = a.getBoundingClientRect();
      strip.scrollLeft += (ar.left - sr.left) - (sr.width - ar.width) / 2;
    };
    requestAnimationFrame(go);
    setTimeout(go, 150);
    window.addEventListener("load", go);
    if (document.fonts) document.fonts.ready.then(go);
  }

  /* ---------- search (Ctrl/Cmd+K, "/" or the header button) ----------
   * The palette itself lives in dcu-search.js and is fetched only when needed
   * (or when the browser is idle), so it costs nothing on first paint. */
  var searchLoad = null;
  function loadSearch() {
    if (window.DCUSearch) return Promise.resolve(window.DCUSearch);
    if (searchLoad) return searchLoad;
    /* data the palette indexes: the same lists that build the menus */
    window.DCU_NAV = { TOOLS: TOOLS, TOOL_META: TOOL_META, COVER_TYPES: COVER_TYPES, pageOfPath: pageOfPath };
    searchLoad = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "/dcu-search.js?v=20261228b";
      s.async = true;
      s.onload = function () { resolve(window.DCUSearch); };
      s.onerror = function () { searchLoad = null; reject(new Error("search failed to load")); };
      (document.head || document.documentElement).appendChild(s);
    });
    return searchLoad;
  }

  function openSearch(q) {
    loadSearch().then(function (S) { if (S) S.open(q); }).catch(function () { /* offline: ignore */ });
  }

  function toggleSearch() {
    if (window.DCUSearch && window.DCUSearch.isOpen()) window.DCUSearch.close();
    else openSearch();
  }

  function initSearch() {
    var btn = document.querySelector("[data-dl-search]");
    var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");
    if (btn) {
      btn.title = "সার্চ (" + (isMac ? "⌘K" : "Ctrl+K") + ")";
      btn.addEventListener("click", function (e) { e.stopPropagation(); toggleSearch(); });
      btn.addEventListener("pointerenter", function () { loadSearch().catch(function () {}); }, { once: true });
      btn.addEventListener("focus", function () { loadSearch().catch(function () {}); }, { once: true });
    }

    document.addEventListener("keydown", function (e) {
      var k = (e.key || "").toLowerCase();
      var t = e.target;
      var typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName || ""));
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && k === "k") {
        e.preventDefault();
        toggleSearch();
      } else if (k === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey &&
                 !(file === "tools.html" && activeTab() === "calc")) {
        /* the scientific calculator uses "/" as divide, so it keeps that key */
        e.preventDefault();
        openSearch();
      }
    });

    /* warm up quietly once the page has settled */
    var warm = function () { loadSearch().catch(function () {}); };
    if ("requestIdleCallback" in window) window.requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 2500);
  }

  /* ---------- boot ---------- */
  var CVX_CSS = [
    'html:not([data-lang="en"]) .cvx-en{display:none}',
    'html[data-lang="en"] .cvx-bn{display:none}',
    ".dl-menu-cvx{width:min(92vw,470px)}",
    ".dl-menu-cvx a{position:relative;flex-direction:row;align-items:center;justify-content:flex-start;text-align:left;gap:10px;padding:10px 12px}",
    ".dl-menu-cvx a b{display:flex;flex-direction:column;gap:2px;min-width:0}",
    ".dl-menu-cvx a b span{display:block}",
    ".cvx-ic{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#1C4A85,#0A1A33);box-shadow:0 4px 10px rgba(10,26,51,.28);transition:transform .35s cubic-bezier(.2,.8,.2,1),background .3s}",
    ".cvx-ic svg{width:16px;height:16px}",
    ".dl-menu-cvx a:hover .cvx-ic{transform:scale(1.08) rotate(-4deg)}",
    ".dl-menu-cvx a.on{background:linear-gradient(135deg,rgba(217,178,106,.22),rgba(217,178,106,.04));box-shadow:inset 0 0 0 1px rgba(184,138,62,.6)}",
    ".dl-menu-cvx a.on .cvx-ic{background:linear-gradient(135deg,#F3E6C4,#D9B26A 50%,#B88A3E);color:#1d1400}",
    ".dl-menu-grp{width:min(92vw,250px);grid-template-columns:1fr}",
    ".dl-menu-grp a{flex-direction:row;align-items:center;justify-content:flex-start;padding:11px 14px}",
    ".dl-menu-grp a b{display:block;min-width:0}",
    ".dl-menu-grp a b span{display:inline}",
    "html:not([data-lang=\"en\"]) .dl-menu-grp .cvx-en,html[data-lang=\"en\"] .dl-menu-grp .cvx-bn{display:none}",
    "@media(min-width:961px){.dl-menu-r{left:auto!important;right:0;transform-origin:100% 0!important}.dl-dd:not(.open) .dl-menu.dl-menu-r{transform:translate(0,-10px) scale(.96)!important}.dl-dd.open .dl-menu.dl-menu-r{transform:translate(0,0) scale(1)!important}.dl-menu-r::before{left:auto;right:26px;transform:rotate(45deg)}}",
    "@media(max-width:960px){.dl-menu-grp{width:auto}}",
    "@media(min-width:961px){.dl-menu-mega{width:min(94vw,700px);grid-template-columns:repeat(3,1fr);gap:2px 8px;padding:12px}}",
    "@media(max-width:960px){.dl-menu-mega{width:auto}}",
    ".dl-mg{display:flex;flex-direction:column;gap:1px;min-width:0}",
    ".dl-mgh{margin:0 0 3px;padding:1px 10px 5px;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--dl-gold-d,#9a7414);border-bottom:1px solid var(--dl-line)}",
    ".dl-menu-mega a{position:relative;flex-direction:row;align-items:center;justify-content:flex-start;text-align:left;gap:9px;padding:7px 10px}",
    ".dl-menu-mega a b{display:flex;align-items:center;gap:6px;min-width:0}",
    ".dl-menu-mega a .mg-d{display:block;line-height:1.35;font-size:.72rem;font-weight:400;color:var(--dl-ink-2)}",
    ".dl-menu-mega a .cvx-ic{width:30px;height:30px;border-radius:9px;margin-top:0}",
    ".dl-menu-mega a:hover .cvx-ic{transform:scale(1.08) rotate(-4deg)}",
    ".dl-menu-mega a.on b::after{content:none}",
    ".dl-menu-mega a.on .cvx-ic{background:linear-gradient(135deg,#F3E6C4,#D9B26A 50%,#B88A3E);color:#1d1400}",
    ".mg-new{font-style:normal;margin-left:6px;padding:1px 6px;border-radius:99px;font-size:.62rem;font-weight:800;letter-spacing:.04em;color:#1d1400;background:linear-gradient(135deg,#F3E6C4,#D9B26A 55%,#B88A3E);vertical-align:middle}",
    ".dl-dd.open .dl-menu a{animation:cvxIn .42s calc(var(--i,0)*30ms + 30ms) cubic-bezier(.2,.8,.2,1) both}",
    "@media(min-width:961px){.dl-menu{transform-origin:50% 0;filter:blur(6px);transition:opacity .24s ease,transform .32s cubic-bezier(.2,.9,.25,1.15),visibility .24s,filter .24s ease!important}}",
    ".dl-dd.open .dl-menu{filter:blur(0)}",
    "@media(min-width:961px){.dl-dd:not(.open) .dl-menu{transform:translate(-50%,-10px) scale(.96)!important}.dl-dd.open .dl-menu{transform:translate(-50%,0) scale(1)!important}}",
    "@keyframes cvxIn{from{opacity:0;transform:translateY(8px) scale(.96)}}",
    "@media(prefers-reduced-motion:reduce){.dl-menu,.dl-menu a,.cvx-ic{animation:none!important;transition:none!important;filter:none!important}}"
  ].join("");

  /* ---------- page share bar (tools/cover/library/calendar) ---------- */
  function mountShareBar(ftr) {
    var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    if (["/tools", "/cover", "/library", "/dcu-calendar", "/admission", "/guide"].indexOf(path) < 0 && path.indexOf("/guide/") !== 0) return;
    if (document.getElementById("dlShare")) return;
    var url = "https://dcucore.vercel.app" + path;
    var text = document.title.split("|")[0].trim() + " — ঢাকা সেন্ট্রাল ইউনিভার্সিটির শিক্ষার্থীদের ফ্রি টুলস";
    var wa = "https://wa.me/?text=" + encodeURIComponent(text + " " + url);
    var fb = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
    var btn = "display:inline-flex;align-items:center;gap:7px;padding:9px 14px;border-radius:999px;font-size:14px;font-weight:600;text-decoration:none;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;cursor:pointer;white-space:nowrap";
    var bar = document.createElement("div");
    bar.id = "dlShare";
    bar.style.cssText = "max-width:1100px;margin:22px auto 6px;padding:0 16px;display:flex;flex-wrap:wrap;gap:9px;align-items:center;justify-content:center";
    bar.innerHTML =
      '<span style="font-weight:700;font-size:15px">' + bi("বন্ধুদের সাথে শেয়ার করুন", "Share with friends") + "</span>" +
      '<a style="' + btn + '" href="' + wa + '" target="_blank" rel="noopener" aria-label="WhatsApp-এ শেয়ার"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6zm0-21.6C5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6A11.7 11.7 0 0 0 12 23.8c6.5 0 11.8-5.3 11.8-11.8S18.5.2 12 .2z"/></svg>WhatsApp</a>' +
      '<a style="' + btn + '" href="' + fb + '" target="_blank" rel="noopener" aria-label="Facebook-এ শেয়ার"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>Facebook</a>' +
      '<button type="button" id="dlShareCopy" style="' + btn + '">🔗 ' + bi("লিংক কপি", "Copy link") + "</button>";
    ftr.parentNode.insertBefore(bar, ftr);
    bar.querySelector("#dlShareCopy").addEventListener("click", function () {
      var b = this, done = function () { b.textContent = "✓ " + (document.documentElement.getAttribute("data-lang") === "en" ? "Copied" : "কপি হয়েছে"); setTimeout(function () { b.innerHTML = "🔗 " + bi("লিংক কপি", "Copy link"); }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done);
      else { var t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); done(); }
    });
  }

  function mount() {
    if (!document.querySelector('link[data-dcu-font]')) {
      var pc = document.createElement("link"); pc.rel = "preconnect"; pc.href = "https://fonts.gstatic.com"; pc.crossOrigin = "";
      var fl = document.createElement("link"); fl.rel = "stylesheet"; fl.setAttribute("data-dcu-font", "");
      fl.href = "https://fonts.googleapis.com/css2?family=Inter:wght@300..800&family=Noto+Serif+Bengali:wght@300..800&display=swap";
      (document.head || document.documentElement).appendChild(pc);
      (document.head || document.documentElement).appendChild(fl);
    }
    if (!document.getElementById("dlCvxCss")) {
      var cst = document.createElement("style");
      cst.id = "dlCvxCss";
      cst.textContent = CVX_CSS;
      document.head.appendChild(cst);
    }
    var hdr = document.getElementById("hdr");
    if (!hdr) {
      hdr = document.createElement("div");
      hdr.id = "hdr";
      document.body.insertBefore(hdr, document.body.firstChild);
    }
    hdr.innerHTML = headerHTML();
    mountToolTabs(hdr);
    if (document.body && document.body.getAttribute("data-page") === "tools") {
      enhanceToolStrip(document.querySelector(".tabs"));
    }

    var ftr = document.getElementById("ftr");
    if (!ftr) {
      ftr = document.createElement("div");
      ftr.id = "ftr";
      document.body.appendChild(ftr);
    }
    ftr.innerHTML = footerHTML();
    mountShareBar(ftr);

    var year = String(new Date().getFullYear());
    ftr.querySelectorAll("[data-dl-year]").forEach(function (el) { el.textContent = year; });

    initTheme();
    initSearch();
    initNav();
    initHeaderFx();
    initCurrent();
    try { document.dispatchEvent(new CustomEvent("dcu:layout-ready")); } catch (e) { /* old browser */ }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();

/* Progressive loading helper: non-critical widgets load in idle time, after first paint */
window.__dcuIdle=function(fn,timeout){var run=function(){try{fn()}catch(e){}};
 if("requestIdleCallback" in window)requestIdleCallback(run,{timeout:timeout||2500});
 else if(document.readyState==="complete")setTimeout(run,timeout||1200);
 else addEventListener("load",function(){setTimeout(run,timeout||1200)})};
/* ---------- visitor tracker ----------
 * dcu-layout.js প্রতিটি পাবলিক পেজে লোড হয়, তাই ভিজিট ট্র্যাকার এখান থেকেই চালু হয়।
 * (এডমিন পেজ, বট ও এডমিনের নিজের ভিজিট track.js নিজেই বাদ দেয়।) */
(function () {
  "use strict";
  if (window.__dcuTrack || document.getElementById("dcuTrackJs")) return;
  var s = document.createElement("script");
  s.id = "dcuTrackJs";
  s.src = "/track.js";
  s.async = true;
  window.__dcuIdle(function(){(document.head||document.documentElement).appendChild(s)},3000);
})();

/* ---------- premium feedback + rating widget (all public pages) ---------- */
(function () {
  "use strict";
  if (window.__dcuFeedback || document.getElementById("dcuFeedbackJs")) return;
  var s = document.createElement("script");
  s.id = "dcuFeedbackJs";
  s.src = "/feedback-widget.js";
  s.async = true;
  window.__dcuIdle(function(){(document.head||document.documentElement).appendChild(s)},2500);
})();

/* ---------- premium announcement centre (all public pages) ---------- */
(function(){ "use strict"; if(window.__dcuAnnounce||document.getElementById("dcuAnnounceJs"))return;
 var s=document.createElement("script");s.id="dcuAnnounceJs";s.src="/announcement.js";s.async=true;
 requestAnimationFrame(function(){setTimeout(function(){(document.head||document.documentElement).appendChild(s)},60)});})();

/* ---------- premium first-visit welcome (all public pages) ---------- */
(function(){ "use strict"; if(window.__dcuWelcome||document.getElementById("dcuWelcomeJs"))return;
 var s=document.createElement("script");s.id="dcuWelcomeJs";s.src="/welcome.js?v=14";s.async=true;
 window.__dcuIdle(function(){(document.head||document.documentElement).appendChild(s)},3500);})();

/* ---------- download button progress animation (all public pages) ---------- */
(function(){ "use strict"; if(window.__dcuDlProgress||document.getElementById("dcuDlJs"))return;
 var s=document.createElement("script");s.id="dcuDlJs";s.src="/download-progress.js?v=1";s.async=true;
 window.__dcuIdle(function(){(document.head||document.documentElement).appendChild(s)},2000);})();

/* ---------- premium Messenger chat button (all public pages) ---------- */
(function(){ "use strict"; if(window.__dcuMessengerJs||document.getElementById("dcuMessengerJs"))return;
 var s=document.createElement("script");s.id="dcuMessengerJs";s.src="/messenger-widget.js?v=2";s.async=true;
 window.__dcuIdle(function(){(document.head||document.documentElement).appendChild(s)},2500);})();

/* Performance: pause animations off-screen + lazy images (30 Dec 2026) */
(function(){"use strict";
 function init(){
  document.querySelectorAll("img:not([loading])").forEach(function(im,i){if(i>2){im.loading="lazy"}im.decoding="async"});
  if(!("IntersectionObserver" in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("dcu-anim-paused",!e.isIntersecting)})},{rootMargin:"120px"});
  document.querySelectorAll("section,footer,.card,[class*=card]").forEach(function(el){io.observe(el)});
  document.addEventListener("visibilitychange",function(){document.documentElement.classList.toggle("dcu-anim-paused",document.hidden)});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* FAQ lazy-load: data+widget only when FAQ section nears viewport */
(function(){"use strict";
 function init(){var box=document.getElementById("faqBox")||document.getElementById("faq");
  if(!box||window.DCU_FAQ)return;
  var home=!!document.getElementById("faq")&&!document.getElementById("faqBox");
  function load(){var a=document.createElement("script");a.src="/faq-data.js";
   a.onload=function(){var b=document.createElement("script");b.src=home?"/home-faq.js":"/faq-widget.js";document.body.appendChild(b)};
   document.body.appendChild(a)}
  if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();load()}})},{rootMargin:"800px 0px"});io.observe(box)}
  else window.__dcuIdle(load,3000)}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
