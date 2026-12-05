/* lib-questions.js — বিগত বছরের প্রশ্ন, লাইব্রেরির কোর্স কাঠামোর ভিতরে
 * বিভাগ → বর্ষ → কোর্স (অর্থনীতির মতোই lib-data.js COURSE_ROWS) → এই কোর্সের প্রশ্ন।
 * শুধু বাইরের সূত্রের লিংক; প্রশ্নের লেখা কপি করা হয়নি।
 * সূত্র যাচাই 2026-12-05: Facebook DCU group, DailyResultBD, MMRITBD, NUQB,
 * History World, ReadAim, NUResult, NU Archive, ZanoBD, NU Suggestions.
 * scope: "course" = এই কোর্সেরই, "dept" = বিভাগ+বর্ষের, "all" = সকল বিভাগের বর্ষভিত্তিক। */
(function () {
  "use strict";
  var RES = [
    /* সকল বিভাগ, বর্ষভিত্তিক (প্রতিটি কোর্সে fallback) */
    { scope: "all", dept: "all", year: 1, codes: [], bn: "সকল বিভাগের পুরাতন প্রশ্ন (২১ বিভাগ)", en: "Old questions, all departments (21 depts)", years: "", src: "DailyResultBD", url: "https://www.dailyresultbd.com/2026/11/nu-honours-1st-year-old-question-2026.html" },
    { scope: "all", dept: "all", year: 2, codes: [], bn: "সকল বিভাগের পুরাতন প্রশ্ন (২১ বিভাগ)", en: "Old questions, all departments (21 depts)", years: "", src: "DailyResultBD", url: "https://www.dailyresultbd.com/2026/11/national-university-honours-2nd-year_01722852467.html" },
    { scope: "all", dept: "all", year: 3, codes: [], bn: "সকল বিভাগের বিগত সালের প্রশ্ন (২১ বিভাগ)", en: "Previous year questions, all departments (21 depts)", years: "", src: "DailyResultBD", url: "https://www.dailyresultbd.com/2026/11/blog-post.html" },
    { scope: "all", dept: "all", year: 4, codes: [], bn: "সকল বিভাগের বিগত সালের প্রশ্ন (১৯ বিভাগ)", en: "Previous year questions, all departments (19 depts)", years: "", src: "DailyResultBD", url: "https://www.dailyresultbd.com/2026/11/honours-4th-year-previous-year-question.html" },
    { scope: "all", dept: "all", year: 0, codes: [], bn: "NU Question Bank — সব বিভাগ", en: "NUQB — question bank for all departments", years: "", src: "NUQB", url: "https://sites.google.com/view/nuqb" },
    { scope: "all", dept: "all", year: 1, codes: [], bn: "ঢাকা সেন্ট্রাল ইউনিভার্সিটি বিগত বছরের প্রশ্ন ২০২৪-২৫", en: "DCU previous year questions 2024-25 (Facebook)", years: "2024-25", src: "Facebook DCU Group", url: "https://facebook.com/groups/1211785863525074/permalink/1736914754345513/" },
    /* স্বাধীন বাংলাদেশের অভ্যুদয়ের ইতিহাস (211501) — অনেক বিভাগে common */
    { scope: "course", dept: "all", year: 1, codes: ["211501"], bn: "স্বাধীন বাংলাদেশের অভ্যুদয়ের ইতিহাস — প্রশ্ন ও সাজেশন", en: "History of Bangladesh — questions & suggestion (Facebook)", years: "", src: "Facebook DCU Group", url: "https://facebook.com/groups/1211785863525074/permalink/1913173000053020/" },
    { scope: "course", dept: "all", year: 1, codes: ["211501"], bn: "অনার্স ১ম বর্ষ পরীক্ষার প্রশ্ন (স্বাধীন বাংলাদেশের অভ্যুদয়ের ইতিহাস)", en: "Honours 1st year exam question (Facebook)", years: "2025", src: "Facebook DCU Group", url: "https://facebook.com/groups/1211785863525074/permalink/1920669805970006/" },
    /* অর্থনীতি ১ম বর্ষ */
    { scope: "course", dept: "economics", year: 1, codes: ["212201"], bn: "মৌলিক ব্যষ্টিক অর্থনীতি — বোর্ড প্রশ্ন", en: "Basic Microeconomics — board questions", years: "2016–2021", src: "History World", url: "https://histortworld.blogspot.com/2024/09/blog-post_30.html" },
    { scope: "course", dept: "economics", year: 1, codes: ["212201"], bn: "মৌলিক ব্যষ্টিক অর্থনীতি — বিগত সালের প্রশ্ন", en: "Basic Microeconomics — past questions", years: "", src: "NU Suggestions", url: "https://www.nusuggestions.com/2021/11/honors-first-year-exam-20-department-of_0.html" },
    { scope: "course", dept: "economics", year: 1, codes: ["212203"], bn: "সামষ্টিক অর্থনীতি-১ — প্রশ্নপত্র ২০২৫", en: "Macroeconomics-I — question paper 2025", years: "2025", src: "NU Archive", url: "http://nuarchive.com/questions/honours/1st-year/economics/macroeconomics-i-sc/2025" },
    { scope: "course", dept: "economics", year: 1, codes: ["212203"], bn: "মৌলিক সামষ্টিক অর্থনীতি — সাজেশন ও বিগত প্রশ্ন", en: "Basic Macroeconomics — suggestion & past questions", years: "", src: "ZanoBD", url: "https://www.zanobd.com/212203-basic-macroeconomics-short-suggestions/" },
    /* হিসাববিজ্ঞান */
    { scope: "course", dept: "accounting", year: 3, codes: ["232513"], bn: "আর্থিক ব্যবস্থাপনা — বিগত সালের প্রশ্ন", en: "Financial Management — past questions", years: "2019–2024", src: "MMRITBD", url: "https://www.mmritbd.com/2026/12/financial-management-previous-year-questions-232513.html" },
    { scope: "course", dept: "accounting", year: 3, codes: ["232505"], bn: "উৎপাদন ব্যয় হিসাববিজ্ঞান — বিগত সালের প্রশ্ন", en: "Cost Accounting — past questions", years: "2019–2024", src: "MMRITBD", url: "https://www.mmritbd.com/2026/12/cost-accounting-previous-year-questions-232505.html" },
    { scope: "course", dept: "accounting", year: 3, codes: ["232507"], bn: "ব্যবস্থাপনা হিসাববিজ্ঞান — বিগত সালের প্রশ্ন", en: "Management Accounting — past questions", years: "2019–2024", src: "MMRITBD", url: "https://www.mmritbd.com/2026/12/management-accounting-previous-year-questions-232507.html" },
    { scope: "dept", dept: "accounting", year: 2, codes: [], bn: "হিসাববিজ্ঞান ২য় বর্ষ — সকল বিষয়ের পুরাতন প্রশ্নপত্র", en: "Accounting 2nd year — all subjects old papers", years: "2018–2023", src: "NUResult", url: "https://www.nuresult.top/2025/05/blog-post_18.html" },
    { scope: "course", dept: "accounting", year: 1, codes: ["212501"], bn: "হিসাববিজ্ঞানের নীতিমালা — নমুনা প্রশ্ন", en: "Principles of Accounting — sample questions (Facebook)", years: "2024-25", src: "Facebook", url: "https://www.facebook.com/BBAcoaching/posts/pfbid02uGtD9iCQ7kHGbXCDyTdjZriVe24DDvGd6qQWmw24TBc4oJfUjwzAmgU3J4mxQvuil" },
    /* বাংলা */
    { scope: "course", dept: "bangla", year: 3, codes: ["231011"], bn: "বাংলা গদ্য-১ — বিগত সালের প্রশ্নসহ", en: "Bangla Prose-I with past papers", years: "", src: "MMRITBD", url: "https://www.mmritbd.com/2026/11/bangla-probondho-1-suggestion-231011.html" },
    { scope: "course", dept: "bangla", year: 1, codes: ["211003"], bn: "বাংলা ভাষার ইতিহাস ও ব্যবহারিক বাংলা — প্রশ্ন/সাজেশন", en: "History of Bangla Language & Functional Bangla", years: "", src: "MMRITBD", url: "https://www.mmritbd.com/2026/08/History-of-Bangla-Language-and-Practical-Bangla-Suggestion-2026-PDF.html" },
    /* সমাজকর্ম / সমাজবিজ্ঞান / ইতিহাস */
    { scope: "course", dept: "social-work", year: 1, codes: ["212109"], bn: "অর্থনীতি ও উন্নয়ন — বোর্ড প্রশ্ন", en: "Economics and Development — board questions", years: "2016–2022", src: "History World", url: "https://histortworld.blogspot.com/2024/09/blog-post_81.html" },
    { scope: "course", dept: "sociology", year: 2, codes: ["222209"], bn: "বাংলাদেশের অর্থনীতি — সালভিত্তিক প্রশ্ন", en: "Bangladesh Economy — year-wise questions", years: "2011–2023", src: "ReadAim", url: "https://readaim.com/honours/%e0%a6%85%e0%a6%a8%e0%a6%be%e0%a6%b0%e0%a7%8d%e0%a6%b8-%e0%a6%b8%e0%a6%ae%e0%a6%be%e0%a6%9c%e0%a6%ac%e0%a6%bf%e0%a6%9c%e0%a7%8d%e0%a6%9e%e0%a6%be%e0%a6%a8/%e0%a6%a6%e0%a7%8d%e0%a6%ac%e0%a6%bf%e0%a6%a4%e0%a7%80%e0%a6%af%e0%a6%bc-%e0%a6%ac%e0%a6%b0%e0%a7%8d%e0%a6%b7/%e0%a6%ac%e0%a6%be%e0%a6%82%e0%a6%b2%e0%a6%be%e0%a6%a6%e0%a7%87%e0%a6%b6%e0%a7%87%e0%a6%b0-%e0%a6%85%e0%a6%b0%e0%a7%8d%e0%a6%a5%e0%a6%a8%e0%a7%80%e0%a6%a4%e0%a6%bf/" },
    { scope: "course", dept: "history", year: 2, codes: ["221501"], bn: "দক্ষিণ এশিয়ার ইতিহাস — প্রশ্নব্যাংক ও সমাধান", en: "History of South Asia — question bank & solutions", years: "2011–2019", src: "MMRITBD", url: "https://www.mmritbd.com/2022/12/history-of-south-asia-questions-banks.html" },
    /* বিজ্ঞান */
    { scope: "course", dept: "all", year: 1, codes: ["212807"], bn: "রসায়ন-১ — সাজেশন ও বোর্ড প্রশ্ন", en: "Chemistry-I — suggestion & board questions", years: "", src: "Rakibul Islam Nayon", url: "https://rakibulislamnayon.com/%e0%a6%b0%e0%a6%b8%e0%a6%be%e0%a6%af%e0%a6%bc%e0%a6%a8-%e0%a7%a7-%e0%a6%b8%e0%a6%be%e0%a6%9c%e0%a7%87%e0%a6%b6%e0%a6%a8-%e0%a7%a7/" },
    { scope: "course", dept: "botany", year: 1, codes: ["213001", "213003", "213005"], bn: "উদ্ভিদবিজ্ঞান ১ম বর্ষ প্রশ্ন", en: "Botany 1st year questions (Facebook)", years: "2023", src: "Facebook Botany Suggestion", url: "https://www.facebook.com/groups/botanysuggestion/permalink/1249537579631637/" },
    { scope: "course", dept: "botany", year: 1, codes: ["213001", "213003", "213005"], bn: "উদ্ভিদবিজ্ঞান ১ম বর্ষ প্রশ্ন ২০২৪", en: "Botany 1st year questions 2024 (Facebook)", years: "2024", src: "Facebook Botany Suggestion", url: "https://www.facebook.com/groups/botanysuggestion/permalink/1448409353077791/" },
    /* ইংরেজি */
    { scope: "course", dept: "english", year: 1, codes: ["211101", "211103", "211105", "211107"], bn: "ইংরেজি বিভাগ ১ম বর্ষ ফাইনাল প্রশ্ন", en: "English 1st year final questions (Facebook)", years: "2022-23", src: "Facebook", url: "https://www.facebook.com/biddakunzo.english/posts/pfbid02mPWb6U64RqPx3wMRefeFQa8CTm2hVdHJxDfx8NCv2Mh3upYrAso2Z4xxnoebnAtMl" },
    /* বিবিএ */
    { scope: "course", dept: "management", year: 1, codes: ["212603"], bn: "ব্যবস্থাপনার নীতিমালা — নমুনা প্রশ্ন", en: "Principles of Management — sample questions (Facebook)", years: "2024-25", src: "Facebook", url: "https://www.facebook.com/BBAcoaching/posts/pfbid02uGtD9iCQ7kHGbXCDyTdjZriVe24DDvGd6qQWmw24TBc4oJfUjwzAmgU3J4mxQvuil" },
    { scope: "course", dept: "marketing", year: 1, codes: ["212303"], bn: "মার্কেটিংয়ের নীতিমালা — নমুনা প্রশ্ন", en: "Principles of Marketing — sample questions (Facebook)", years: "2024-25", src: "Facebook", url: "https://www.facebook.com/BBAcoaching/posts/pfbid02uGtD9iCQ7kHGbXCDyTdjZriVe24DDvGd6qQWmw24TBc4oJfUjwzAmgU3J4mxQvuil" },
    { scope: "course", dept: "finance-banking", year: 1, codes: ["212403"], bn: "ফিন্যান্সের নীতিমালা — নমুনা প্রশ্ন", en: "Principles of Finance — sample questions (Facebook)", years: "2024-25", src: "Facebook", url: "https://www.facebook.com/BBAcoaching/posts/pfbid02uGtD9iCQ7kHGbXCDyTdjZriVe24DDvGd6qQWmw24TBc4oJfUjwzAmgU3J4mxQvuil" }
  ];
  var RANK = { course: 0, dept: 1, all: 2 };
  function forCourse(dept, year, code) {
    code = String(code || "").trim();
    var seen = {}, out = [];
    RES.forEach(function (r) {
      var ok = false;
      if (r.scope === "course") ok = (r.dept === dept || r.dept === "all") && r.codes.indexOf(code) > -1;
      else if (r.scope === "dept") ok = r.dept === dept && r.year === year;
      else ok = r.year === year || r.year === 0;
      if (!ok) return;
      var k = r.url + "|" + r.bn;
      if (seen[k]) return;
      seen[k] = 1;
      out.push(r);
    });
    return out.sort(function (a, b) { return RANK[a.scope] - RANK[b.scope]; });
  }
  window.LibQuestions = {
    resources: RES.slice(),
    forCourse: forCourse,
    hasCourse: function (dept, year, code) {
      return forCourse(dept, year, code).some(function (r) { return r.scope === "course"; });
    }
  };
})();
