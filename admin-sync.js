/* DCUCore admin: shared dark/light + Bangla/English sync for panel & embedded admin pages. */
(function () {
  "use strict";
  var root = document.documentElement;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var theme = read("adminTheme");
  if (theme !== "dark" && theme !== "light") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  var lang = read("adminLang") || read("dcu-lang");
  if (lang !== "en" && lang !== "bn") lang = "bn";

  var DICT = {
    "এডমিন প্যানেল": "Admin Panel", "অ্যাডমিন প্যানেল": "Admin Panel",
    "এডমিন কনসোল": "Admin Console", "এডমিন লগইন": "Admin Login",
    "একবার লগইন করলেই সব ট্যাব খুলবে।": "Log in once to open all tabs.",
    "ব্লাড ডোনার": "Blood Donors", "ভিজিটর অ্যানালিটিক্স": "Visitor Analytics",
    "ভিজিটর": "Visitors", "সহায়তা অ্যাডমিন": "Support Admin", "সহায়তা": "Support",
    "লাইব্রেরি অ্যাডমিন": "Library Admin", "লাইব্রেরি": "Library",
    "নোটিফিকেশন চালু আছে": "Notifications on", "নোটিফিকেশন চালু করুন": "Enable notifications",
    "ডার্ক / লাইট মোড": "Dark / light mode", "ডার্ক মোড": "Dark mode", "লাইট মোড": "Light mode",
    "থিম বদলান": "Change theme", "থিম": "Theme", "হোম": "Home",
    "আইডি বা ইমেইল": "ID or email", "আইডি বা পাসওয়ার্ড ভুল।": "Wrong ID or password.",
    "আইডি ও পাসওয়ার্ড দুটোই দিন।": "Enter both ID and password.",
    "আইডি সঠিক নয়।": "ID is not correct.", "অ্যাডমিন আইডি": "Admin ID", "এডমিন আইডি": "Admin ID",
    "পাসওয়ার্ড দেখান": "Show password", "পাসওয়ার্ড লুকান": "Hide password", "পাসওয়ার্ড": "Password",
    "Google দিয়ে সাইন ইন": "Sign in with Google", "সাইন আউট": "Sign out", "সাইন ইন": "Sign in",
    "লগ ইন সম্ভব হয়নি:": "Login failed:", "সাইন ইন সম্ভব হয়নি:": "Sign-in failed:", "লগ ইন": "Log in",
    "এই অ্যাকাউন্টের প্রবেশাধিকার নেই।": "This account does not have access.",
    "এই পেজটি শুধু অনুমোদিত এডমিনের জন্য। চালিয়ে যেতে আপনার আইডি ও পাসওয়ার্ড দিন।": "This page is for authorized admins only. Enter your ID and password to continue.",
    "শুধু অ্যাডমিনের জন্য": "Admins only", "স্বাগতম, অ্যাডমিন": "Welcome, Admin",
    "ডোনার, জরুরি অনুরোধ ও রিপোর্ট — সব এক জায়গায়": "Donors, urgent requests and reports — all in one place",
    "সহায়তা অনুরোধ, লিডারবোর্ড ও সেটিংস": "Support requests, leaderboard and settings",
    "জমা পর্যালোচনা, রিপোর্ট ও তালিকা ব্যবস্থাপনা": "Submission review, reports and list management",
    "কারা, কখন, কোথা থেকে ও কোন ডিভাইসে আপনার সাইটে আসছেন — এক নজরে": "Who visits your site, when, from where and on which device — at a glance",
    "অথবা": "or", "রিফ্রেশ": "Refresh", "বন্ধ করুন": "Close", "বাতিল করুন": "Cancel", "বাতিল": "Cancel",
    "মুছুন": "Delete", "সম্পাদনা": "Edit", "সংরক্ষণ": "Save", "তথ্য সংরক্ষণ": "Save information",
    "অনুমোদন দিন": "Approve", "অনুমোদন": "Approve", "অনুমোদিত": "Approved",
    "অপেক্ষমাণ": "Pending", "অপেক্ষায়": "Pending", "অনুমোদনের অপেক্ষায়": "Awaiting approval",
    "অনুমোদন প্রত্যাহার": "Withdraw approval", "অপেক্ষমাণে ফেরান": "Move back to pending",
    "আবার খুলুন": "Reopen", "আবার প্রকাশ করুন": "Publish again", "ফিরিয়ে আনুন": "Restore",
    "লুকান": "Hide", "লুকানো": "Hidden", "দেখুন ও যাচাই": "View & verify", "দেখুন": "View",
    "সব বেছে নিন": "Select all", "বেছে নেওয়াগুলো অনুমোদন দিন": "Approve selected",
    "ডেটা নেই": "No data", "কিছু নেই।": "Nothing here.", "কিছু পাওয়া যায়নি।": "Nothing found.",
    "ডেটা লোড হয়নি:": "Data failed to load:", "তালিকা লোড হয়নি:": "List failed to load:",
    "রিপোর্ট লোড হয়নি:": "Reports failed to load:", "লোড হচ্ছে...": "Loading...",
    "যাচাই হচ্ছে...": "Verifying...", "ফাইল যাচাই হচ্ছে…": "Verifying file…",
    "অবস্থা অনুযায়ী ফিল্টার": "Filter by status", "অবস্থা": "Status", "তালিকার ধরন": "List type",
    "তালিকা": "List", "ধরন": "Type", "সময়কাল": "Period", "সময়": "Time", "আজ": "Today",
    "৭ দিন": "7 days", "৩০ দিন": "30 days", "৯০ দিন": "90 days",
    "নাম, নম্বর, এলাকা বা গ্রুপ দিয়ে খুঁজুন...": "Search by name, number, area or group...",
    "শিরোনাম, কোর্স কোড বা কোর্সের নাম খুঁজুন": "Search title, course code or course name",
    "পেজ, উৎস, ব্রাউজার…": "Page, source, browser…",
    "মোট পেজ ভিউ": "Total page views", "পেজ ভিউ": "Page views", "ইউনিক ভিজিটর": "Unique visitors",
    "জনপ্রিয় পেজ": "Popular pages", "সাম্প্রতিক ভিজিট": "Recent visits",
    "ভিজিটর কোথা থেকে এলেন": "Where visitors came from", "উৎস": "Source",
    "ডিভাইস": "Device", "ব্রাউজার · OS": "Browser · OS", "ব্রাউজার": "Browser",
    "অপারেটিং সিস্টেম": "Operating system", "অবস্থান": "Location", "পেজ": "Page",
    "ঘণ্টা অনুযায়ী ভিজিট": "Visits by hour", "দিন অনুযায়ী ভিজিট": "Visits by day",
    "ভিজিট চার্ট": "Visit chart", "সারাংশ": "Summary", "মোট": "Total",
    "নতুন": "New", "ফিরতি": "Returning", "সরাসরি / বুকমার্ক": "Direct / bookmark", "সরাসরি": "Direct",
    "অনুসন্ধানকারী": "Search engine", "মোবাইল থেকে": "From mobile", "মোবাইল": "Mobile",
    "ডেস্কটপ": "Desktop", "ট্যাবলেট": "Tablet", "ভিজিটর আইডি": "Visitor ID",
    "এই সময়ে কোনো ভিজিট রেকর্ড হয়নি।": "No visits recorded in this period.",
    "গত ৫ মিনিটে কেউ আসেননি": "No visitors in the last 5 minutes",
    "আরও দেখান": "Show more", "টি বাকি": "remaining",
    "অনুমোদিত ডোনার": "Approved donors", "সব ডোনার": "All donors", "ডোনার": "Donor",
    "জরুরি অনুরোধ": "Urgent requests", "অনুরোধ রিপোর্ট": "Request reports", "অনুরোধ": "Request",
    "নম্বর লগ": "Number log", "কোনো লগ নেই।": "No logs.", "কোনো অনুরোধ নেই।": "No requests.",
    "কোনো রিপোর্ট নেই।": "No reports.", "খোলা রিপোর্ট": "Open reports", "খোলা": "Open",
    "রিপোর্টের অবস্থা": "Report status", "রিপোর্ট মুছুন": "Delete report", "রিপোর্ট": "Report",
    "অনুরোধ মুছুন": "Delete request", "ভেরিফাই বাতিল": "Remove verification",
    "ভেরিফাই করুন": "Verify", "ভেরিফাইড": "Verified",
    "গ্রুপ / ব্যাগ": "Group / bag", "হাসপাতাল / এলাকা": "Hospital / area",
    "মোবাইল / ইমেইল": "Mobile / email", "যোগাযোগ": "Contact", "ঠিকানা": "Address",
    "সর্বশেষ:": "Last:", "বার": "times", "নিবন্ধন:": "Registered:",
    "পুরনো ডেটা মুছুন": "Delete old data", "মুছে ফেলা": "Deleted",
    "জমা": "Submissions", "শিরোনাম": "Title", "বিবরণ": "Description",
    "কলেজ": "College", "বিভাগ": "Department", "বর্ষ": "Year", "কোর্স কোড": "Course code",
    "কোর্সের নাম": "Course name", "কোর্স": "Course", "পরীক্ষার ধরন": "Exam type",
    "পরীক্ষার সাল": "Exam year", "ফাইলের ধরন": "File type", "ফাইল দেখুন": "View file",
    "Drive-এ খুলুন": "Open in Drive", "ফাইলের প্রিভিউ": "File preview", "ফাইলটি আর নেই": "File no longer exists",
    "সব কলেজ": "All colleges", "সব বর্ষ": "All years", "সব কোর্স": "All courses", "সব": "All",
    "+ কলেজ যোগ করুন": "+ Add college", "+ বিভাগ যোগ করুন": "+ Add department",
    "+ কোর্স যোগ করুন": "+ Add course", "নতুন কলেজ": "New college",
    "নতুন বিভাগ": "New department", "নতুন কোর্স সাজেশন": "New course suggestion",
    "কলেজ সম্পাদনা": "Edit college", "বিভাগ সম্পাদনা": "Edit department", "কোর্স সম্পাদনা": "Edit course",
    "লুকানো কলেজ": "Hidden colleges", "লুকানো বিভাগ": "Hidden departments", "লুকানো কোর্স": "Hidden courses",
    "বাংলা নাম": "Bangla name", "ইংরেজি নাম": "English name", "ঐচ্ছিক": "Optional",
    "ডিফল্টে ফেরান": "Restore default", "ডিফল্ট": "Default",
    "কারণ লিখুন (সর্বোচ্চ ২০০ অক্ষর)": "Write a reason (max 200 characters)", "কারণ": "Reason",
    "বাতিলের কারণ (জমাদাতার জন্য নয়, রেকর্ডের জন্য)": "Rejection reason (for records, not the submitter)",
    "বাতিলের কারণ:": "Rejection reason:", "বাতিল নিশ্চিত করুন": "Confirm rejection",
    "সমস্যা নেই / সমাধান": "No problem / resolved", "অনুপযুক্ত": "Inappropriate",
    "ভুল তথ্য": "Wrong information", "ভুল নম্বর": "Wrong number", "লিংক নষ্ট": "Broken link",
    "অন্য কারণ": "Other reason", "পর্যালোচনা প্রয়োজন": "Needs review",
    "হ্যাঁ, নিশ্চিত": "Yes, confirm", "হ্যাঁ, মুছুন": "Yes, delete", "না, থাক": "No, keep",
    "ইন্টারনেট সংযোগ পরীক্ষা করুন।": "Check your internet connection.",
    "অনেকবার ভুল চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।": "Too many failed attempts. Try again later.",
    "কাজটি সম্পন্ন হয়নি:": "The action could not be completed:",
    "নতুন ব্লাড ডোনার / জরুরি রক্তের সাবমিশন এসেছে": "New blood donor / urgent blood submission received",
    "নতুন সাপোর্ট রিকোয়েস্ট এসেছে": "New support request received",
    "নতুন লাইব্রেরি সাবমিশন / রিপোর্ট এসেছে": "New library submission / report received",
    "এই ব্রাউজার নোটিফিকেশন সাপোর্ট করে না": "This browser does not support notifications",
    "বাংলাদেশ": "Bangladesh", "ভারত": "India", "টি": ""
  };
  var PHRASES = Object.keys(DICT).sort(function (a, b) { return b.length - a.length; });
  var DIGITS = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };

  function translate(s) {
    var out = s;
    for (var i = 0; i < PHRASES.length; i++) {
      if (out.indexOf(PHRASES[i]) >= 0) out = out.split(PHRASES[i]).join(DICT[PHRASES[i]]);
    }
    return out.replace(/[০-৯]/g, function (d) { return DIGITS[d]; });
  }

  var originals = new WeakMap();   // text node -> original Bangla
  var attrOriginals = new WeakMap(); // element -> {attr: original}
  var ATTRS = ["placeholder", "title", "aria-label"];

  function skipped(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    return !el || el.closest("script,style,textarea,[data-no-i18n]");
  }
  function applyText(node) {
    if (skipped(node)) return;
    if (!originals.has(node)) {
      if (!/[\u0980-\u09FF]/.test(node.data)) return;
      originals.set(node, node.data);
    }
    var orig = originals.get(node);
    var want = lang === "en" ? translate(orig) : orig;
    if (node.data !== want) node.data = want;
  }
  function applyAttrs(el) {
    if (skipped(el)) return;
    var saved = attrOriginals.get(el) || {};
    ATTRS.forEach(function (a) {
      var v = el.getAttribute && el.getAttribute(a);
      if (v == null) return;
      if (!(a in saved)) {
        if (!/[\u0980-\u09FF]/.test(v)) return;
        saved[a] = v;
      }
      var want = lang === "en" ? translate(saved[a]) : saved[a];
      if (v !== want) el.setAttribute(a, want);
    });
    attrOriginals.set(el, saved);
  }
  function applyTree(scope) {
    if (!scope) return;
    if (scope.nodeType === 3) { applyText(scope); return; }
    if (scope.nodeType !== 1 && scope.nodeType !== 9) return;
    if (scope.nodeType === 1) applyAttrs(scope);
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var n, nodes = [];
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(applyText);
    if (scope.querySelectorAll) scope.querySelectorAll("[placeholder],[title],[aria-label]").forEach(applyAttrs);
  }

  var observer = null;
  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(function (muts) {
      observer.disconnect();
      muts.forEach(function (m) {
        if (m.type === "characterData") {
          /* page code wrote fresh Bangla: treat it as the new original */
          if (/[\u0980-\u09FF]/.test(m.target.data) && m.target.data !== translate(originals.get(m.target) || "")) {
            originals.set(m.target, m.target.data);
          }
          applyText(m.target);
        } else {
          m.addedNodes.forEach(applyTree);
          if (m.type === "attributes") applyAttrs(m.target);
        }
      });
      observe();
    });
    observe();
  }
  function observe() {
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS
    });
  }

  function applyTheme(t, save) {
    theme = t === "dark" ? "dark" : "light";
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (save) store("adminTheme", theme);
    document.dispatchEvent(new CustomEvent("dcu-admin-theme", { detail: theme }));
  }
  function applyLang(l, save) {
    lang = l === "en" ? "en" : "bn";
    root.lang = lang;
    root.dataset.lang = lang;
    if (save) { store("adminLang", lang); store("dcu-lang", lang); }
    if (document.body) applyTree(document);
    document.dispatchEvent(new CustomEvent("dcu-admin-lang", { detail: lang }));
  }

  window.DCUAdminSync = {
    get theme() { return theme; },
    get lang() { return lang; },
    setTheme: function (t) { applyTheme(t, true); },
    setLang: function (l) { applyLang(l, true); },
    toggleTheme: function () { applyTheme(theme === "dark" ? "light" : "dark", true); return theme; },
    toggleLang: function () { applyLang(lang === "en" ? "bn" : "en", true); return lang; }
  };

  applyTheme(theme, false);
  root.lang = lang; root.dataset.lang = lang;

  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.type === "dcu-theme") applyTheme(e.data.theme, true);
    if (e.data.type === "dcu-lang") applyLang(e.data.lang, true);
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "adminTheme" && e.newValue) applyTheme(e.newValue, false);
    if ((e.key === "adminLang" || e.key === "dcu-lang") && e.newValue) applyLang(e.newValue, false);
  });

  function init() {
    applyLang(lang, false);
    startObserver();
    if (window.parent !== window) {
      try { window.parent.postMessage({ type: "dcu-admin-sync-request" }, location.origin); } catch (e) {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
