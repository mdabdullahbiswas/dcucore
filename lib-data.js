/* lib-data.js — DCU Core লাইব্রেরির মূল তালিকা
 *
 * এখানে আছে: ৭ কলেজ, ২৪ বিভাগ, ৪ বর্ষ, কোর্স সাজেশন (কভার পেজ থেকে নেওয়া), ফাইলের ধরন ও পরীক্ষার ধরন।
 * সব নাম বাংলা (bn) ও ইংরেজি (en) দুইভাবে আছে।
 *
 * এই তালিকা হলো "শুরুর মান"। অ্যাডমিন পরে Firestore-এর lib_meta-তে যা যোগ/সম্পাদনা করবেন,
 * LibData.merge(docs) দিয়ে তা এর সঙ্গে মিশে যাবে।
 *
 * lib_meta ডকুমেন্টের গঠন (ধাপ ১০-এ অ্যাডমিন প্যানেল এগুলো লিখবে):
 *   কলেজ   : { type:'college',    slug, bn, en, order?, active? }
 *   বিভাগ  : { type:'department', slug, bn, en, colleges?:[কলেজ-slug…], active? }
 *   কোর্স  : { type:'course',     dept, year, code, en, bn?, opt?, active? }
 *   active:false দিলে ওই আইটেম লুকিয়ে যায় (ডিফল্ট আইটেমও)।
 *
 * slug-এর নিয়ম (Rules-এর সঙ্গে মেলানো): ছোট ইংরেজি অক্ষর, সংখ্যা ও হাইফেন, ২–৪০ অক্ষর।
 *
 * ব্যবহার: <script src="lib-data.js"></script> দিলে window.LibData পাওয়া যাবে।
 */
(function (root) {
  "use strict";

  /* ---------- কলেজ ---------- */
  var COLLEGES = [
    { slug: "dhaka-college",        bn: "ঢাকা কলেজ",                          en: "Dhaka College" },
    { slug: "eden-mohila-college",  bn: "ইডেন মহিলা কলেজ",                    en: "Eden Mohila College" },
    { slug: "titumir-college",      bn: "সরকারি তিতুমীর কলেজ",                en: "Govt. Titumir College" },
    { slug: "bangla-college",       bn: "সরকারি বাঙলা কলেজ",                  en: "Govt. Bangla College" },
    { slug: "badrunnesa-college",   bn: "বেগম বদরুন্নেসা সরকারি মহিলা কলেজ",  en: "Begum Badrunnesa Govt. Mohila College" },
    { slug: "suhrawardy-college",   bn: "সরকারি শহীদ সোহরাওয়ার্দী কলেজ",      en: "Govt. Shaheed Suhrawardy College" },
    { slug: "kabi-nazrul-college",  bn: "কবি নজরুল সরকারি কলেজ",              en: "Kabi Nazrul Govt. College" }
  ];

  /* ---------- বিভাগ ----------
   * colleges ফিল্ড না থাকলে বিভাগটি সব কলেজেই দেখাবে।
   * কোন কলেজে কোন বিভাগ আছে তার অফিশিয়াল তালিকা পেলে এখানে colleges: ["…"] যোগ করুন (বা অ্যাডমিন প্যানেল থেকে)। */
  var DEPARTMENTS = [
    { slug: "bangla",                  bn: "বাংলা",                       en: "Bangla" },
    { slug: "english",                 bn: "ইংরেজি",                      en: "English" },
    { slug: "arabic",                  bn: "আরবি",                        en: "Arabic" },
    { slug: "history",                 bn: "ইতিহাস",                      en: "History" },
    { slug: "philosophy",              bn: "দর্শন",                       en: "Philosophy" },
    { slug: "islamic-history-culture", bn: "ইসলামের ইতিহাস ও সংস্কৃতি",   en: "Islamic History & Culture" },
    { slug: "islamic-studies",         bn: "ইসলামিক স্টাডিজ",             en: "Islamic Studies" },
    { slug: "economics",               bn: "অর্থনীতি",                    en: "Economics" },
    { slug: "political-science",       bn: "রাষ্ট্রবিজ্ঞান",              en: "Political Science" },
    { slug: "sociology",               bn: "সমাজবিজ্ঞান",                 en: "Sociology" },
    { slug: "social-work",             bn: "সমাজকর্ম",                    en: "Social Work" },
    { slug: "mathematics",             bn: "গণিত",                        en: "Mathematics" },
    { slug: "statistics",              bn: "পরিসংখ্যান",                  en: "Statistics" },
    { slug: "physics",                 bn: "পদার্থবিজ্ঞান",                en: "Physics" },
    { slug: "chemistry",               bn: "রসায়ন",                      en: "Chemistry" },
    { slug: "botany",                  bn: "উদ্ভিদবিজ্ঞান",               en: "Botany" },
    { slug: "zoology",                 bn: "প্রাণিবিদ্যা",                 en: "Zoology" },
    { slug: "geography-environment",   bn: "ভূগোল ও পরিবেশ",              en: "Geography & Environment" },
    { slug: "psychology",              bn: "মনোবিজ্ঞান",                  en: "Psychology" },
    { slug: "home-economics",          bn: "গার্হস্থ্য অর্থনীতি",          en: "Home Economics" },
    { slug: "management",              bn: "ব্যবস্থাপনা",                 en: "Management" },
    { slug: "accounting",              bn: "হিসাববিজ্ঞান",                en: "Accounting" },
    { slug: "marketing",               bn: "মার্কেটিং",                   en: "Marketing" },
    { slug: "finance-banking",         bn: "ফিন্যান্স অ্যান্ড ব্যাংকিং",   en: "Finance & Banking" }
  ];

  /* ---------- বর্ষ ---------- */
  var YEARS = [
    { n: 1, bn: "১ম বর্ষ", en: "1st Year" },
    { n: 2, bn: "২য় বর্ষ", en: "2nd Year" },
    { n: 3, bn: "৩য় বর্ষ", en: "3rd Year" },
    { n: 4, bn: "৪র্থ বর্ষ", en: "4th Year" }
  ];

  /* ---------- ফাইলের ধরন (Rules-এর তালিকার সঙ্গে হুবহু মেলে) ---------- */
  var FILE_TYPES = [
    { id: "note",     bn: "নোট",      en: "Notes" },
    { id: "question", bn: "প্রশ্ন",    en: "Question Paper" },
    { id: "solution", bn: "সমাধান",   en: "Solution" },
    { id: "slide",    bn: "স্লাইড",    en: "Slides" },
    { id: "book",     bn: "বই",       en: "Book" },
    { id: "syllabus", bn: "সিলেবাস",  en: "Syllabus" },
    { id: "lab",      bn: "ল্যাব",     en: "Lab / Practical" },
    { id: "other",    bn: "অন্যান্য",  en: "Other" }
  ];

  /* ---------- পরীক্ষার ধরন (Rules-এর তালিকার সঙ্গে হুবহু মেলে) ---------- */
  var EXAM_TYPES = [
    { id: "none",       bn: "প্রযোজ্য নয়",   en: "Not applicable" },
    { id: "quiz",       bn: "কুইজ",          en: "Quiz" },
    { id: "midterm",    bn: "মিডটার্ম",       en: "Midterm" },
    { id: "final",      bn: "ফাইনাল",        en: "Final" },
    { id: "assignment", bn: "অ্যাসাইনমেন্ট",  en: "Assignment" },
    { id: "other",      bn: "অন্যান্য",       en: "Other" }
  ];

  /* ---------- কোর্স সাজেশন ----------
   * সব ২৪ বিভাগেরই ১ম–৪র্থ বর্ষের সাবজেক্ট আছে (এনইউ ২০১৩-১৪ সিলেবাস অনুযায়ী অনার্স পেপার কোড)।
   * ফরম্যাট: [কোড, নাম, বর্ষ, ঐচ্ছিক?]। ঐচ্ছিক/বিকল্প পেপারও তালিকায় রাখা হয়েছে।
   * অ্যাডমিন পরে প্যানেল থেকে যোগ/সম্পাদনা করতে পারবেন। */
  var ENG = ["221109", "English (Compulsory)", 2];
  var POL = ["221909", "Political Organization and Political System of UK and USA", 2];
  var SOC = ["222009", "Sociology of Bangladesh", 2];
  var BSC = ["222115", "Bangladesh Society and Culture", 2];

  var COURSE_ROWS = {
    "bangla": [["211001", "History and Culture of Bangladesh and Bengalees (From Ancients to 2000 AD)", 1], ["211003", "History of Bangla Language and Functional Bangla", 1], ["211005", "Bangla Poetry-1", 1], ["211007", "Bangla Novel-1", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221001", "History of Bengali Literature-1 (Ancients and Medieval)", 2], ["221003", "Poetry of Medieval Age", 2], ["221005", "Bengali Poetry-2", 2], ["221007", "Bengali Drama-1", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["221109", "English (Compulsory)", 2], ["231001", "History of Bangla Literature-II, First Part of Modern Age (1801-1947)", 3], ["231003", "Poetry of Ancient and Medieval Age", 3], ["231005", "Bangla Short Story-I", 3], ["231007", "Theory of Folklore and Bangla Folk Literature", 3], ["231009", "Literary Forms, Literary Principles (Theory Rasa), Ornamentation, Rhythm", 3], ["231011", "Bangla Prose-I", 3], ["231013", "Bangla Comedy and Literature of Traveling", 3], ["231015", "Bangla Novel-2", 3], ["241001", "History of Bangla Literature-3 (Development of Bangladeshi Literature Since 1947 to 2000)", 4], ["241003", "Bangla Novel-3", 4], ["241005", "Western Literary Theories and Methods of Literary Criticism", 4], ["241007", "Bangla Drama-2", 4], ["241009", "Classical Literature (Translated)", 4], ["241011", "Bangla Short-Stories-2", 4], ["241013", "Bangla Poetry-3", 4], ["241015", "Phonetics and Linguistics", 4], ["241017", "Literature on Bangladesh Liberation War", 4], ["241018", "Viva-voce", 4]],
    "english": [["211101", "English Reading Skills", 1], ["211103", "English Writing Skills", 1], ["211105", "Introduction to Poetry", 1], ["211107", "Introduction to Prose: Fiction and Non-Fiction", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221101", "Introduction to Drama", 2], ["221103", "Romantic Poetry", 2], ["221105", "Advanced Reading and Writing", 2], ["221107", "History of English Literature", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["231101", "Elizabethan and Jacobean Drama", 3], ["231103", "16th and 17th Century Poetry", 3], ["231105", "17th and 18th Century Non-Fictional Prose", 3], ["231107", "Restoration and Eighteenth Century Fiction", 3], ["231109", "Restoration and Eighteenth Century Poetry and Drama", 3], ["231111", "Victorian Poetry", 3], ["231113", "Introduction to Literary Criticism (Up to Romantic Period)", 3], ["231115", "Introduction to Linguistics", 3], ["241101", "Nineteenth Century Novel", 4], ["241103", "Twentieth Century Poetry", 4], ["241105", "Modern Drama", 4], ["241107", "Twentieth Century Novel", 4], ["241109", "American Poetry", 4], ["241111", "American Literature: Fiction and Drama", 4], ["241113", "Classics in Translation", 4], ["241115", "Literary Criticism (From Victorian to Modern Age)", 4], ["241117", "Continental Literature", 4], ["241119", "Approaches and Methods of Language Teaching", 4], ["241120", "Viva-voce", 4]],
    "arabic": [["211201", "Al-Qur'an and Al-Hadith", 1], ["211203", "History of Arabic Literature (500-750 AD)", 1], ["211205", "Communicative Arabic-I", 1], ["211207", "Arabic Grammar (Sarf)", 1], ["211209", "Islamic Ideology-I", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221201", "Classical Poetry", 2], ["221203", "Communicative Arabic-2", 2], ["221205", "Arabic Grammar (Nahu)", 2], ["221207", "History of Arabic Literature (750-1258 AD)", 2], ["221209", "Islamic Ideology-2", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["221109", "English (Compulsory)", 2], ["231201", "Classical Prose", 3], ["231203", "Modern Prose", 3], ["231205", "Communicative Arabic-III", 3], ["231207", "History of Arabic Literature (1258-1798 AD)", 3], ["231209", "Ilmul Balagah and Ilmul Arud", 3], ["231211", "History of Islam (570-750 AD)", 3], ["231213", "Arabic Philology and Arabic Literary Criticism (Theoretical)", 3], ["231215", "Muslim Philosophy-I", 3], ["241201", "Modern Poetry", 4], ["241203", "History of Arabic Literature (1789-Till Now)", 4], ["241205", "Arabic Literary Criticism", 4], ["241207", "Modern Prose (Novel and Drama)", 4], ["241209", "Ilmul Kalam", 4], ["241211", "Communicative Arabic-IV", 4], ["241213", "History of Islam (750-1258 AD)", 4], ["241215", "Studies of Arabic in Bengal", 4], ["241217", "Muslim Philosophy-2", 4], ["241218", "Viva-voce", 4]],
    "history": [["211503", "Introduction to History", 1], ["211505", "History of Bengal (From Earliest Times to 1204)", 1], ["211507", "History of South Asia up to 1526", 1], ["211509", "Political and Cultural History of Islam up to 1258", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221501", "History of South Asia, 1526-1757", 2], ["221503", "History of Bengal, 1204-1765", 2], ["221505", "History of Ancient Civilization", 2], ["221507", "History of Medieval Civilization", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["222209", "Bangladesh Economy", 2], ["221109", "English (Compulsory)", 2], ["231501", "History of Bengal, 1765-1905", 3], ["231503", "History of South Asia, 1757-1857", 3], ["231505", "History of West Asia, 1560-1914", 3], ["231507", "History of the United States, 1776-1860", 3], ["231509", "History of England, 1485 to 1945", 3], ["231511", "History of Africa Since Colonial Period", 3], ["231513", "History of Europe, 1453-1815", 3], ["231515", "Far East and South-East Asia in Modern Times", 3], ["241501", "History of South Asia 1857-1947", 4], ["241503", "History of Bengal 1905-1947", 4], ["241505", "Constitutional History of India under British Colonial Rule 1773-1947", 4], ["241507", "West Asia in Modern Times up to 1945", 4], ["241509", "History of Russia and Soviet Union up to 1945", 4], ["241511", "History of United States 1861-1945", 4], ["241513", "History of Europe 1815-1939", 4], ["241515", "Bangladesh: National Culture and Heritage", 4], ["241517", "History of Resistance Movement and Subalterns (Selected Topics)", 4], ["241518", "Viva-voce", 4]],
    "philosophy": [["211701", "Problems of Philosophy", 1], ["211703", "History of Western Philosophy: Ancient and Medieval", 1], ["211705", "General Ethics", 1], ["211707", "Psychology", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221701", "History of Western Philosophy: Modern", 2], ["221703", "Muslim Philosophy", 2], ["221705", "Indian Philosophy: Atheistic School", 2], ["221707", "General Logic", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["221109", "English (Compulsory)", 2], ["231701", "Ancient Philosophical Classics: Plato and Aristotle", 3], ["231703", "Modern Philosophical Classics: Hume and Kant", 3], ["231705", "Symbolic Logic", 3], ["231707", "Moral Philosophy of Immanuel Kant and J.S. Mill", 3], ["231709", "Philosophy of the Bangalees: Ancient and Medieval", 3], ["231711", "Muslim Philosophers", 3], ["231713", "Indian Philosophy: Theistic School", 3], ["231715", "Philosophy of Education", 3], ["241701", "Contemporary Western Philosophy", 4], ["241703", "Marxist Philosophy", 4], ["241705", "Aesthetics", 4], ["241707", "Political Philosophy: Ancient and Medieval", 4], ["241709", "Philosophy of the Bangalees: Modern and Contemporary", 4], ["241711", "Philosophy of Mind", 4], ["241713", "Social Philosophers", 4], ["241715", "Meta Ethics", 4], ["241717", "Philosophy of Religion", 4], ["241718", "Viva-voce", 4]],
    "islamic-history-culture": [["211601", "History of the Muslims (570-750, Prophet Muhammad (sm), Khulafa-i-Rashidun and the Umayyads)", 1], ["211603", "History of the Muslims (750-1258, The Abbasids and the Regional Dynasties)", 1], ["211605", "History of the Muslims in Spain (710-1492)", 1], ["211607", "History of the Muslim Rule in Syria, Egypt and North Africa (Fatimids, Ayyubids and Mamluks)", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221601", "History of the Muslims in India (up to 1526)", 2], ["221603", "History of the Muslims in India (1526-1858)", 2], ["221605", "History of Ancient Bengal (up to 1204)", 2], ["221607", "History of Muslim Rule in Bengal (1204-1757)", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["221109", "English (Compulsory)", 2], ["231601", "History of the Muslims in Persia and Central Asia (13th-18th Century)", 3], ["231603", "History of the Ottomans (up to 1924)", 3], ["231605", "History of Bengal (1757-1947)", 3], ["231607", "History of Modern Europe (Since 1789)", 3], ["231609", "Muslim Minorities in the Contemporary World", 3], ["231611", "History of Muslim Administration (570-1258)", 3], ["231613", "History of World Civilizations", 3], ["231615", "Development of Religious Principles, Institutions, Literature and Science in Islam", 3], ["241601", "Muslim Historiography (Khilafat, Sultanat and Mughal India)", 4], ["241603", "Development of Philosophy and Sects in Islam", 4], ["241605", "Development of Muslim Art and Painting", 4], ["241607", "Development of Muslim Architecture and Archaeology", 4], ["241609", "History of Muslim Administration in India (Sultanat and Mughal)", 4], ["241611", "Economic History of Islam", 4], ["241613", "History of the Muslims of Southeast Asia (up to 1824)", 4], ["241615", "History of the Modern Muslim States", 4], ["241617", "Political History of Bangladesh Since 1971", 4], ["241618", "Viva-voce", 4]],
    "islamic-studies": [["211801", "Quranic Studies", 1], ["211803", "Introduction to Islam", 1], ["211805", "Introduction to Islamic Dawah", 1], ["211807", "Al-Kalam", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221801", "Introductory Knowledge of Quran", 2], ["221803", "Study of Al-Hadith", 2], ["221805", "Al-Sirat al-Nabawiyya", 2], ["221807", "Social System and Family Welfare in Islam", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["221109", "English (Compulsory)", 2], ["231801", "Study of al-Tafsir", 3], ["231803", "Principles and History of Tafsir Literature", 3], ["231805", "Muslim Philosophy and Philosophers", 3], ["231807", "Sufism and some Prominent Sufis and their Contribution", 3], ["231809", "Economic System in Islam", 3], ["231811", "Study of Islamic Law, Personal Law and Law of Inheritance in Islam", 3], ["231813", "Ethics and Values in Islam", 3], ["231815", "History of Muslim World", 3], ["241801", "Sayings of the Holy Prophet (SM.) In the Practical Life", 4], ["241803", "Principles and History of Hadith Literature", 4], ["241805", "Principles and History of Islamic Jurisprudence", 4], ["241807", "Political System in Islam", 4], ["241809", "Study of Major Religions of the World", 4], ["241811", "Banking and Insurance in Islam", 4], ["241813", "Muslims' Contribution to Science & Technology", 4], ["241815", "Islamic Civilization", 4], ["241817", "Human Rights in Islam", 4], ["241818", "Viva-Voce", 4]],
    "economics": [
      /* ১ম বর্ষ */
      ["212201", "Basic Microeconomics", 1],
      ["212203", "Basic Macroeconomics", 1],
      ["212205", "Basic Mathematics", 1],
      ["212207", "Basic Statistics", 1],
      ["211501", "History of the Emergence of Independent Bangladesh", 1],
      ["212009", "Introducing Sociology", 1],
      ["212111", "Introduction to Social Work", 1],
      /* ২য় বর্ষ */
      ["222201", "Intermediate Microeconomics", 2],
      ["222203", "Mathematical Economics", 2],
      ["222205", "Introduction to Business (In English/Bengali)", 2],
      ["222207", "Computer and Information Technology", 2],
      POL, SOC, BSC, ENG,
      /* ৩য় বর্ষ */
      ["232201", "Intermediate Macroeconomics", 3],
      ["232203", "Statistics for Economics", 3],
      ["232205", "Studies on Bangladesh Economy", 3],
      ["232207", "Development Economics", 3],
      ["232209", "International Economics I", 3],
      ["232211", "Public Finance", 3],
      ["232213", "Urban Economics", 3],
      ["232215", "Agricultural and Rural Economics", 3],
      /* ৪র্থ বর্ষ */
      ["242201", "Money, Banking and Finance", 4],
      ["242203", "International Economics-II", 4],
      ["242205", "Research Methodology", 4],
      ["242207", "Industrial Economics", 4],
      ["242209", "Environmental and Resource Economics", 4],
      ["242211", "Population and Health Economics", 4],
      ["242213", "Economic Thought", 4],
      /* ৪র্থ বর্ষ · ঐচ্ছিক (যেকোনো দুটি) */
      ["242215", "Econometrics", 4, true],
      ["242217", "Economic Systems and Development Patterns", 4, true],
      ["242219", "Economics of Planning", 4, true],
      ["242221", "Islamic Economics", 4, true],
      ["242222", "Viva-voce", 4]
    ],
    "political-science": [["211901", "Political Institutions and Organizations", 1], ["211903", "Western Political Thought", 1], ["211905", "Major Foreign Governments: UK, USA & France", 1], ["211907", "Introduction to Public Administration", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["212209", "Principles of Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["221901", "Political and Constitutional Development in British India (1757 to 1947)", 2], ["221903", "Political Economy of Bangladesh", 2], ["221905", "Women in Politics and Development", 2], ["221907", "Oriental Political Thought", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["222209", "Bangladesh Economy", 2], ["221109", "English (Compulsory)", 2], ["231901", "Political and Constitutional Development in Bangladesh (1971 to date)", 3], ["231903", "Fundamentals of International Politics", 3], ["231905", "Government and Politics in South Asia: India, Pakistan, Nepal and SriLanka", 3], ["231907", "Approaches to the Study of Politics", 3], ["231909", "Introduction to Peace and Conflict Studies", 3], ["231911", "Public Administration in Bangladesh", 3], ["231913", "Research Methodology and Statistics", 3], ["231915", "Political Sociology", 3], ["241901", "Political Theories: Changes and Continuities", 4], ["241903", "Local Government and Rural Development in Bangladesh", 4], ["241905", "Introduction to Public Policy", 4], ["241907", "Government and Politics in East Asia: China, Japan and South Korea", 4], ["241909", "Environment and Development", 4], ["241911", "Foreign Relations of Bangladesh", 4], ["241913", "Legislative Process in Bangladesh", 4], ["241915", "Globalization, Regionalism and International Financial Institutions", 4], ["241917", "Modern Political Thought", 4], ["241918", "Viva-voce", 4]],
    "sociology": [["212001", "Introductory Sociology", 1], ["212003", "Social History & World Civilization", 1], ["212005", "Political Sociology", 1], ["212007", "Social Problems", 1], ["211909", "Introduction to Political Theory", 1], ["212209", "Principles of Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222001", "Introductory Anthropology", 2], ["222003", "Classical Social Thought", 2], ["222005", "Social Statistics", 2], ["222007", "Research Methodology", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["222209", "Bangladesh Economy", 2], ["221109", "English (Compulsory)", 2], ["232001", "Classical Sociological Theory", 3], ["232003", "Rural Sociology", 3], ["232005", "Sociology of Religion", 3], ["232007", "Social Inequality", 3], ["232009", "Societies and Communities", 3], ["232011", "Social Structure of Bangladesh", 3], ["232013", "Urban Sociology", 3], ["232015", "Social Psychology", 3], ["242001", "Gender, Society and Development", 4], ["242003", "Sociology of Development", 4], ["242005", "Social Demography", 4], ["242007", "Sociology of Environment", 4], ["242009", "Sociology of Bangladesh", 4], ["242011", "Social Change", 4], ["242013", "Deviance and Crime", 4], ["242015", "Industrial Sociology", 4], ["242017", "Peasant Society", 4], ["242018", "Viva-voce", 4]],
    "social-work": [["212101", "Introduction to Social Work", 1], ["212103", "Bangladesh Studies: History, Culture And Heritage", 1], ["212105", "History and Philosophy of Social Work", 1], ["212107", "Human Psychology and Social Work", 1], ["212109", "Economics and Development", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222101", "Human Biology: Growth and Development", 2], ["222103", "Social Policy and Planning", 2], ["222105", "Social Problems Analysis", 2], ["222107", "Introduction to Anthropology", 2], ["222109", "Computer and Information Technology", 2], ["222111", "Introduction to Sociology", 2], ["222113", "Bangladesh Economy", 2], ["221109", "English (Compulsory)", 2], ["232101", "Social Work Methods: Case work and Group work", 3], ["232103", "Theories in Social Work Practice", 3], ["232105", "Voluntarism and NGOs in Bangladesh", 3], ["232107", "Working with the Poor: Policy and Practice", 3], ["232109", "Project Planning and Management", 3], ["232111", "Population Issues, Policy Planning and Services", 3], ["232113", "Human Rights, Social Justice and Social Work", 3], ["232115", "Crime and Society", 3], ["242101", "Rural and Urban Community Development", 4], ["242103", "Climate Change: Issues and Disaster Management", 4], ["242105", "Human Resource Management", 4], ["242107", "Social Research and Statistics", 4], ["242109", "Social Services in Bangladesh", 4], ["242111", "Social Work and Globalization", 4], ["242113", "Public Health and Social Work", 4], ["242115", "Social Action, Social Legislation and Social Work", 4], ["242117", "Field Work Education", 4], ["242118", "Field Practicum+Viva-voce", 4]],
    "mathematics": [["213701", "Fundamentals of Mathematics", 1], ["213703", "Calculus-I", 1], ["213705", "Linear Algebra", 1], ["213707", "Analytic and Vector Geometry", 1], ["212807", "Chemistry-I", 1], ["212808", "Chemistry-I Practical", 1], ["213607", "Introduction to Statistics", 1], ["213608", "Statistics Practical-I", 1], ["212707", "Physics-I (Mechanics, Properties of Matter, Waves & Optics)", 1], ["212709", "Physics-II (Heat, Thermodynamics and Radiation)", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223701", "Calculus-II", 2], ["223703", "Ordinary Differential Equations", 2], ["223705", "Computer Programming (Fortran)", 2], ["223706", "Math Lab (Practical)", 2], ["222707", "Physics-III (Electricity and Modern Physics)", 2], ["222708", "Physics-IV (Physics Practical)", 2], ["222807", "General Chemistry-II", 2], ["222809", "Environmental Chemistry", 2], ["223609", "Methods of Statistics", 2], ["223610", "Statistics Practical-II", 2], ["221109", "English (Compulsory)", 2], ["233701", "Abstract Algebra", 3], ["233703", "Real Analysis", 3], ["233705", "Numerical Analysis", 3], ["233707", "Complex Analysis", 3], ["233709", "Differential Geometry", 3], ["233711", "Mechanics", 3], ["233713", "Linear Programming", 3], ["233714", "Math Lab (Practical)", 3], ["243701", "Theory of Numbers", 4], ["243703", "Topology & Functional Analysis", 4], ["243705", "Methods of Applied Mathematics", 4], ["243707", "Tensor Analysis", 4], ["243709", "Partial Differential Equations", 4], ["243711", "Hydrodynamics", 4], ["243713", "Discrete Mathematics", 4], ["243715", "Astronomy", 4], ["243717", "Mathematical Modeling in Biology", 4], ["243718", "Math Lab (Practical)", 4], ["243720", "Viva-Voce (Comprehensive)", 4]],
    "statistics": [["213601", "Introductory Statistics", 1], ["213603", "Introductory Probability & Numerical Mathematics", 1], ["213604", "Lab 1: Descriptive Statistics", 1], ["213606", "Lab 2: Numerical Mathematics", 1], ["213709", "Fundamentals of Mathematics", 1], ["213711", "Calculus-I", 1], ["212209", "Principles of Economics", 1], ["212211", "Bangladesh Agricultural Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223601", "Probability Distribution", 2], ["223603", "Sampling Technique", 2], ["223605", "Linear Algebra", 2], ["223606", "Lab-3: Probability Distribution and Sampling Technique", 2], ["223608", "Lab-4: Linear Algebra", 2], ["223707", "Calculus-II", 2], ["223708", "Math Lab (Practical)", 2], ["222211", "Money, Banking and Public Finance", 2], ["222213", "Bangladesh Economy", 2], ["221109", "English (Compulsory)", 2], ["233601", "Sampling Distribution", 3], ["233603", "Statistical Inference", 3], ["233605", "Regression Analysis", 3], ["233607", "Design of Experiments", 3], ["233609", "Applied Statistics", 3], ["233611", "Introduction to Computer and SPSS", 3], ["233612", "Lab 5: Statistical Inference", 3], ["233614", "Lab 6: Regression Analysis", 3], ["233616", "Lab 7: Design of Experiments", 3], ["233618", "Lab 8: Applied Statistics", 3], ["243601", "Multivariate Analysis", 4], ["243603", "Advance Sampling Technique", 4], ["243605", "Demography", 4], ["243607", "Computer Programming (FORTRAN & R)", 4], ["243609", "Stochastic Process", 4], ["243611", "Econometrics", 4], ["243613", "Operational Research and Research Methodology", 4], ["243615", "Epidemiology & Biostatistics", 4], ["243616", "Lab 9: Multivariate Analysis", 4], ["243618", "Lab 10: Advance Sampling Technique", 4], ["243620", "Lab 11: Econometrics", 4], ["243622", "Lab 12: Operational Research & Demography", 4], ["243624", "Lab 13: Epidemiology & Biostatistics", 4], ["243626", "Viva-voce", 4]],
    "physics": [["212701", "Mechanics", 1], ["212703", "Properties of Matter, Waves & Oscillations", 1], ["212705", "Heat, Thermodynamics and Radiation", 1], ["212706", "Physics Practical-I", 1], ["213709", "Fundamentals of Mathematics", 1], ["213711", "Calculus-I", 1], ["212807", "Chemistry-I", 1], ["212808", "Chemistry-I Practical", 1], ["213607", "Introduction to Statistics", 1], ["213608", "Statistics Practical-I", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222701", "Electricity & Magnetism", 2], ["222703", "Geometrical & Physical Optics", 2], ["222705", "Classical Mechanics", 2], ["222706", "Physics Practical-II", 2], ["223707", "Calculus-II", 2], ["223708", "Math Lab (Practical)", 2], ["222807", "General Chemistry-II", 2], ["222809", "Environmental Chemistry", 2], ["223609", "Methods of Statistics", 2], ["223610", "Statistics Practical-II", 2], ["221109", "English (Compulsory)", 2], ["232701", "Atomic & Molecular Physics", 3], ["232703", "Quantum Mechanics-I", 3], ["232705", "Computer Fundamentals and Numerical Analysis", 3], ["232707", "Electronics-I", 3], ["232709", "Nuclear Physics-I", 3], ["232711", "Solid State Physics-I", 3], ["232713", "Mathematical Physics", 3], ["232714", "Physics Practical-III", 3], ["242701", "Nuclear Physics-II", 4], ["242703", "Solid State Physics-II", 4], ["242705", "Quantum Mechanics-II", 4], ["242707", "Electronics-II", 4], ["242709", "Classical Electrodynamics", 4], ["242711", "Statistical Mechanics", 4], ["242713", "Computer Application and Programming", 4], ["242715", "Theory of Relativity and Cosmology", 4], ["242716", "Physics Practical-IV", 4], ["242718", "Viva-Voce", 4]],
    "chemistry": [["212801", "Physical Chemistry-I", 1], ["212803", "Fundamentals of Organic Chemistry", 1], ["212805", "Fundamentals of Inorganic Chemistry", 1], ["212806", "Chemistry Practical: Qualitative Inorganic Analysis, Inorganic Preparations and Elementary Crystal Chemistry", 1], ["213709", "Fundamentals of Mathematics", 1], ["213711", "Calculus-I", 1], ["212707", "Physics-I (Mechanics, Properties of Matter, Waves & Optics)", 1], ["212709", "Physics-II (Heat, Thermodynamics and Radiation)", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222801", "Physical Chemistry-II", 2], ["222803", "Organic Chemistry", 2], ["222805", "Chemistry of the Representative Elements", 2], ["222806", "Quantitative Inorganic Analysis (Practical)", 2], ["222707", "Physics-III (Electricity and Modern Physics)", 2], ["222708", "Physics-IV (Physics Practical)", 2], ["223707", "Calculus-II", 2], ["223708", "Math Lab (Practical)", 2], ["221109", "English (Compulsory)", 2], ["232801", "Physical Chemistry-III", 3], ["232803", "Stereochemistry", 3], ["232805", "Advanced Concepts of Atomic Structure and Chemical Bonding", 3], ["232807", "Coordination Chemistry and Organometallic Chemistry", 3], ["232809", "Fundamentals of Analytical Chemistry", 3], ["232811", "Industrial Chemistry", 3], ["232813", "Agricultural Chemistry", 3], ["232814", "Physical Chemistry Practical", 3], ["232816", "Organic Chemistry Practical (Detection & Preparation)", 3], ["242801", "Physical Chemistry-IV", 4], ["242803", "Selected Topics in Organic Chemistry", 4], ["242805", "Selected Topics in Inorganic Chemistry", 4], ["242807", "Nuclear Chemistry", 4], ["242809", "Organic Polymers", 4], ["242811", "Reaction Mechanism", 4], ["242813", "Separation Techniques", 4], ["242815", "Chemical Spectroscopy", 4], ["242816", "Practical Chemistry (Organic)", 4], ["242818", "Practical Chemistry (Industrial)", 4], ["242820", "Viva-voce", 4]],
    "botany": [["213001", "Microbiology", 1], ["213003", "Mycology", 1], ["213005", "Phycology", 1], ["213006", "Practical-I", 1], ["212807", "Chemistry-I", 1], ["212808", "Chemistry-I Practical", 1], ["213105", "Zoology-I", 1], ["213106", "Zoology Practical-I", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223001", "Higher Cryptogams", 2], ["223003", "Taxonomy of Angiosperms", 2], ["223005", "Plant Anatomy and Embryology", 2], ["223006", "Practical-II", 2], ["222807", "General Chemistry-II", 2], ["222809", "Environmental Chemistry", 2], ["223107", "Zoology-II", 2], ["223108", "Zoology Practical-II", 2], ["221109", "English (Compulsory)", 2], ["233001", "Gymnosperm, Paleobotany and Palynology", 3], ["233003", "Plant Physiology and Plant Nutrition", 3], ["233005", "Plant Biochemistry", 3], ["233007", "Ecology and Environmental Science", 3], ["233009", "Plant Pathology", 3], ["233011", "Cytology and Cytogenetics", 3], ["233013", "Genetics", 3], ["233014", "Practical-III", 3], ["243001", "Agronomy and Horticulture", 4], ["243003", "Economic Botany, Ethnobotany and Pharmacognosy", 4], ["243005", "Limnology and Aquaculture", 4], ["243007", "Biodiversity and Evolution", 4], ["243009", "Plant Breeding", 4], ["243011", "Molecular Biology and Bioinformatics", 4], ["243013", "Biostatistics and Research Methodology", 4], ["243015", "Biotechnology and Genetic Engineering", 4], ["243016", "Practical Paper-IV", 4], ["243018", "Viva-Voce", 4]],
    "zoology": [["213101", "Introduction to Zoology", 1], ["213103", "Animal Diversity-I: Protozoa and Non-chordates", 1], ["213104", "Zoology Practical-I", 1], ["212807", "Chemistry-I", 1], ["212808", "Chemistry Practical-I", 1], ["212905", "Biochemistry-I", 1], ["212906", "Biochemistry-I Practical", 1], ["213007", "Botany-I", 1], ["213008", "Botany-I Practical", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223101", "Animal Diversity-II: Lower Chordates and Chordates", 2], ["223103", "Comparative Anatomy: Protozoa, Non-chordates, and Chordates", 2], ["223105", "Environmental Biology", 2], ["223106", "Zoology Practical-II", 2], ["223007", "Botany-II", 2], ["223008", "Botany Practical-II", 2], ["222807", "General Chemistry-II", 2], ["222809", "Environmental Chemistry", 2], ["222909", "Biochemistry-II", 2], ["222910", "Biochemistry Practical-II", 2], ["221109", "English (Compulsory)", 2], ["233101", "Evolution, Palaeontology and Zoogeography", 3], ["233103", "Ecology", 3], ["233105", "Genetics and Animal Breeding", 3], ["233107", "Developmental Biology and Ethology", 3], ["233109", "Human Physiology", 3], ["233111", "Systematics, Demography and Family Planning", 3], ["233113", "Cell and Molecular Biology", 3], ["233114", "Zoology Practical-III", 3], ["243101", "Applied and Economic Zoology", 4], ["243103", "Genetic Engineering and Biotechnology", 4], ["243105", "Biostatistics and Research Methodology", 4], ["243107", "Microbiology and Radiation Biology", 4], ["243109", "Parasitology", 4], ["243111", "Entomology", 4], ["243113", "Fisheries Biology", 4], ["243115", "Wildlife Biology", 4], ["243116", "Zoology Practical-IV", 4], ["243118", "Viva-voce", 4]],
    "geography-environment": [["213201", "Introduction to Geography and Environment", 1], ["213203", "Introduction to Physical Geography", 1], ["213205", "Introduction to Human Geography", 1], ["213206", "Practical-I", 1], ["212807", "Chemistry-I", 1], ["212808", "Chemistry Practical", 1], ["213709", "Fundamentals of Mathematics", 1], ["213711", "Calculus-I", 1], ["213007", "Botany-I", 1], ["213008", "Botany-I Practical", 1], ["213105", "Zoology-I", 1], ["213106", "Zoology Practical-I", 1], ["213607", "Introduction to Statistics", 1], ["213608", "Statistics Practical-I", 1], ["212009", "Introductory Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["213905", "Introduction to Psychology", 1], ["212209", "Principles of Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223201", "Geomorphology", 2], ["223203", "Climatology", 2], ["223205", "Economic Geography", 2], ["223206", "Practical-II", 2], ["222807", "General Chemistry-II", 2], ["222809", "Environmental Chemistry", 2], ["223707", "Calculus-II", 2], ["223708", "Math Lab (Practical)", 2], ["223007", "Botany-II", 2], ["223008", "Botany Practical-II", 2], ["223107", "Zoology-II", 2], ["223108", "Zoology Practical-II", 2], ["223609", "Methods of Statistics", 2], ["223610", "Statistics Practical-II", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["222209", "Bangladesh Economy", 2], ["221109", "English (Compulsory)", 2], ["233201", "Environmental Geography", 3], ["233203", "Soil and Biogeography", 3], ["233205", "Geography of Bangladesh", 3], ["233207", "World Regional Geography", 3], ["233209", "Cultural Geography", 3], ["233211", "Population Geography", 3], ["233213", "Quantitative Geography", 3], ["233214", "Practical-III", 3], ["243201", "Geographical Thoughts and Concepts", 4], ["243203", "Oceanography", 4], ["243205", "Geography of Disasters", 4], ["243207", "Political Geography", 4], ["243209", "Agricultural Geography", 4], ["243211", "Geography of South Asia", 4], ["243213", "Urban Geography", 4], ["243215", "Principles of Remote Sensing and Geographic Information System", 4], ["243216", "Practical-IV", 4], ["243218", "Viva-voce", 4]],
    "psychology": [["213401", "General Psychology", 1], ["213403", "Experimental Psychology", 1], ["213404", "Practical: Experiment", 1], ["212009", "Introducing Sociology", 1], ["212111", "Introduction to Social Work", 1], ["211909", "Introduction to Political Theory", 1], ["211709", "Introduction to Philosophy", 1], ["212209", "Principles of Economics", 1], ["213709", "Fundamentals of Mathematics", 1], ["213607", "Introduction to Statistics", 1], ["213105", "Zoology-I", 1], ["215021", "Introduction to Computer", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223401", "Developmental Psychology-I", 2], ["223403", "Statistics in Psychology-I", 2], ["223405", "Psychological Testing", 2], ["223406", "Practical Experiment", 2], ["222009", "Sociology of Bangladesh", 2], ["222115", "Bangladesh Society and Culture", 2], ["221909", "Political Organization and Political System of UK and USA", 2], ["221709", "Bangladesh Philosophy", 2], ["222209", "Bangladesh Economy", 2], ["223707", "Calculus-II", 2], ["223609", "Methods of Statistics", 2], ["223107", "Zoology-II", 2], ["223201", "Geomorphology", 2], ["225021", "Structured Programming Language", 2], ["221109", "English (Compulsory)", 2], ["233401", "History of Psychology", 3], ["233403", "Developmental Psychology-II", 3], ["233405", "Statistics in Psychology-II", 3], ["233407", "Social Psychology", 3], ["233409", "Physiological Psychology", 3], ["233411", "Research Methodology", 3], ["233413", "Abnormal Psychology", 3], ["233414", "Practical Test", 3], ["243401", "Theories of Motivation", 4], ["243403", "Theories of Learning", 4], ["243405", "Theories of Perception", 4], ["243407", "Theories of Personality", 4], ["243409", "Educational Psychology", 4], ["243411", "Industrial-Organizational Psychology", 4], ["243413", "Counseling Psychology", 4], ["243415", "Clinical Psychology", 4], ["243416", "Practical Research Project", 4], ["243418", "Viva-Voce", 4]],
    "home-economics": [["213501", "Philosophy and Purpose of Home Management", 1], ["213503", "Maternal-Child Health and Early Childhood Education", 1], ["213505", "Applied Art and Textile", 1], ["213506", "Home Economics Practical", 1], ["213507", "Introduction to Human Physiology", 1], ["213508", "Practical (Introduction to Human Physiology)", 1], ["213509", "Elementary Biochemistry", 1], ["213510", "Practical (Elementary Biochemistry)", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["223501", "Housing and Interior Decoration", 2], ["223503", "Principles of Family Clothing", 2], ["223505", "Household Physics", 2], ["223506", "Household Physics (Practical)", 2], ["223507", "Developmental Psychology", 2], ["223508", "Developmental Psychology (Practical)", 2], ["223409", "Basic Nutrition and Food Security, Safety", 2], ["223410", "Practical (Basic Nutrition and Food Security, Safety)", 2], ["221109", "English (Compulsory)", 2], ["233501", "Meal Management", 3], ["233503", "Child Behaviour and Guidance", 3], ["233505", "History, Art and Culture of Bangladesh", 3], ["233507", "Textile Design and Weaving", 3], ["233509", "Human Nutrition and Dietetics", 3], ["233511", "Environment, Ecology and Household Equipments", 3], ["233513", "Family and Child Welfare in Bangladesh", 3], ["233514", "Practical", 3], ["243501", "Food Science and Technology", 4], ["243503", "Counselling in Family", 4], ["243505", "Family Resource Management", 4], ["243507", "Textile Manufacturing and Merchandising", 4], ["243509", "Community Nutrition and Public Health", 4], ["243511", "The Child with Special Needs", 4], ["243513", "Art and Craft: Income Generating Sources for Women", 4], ["243515", "Home Economics Education", 4], ["243516", "Practical", 4], ["243518", "Viva-voce", 4]],
    "management": [["212601", "Introduction to Business", 1], ["212603", "Principles of Management", 1], ["212605", "Principles of Accounting", 1], ["212607", "Principles of Marketing", 1], ["212609", "Micro-Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222601", "Human Resource Management", 2], ["222603", "Business Communication (In English)", 2], ["222605", "Legal Environment of Business", 2], ["222607", "Principles of Finance", 2], ["222609", "Business Mathematics", 2], ["222611", "Computer and Information Technology", 2], ["222613", "Macro Economics", 2], ["221109", "English (Compulsory)", 2], ["232601", "Operations Management", 3], ["232603", "Business Statistics (In English)", 3], ["232605", "Organizational Behavior", 3], ["232607", "Taxation in Bangladesh", 3], ["232609", "Insurance & Risk Management", 3], ["232611", "Company Law", 3], ["232613", "Management Accounting (In English)", 3], ["232615", "Marketing Management", 3], ["242601", "Bank Management", 4], ["242603", "Financial Management (In English)", 4], ["242605", "Supply Chain Management", 4], ["242607", "Industrial Relations", 4], ["242609", "Project Management", 4], ["242611", "International Trade", 4], ["242613", "Investment Management", 4], ["242615", "Bangladesh Economy", 4], ["242617", "Entrepreneurship", 4], ["242618", "Viva-voce", 4]],
    "accounting": [["212501", "Principles of Accounting", 1], ["212503", "Principles of Finance", 1], ["212505", "Principles of Marketing", 1], ["212507", "Principles of Management", 1], ["212509", "Micro Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222501", "Computer and Information Technology (Accounting)", 2], ["222503", "Taxation in Bangladesh", 2], ["222505", "Intermediate Accounting", 2], ["222507", "Business Mathematics", 2], ["222509", "Business Statistics (In English)", 2], ["222511", "Macro Economics", 2], ["222513", "Business Communication and Report Writing (In English)", 2], ["221109", "English (Compulsory)", 2], ["232501", "Audit and Assurance", 3], ["232503", "Advanced Accounting-I", 3], ["232505", "Cost Accounting", 3], ["232507", "Management Accounting (In English)", 3], ["232509", "Business and Commercial Laws", 3], ["232511", "Entrepreneurship", 3], ["232513", "Financial Management", 3], ["232515", "Banking and Insurance Theories, Laws and Accounts", 3], ["242501", "Accounting Theory", 4], ["242503", "Advanced Auditing & Professional Ethics", 4], ["242505", "Accounting Information Systems", 4], ["242507", "Organizational Behavior", 4], ["242509", "Corporate Law and Practices", 4], ["242511", "Working Capital Management And Financial Statement Analysis", 4], ["242513", "Advanced Accounting-II", 4], ["242515", "Investment Analysis and Portfolio Management", 4], ["242517", "Research Methodology (In English)", 4], ["242518", "Viva-voce", 4]],
    "marketing": [["212301", "Introduction to Business", 1], ["212303", "Principles of Marketing-I", 1], ["212305", "Financial Accounting", 1], ["212307", "Principles of Management", 1], ["212309", "Introduction to Computer", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222301", "Business Communication (In English)", 2], ["222303", "Fundamentals of Finance", 2], ["222305", "Business Statistics-I (In English)", 2], ["222307", "Business Mathematics", 2], ["222309", "Insurance and Risk Management", 2], ["222311", "Micro Economics", 2], ["222313", "Agricultural Marketing", 2], ["221109", "English (Compulsory)", 2], ["232301", "Principles of Marketing-II", 3], ["232303", "Organizational Behavior", 3], ["232305", "Financial Management", 3], ["232307", "Business Statistics-II (In English)", 3], ["232309", "Advertising & Promotion", 3], ["232311", "Legal Aspects of Marketing", 3], ["232313", "Macro Economics", 3], ["232315", "Taxation in Bangladesh", 3], ["242301", "Marketing Management", 4], ["242303", "Human Resource Management", 4], ["242305", "International Business", 4], ["242307", "Consumer Behavior", 4], ["242309", "Sales Management", 4], ["242311", "Brand Management", 4], ["242313", "Entrepreneurship Development", 4], ["242315", "Bangladesh Economics", 4], ["242317", "Marketing Research", 4], ["242318", "Viva-voce", 4]],
    "finance-banking": [["212401", "Principles of Accounting", 1], ["212403", "Principles of Finance", 1], ["212405", "Principles of Marketing", 1], ["212407", "Principles of Management", 1], ["212409", "Micro Economics", 1], ["211501", "History of the Emergence of Independent Bangladesh", 1], ["222401", "Business Statistics (In English)", 2], ["222403", "Macro Economics", 2], ["222405", "Business Mathematics", 2], ["222407", "Law and Practices of Banking and Insurance", 2], ["222409", "Computer and Information Technology", 2], ["222411", "Legal Aspects of Business", 2], ["222413", "Business Communication and Report Writing (In English)", 2], ["221109", "English (Compulsory)", 2], ["232401", "Portfolio Management", 3], ["232403", "Financial Analysis & Control", 3], ["232405", "Entrepreneurship", 3], ["232407", "Management Accounting", 3], ["232409", "Auditing", 3], ["232411", "Islamic Banking", 3], ["232413", "Marketing of Financial Service", 3], ["232415", "Financial Management", 3], ["242401", "International Trade and Finance", 4], ["242403", "Public Finance and Taxation", 4], ["242405", "Financial Market and Institutions", 4], ["242407", "Comparative Financial System", 4], ["242409", "Human Resource Management", 4], ["242411", "Business Research Methodology", 4], ["242413", "SME and Micro Finance", 4], ["242415", "E-Banking & E-Commerce", 4], ["242417", "Central Banking", 4], ["242418", "Viva-Voce", 4]]
  };

  /* ---------- ভেতরের সহায়ক ফাংশন ---------- */
  function copy(a) { return a.map(function (x) { var o = {}; for (var k in x) o[k] = x[k]; return o; }); }

  function buildCourses(rows) {
    var out = [];
    Object.keys(rows).forEach(function (dept) {
      rows[dept].forEach(function (r) {
        var c = { dept: dept, code: r[0], en: r[1], year: r[2] };
        if (r[3]) c.opt = true;
        out.push(c);
      });
    });
    return out;
  }

  function lang() {
    try {
      var l = root.localStorage && root.localStorage.getItem("dcu-lang");
      if (l === "en" || l === "bn") return l;
    } catch (e) {}
    return "bn";
  }

  /* বিশেষ “সব কলেজ”: যে ফাইল সব কলেজের জন্য প্রযোজ্য। colleges() তালিকায় নেই (তাই ফিল্টার ও অ্যাডমিনের কলেজ-তালিকায় আসে না);
   * শুধু জমার ফর্মে বাছা যায়, আর college(slug) নাম দেখাতে এটিকে চেনে। */
  var ALL_COLLEGE = { slug: "all-colleges", bn: "সব কলেজ", en: "All colleges" };

  /* বর্তমান তালিকা (ডিফল্ট + অ্যাডমিনের যোগ করা) — merge() এটি বদলায় */
  var state = {
    colleges: copy(COLLEGES),
    departments: copy(DEPARTMENTS),
    courses: buildCourses(COURSE_ROWS)
  };

  function byId(list, key, id) {
    for (var i = 0; i < list.length; i++) if (list[i][key] === id) return list[i];
    return null;
  }

  var LibData = {
    YEARS: YEARS,
    ALL_COLLEGE: ALL_COLLEGE,
    FILE_TYPES: FILE_TYPES,
    EXAM_TYPES: EXAM_TYPES,

    /* বর্তমান ভাষায় নাম (bn/en); না থাকলে অন্য ভাষার নাম */
    name: function (item, l) {
      if (!item) return "";
      l = l || lang();
      return (l === "en" ? item.en || item.bn : item.bn || item.en) || "";
    },

    colleges: function () { return state.colleges.slice(); },
    college: function (slug) { return slug === ALL_COLLEGE.slug ? ALL_COLLEGE : byId(state.colleges, "slug", slug); },

    /* কলেজ দিলে শুধু সেই কলেজের বিভাগ; না দিলে সব বিভাগ */
    departments: function (collegeSlug) {
      return state.departments.filter(function (d) {
        return !collegeSlug || collegeSlug === ALL_COLLEGE.slug || !d.colleges || !d.colleges.length || d.colleges.indexOf(collegeSlug) > -1;
      });
    },
    department: function (slug) { return byId(state.departments, "slug", slug); },

    /* বিভাগ (ও ঐচ্ছিক বর্ষ) অনুযায়ী কোর্স সাজেশন, কোড অনুযায়ী সাজানো */
    courses: function (deptSlug, year) {
      return state.courses.filter(function (c) {
        return c.dept === deptSlug && (!year || c.year === Number(year));
      }).sort(function (a, b) { return a.year - b.year || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0); });
    },
    year: function (n) { return byId(YEARS, "n", Number(n)); },
    fileType: function (id) { return byId(FILE_TYPES, "id", id); },
    examType: function (id) { return byId(EXAM_TYPES, "id", id); },

    /* কোন বিভাগে কোর্স সাজেশন আছে */
    hasCourses: function (deptSlug) { return LibData.courses(deptSlug).length > 0; },

    /* Firestore-এর lib_meta ডকুমেন্টের তালিকা এনে মেশায়: একই slug/কোড হলে নতুনটি বসে, active:false হলে লুকায় */
    merge: function (docs) {
      (docs || []).forEach(function (d) {
        if (!d || !d.type) return;
        var list, key, id;
        if (d.type === "college")        { list = state.colleges;    key = "slug"; id = d.slug; }
        else if (d.type === "department") { list = state.departments; key = "slug"; id = d.slug; }
        else if (d.type === "course") {
          var i, found = -1;
          for (i = 0; i < state.courses.length; i++) {
            var c = state.courses[i];
            if (c.dept === d.dept && c.code === d.code && Number(c.year) === Number(d.year)) { found = i; break; }
          }
          if (d.active === false) { if (found > -1) state.courses.splice(found, 1); return; }
          var item = { dept: d.dept, code: d.code, en: d.en || "", year: Number(d.year) };
          if (d.bn) item.bn = d.bn;
          if (d.opt) item.opt = true;
          if (found > -1) state.courses[found] = item; else state.courses.push(item);
          return;
        } else return;

        if (!id) return;
        var idx = -1;
        for (var j = 0; j < list.length; j++) if (list[j][key] === id) { idx = j; break; }
        if (d.active === false) { if (idx > -1) list.splice(idx, 1); return; }
        var o = {};
        for (var k in d) if (k !== "type" && k !== "active") o[k] = d[k];
        if (idx > -1) list[idx] = o; else list.push(o);
      });
      if (typeof LibData.onChange === "function") LibData.onChange();
    },

    /* ডিফল্ট অবস্থায় ফেরা (পরীক্ষার জন্য) */
    reset: function () {
      state.colleges = copy(COLLEGES);
      state.departments = copy(DEPARTMENTS);
      state.courses = buildCourses(COURSE_ROWS);
    },

    onChange: null
  };

  root.LibData = LibData;
})(window);
