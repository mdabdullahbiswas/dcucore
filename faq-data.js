/* faq-data.js
 * Single source for every question and answer on the site.
 * Used by /faq, the home page teaser and the per-page FAQ boxes.
 *
 * Shape of one item:
 *   id     short slug, used in the URL (#id) so one question can be shared
 *   cat    category key (see DCU_FAQ.cats)
 *   pages  which feature pages show this question in their own box
 *          (cover | cv | tools | blood | library | jobs | events | support)
 *   top    true = shown in the short list on the home page (6 items)
 *   q, a   { bn, en }  question and answer. In answers, "\n" starts a new line.
 *   link   optional { href, bn, en } button shown under the answer
 *
 * Facts that depend on a decision by the site owner:
 *   - approval usually takes 1-2 days
 *   - donations are mostly spent on improving the website
 *   - blood donation gap: 3 months
 */
(function (w) {
  "use strict";

  var cats = [
    { id: "start",   bn: "শুরু করুন",        en: "Getting started" },
    { id: "privacy", bn: "গোপনীয়তা",        en: "Privacy & safety" },
    { id: "cover",   bn: "কভার পেজ",        en: "Cover pages" },
    { id: "cv",      bn: "সিভি স্টুডিও",     en: "CV Studio" },
    { id: "tools",   bn: "অন্যান্য টুলস",     en: "Other tools" },
    { id: "blood",   bn: "রক্তদান",          en: "Blood donors" },
    { id: "library", bn: "লাইব্রেরি",        en: "Library" },
    { id: "jobs",    bn: "জব ও টিউশন",      en: "Jobs & tuition" },
    { id: "events",  bn: "ইভেন্ট",           en: "Events" },
    { id: "support", bn: "সাহায্য ও যোগাযোগ", en: "Support & contact" }
  ];

  var items = [

    /* ---------- শুরু করুন ---------- */
    { id: "what-is", cat: "start", pages: [], top: true,
      q: { bn: "DCUCore কী? কারা ব্যবহার করতে পারবে?", en: "What is DCUCore? Who can use it?" },
      a: { bn: "DCUCore ঢাকা সেন্ট্রাল ইউনিভার্সিটির (DCU) শিক্ষার্থীদের জন্য বানানো একটি ডিজিটাল টুলকিট। এখানে কভার পেজ, সিভি, ক্লাস রুটিন, CGPA ক্যালকুলেটর, রক্তদাতা খোঁজা, লাইব্রেরি, জব ও টিউশন এবং ইভেন্ট একসাথে পাবেন।\nযেকেউ সাইটটি ব্যবহার করতে পারেন। ডিসিইউর শিক্ষার্থীদের জন্য এটি বিশেষভাবে সাজানো।",
           en: "DCUCore is a digital toolkit made for students of Dhaka Central University (DCU). It brings together cover pages, CV, class routine, a CGPA calculator, a blood donor directory, a library, jobs and tuition, and events.\nAnyone can use the site, but it is designed with DCU students in mind." } },

    { id: "official", cat: "start", pages: [], top: false,
      q: { bn: "এটা কি DCU-র সরকারি বা অফিসিয়াল ওয়েবসাইট?", en: "Is this the official DCU website?" },
      a: { bn: "না। এটি শিক্ষার্থীদের নিজেদের উদ্যোগ। কোনো সরকারি বা প্রাতিষ্ঠানিক ওয়েবসাইট নয়, আর কোনো প্রতিষ্ঠান একে অনুমোদনও করেনি।\nভর্তি, রেজাল্ট বা সরকারি নির্দেশনার জন্য সবসময় বিশ্ববিদ্যালয়ের নিজস্ব সূত্র দেখুন।",
           en: "No. It is an independent project run by students. It is not a government or institutional website and is not endorsed by any institution.\nFor admissions, results or official notices, always check the university's own sources." } },

    { id: "free", cat: "start", pages: [], top: true,
      q: { bn: "সবকিছু কি সত্যিই বিনামূল্যে? কোনো লুকানো খরচ আছে?", en: "Is everything really free? Are there hidden costs?" },
      a: { bn: "হ্যাঁ, সব টুল সম্পূর্ণ বিনামূল্যে। কোনো লুকানো খরচ বা সাবস্ক্রিপশন নেই।\nচাইলে আপনি সাহায্য পাতা থেকে স্বেচ্ছায় অনুদান দিতে পারেন। এটা পুরোপুরি ঐচ্ছিক।",
           en: "Yes, every tool is completely free. There are no hidden costs or subscriptions.\nIf you like, you can make a voluntary donation from the Support page. It is entirely optional." },
      link: { href: "/support", bn: "সাহায্য পাতা", en: "Support page" } },

    { id: "login-needed", cat: "start", pages: ["tools"], top: false,
      q: { bn: "কোন টুল লগইন ছাড়াই চলে?", en: "Which tools work without signing in?" },
      a: { bn: "কভার পেজ, সিভি, ক্লাস রুটিন, CGPA ক্যালকুলেটর, PDF টুলকিট এবং বাকি টুলস লগইন ছাড়াই চলে।\nGoogle দিয়ে সাইন ইন লাগে শুধু কমিউনিটির কিছু কাজে: ডোনার হিসেবে নিবন্ধন, ডোনারের নম্বর দেখা, জরুরি রক্তের অনুরোধ, ইভেন্ট বা জব পোস্ট করা এবং রিপোর্ট করা।",
           en: "Cover pages, CV, class routine, the CGPA calculator, the PDF toolkit and the other tools all work without signing in.\nGoogle sign-in is needed only for community actions: registering as a donor, viewing a donor's number, posting an urgent blood request, posting an event or a job, and sending reports." } },

    { id: "devices", cat: "start", pages: [], top: false,
      q: { bn: "মোবাইল ও কম্পিউটার, দুটোতেই কি চলে?", en: "Does it work on both phone and computer?" },
      a: { bn: "হ্যাঁ। সাইটটি মোবাইল, ট্যাবলেট ও কম্পিউটার, সব ডিভাইসেই চলে। কভার পেজ বা সিভির মতো বড় টুলে কাজ করার সময় কম্পিউটার ব্যবহার করলে সুবিধা বেশি।",
           en: "Yes. The site works on phones, tablets and computers. For bigger tools such as cover pages or the CV, a computer is a little more comfortable." } },

    { id: "language-dark", cat: "start", pages: [], top: false,
      q: { bn: "ভাষা বদলাব কীভাবে? ডার্ক মোড কীভাবে চালাব?", en: "How do I change the language or turn on dark mode?" },
      a: { bn: "ওপরের হেডারে \"বাংলা | English\" বোতামে চাপলে ভাষা বদলে যায়। পাশের চাঁদের বোতামে চাপলে ডার্ক মোড চালু ও বন্ধ হয়। আপনার পছন্দ ব্রাউজারে মনে থাকে।",
           en: "Use the \"বাংলা | English\" switch in the header to change language. The moon button next to it turns dark mode on and off. Your choice is remembered in your browser." } },

    { id: "install", cat: "start", pages: [], top: false,
      q: { bn: "ফোনের হোম স্ক্রিনে সাইটটি রাখব কীভাবে?", en: "How do I add the site to my phone's home screen?" },
      a: { bn: "ব্রাউজারের মেনু খুলে \"Add to Home screen\" (বা iPhone-এ Share থেকে \"Add to Home Screen\") বেছে নিন। তখন অ্যাপের মতো একটি আইকন তৈরি হবে।",
           en: "Open your browser menu and choose \"Add to Home screen\" (on iPhone, use Share, then \"Add to Home Screen\"). An app-like icon will appear." } },

    /* ---------- গোপনীয়তা ---------- */
    { id: "data-upload", cat: "privacy", pages: ["cover", "cv", "tools"], top: true,
      q: { bn: "আমার দেওয়া তথ্য কি কোথাও আপলোড হয়?", en: "Is the information I enter uploaded anywhere?" },
      a: { bn: "কভার পেজ, সিভি, রুটিন, CGPA ও PDF টুলের তথ্য আপনার ব্রাউজারেই থাকে। সেগুলো আমাদের সার্ভারে পাঠানো হয় না।\nশুধু কমিউনিটির কাজ (যেমন ডোনার নিবন্ধন, ইভেন্ট বা জব পোস্ট) আপনি নিজে জমা দিলে তবেই সংরক্ষিত হয়।",
           en: "Information you enter in the cover page, CV, routine, CGPA and PDF tools stays in your browser. It is not sent to our servers.\nOnly community actions, such as donor registration, events or job posts, are saved, and only when you submit them yourself." } },

    { id: "lose-work", cat: "privacy", pages: ["cover", "cv", "tools"], top: false,
      q: { bn: "ব্রাউজার বদলালে বা ক্যাশ মুছলে আমার করা কাজ কি হারিয়ে যাবে?", en: "Will I lose my work if I switch browsers or clear the cache?" },
      a: { bn: "হ্যাঁ, হারাতে পারে। আপনার কাজ ওই ব্রাউজারে সংরক্ষিত থাকে। ব্রাউজার বা ডিভাইস বদলালে, বা সাইটের ডেটা মুছলে, সেটি আর পাবেন না।\nগুরুত্বপূর্ণ কাজ শেষ হলে সাথে সাথে PDF বা ছবি হিসেবে ডাউনলোড করে রাখুন।",
           en: "It can be lost. Your work is saved in that browser only. If you switch browser or device, or clear site data, it will be gone.\nWhen you finish something important, download it right away as a PDF or an image." } },

    { id: "why-google", cat: "privacy", pages: ["blood", "jobs", "events"], top: false,
      q: { bn: "Google দিয়ে সাইন ইন কেন লাগে? কী তথ্য রাখা হয়?", en: "Why is Google sign-in needed? What do you store?" },
      a: { bn: "সাইন ইন দিয়ে বোঝা যায় কে কী জমা দিচ্ছে, যাতে ভুয়া বা স্প্যাম কমানো যায়। আমরা কোনো পাসওয়ার্ড রাখি না, সেটি Google-এর কাছেই থাকে।\nআপনার অ্যাকাউন্টের ইমেইল ও ইউজার আইডি আপনার জমা দেওয়া কাজের সাথে যুক্ত থাকে। ডোনার, জব ও ইভেন্টের মতো কাজে এটি যাচাইয়ের জন্য লাগে।",
           en: "Signing in lets us know who submitted what, which helps cut down fakes and spam. We never store your password; that stays with Google.\nYour account email and user ID are linked to what you submit. For donors, jobs and events this is used for verification." } },

    { id: "who-sees-phone", cat: "privacy", pages: ["blood"], top: false,
      q: { bn: "আমার ফোন নম্বর কে দেখতে পারে?", en: "Who can see my phone number?" },
      a: { bn: "ডোনারের নম্বর শুধু সাইন ইন করা ব্যবহারকারীরা দেখতে পান, সবার জন্য খোলা নয়। কেউ আপনার নম্বর দেখলে তার নাম, নম্বর ও এলাকা একটি লগে রাখা হয়। সেই লগ আপনি নিজে দেখতে পারেন।\nজরুরি রক্তের অনুরোধের নম্বরও আলাদা জায়গায় থাকে এবং শুধু সাইন ইন করা ব্যক্তি দেখতে পান।",
           en: "A donor's number is visible only to signed-in users, not to everyone. When someone views your number, their name, phone and area are logged, and you can see that log.\nThe contact number on an urgent blood request is also kept separately and is visible only to signed-in users." } },

    { id: "delete-data", cat: "privacy", pages: ["blood", "jobs", "events"], top: false,
      q: { bn: "আমার তথ্য বা পোস্ট মুছব কীভাবে?", en: "How do I delete my information or posts?" },
      a: { bn: "ডোনার: ডোনার পাতায় নিজের প্রোফাইল থেকে \"তথ্য মুছে ফেলুন\" চাপুন। মুছলে পরে আবার নিবন্ধন করা যায়।\nজব ও ইভেন্ট: নিজের পোস্ট নিজেই মুছতে পারবেন। জব পোস্ট \"আমার পোস্ট\" থেকে।\nরক্তের অনুরোধ: নিজের অনুরোধ মুছতে বা \"রক্ত পাওয়া গেছে\" দিতে পারবেন।",
           en: "Donors: press \"Delete Information\" on your profile in the donor page. You can register again later.\nJobs and events: you can delete your own posts. Job posts are under \"My posts\".\nBlood requests: you can delete your request or mark it \"Blood found\"." } },

    /* ---------- কভার পেজ ---------- */
    { id: "cover-types", cat: "cover", pages: ["cover"], top: false,
      q: { bn: "কোন ধরনের কভার পেজ বানানো যায়?", en: "What kinds of cover pages can I make?" },
      a: { bn: "অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট, প্রেজেন্টেশন, প্রজেক্ট, থিসিস, কুইজ, পরীক্ষা, ঘোষণাপত্র, অনুমোদনপত্র, কৃতজ্ঞতা স্বীকার ও সূচিপত্র। প্রতিটির আলাদা টেমপ্লেট আছে।",
           en: "Assignment, lab report, presentation, project, thesis, quiz, exam, declaration, approval page, acknowledgment and table of contents. Each has its own template." },
      link: { href: "/cover", bn: "কভার পেজ বানান", en: "Create a cover page" } },

    { id: "cover-format", cat: "cover", pages: ["cover"], top: false,
      q: { bn: "কভার পেজ কোন ফরম্যাটে ডাউনলোড করা যায়?", en: "Which formats can I download a cover page in?" },
      a: { bn: "কভার পেজ A4 সাইজের PDF হিসেবে ডাউনলোড করা যায়। এছাড়া ছবি (PNG) হিসেবেও নেওয়া যায়। জমা দেওয়া বা প্রিন্টের জন্য PDF সবচেয়ে ভালো।",
           en: "Cover pages download as an A4 PDF, and can also be saved as an image (PNG). For submitting or printing, PDF is the best choice." } },

    { id: "cover-edit", cat: "cover", pages: ["cover"], top: false,
      q: { bn: "লোগো, নাম, রোল ও কোর্সের তথ্য কীভাবে বদলাব?", en: "How do I change the logo, name, roll and course details?" },
      a: { bn: "কভার পেজ খুলে ফর্মের ঘরগুলোতে নাম, রোল, কোর্সের নাম ও শিক্ষকের নাম লিখুন। পাশের লাইভ প্রিভিউতে সাথে সাথে বদল দেখতে পাবেন। লোগো দরকার হলে ছবি আপলোডের বোতাম থেকে নিজের ছবি দিতে পারেন।",
           en: "Open the cover page and fill in your name, roll, course and teacher in the form. The live preview updates as you type. If you need a logo, use the image upload button to add your own." } },

    { id: "cover-print", cat: "cover", pages: ["cover"], top: false,
      q: { bn: "প্রিন্টে লেখা কেটে যাচ্ছে বা ঝাপসা দেখাচ্ছে, কী করব?", en: "The print is cut off or blurry. What should I do?" },
      a: { bn: "প্রিন্ট দেওয়ার সময় কাগজ A4 এবং স্কেল \"100%\" বা \"Actual size\" রাখুন। \"Fit to page\" দিলে কিনারা বদলে যেতে পারে।\nঝাপসা ভাব এড়াতে ছবি নয়, PDF ডাউনলোড করে সেটি থেকে প্রিন্ট করুন। আপলোড করা লোগো যেন বড় ও পরিষ্কার হয়, তা দেখে নিন।",
           en: "When printing, choose A4 paper and set scale to \"100%\" or \"Actual size\". \"Fit to page\" can shift the margins.\nTo avoid blur, print from the PDF rather than an image, and use a large, clear logo." } },

    { id: "cover-bangla", cat: "cover", pages: ["cover"], top: false,
      q: { bn: "কভার পেজে বাংলা লেখা ঠিকভাবে আসে?", en: "Does Bangla text render correctly on the cover page?" },
      a: { bn: "হ্যাঁ। বাংলা ও ইংরেজি দুই ভাষায় লেখা যায়। তবে ডাউনলোড করার আগে প্রিভিউতে একবার ভালো করে দেখে নিন, বিশেষ করে যুক্তাক্ষরগুলো।",
           en: "Yes, you can write in Bangla and English. Before downloading, look through the preview once, especially conjunct letters." } },

    /* ---------- সিভি ---------- */
    { id: "cv-designs", cat: "cv", pages: ["cv"], top: false,
      q: { bn: "সিভি স্টুডিওতে কী কী ডিজাইন আছে?", en: "What designs does CV Studio offer?" },
      a: { bn: "৬টি ডিজাইন আছে, আর প্রতিটির জন্য আলাদা রঙের থিম বেছে নিতে পারবেন। সাধারণ চাকরির আবেদনের জন্য সরল ও পরিষ্কার ডিজাইনই সাধারণত ভালো।",
           en: "There are 6 designs, each with its own colour themes. For most job applications, a simple and clean design usually works best." },
      link: { href: "/cv", bn: "সিভি বানান", en: "Build a CV" } },

    { id: "cv-photo-save", cat: "cv", pages: ["cv"], top: false,
      q: { bn: "সিভিতে ছবি দেব কীভাবে? পরে আবার এডিট করা যায়?", en: "How do I add a photo? Can I edit the CV later?" },
      a: { bn: "ছবি আপলোডের বোতাম থেকে নিজের ছবি যোগ করুন। আপনার তথ্য ওই ব্রাউজারে সংরক্ষিত থাকে, তাই একই ব্রাউজারে ফিরে এসে আবার এডিট করতে পারবেন।\nব্রাউজার বদলালে তথ্য পাওয়া যাবে না, তাই কাজ শেষে PDF ডাউনলোড করে রাখুন।",
           en: "Add your photo with the upload button. Your details are saved in that browser, so you can come back in the same browser and edit again.\nThey will not be there if you switch browsers, so download the PDF when you are done." } },

    { id: "cv-download", cat: "cv", pages: ["cv"], top: false,
      q: { bn: "সিভি কোন ফরম্যাটে ডাউনলোড হয়?", en: "What format does the CV download in?" },
      a: { bn: "\"Download PDF\" বোতামে চাপলে সিভি PDF ফাইল হিসেবে ডাউনলোড হয়। চাকরির আবেদনে সাধারণত PDF-ই পাঠানো ভালো।",
           en: "The \"Download PDF\" button saves your CV as a PDF file. PDF is usually the best format to send with applications." } },

    { id: "cv-tips", cat: "cv", pages: ["cv"], top: false,
      q: { bn: "একটি ভালো সিভির জন্য কয়েকটি টিপস কী?", en: "What are a few tips for a good CV?" },
      a: { bn: "১. এক পাতায় রাখার চেষ্টা করুন। ২. সবচেয়ে জরুরি তথ্য (শিক্ষা, অভিজ্ঞতা, দক্ষতা) ওপরে রাখুন। ৩. প্রতিটি অভিজ্ঞতার সাথে কী অর্জন করেছেন তা লিখুন। ৪. বানান ও তারিখ দুবার মিলিয়ে দেখুন। ৫. যোগাযোগের ইমেইল যেন ভদ্র ও পেশাদার দেখায়।",
           en: "1. Try to keep it to one page. 2. Put the most important things (education, experience, skills) first. 3. For each experience, say what you achieved. 4. Double-check spelling and dates. 5. Use a professional-looking email address." } },

    /* ---------- অন্যান্য টুলস ---------- */
    { id: "cgpa-how", cat: "tools", pages: ["tools"], top: true,
      q: { bn: "CGPA ক্যালকুলেটর কীভাবে হিসাব করে?", en: "How does the CGPA calculator work?" },
      a: { bn: "প্রতিটি কোর্সের ক্রেডিট ও গ্রেড দিন। ক্যালকুলেটর গ্রেড পয়েন্ট × ক্রেডিট যোগ করে মোট ক্রেডিট দিয়ে ভাগ করে GPA বের করে।\nমনে রাখবেন, ফলাফল একটি আনুমানিক হিসাব। চূড়ান্ত ফল বিশ্ববিদ্যালয়ের প্রকাশিত রেজাল্টেই নির্ধারিত।",
           en: "Enter each course's credits and grade. The calculator adds grade point × credit for every course and divides by total credits.\nThe result is an estimate. Your official result is the one published by the university." },
      link: { href: "/tools#cgpa", bn: "CGPA ক্যালকুলেটর", en: "CGPA calculator" } },

    { id: "routine-exam-save", cat: "tools", pages: ["tools"], top: false,
      q: { bn: "ক্লাস রুটিন ও পরীক্ষা প্ল্যানার কি সেভ থাকে? প্রিন্ট করব কীভাবে?", en: "Are the class routine and exam planner saved? How do I print them?" },
      a: { bn: "হ্যাঁ, আপনার ব্রাউজারে সংরক্ষিত থাকে। একই ব্রাউজারে ফিরে এলে আগের তথ্য পাবেন। প্রিন্ট বা সেভ করতে টুলের প্রিন্ট বোতাম ব্যবহার করুন।\nব্রাউজার বদলালে বা ডেটা মুছলে তথ্য পাওয়া যাবে না।",
           en: "Yes, they are saved in your browser. Come back in the same browser and your data will be there. Use the tool's print button to print or save.\nIf you switch browsers or clear data, it will not be there." } },

    { id: "pdf-toolkit", cat: "tools", pages: ["tools"], top: false,
      q: { bn: "PDF টুলকিটে কী কী করা যায়? আমার ফাইল কি আপলোড হয়?", en: "What can the PDF toolkit do? Are my files uploaded?" },
      a: { bn: "PDF মার্জ করা, পাতা আলাদা করা, পাতা মোছা, ঘোরানো এবং ছবি থেকে PDF বানানো যায়।\nফাইল আপনার ব্রাউজারেই প্রসেস হয়, কোথাও আপলোড হয় না। বড় ফাইলে ধীর লাগতে পারে।",
           en: "You can merge PDFs, split pages, delete pages, rotate them, and turn images into a PDF.\nFiles are processed in your browser and are not uploaded anywhere. Very large files may be slow." },
      link: { href: "/tools#pdf", bn: "PDF টুলকিট", en: "PDF toolkit" } },

    { id: "share-frame", cat: "tools", pages: ["tools"], top: false,
      q: { bn: "শেয়ার কার্ড ও প্রোফাইল ফ্রেম কীভাবে বানাব?", en: "How do I make a share card or a profile frame?" },
      a: { bn: "টুলস পাতায় \"শেয়ার কার্ড\" বা \"প্রোফাইল ফ্রেম\" খুলুন। ছবি ও লেখা দিন, ডিজাইন বেছে নিন, তারপর ছবি হিসেবে ডাউনলোড করুন। সামাজিক মাধ্যমে সরাসরি শেয়ার করা যায়।",
           en: "Open \"Share Card\" or \"Profile Frame\" in Tools. Add your photo and text, pick a design, then download it as an image. It is ready to share on social media." },
      link: { href: "/tools#card", bn: "শেয়ার কার্ড", en: "Share card" } },

    { id: "results", cat: "tools", pages: ["tools"], top: false,
      q: { bn: "\"রেজাল্ট\" টুলে কী পাব?", en: "What does the \"Results\" tool do?" },
      a: { bn: "এটি রেজাল্ট পোর্টালে যাওয়ার একটি দ্রুত লিংক। রেজাল্ট DCUCore-এ নয়, বিশ্ববিদ্যালয়ের নিজস্ব পোর্টালে দেখানো হয়।",
           en: "It is a quick link to the results portal. Results are shown on the university's own portal, not on DCUCore." } },

    /* ---------- রক্তদান ---------- */
    { id: "donor-register", cat: "blood", pages: ["blood"], top: true,
      q: { bn: "ডোনার হিসেবে নিবন্ধন করব কীভাবে? অনুমোদনে কত সময় লাগে?", en: "How do I register as a donor? How long does approval take?" },
      a: { bn: "Google দিয়ে সাইন ইন করুন, তারপর নাম, রক্তের গ্রুপ, এলাকা ও মোবাইল নম্বর দিয়ে ফর্ম জমা দিন। অ্যাডমিন দেখে অনুমোদন দিলে আপনার নাম ডিরেক্টরিতে আসবে।\nঅনুমোদনে সাধারণত ১-২ দিন লাগে।",
           en: "Sign in with Google, then submit the form with your name, blood group, area and mobile number. Once an admin approves it, your name appears in the directory.\nApproval usually takes 1-2 days." },
      link: { href: "/blood", bn: "ডোনার ডিরেক্টরি", en: "Donor directory" } },

    { id: "donor-phone-once", cat: "blood", pages: ["blood"], top: false,
      q: { bn: "এক নম্বরে বা এক অ্যাকাউন্টে কি একাধিকবার নিবন্ধন করা যায়?", en: "Can I register more than once with one number or account?" },
      a: { bn: "না। একটি Google অ্যাকাউন্টে একটি নিবন্ধন এবং একটি নম্বরে একটি নিবন্ধন করা যায়। এতে ডুপ্লিকেট ও ভুয়া তথ্য ঠেকানো যায়। নম্বর ভুল হলে আগের তথ্য মুছে নতুন করে নিবন্ধন করুন।",
           en: "No. One Google account can have one registration, and one phone number can be used once. This stops duplicates and fake entries. If your number was wrong, delete your profile and register again." } },

    { id: "donation-gap", cat: "blood", pages: ["blood"], top: false,
      q: { bn: "রক্তদানের পর আবার কতদিন পরে রক্ত দেওয়া যায়?", en: "How long should I wait before donating blood again?" },
      a: { bn: "আমাদের হিসাবে সাধারণত ৩ মাস পর আবার রক্ত দেওয়া যায়। প্রোফাইলে সর্বশেষ রক্তদানের তারিখ দিলে ৩ মাস পর থেকে প্রতি ১৫ দিন অন্তর আপনাকে রিমাইন্ডার দেওয়া হয়।\nস্বাস্থ্য নিয়ে সন্দেহ থাকলে রক্তদানের আগে চিকিৎসকের পরামর্শ নিন।",
           en: "As a rule of thumb, you can donate again after about 3 months. If you add your last donation date to your profile, reminders start 3 months later and repeat every 15 days.\nIf you have any health concern, please ask a doctor before donating." } },

    { id: "snooze", cat: "blood", pages: ["blood"], top: false,
      q: { bn: "\"স্নুজ\" ও \"লাস্ট ডোনেশন\" বলতে কী বোঝায়?", en: "What are \"Snooze\" and \"Last donation\"?" },
      a: { bn: "\"লাস্ট ডোনেশন\" হলো আপনার সর্বশেষ রক্তদানের তারিখ। এর ওপর ভিত্তি করে পরের রিমাইন্ডারের সময় ঠিক হয়।\n\"স্নুজ\" দিলে আপনি নির্দিষ্ট তারিখ পর্যন্ত রিমাইন্ডার থামিয়ে রাখতে পারেন, যেমন অসুস্থ থাকলে বা বাইরে গেলে।",
           en: "\"Last donation\" is the date of your most recent donation. The next reminder is calculated from it.\n\"Snooze\" pauses reminders until a date you choose, for example when you are ill or away." } },

    { id: "urgent-request", cat: "blood", pages: ["blood"], top: false,
      q: { bn: "জরুরি রক্তের অনুরোধ পোস্ট করব কীভাবে?", en: "How do I post an urgent blood request?" },
      a: { bn: "Google দিয়ে সাইন ইন করে \"জরুরি অনুরোধ\" ফর্ম পূরণ করুন: রক্তের গ্রুপ, কত ব্যাগ, হাসপাতাল, এলাকা, কবে লাগবে ও যোগাযোগের নম্বর। অনুরোধ সবাই ফিডে দেখতে পাবে, কিন্তু নম্বর শুধু সাইন ইন করা ব্যক্তিরা দেখেন।\nরক্ত পাওয়া গেলে \"রক্ত পাওয়া গেছে\" চেপে অনুরোধ বন্ধ করে দিন।",
           en: "Sign in with Google and fill in the urgent request form: blood group, bags needed, hospital, area, date needed and contact number. Everyone can see the request in the feed, but only signed-in users can see the number.\nWhen you have found blood, press \"Blood found\" to close the request." } },

    { id: "report-fake", cat: "blood", pages: ["blood"], top: false,
      q: { bn: "ভুল নম্বর বা ভুয়া অনুরোধ রিপোর্ট করব কীভাবে?", en: "How do I report a wrong number or a fake request?" },
      a: { bn: "ডোনার বা অনুরোধের কার্ডে \"রিপোর্ট\" বোতাম আছে। কারণ লিখে জমা দিন। শুধু অ্যাডমিন রিপোর্টগুলো দেখেন এবং ব্যবস্থা নেন। একজন একটি অনুরোধ একবারই রিপোর্ট করতে পারেন।",
           en: "Donor and request cards have a \"Report\" button. Add a reason and submit. Only admins see reports and take action. One person can report a given request once." } },

    { id: "blue-tick", cat: "blood", pages: ["blood", "events", "jobs"], top: false,
      q: { bn: "নীল টিক (ভেরিফায়েড) মানে কী?", en: "What does the blue tick (verified) mean?" },
      a: { bn: "নীল টিক অ্যাডমিনের দেওয়া একটি ব্যাজ। এর মানে অ্যাডমিন ওই ব্যক্তি বা প্রোফাইলকে নিজে চেনেন বা যাচাই করেছেন। কেউ নিজে এটি যোগ করতে পারে না।",
           en: "The blue tick is a badge given by an admin. It means the admin has checked or knows that person or profile. Nobody can add it to themselves." } },

    /* ---------- লাইব্রেরি ---------- */
    { id: "lib-what", cat: "library", pages: ["library"], top: false,
      q: { bn: "লাইব্রেরিতে কী ধরনের ফাইল পাওয়া যায়?", en: "What kinds of files are in the library?" },
      a: { bn: "নোট, প্রশ্নপত্র, সমাধান, স্লাইড, বই, সিলেবাস ও ল্যাব ফাইল। কলেজ, বিভাগ, বর্ষ ও কোর্স কোড অনুযায়ী খুঁজে নেওয়া যায়। ফাইলগুলো শিক্ষার্থীরা জমা দেন, তাই সব তথ্য নির্ভুল হওয়ার নিশ্চয়তা নেই।",
           en: "Notes, question papers, solutions, slides, books, syllabi and lab files. You can browse by college, department, year and course code. Files are submitted by students, so accuracy is not guaranteed." },
      link: { href: "/library", bn: "লাইব্রেরি", en: "Library" } },

    { id: "lib-submit", cat: "library", pages: ["library"], top: false,
      q: { bn: "লাইব্রেরিতে ফাইল জমা দেব কীভাবে?", en: "How do I submit a file to the library?" },
      a: { bn: "ফাইলটি আগে Google Drive-এ রেখে শেয়ার সেটিং \"Anyone with the link\" ও \"Viewer\" করুন। তারপর লাইব্রেরির জমা ফর্মে লিংক, কলেজ, বিভাগ, কোর্স ও শিরোনাম দিন।\nজমা দেওয়ার পর অ্যাডমিন দেখে অনুমোদন দিলে ফাইলটি সবার জন্য দেখা যাবে। অনুমোদনে সাধারণত ১-২ দিন লাগে।",
           en: "First put the file on Google Drive and set sharing to \"Anyone with the link\" and \"Viewer\". Then open the library's submit form and add the link, college, department, course and a title.\nOnce an admin approves it, everyone can see it. Approval usually takes 1-2 days." },
      link: { href: "/library-submit", bn: "ফাইল জমা দিন", en: "Submit a file" } },

    { id: "lib-rejected", cat: "library", pages: ["library"], top: false,
      q: { bn: "আমার ফাইল বাতিল হলে কারণ কী হতে পারে?", en: "Why might my file be rejected?" },
      a: { bn: "সাধারণত এই কারণে: লিংক ব্যক্তিগত (কেউ খুলতে পারে না), অন্য কারও কপিরাইটযুক্ত বই বা সামগ্রী, ব্যক্তিগত তথ্য (ফোন নম্বর, পরিচয়পত্র, ছবি) আছে, ভুল কোর্স বা বিভাগ, বা আপত্তিকর ও বিভ্রান্তিকর বিষয়বস্তু।",
           en: "Usually because: the link is private so nobody can open it, the material is someone else's copyrighted book, it contains personal information (phone numbers, ID, photos), the wrong course or department was chosen, or the content is offensive or misleading." },
      link: { href: "/library-rules", bn: "লাইব্রেরির নিয়মাবলি", en: "Library rules" } },

    { id: "lib-duplicate", cat: "library", pages: ["library"], top: false,
      q: { bn: "একই ফাইল দুবার জমা দেওয়া যায় না কেন?", en: "Why can't the same file be submitted twice?" },
      a: { bn: "প্রতিটি Google Drive ফাইলের একটি নিজস্ব আইডি আছে এবং একটি আইডি একবারই জমা নেওয়া যায়। এতে একই ফাইল বারবার তালিকায় আসে না।",
           en: "Every Google Drive file has its own ID, and an ID can be submitted only once. This keeps the same file from appearing repeatedly." } },

    { id: "lib-anonymous", cat: "library", pages: ["library"], top: false,
      q: { bn: "নাম গোপন রেখে ফাইল জমা দিতে পারব?", en: "Can I submit a file without showing my name?" },
      a: { bn: "হ্যাঁ। জমাদাতার নাম ও পরিচয় দেখানো সম্পূর্ণ ঐচ্ছিক। জমা দেওয়ার সময় সংশ্লিষ্ট বাক্সে টিক না দিলে কিছুই প্রকাশ্যে দেখানো হয় না এবং নামও সংরক্ষিত হয় না।",
           en: "Yes. Showing your name and details is entirely optional. If you do not tick the box when submitting, nothing is shown publicly and your name is not saved." } },

    { id: "lib-report", cat: "library", pages: ["library"], top: false,
      q: { bn: "নষ্ট লিংক, ভুল বা কপিরাইট-সংক্রান্ত ফাইল কীভাবে জানাব?", en: "How do I report a broken link, a wrong file or a copyright issue?" },
      a: { bn: "ফাইলটি খুলে \"রিপোর্ট\" বোতামে চাপুন, কারণ বেছে নিন (নষ্ট লিংক, ভুল ফাইল, কপিরাইট ইত্যাদি) এবং ছোট একটি নোট লিখুন। কপিরাইটধারীরা ফিডব্যাক পাতা থেকেও জানাতে পারেন। অ্যাডমিন ফাইলটি লুকাতে বা মুছতে পারেন।\nমূল ফাইল থাকে জমাদাতার Google Drive-এ; এখান থেকে সরালে সেটি মোছা হয় না।",
           en: "Open the file, press \"Report\", choose a reason (broken link, wrong file, copyright and so on) and add a short note. Copyright owners can also write via the feedback page. An admin may hide or delete the file.\nThe original stays in the submitter's Google Drive; removing it here does not delete it there." },
      link: { href: "/library-rules", bn: "নিয়মাবলি ও অপসারণ অনুরোধ", en: "Rules and removal requests" } },

    /* ---------- জব ও টিউশন ---------- */
    { id: "jobs-what", cat: "jobs", pages: ["jobs"], top: false,
      q: { bn: "জব ও টিউশনে কী কী পোস্ট করা যায়?", en: "What can I post in Jobs & Tuition?" },
      a: { bn: "চারটি ধরন: টিউশন চাই (অভিভাবকদের জন্য), টিউটর প্রোফাইল (শিক্ষার্থীদের জন্য), পার্টটাইম কাজ এবং ফ্রিল্যান্স কাজ।",
           en: "Four types: tuition wanted (for guardians), tutor profile (for students), part-time work and freelance work." },
      link: { href: "/jobs", bn: "জব ও টিউশন", en: "Jobs & Tuition" } },

    { id: "jobs-rules-limit", cat: "jobs", pages: ["jobs"], top: false,
      q: { bn: "পোস্টের আগে ইমেইল যাচাই কেন লাগে? দিনে ২টির সীমা কেন?", en: "Why is a verified email needed, and why only 2 posts a day?" },
      a: { bn: "Google দিয়ে সাইন ইন ও যাচাই করা ইমেইল থাকলে ভুয়া পোস্ট কমে। আর স্প্যাম ঠেকাতে একজন দিনে সর্বোচ্চ ২টি পোস্ট করতে পারেন। পরের দিন আবার সীমা নতুন হয়।",
           en: "Signing in with a verified Google email cuts down fake posts, and the limit of 2 posts a day prevents spam. The limit resets the next day." } },

    { id: "jobs-approval", cat: "jobs", pages: ["jobs"], top: false,
      q: { bn: "পোস্ট করার পর কখন সবাই দেখতে পাবে? পোস্ট কতদিন থাকে?", en: "When will my post be visible, and how long does it last?" },
      a: { bn: "নতুন পোস্ট প্রথমে অনুমোদনের অপেক্ষায় থাকে। অ্যাডমিন দেখে অনুমোদন দিলে সবাই দেখতে পায়। এতে সাধারণত ১-২ দিন লাগে।\nঅনুমোদনের পর ৩০ দিন পোস্ট চালু থাকে। \"আমার পোস্ট\" থেকে মেয়াদ বাড়ানো, বন্ধ করা বা \"পূরণ হয়েছে\" চিহ্নিত করা যায়।",
           en: "A new post first waits for approval. Once an admin approves it, everyone can see it. This usually takes 1-2 days.\nAfter approval a post stays live for 30 days. From \"My posts\" you can renew it, close it or mark it as filled." } },

    { id: "jobs-edit", cat: "jobs", pages: ["jobs"], top: false,
      q: { bn: "পোস্টের লেখা বদলাতে চাইলে কী করব?", en: "How do I change the text of my post?" },
      a: { bn: "জমা দেওয়ার পর লেখা সরাসরি বদলানো যায় না। পুরনো পোস্ট মুছে নতুন করে পোস্ট করতে হবে, যাতে নতুন লেখাটিও অ্যাডমিনের দেখা হয়। শুধু বন্ধ করা, \"পূরণ হয়েছে\" চিহ্নিত করা বা মেয়াদ বাড়ানো সরাসরি করা যায়।",
           en: "Post text cannot be edited after submission. Delete the old post and make a new one, so that the new text is also reviewed by an admin. Closing, marking as filled or renewing can be done directly." } },

    { id: "jobs-scam", cat: "jobs", pages: ["jobs"], top: true,
      q: { bn: "কেউ অগ্রিম টাকা চাইলে কী করব? প্রতারণা এড়াব কীভাবে?", en: "What if someone asks for advance money? How do I avoid scams?" },
      a: { bn: "কখনো অগ্রিম টাকা (রেজিস্ট্রেশন, ফি, ডিপোজিট) দেবেন না। ব্যাংক বা বিকাশ/নগদের পিন, OTP বা পাসওয়ার্ড কাউকে বলবেন না।\nপ্রথম দেখা কোনো পাবলিক জায়গায় করুন এবং কাউকে জানিয়ে যান। পোস্টের নিচে \"রিপোর্ট\" বোতামে চেপে জানিয়ে দিন।\nমনে রাখবেন, \"অনুমোদিত\" মানে অ্যাডমিন শুধু পোস্টের লেখা দেখেছেন, পোস্টদাতার পরিচয় যাচাই করা হয়নি।",
           en: "Never pay advance money (registration, fee, deposit). Never share bank, bKash or Nagad PINs, OTPs or passwords.\nMeet in a public place first and tell someone where you are going. Use the \"Report\" button on the post.\nRemember: \"Approved\" only means an admin read the post's text. The poster's identity has not been verified." },
      link: { href: "/jobs-rules", bn: "নিয়মাবলি ও সতর্কতা", en: "Rules and warnings" } },

    { id: "jobs-contact", cat: "jobs", pages: ["jobs"], top: false,
      q: { bn: "পোস্টদাতার ফোন নম্বর কে দেখতে পায়?", en: "Who can see the poster's phone number?" },
      a: { bn: "যোগাযোগের নম্বর পোস্টের লেখায় না দিয়ে আলাদা ঘরে দিতে হয়। সেটি শুধু সাইন ইন করা ব্যবহারকারীরা, আর শুধু প্রকাশিত (অনুমোদিত) পোস্টে দেখতে পান।",
           en: "The contact number goes in a separate field, not in the post text. Only signed-in users can see it, and only on published (approved) posts." } },

    /* ---------- ইভেন্ট ---------- */
    { id: "event-post", cat: "events", pages: ["events"], top: false,
      q: { bn: "ইভেন্ট জমা দেব কীভাবে? অনুমোদন কীভাবে হয়?", en: "How do I submit an event? How is it approved?" },
      a: { bn: "Google দিয়ে সাইন ইন করুন (ইমেইল যাচাই করা থাকতে হবে) এবং ইভেন্টের শিরোনাম, তারিখ, স্থান, আয়োজক ও বিবরণ দিয়ে জমা দিন। অ্যাডমিন দেখে অনুমোদন দিলে ইভেন্টটি সবার জন্য দেখা যায়। এতে সাধারণত ১-২ দিন লাগে।\nঅ্যাডমিনের বিশ্বস্ত তালিকায় থাকা আয়োজকদের ইভেন্ট সরাসরি প্রকাশিত হতে পারে।",
           en: "Sign in with Google (your email must be verified) and submit the title, date, venue, organizer and details. Once an admin approves it, everyone can see it. This usually takes 1-2 days.\nOrganizers on the admin's trusted list may have events published directly." },
      link: { href: "/events", bn: "ইভেন্ট", en: "Events" } },

    { id: "event-badge", cat: "events", pages: ["events"], top: false,
      q: { bn: "আয়োজকের পাশে ভেরিফায়েড ব্যাজ কী?", en: "What is the verified badge next to an organizer?" },
      a: { bn: "ব্যাজ মানে অ্যাডমিন ওই আয়োজককে চেনেন বা যাচাই করেছেন। এটি আয়োজক নিজে বসাতে পারেন না।",
           en: "The badge means an admin knows or has verified that organizer. Organizers cannot add it themselves." } },

    { id: "event-edit", cat: "events", pages: ["events"], top: false,
      q: { bn: "জমা দেওয়া ইভেন্ট পরে বদলাতে বা মুছতে পারব?", en: "Can I edit or delete my event later?" },
      a: { bn: "হ্যাঁ। নিজের ইভেন্টের শিরোনাম, সময়, স্থান, বিবরণ ও পোস্টার বদলাতে এবং ইভেন্ট মুছতে পারবেন। তবে বদলানোর পর ইভেন্টটি আবার অনুমোদনের অপেক্ষায় যেতে পারে।",
           en: "Yes. You can change your event's title, time, venue, details and poster, or delete it. After a change it may go back to waiting for approval." } },

    { id: "event-report", cat: "events", pages: ["events"], top: false,
      q: { bn: "ভুল বা ভুয়া ইভেন্ট কীভাবে জানাব?", en: "How do I report a wrong or fake event?" },
      a: { bn: "ইভেন্টের \"রিপোর্ট\" বোতামে চাপুন, কারণ বেছে নিন (ভুল তারিখ, ভুল স্থান, ভুয়া, আপত্তিকর বা অন্য) এবং ছোট একটি নোট লিখুন। রিপোর্ট জমা দিতে সাইন ইন লাগে না। শুধু অ্যাডমিন এটি দেখেন।",
           en: "Press \"Report\" on the event, choose a reason (wrong date, wrong venue, fake, abusive or other) and add a short note. No sign-in is needed to report. Only admins see it." } },

    /* ---------- সাহায্য ও যোগাযোগ ---------- */
    { id: "donate-why", cat: "support", pages: ["support"], top: false,
      q: { bn: "অনুদান কি বাধ্যতামূলক? টাকা কীসে খরচ হয়?", en: "Is donating compulsory? What is the money used for?" },
      a: { bn: "একেবারেই না। সব টুল বিনামূল্যে ব্যবহার করা যায়। অনুদান পুরোপুরি ঐচ্ছিক।\nঅনুদানের অধিকাংশ সময় ওয়েবসাইটের উন্নয়নে ব্যয় হয়।",
           en: "Not at all. Every tool is free to use. Donations are completely optional.\nMost donations are spent on improving the website." },
      link: { href: "/support", bn: "সাহায্য পাতা", en: "Support page" } },

    { id: "donate-how", cat: "support", pages: ["support"], top: false,
      q: { bn: "bKash, Nagad বা Rocket-এ পাঠানোর পর কী করব? TrxID কেন লাগে?", en: "What do I do after sending via bKash, Nagad or Rocket? Why is the TrxID needed?" },
      a: { bn: "তিনটি ধাপ: ১. পাতায় দেখানো নম্বরে Send Money করুন। ২. ফর্মে নাম, অঙ্ক, মাধ্যম ও TrxID লিখে জমা দিন। ৩. জমার পর যে ট্র্যাকিং কোড পাবেন, সেটি সংরক্ষণ করুন।\nTrxID দিয়ে আমরা টাকা সত্যিই এসেছে কি না মেলাই। এটি শুধু অ্যাডমিন দেখতে পান, কখনো প্রকাশ্যে দেখানো হয় না। একই TrxID দুবার জমা দেওয়া যায় না।\nঅনুদান গ্রহণ সাময়িকভাবে বন্ধ থাকলে পাতায় সেটি লেখা থাকে।",
           en: "Three steps: 1. Send Money to the number shown on the page. 2. Submit the form with your name, amount, method and TrxID. 3. Save the tracking code you receive after submitting.\nWe use the TrxID to confirm the money actually arrived. Only admins can see it and it is never shown publicly. The same TrxID cannot be submitted twice.\nIf donations are paused, the page says so." } },

    { id: "donate-status", cat: "support", pages: ["support"], top: false,
      q: { bn: "আমার অনুদানের অবস্থা কীভাবে দেখব? লিডারবোর্ডে নাম না দিলে হবে?", en: "How do I check my donation? Can I stay off the leaderboard?" },
      a: { bn: "সাহায্য পাতায় \"অনুরোধের অবস্থা দেখুন\" অংশে ট্র্যাকিং কোড লিখুন। অনুমোদনের পর এখানে দেখাবে। যাচাই করতে সাধারণত ১-২ দিন লাগে।\nফর্মে \"নাম গোপন রাখুন\" টিক দিলে লিডারবোর্ডে আপনি \"অজ্ঞাত\" হিসেবে দেখাবেন।",
           en: "On the Support page, enter your tracking code under \"Check request status\". After approval it shows here. Checking usually takes 1-2 days.\nTick \"Stay anonymous\" in the form and the leaderboard will show you as \"Anonymous\"." } },

    { id: "feedback-contact", cat: "support", pages: [], top: false,
      q: { bn: "সমস্যা, পরামর্শ বা নতুন টুলের আইডিয়া কোথায় জানাব?", en: "Where can I report a problem or suggest a new tool?" },
      a: { bn: "ফিডব্যাক পাতায় জানান। সব মতামত আমরা পড়ি। কোনো ফাইল বা পোস্ট সরানোর অনুরোধ করতে চাইলেও এখান থেকে করতে পারেন।",
           en: "Please use the Feedback page. We read every message. You can also use it to ask for a file or post to be removed." },
      link: { href: "/feedback", bn: "ফিডব্যাক দিন", en: "Give feedback" } },

    { id: "who-built", cat: "support", pages: ["support"], top: false,
      q: { bn: "সাইটটি কে বানিয়েছেন? ডেভেলপারের সাথে যোগাযোগ করব কীভাবে?", en: "Who built the site? How can I contact the developer?" },
      a: { bn: "সাইটটি ডেভেলপ করেছেন মো. আব্দুল্লাহ বিশ্বাস। তাঁর সম্পর্কে ও যোগাযোগের উপায় \"আমাদের সম্পর্কে\" পাতায় আছে।",
           en: "The site was developed by Md Abdullah Biswas. His details and ways to get in touch are on the About page." },
      link: { href: "/about", bn: "আমাদের সম্পর্কে", en: "About" } }
  ];

  items.push({id:"all-tools",cat:"start",pages:[],top:false,q:{bn:"সব টুল কোথায় পাবো?",en:"Where can I find all the tools?"},a:{bn:"হোমপেজের টুলস সেকশনে এবং উপরের টুলস, ক্যাম্পাস ও আরও মেনুতে সব টুল পাবেন। কভার পেজ স্টুডিও, ডোনার ডিরেক্টরি, লাইব্রেরি, ক্যালেন্ডার, রেজাল্ট, বাস ভাড়া ও রুট এবং পরীক্ষার রুটিনও মেনু থেকে খোলা যায়।",en:"Use the Tools section on the home page and the Tools, Campus and More menus at the top. Cover Page Studio, Donor Directory, Library, Calendar, Result, Bus Fare & Route and Exam Routine are also available from the menus."},link:{href:"/tools",bn:"সব টুলস",en:"All tools"}},{id:"free-tools",cat:"start",pages:[],top:false,q:{bn:"DCUCore-এর টুল ব্যবহার করতে টাকা লাগে?",en:"Do DCUCore tools cost money?"},a:{bn:"না, সব টুল ফ্রি ব্যবহার করা যায়। অনুদান সম্পূর্ণ ঐচ্ছিক।",en:"No, every tool is free to use. Donations are completely optional."}},{id:"language-theme",cat:"start",pages:[],top:false,q:{bn:"ভাষা বা থিম কীভাবে বদলাবো?",en:"How do I change the language or theme?"},a:{bn:"পেজের উপরের ভাষা বোতাম দিয়ে বাংলা/English এবং থিম বোতাম দিয়ে লাইট/ডার্ক মোড বদলাতে পারবেন।",en:"Use the language button at the top for Bangla/English and the theme button for light/dark mode."}}); w.DCU_FAQ = {
    cats: cats,
    items: items,
    /* items for one feature page, in file order */
    forPage: function (page) {
      return items.filter(function (i) { return i.pages.indexOf(page) > -1; });
    },
    /* items for the home page teaser */
    top: function () {
      return items.filter(function (i) { return i.top; });
    }
  };
})(window);
