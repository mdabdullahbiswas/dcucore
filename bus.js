/* bus.js — বাস ভাড়া ও রুট (আনুমানিক গাইড)
 * ভাড়া: BRTA ঢাকা মহানগর নন-এসি ৳২.৭০/কিমি, সর্বনিম্ন ৳১০; শিক্ষার্থী হাফ ভাড়া (আইডি কার্ডসহ, সকাল ৭টা–রাত ৮টা, কর্মদিবসে), শিক্ষার্থীর ক্ষেত্রেও সর্বনিম্ন ৳১০। এসি বাসে হাফ ভাড়া নেই, আনুমানিক ৳৫–৭/কিমি (সর্বনিম্ন ৳৩০)।
 * দূরত্ব: স্টপের অবস্থান থেকে সরলরেখা × ১.৩ (সড়কপথের আনুমানিক হিসাব); প্রতি বাসের ভাড়া তার নিজের রুটের স্টপ-থেকে-স্টপ দূরত্ব যোগ করে হিসাব করা।
 * রুটের তথ্যসূত্র (যাচাই: ডিসেম্বর ২০২৬): dhakabusroutes.com, dhakabusroute.com, sadikhasan.com/bus-route.php,
 * smartroutebd.com, allofbd.com, lifebd360.blogspot.com (ঢাকার লোকাল বাস রুট তালিকা), BRTA ভাড়ার হার সংক্রান্ত সংবাদ (সেপ্টেম্বর ২০২৬)।
 * রুট গাইড হিসেবে দেওয়া — সব স্টপেজ নয়, বাসে ওঠার আগে যাচাই করে নিন। */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  function lang() { return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "bn"; }
  function L(bn, en) { return lang() === "en" ? en : bn; }
  function num(n) { return lang() === "en" ? String(n) : String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* [id, বাংলা, English, lat, lon, কলেজ?] */
  var STOPS = [
    ["mirpur10", "মিরপুর ১০", "Mirpur 10", 23.8069, 90.3687],
    ["mirpur1", "মিরপুর ১", "Mirpur 1", 23.7956, 90.3537],
    ["pallabi", "পল্লবী", "Pallabi", 23.8223, 90.3654],
    ["uttara", "উত্তরা / আজমপুর", "Uttara / Azampur", 23.8759, 90.3795],
    ["airport", "এয়ারপোর্ট", "Airport", 23.8433, 90.3978],
    ["kuril", "কুড়িল বিশ্বরোড", "Kuril Bishwa Road", 23.8226, 90.4213],
    ["badda", "বাড্ডা", "Badda", 23.7806, 90.4266],
    ["rampura", "রামপুরা", "Rampura", 23.7639, 90.4214],
    ["malibagh", "মালিবাগ / মৌচাক", "Malibagh / Mouchak", 23.7498, 90.4143],
    ["motijheel", "মতিঝিল", "Motijheel", 23.7330, 90.4172],
    ["gulistan", "গুলিস্তান", "Gulistan", 23.7256, 90.4089],
    ["jatrabari", "যাত্রাবাড়ী", "Jatrabari", 23.7104, 90.4346],
    ["sayedabad", "সায়েদাবাদ", "Sayedabad", 23.7178, 90.4253],
    ["farmgate", "ফার্মগেট", "Farmgate", 23.7561, 90.3872],
    ["karwan", "কারওয়ান বাজার", "Karwan Bazar", 23.7515, 90.3935],
    ["shahbagh", "শাহবাগ", "Shahbagh", 23.7389, 90.3958],
    ["newmarket", "নিউ মার্কেট / ঢাকা কলেজ", "New Market / Dhaka College", 23.7338, 90.3854, 1],
    ["azimpur", "আজিমপুর / ইডেন কলেজ", "Azimpur / Eden College", 23.7276, 90.3849, 1],
    ["sadarghat", "সদরঘাট / কবি নজরুল ও সোহরাওয়ার্দী কলেজ", "Sadarghat / Kabi Nazrul & Suhrawardy College", 23.7085, 90.4106, 1],
    ["bakshi", "বকশী বাজার / বদরুন্নেসা কলেজ", "Bakshi Bazar / Badrunnesa College", 23.7197, 90.3917, 1],
    ["mohammadpur", "মোহাম্মদপুর", "Mohammadpur", 23.7662, 90.3589],
    ["jigatola", "ধানমন্ডি / জিগাতলা", "Dhanmondi / Jigatola", 23.7397, 90.3758],
    ["shyamoli", "শ্যামলী", "Shyamoli", 23.7739, 90.3654],
    ["gabtoli", "গাবতলী", "Gabtoli", 23.7837, 90.3444],
    ["technical", "টেকনিক্যাল", "Technical", 23.7828, 90.3548],
    ["banglacollege", "বাংলা কলেজ (মিরপুর)", "Bangla College (Mirpur)", 23.7803, 90.3489, 1],
    ["mohakhali", "মহাখালী / তিতুমীর কলেজ", "Mohakhali / Titumir College", 23.7806, 90.4058, 1],
    ["banani", "বনানী", "Banani", 23.7937, 90.4066],
    ["gulshan1", "গুলশান ১", "Gulshan 1", 23.7805, 90.4161],
    ["khilgaon", "খিলগাঁও", "Khilgaon", 23.7509, 90.4255],
    ["kamalapur", "কমলাপুর", "Kamalapur", 23.7320, 90.4258],
    ["keraniganj", "কেরানীগঞ্জ / বাবুবাজার", "Keraniganj / Babubazar", 23.7050, 90.3980],
    ["tongi", "টঙ্গী / আব্দুল্লাহপুর", "Tongi / Abdullahpur", 23.8930, 90.4020],
    ["gazipur", "গাজীপুর চৌরাস্তা", "Gazipur Chowrasta", 23.9980, 90.4200],
    ["savar", "সাভার", "Savar", 23.8583, 90.2667],
    ["demra", "ডেমরা / স্টাফ কোয়ার্টার", "Demra / Staff Quarter", 23.7200, 90.4850],
    ["narayanganj", "নারায়ণগঞ্জ (চাষাড়া)", "Narayanganj (Chashara)", 23.6238, 90.5000],
    ["mirpur11", "মিরপুর ১১", "Mirpur 11", 23.8160, 90.3680],
    ["mirpur12", "মিরপুর ১২", "Mirpur 12", 23.8270, 90.3640],
    ["mirpur14", "মিরপুর ১৪", "Mirpur 14", 23.7970, 90.3850],
    ["kazipara", "কাজীপাড়া", "Kazipara", 23.7975, 90.3740],
    ["shewrapara", "শেওড়াপাড়া", "Shewrapara", 23.7900, 90.3770],
    ["agargaon", "আগারগাঁও", "Agargaon", 23.7780, 90.3790],
    ["bijoy", "বিজয় সরণি", "Bijoy Sarani", 23.7650, 90.3870],
    ["asadgate", "আসাদ গেট", "Asad Gate", 23.7610, 90.3720],
    ["dhanmondi27", "ধানমন্ডি ২৭", "Dhanmondi 27", 23.7560, 90.3730],
    ["dhanmondi32", "ধানমন্ডি ৩২", "Dhanmondi 32", 23.7490, 90.3770],
    ["kalabagan", "কলাবাগান", "Kalabagan", 23.7440, 90.3820],
    ["sciencelab", "সায়েন্স ল্যাব / এলিফ্যান্ট রোড", "Science Lab / Elephant Road", 23.7390, 90.3870],
    ["nilkhet", "নীলক্ষেত", "Nilkhet", 23.7330, 90.3890],
    ["palashi", "পলাশী", "Palashi", 23.7250, 90.3890],
    ["chankharpul", "চাঁনখারপুল", "Chankharpul", 23.7230, 90.3980],
    ["paltan", "পল্টন", "Paltan", 23.7320, 90.4090],
    ["kakrail", "কাকরাইল", "Kakrail", 23.7360, 90.4080],
    ["shantinagar", "শান্তিনগর", "Shantinagar", 23.7390, 90.4130],
    ["moghbazar", "মগবাজার", "Moghbazar", 23.7510, 90.4090],
    ["hatirjheel", "হাতিরঝিল / গুলশান লিংক", "Hatirjheel / Gulshan Link", 23.7660, 90.4130],
    ["banasree", "বনশ্রী", "Banasree", 23.7620, 90.4320],
    ["aftabnagar", "আফতাবনগর", "Aftabnagar", 23.7680, 90.4380],
    ["bashundhara", "বসুন্ধরা / যমুনা ফিউচার পার্ক", "Bashundhara / Jamuna Future Park", 23.8140, 90.4240],
    ["notunbazar", "নতুন বাজার / নর্দা", "Notun Bazar / Nadda", 23.7990, 90.4260],
    ["shahjadpur", "শাহজাদপুর", "Shahjadpur", 23.7920, 90.4270],
    ["gulshan2", "গুলশান ২", "Gulshan 2", 23.7920, 90.4150],
    ["khilkhet", "খিলক্ষেত", "Khilkhet", 23.8310, 90.4120],
    ["jasimuddin", "জসিমউদ্দিন (উত্তরা)", "Jasimuddin (Uttara)", 23.8580, 90.3980],
    ["housebuilding", "হাউস বিল্ডিং (উত্তরা)", "House Building (Uttara)", 23.8680, 90.3980],
    ["diabari", "দিয়াবাড়ী / মেট্রো", "Diabari / Metro", 23.8730, 90.3640],
    ["boardbazar", "বোর্ড বাজার (গাজীপুর)", "Board Bazar (Gazipur)", 23.9450, 90.4100],
    ["mugda", "মুগদা", "Mugda", 23.7320, 90.4280],
    ["basabo", "বাসাবো", "Basabo", 23.7420, 90.4270],
    ["hazaribagh", "হাজারীবাগ", "Hazaribagh", 23.7340, 90.3680],
    ["bosila", "বসিলা / ঘাটারচর", "Bosila / Ghatarchar", 23.7500, 90.3420],
    ["adabor", "আদাবর", "Adabor", 23.7700, 90.3590],
    ["kalyanpur", "কল্যাণপুর", "Kalyanpur", 23.7780, 90.3620],
    ["darussalam", "দারুস সালাম", "Darus Salam", 23.7810, 90.3550],
    ["mirpurzoo", "মিরপুর চিড়িয়াখানা", "Mirpur Zoo", 23.8110, 90.3430],
    ["ecb", "ইসিবি চত্বর", "ECB Chattar", 23.8220, 90.3950],
    ["kalshi", "কালশী", "Kalshi", 23.8240, 90.3800],
    ["purabi", "পুরবী (মিরপুর)", "Purabi (Mirpur)", 23.8220, 90.3700]
  ];
  var BY = {};
  STOPS.forEach(function (s) { BY[s[0]] = s; });

  /* [বাংলা নাম, English name, স্টপের ক্রম, {ac:1} এসি হলে] — পরিচিত রুটের গাইড, স্টপ সবগুলো নয় */
  var ROUTES = [
    ["৭ নং", "7 No", ["gabtoli", "technical", "kalyanpur", "shyamoli", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "sciencelab", "shahbagh", "paltan", "gulistan", "sadarghat"]],
    ["৮ নং", "8 No", ["gabtoli", "technical", "kalyanpur", "shyamoli", "asadgate", "farmgate", "karwan", "shahbagh", "paltan", "motijheel", "sayedabad", "jatrabari"]],
    ["১৩ নং", "13 No", ["mohammadpur", "jigatola", "newmarket", "nilkhet", "azimpur"]],
    ["ফাল্গুন", "Falgun", ["azimpur", "nilkhet", "newmarket", "sciencelab", "shahbagh", "kakrail", "shantinagar", "malibagh", "rampura", "badda", "shahjadpur", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "housebuilding"]],
    ["অনিক", "Anik", ["azimpur", "nilkhet", "newmarket", "kalabagan", "karwan", "moghbazar", "mohakhali", "banani", "kuril", "khilkhet", "airport", "jasimuddin", "housebuilding", "tongi"]],
    ["সূচনা", "Suchona", ["azimpur", "nilkhet", "newmarket", "sciencelab", "farmgate", "bijoy", "mohakhali", "banani", "kuril", "khilkhet", "airport", "uttara", "tongi"]],
    ["ভিআইপি ২৭", "VIP 27", ["gazipur", "boardbazar", "tongi", "housebuilding", "uttara", "airport", "kuril", "banani", "mohakhali", "bijoy", "farmgate", "kalabagan", "newmarket", "azimpur", "bakshi"]],
    ["বিকাশ", "Bikash", ["azimpur", "nilkhet", "newmarket", "sciencelab", "farmgate", "mohakhali", "banani", "kuril", "airport", "uttara", "housebuilding", "tongi"]],
    ["বেস্ট শতাব্দী এসি", "Best Satabdi AC", ["azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "farmgate", "mohakhali", "banani", "kuril", "khilkhet", "airport", "jasimuddin", "housebuilding", "diabari"], { ac: 1 }],
    ["রাইদা", "Raida", ["diabari", "housebuilding", "uttara", "airport", "kuril", "bashundhara", "notunbazar", "badda", "rampura", "malibagh", "khilgaon", "basabo", "mugda", "sayedabad", "jatrabari"]],
    ["গ্রেট তুরাগ", "Great Turag", ["jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibagh", "rampura", "badda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "tongi"]],
    ["ভিক্টর ক্লাসিক", "Victor Classic", ["sadarghat", "gulistan", "motijheel", "malibagh", "rampura", "badda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "diabari"]],
    ["ভিক্টর পরিবহন", "Victor Paribahan", ["sadarghat", "gulistan", "malibagh", "rampura", "badda", "kuril"]],
    ["সুপ্রভাত", "Supravat", ["sadarghat", "gulistan", "malibagh", "rampura", "badda", "kuril", "airport", "uttara", "tongi"]],
    ["আকাশ", "Akash", ["keraniganj", "sadarghat", "gulistan", "kakrail", "shantinagar", "malibagh", "rampura", "badda", "bashundhara", "kuril", "airport", "tongi"]],
    ["মিডলাইন", "Midline", ["mohammadpur", "jigatola", "sciencelab", "shahbagh", "paltan", "motijheel"]],
    ["মেগা সিটি / রাজা সিটি", "Mega City / Raja City", ["mohammadpur", "jigatola", "sciencelab", "shahbagh", "paltan", "gulistan", "motijheel"]],
    ["তরঙ্গ প্লাস", "Taranga Plus", ["mohammadpur", "jigatola", "sciencelab", "shahbagh", "paltan", "motijheel", "malibagh", "rampura", "banasree"]],
    ["রাজধানী এক্সপ্রেস", "Rajdhani Express", ["mohammadpur", "shyamoli", "asadgate", "kalabagan", "sciencelab", "shahbagh", "gulistan", "motijheel", "kamalapur"]],
    ["প্রজাপতি / পরিস্থান", "Prajapati / Paristhan", ["gabtoli", "technical", "mirpur1", "mirpur10", "kalshi", "ecb", "kuril", "airport", "uttara", "tongi"]],
    ["রমজান আলী", "Ramzan Ali", ["bosila", "mohammadpur", "jigatola", "sciencelab", "shahbagh", "kakrail", "shantinagar", "malibagh", "rampura", "banasree", "demra"]],
    ["দিশারী / তানজিল", "Dishari / Tanjil", ["mirpurzoo", "banglacollege", "technical", "kalyanpur", "shyamoli", "asadgate", "kalabagan", "sciencelab", "shahbagh", "paltan", "gulistan", "keraniganj"]],
    ["ঢাকা মেট্রো", "Dhaka Metro", ["mirpur1", "technical", "kalyanpur", "shyamoli", "asadgate", "kalabagan", "sciencelab", "newmarket", "nilkhet", "azimpur"]],
    ["বিকল্প সুপার", "Bikalpa Super", ["mirpur12", "pallabi", "purabi", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "shyamoli", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "newmarket", "nilkhet", "azimpur", "palashi"]],
    ["নিসর্গ", "Nishorgo", ["mirpur14", "mirpur10", "kazipara", "shewrapara", "agargaon", "mohammadpur", "jigatola", "sciencelab", "newmarket", "nilkhet", "azimpur"]],
    ["৬ নং", "6 No", ["kamalapur", "motijheel", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "moghbazar", "karwan", "farmgate", "bijoy", "mohakhali", "gulshan1", "gulshan2", "notunbazar"]],
    ["শিখর", "Shikhor", ["mirpur12", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "bijoy", "farmgate", "karwan", "shahbagh", "paltan", "gulistan", "sayedabad", "jatrabari"]],
    ["বেস্ট ট্রান্সপোর্ট (১৫ নং)", "Best Transport (15 No)", ["mirpur10", "kazipara", "shewrapara", "agargaon", "farmgate", "karwan", "shahbagh", "paltan", "gulistan", "motijheel", "sayedabad", "jatrabari"]],
    ["আলিফ", "Alif", ["mirpur1", "mirpur10", "kazipara", "shewrapara", "agargaon", "bijoy", "mohakhali", "gulshan1", "badda", "rampura", "banasree"]],
    ["হিমাচল", "Himachal", ["mirpur1", "mirpur10", "kazipara", "shewrapara", "mohakhali", "gulshan1", "badda", "rampura", "khilgaon"]],
    ["বিহঙ্গ", "Bihongo", ["mirpur12", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "mohakhali", "gulshan1", "badda", "notunbazar"]],
    ["অ্যাকটিভ", "Active", ["mohammadpur", "adabor", "shyamoli", "technical", "mirpur1", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "kuril", "khilkhet", "airport", "jasimuddin", "housebuilding", "tongi"]],
    ["আছিম", "Achim", ["gabtoli", "technical", "mirpur1", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "kuril", "bashundhara", "notunbazar", "shahjadpur", "badda", "rampura", "banasree", "demra"]],
    ["বৈশাখী", "Boishakhi", ["savar", "gabtoli", "technical", "kalyanpur", "shyamoli", "agargaon", "mohakhali", "gulshan1", "badda", "shahjadpur", "notunbazar"]],
    ["অগ্রদূত", "Agradut", ["savar", "gabtoli", "technical", "kalyanpur", "shyamoli", "agargaon", "bijoy", "mohakhali", "gulshan1", "badda", "notunbazar"]],
    ["মৌমিতা", "Moumita", ["narayanganj", "jatrabari", "sayedabad", "gulistan", "chankharpul", "bakshi", "azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "shyamoli", "kalyanpur", "darussalam", "technical", "gabtoli", "savar"]],
    ["ঠিকানা", "Thikana", ["jatrabari", "sayedabad", "gulistan", "chankharpul", "bakshi", "azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "shyamoli", "kalyanpur", "technical", "gabtoli", "savar"]],
    ["নিলাচল", "Nilachol", ["jatrabari", "sayedabad", "gulistan", "chankharpul", "bakshi", "azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "shyamoli", "kalyanpur", "technical", "gabtoli", "savar"]],
    ["সাভার পরিবহন", "Savar Paribahan", ["sadarghat", "gulistan", "paltan", "shahbagh", "sciencelab", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "shyamoli", "kalyanpur", "technical", "gabtoli", "savar"]],
    ["আজমী", "Ajmi", ["savar", "gabtoli", "technical", "kalyanpur", "shyamoli", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "newmarket", "nilkhet", "azimpur", "bakshi", "gulistan", "jatrabari"]],
    ["অনাবিল সুপার", "Anabil Super", ["jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibagh", "rampura", "badda", "shahjadpur", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "tongi", "boardbazar", "gazipur"]],
    ["গ্রিন অনাবিল", "Green Anabil", ["narayanganj", "jatrabari", "sayedabad", "malibagh", "rampura", "badda", "kuril", "airport", "tongi", "boardbazar", "gazipur"]],
    ["বলাকা", "Balaka", ["sayedabad", "kamalapur", "malibagh", "moghbazar", "mohakhali", "banani", "khilkhet", "airport", "uttara", "tongi", "boardbazar", "gazipur"]],
    ["এয়ারপোর্ট বঙ্গবন্ধু এভিনিউ", "Airport Bangabandhu Avenue", ["gulistan", "paltan", "shahbagh", "farmgate", "bijoy", "mohakhali", "banani", "kuril", "khilkhet", "airport", "jasimuddin", "housebuilding", "tongi"]],
    ["গাজীপুর পরিবহন", "Gazipur Paribahan", ["motijheel", "moghbazar", "mohakhali", "banani", "airport", "uttara", "tongi", "boardbazar", "gazipur"]],
    ["বিআরটিসি", "BRTC", ["motijheel", "gulistan", "shahbagh", "farmgate", "mohakhali", "banani", "kuril", "airport", "uttara", "tongi"]],
    ["বিআরটিসি এসি (এলিভেটেড)", "BRTC AC (Elevated)", ["jasimuddin", "airport", "farmgate", "bijoy"], { ac: 1 }],
    ["ঢাকা নগর পরিবহন এসি", "Dhaka Nagar Paribahan AC", ["gabtoli", "shyamoli", "kalabagan", "sciencelab", "shahbagh", "gulistan", "jatrabari", "narayanganj"], { ac: 1 }]
  ];

  function distKm(a, b) {
    var R = 6371, p = Math.PI / 180;
    var dLa = (b[3] - a[3]) * p, dLo = (b[4] - a[4]) * p;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[3] * p) * Math.cos(b[3] * p) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(h)) * 1.3;
  }
  function fare(km) { return Math.max(10, Math.round(km * 2.70)); }
  function name(s) { return lang() === "en" ? s[2] : s[1]; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)) || []; localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return []; } }
  function fmtMin(m) {
    m = Math.max(5, Math.round(m / 5) * 5);
    if (m < 60) return num(m) + " " + L("মিনিট", "min");
    var h = Math.floor(m / 60), r = m % 60;
    return num(h) + " " + L("ঘণ্টা", "h") + (r ? " " + num(r) + " " + L("মিনিট", "min") : "");
  }

  function direct(from, to) {
    return ROUTES.filter(function (r) {
      var i = r[2].indexOf(from), j = r[2].indexOf(to);
      return i > -1 && j > -1 && i !== j;
    });
  }
  function oneChange(from, to) {
    var out = [], seen = {};
    ROUTES.forEach(function (r1) {
      if (r1[2].indexOf(from) < 0) return;
      r1[2].forEach(function (mid) {
        if (mid === from || mid === to || seen[mid]) return;
        var r2 = ROUTES.filter(function (r) { return r !== r1 && r[2].indexOf(mid) > -1 && r[2].indexOf(to) > -1; })[0];
        if (r2) { seen[mid] = 1; out.push({ mid: mid, a: r1, b: r2 }); }
      });
    });
    return out.slice(0, 4);
  }

  function segKm(seg) {
    var km = 0;
    for (var i = 1; i < seg.length; i++) km += distKm(BY[seg[i - 1]], BY[seg[i]]);
    return km;
  }
  function busFare(r, from, to) {
    var i = r[2].indexOf(from), j = r[2].indexOf(to);
    var seg = i < j ? r[2].slice(i, j + 1) : r[2].slice(j, i + 1).reverse();
    /* স্টপ-থেকে-স্টপ যোগফলে সড়ক-গুণক দুবার ধরা পড়ে, তাই ক্যালিব্রেশন: সরাসরি দূরত্বের কাছাকাছি রেখে রুটের ঘোরাপথ অনুযায়ী বাড়ে */
    var km = Math.max(distKm(BY[from], BY[to]) * 0.92, segKm(seg) * 0.82), ac = !!(r[3] && r[3].ac);
    var lo, hi, stu;
    if (ac) { lo = Math.max(30, Math.round(km * 5)); hi = Math.max(lo, Math.round(km * 7)); stu = null; }
    else { lo = hi = fare(km); stu = Math.max(10, Math.round(lo / 2)); }
    return { r: r, seg: seg, km: km, ac: ac, lo: lo, hi: hi, stu: stu };
  }
  function fareTxt(b) { return b.lo === b.hi ? "৳" + num(b.lo) : "৳" + num(b.lo) + "–" + num(b.hi); }

  function routeCard(b, idx, cheapest) {
    var r = b.r;
    var chips = b.seg.map(function (id, k) {
      var on = k === 0 || k === b.seg.length - 1;
      return '<span class="bus-chip' + (on ? " on" : "") + '">' + esc(name(BY[id])) + "</span>";
    }).join('<span class="bus-arr">→</span>');
    var ends = esc(name(BY[r[2][0]])) + " ⇄ " + esc(name(BY[r[2][r[2].length - 1]]));
    var between = Math.max(0, b.seg.length - 2);
    return '<div class="bus-route' + (cheapest ? " cheapest" : "") + '" style="animation-delay:' + ((idx || 0) * 70) + 'ms">' +
      '<div class="bus-route-head"><div class="bus-route-name"><span class="bus-route-ic" aria-hidden="true">' + (b.ac ? "❄️" : "🚌") + "</span>" +
      esc(lang() === "en" ? r[1] : r[0]) +
      '<span class="bus-type' + (b.ac ? " ac" : "") + '">' + (b.ac ? L("এসি", "AC") : L("নন-এসি", "Non-AC")) + "</span>" +
      (cheapest ? '<span class="bus-cheapest">🏆 ' + L("সবচেয়ে সস্তা", "Cheapest") + "</span>" : "") + "</div>" +
      '<div class="bus-route-fare"><b>' + fareTxt(b) + "</b><small>" +
      (b.ac ? L("এসি আনুমানিক · হাফ ভাড়া নেই", "AC estimate · no half fare")
            : "🎓 " + L("শিক্ষার্থী", "Student") + " ৳" + num(b.stu)) + "</small></div></div>" +
      '<div class="bus-route-meta">' + ends + " · " + num(b.km.toFixed(1)) + " " + L("কিমি", "km") + " · " +
      (between ? num(between) + " " + L("টি স্টপ মাঝে", "stops between") : L("মাঝে কোনো স্টপ নেই", "no stops between")) + "</div>" +
      '<div class="bus-path">' + chips + "</div></div>";
  }

  function render(record) {
    var from = $("busFrom").value, to = $("busTo").value, box = $("busOut");
    if (!from || !to || from === to) {
      box.innerHTML = '<p class="hint">' + L("কোথা থেকে কোথায় যাবেন বেছে নিন।", "Choose where you are going from and to.") + "</p>";
      return;
    }
    var km = distKm(BY[from], BY[to]), f = fare(km), sf = Math.max(10, Math.round(f / 2));
    var kmTxt = num(km.toFixed(1));
    if (record) {
      var rec = store("dcucore-bus-recent").filter(function (x) { return !(x[0] === from && x[1] === to); });
      rec.unshift([from, to]); store("dcucore-bus-recent", rec.slice(0, 5)); renderSaved();
    }
    var tOff = km / 18 * 60, tPeak = km / 10 * 60;
    var acLo = Math.max(30, Math.round(km * 5)), acHi = Math.max(acLo, Math.round(km * 7));
    var monthly = sf * 2 * 22;
    var isFav = store("dcucore-bus-fav").some(function (x) { return x[0] === from && x[1] === to; });
    var h = '<div class="bus-trip"><span class="bus-place">' + esc(name(BY[from])) + '</span><span class="bus-line" aria-hidden="true"><i>🚌</i></span><span class="bus-place">' + esc(name(BY[to])) + "</span></div>" +
      '<div class="bus-cards">' +
      '<div class="bus-card"><small>📍 ' + L("আনুমানিক দূরত্ব", "Approx. distance") + '</small><b>' + kmTxt + " " + L("কিমি", "km") + "</b></div>" +
      '<div class="bus-card gold" style="animation-delay:70ms"><small>🎟️ ' + L("আনুমানিক ভাড়া", "Estimated fare") + '</small><b>৳' + num(f) + "</b></div>" +
      '<div class="bus-card student" style="animation-delay:140ms"><span class="bus-badge">' + L("৫০% ছাড়", "50% off") + '</span><small>🎓 ' + L("শিক্ষার্থী হাফ ভাড়া", "Student half fare") + '</small><b>৳' + num(sf) + "</b></div></div>" +
      '<div class="bus-mini">' +
      '<div class="bus-mini-card"><small>⏱️ ' + L("আনুমানিক সময়", "Travel time") + '</small><b>' + fmtMin(tOff) + " – " + fmtMin(tPeak) + '</b><span>' + L("অফ-পিক – পিক আওয়ার", "Off-peak – peak hour") + "</span></div>" +
      '<div class="bus-mini-card" style="animation-delay:70ms"><small>❄️ ' + L("এসি বাস ভাড়া", "AC bus fare") + '</small><b>৳' + num(acLo) + "–" + num(acHi) + '</b><span>' + L("আনুমানিক, অপারেটরভেদে ভিন্ন", "Estimate, varies by operator") + "</span></div>" +
      '<div class="bus-mini-card" style="animation-delay:140ms"><small>🗓️ ' + L("মাসিক খরচ (শিক্ষার্থী)", "Monthly cost (student)") + '</small><b>৳' + num(monthly) + '</b><span>' + L("২২ দিন যাওয়া-আসা, হাফ ভাড়ায়", "22 days round trip, half fare") + "</span></div></div>" +
      '<div class="bus-actions">' +
      '<button type="button" class="bus-act' + (isFav ? " on" : "") + '" id="busFavBtn">' + (isFav ? "★ " + L("ফেভারিটে আছে", "Saved as favourite") : "☆ " + L("ফেভারিট সেভ করুন", "Save favourite")) + "</button>" +
      '<button type="button" class="bus-act gold" id="busShareBtn">📤 ' + L("শেয়ার / কপি করুন", "Share / copy") + "</button></div>";
    var ds = direct(from, to).map(function (r) { return busFare(r, from, to); })
      .sort(function (a, b) { return a.lo - b.lo || a.km - b.km; });
    if (ds.length) {
      h += '<h3 class="bus-h">' + L("কোন বাসে কত খরচ", "Cost per bus") + " (" + num(ds.length) + ")</h3>" +
        ds.map(function (b, i) { return routeCard(b, i, i === 0 && ds.length > 1); }).join("");
    } else {
      var oc = oneChange(from, to);
      if (oc.length) {
        h += '<h3 class="bus-h">' + L("সরাসরি বাস নেই — একবার বদলে যান", "No direct bus — change once") + "</h3>" +
          oc.map(function (o, i) {
            var fa = busFare(o.a, from, o.mid), fb = busFare(o.b, o.mid, to);
            return '<div class="bus-route" style="animation-delay:' + (i * 70) + 'ms"><div class="bus-route-head"><div class="bus-route-name"><span class="bus-route-ic" aria-hidden="true">🚌</span>' + esc(lang() === "en" ? o.a[1] : o.a[0]) + " + " + esc(lang() === "en" ? o.b[1] : o.b[0]) + "</div>" +
              '<div class="bus-route-fare"><b>৳' + num(fa.lo + fb.lo) + (fa.hi + fb.hi > fa.lo + fb.lo ? "–" + num(fa.hi + fb.hi) : "") + '</b><small>' + fareTxt(fa) + " + " + fareTxt(fb) + "</small></div></div>" +
              '<div class="bus-path"><span class="bus-chip on">' + esc(name(BY[from])) + '</span><span class="bus-arr">→</span><span class="bus-chip">' + L("নামুন", "get off at") + ": " + esc(name(BY[o.mid])) + '</span><span class="bus-arr">→</span><span class="bus-chip on">🚌 ' + esc(lang() === "en" ? o.b[1] : o.b[0]) + "</span></div></div>";
          }).join("");
      } else {
        h += '<p class="hint">' + L("এই রুটে সরাসরি বাসের তথ্য নেই। কাছের বড় স্টপ থেকে চেষ্টা করুন।", "No direct bus info for this route. Try a nearby major stop.") + "</p>";
      }
    }
    h += '<p class="hint">' + L("ভাড়া BRTA হার (৳২.৭০/কিমি, সর্বনিম্ন ৳১০) অনুযায়ী আনুমানিক। শিক্ষার্থী হাফ ভাড়া আইডি কার্ডসহ সকাল ৭টা–রাত ৮টা (কর্মদিবসে)। রুট গাইড হিসেবে দেওয়া, বাসে ওঠার আগে যাচাই করে নিন।",
      "Fare is estimated at the BRTA rate (Tk 2.70/km, minimum Tk 10). Student half fare with ID, 7am–8pm on working days. Routes are a guide — please confirm before boarding.") + "</p>";
    box.innerHTML = h;
    var fb = $("busFavBtn"), sb = $("busShareBtn");
    if (fb) fb.addEventListener("click", function () {
      var favs = store("dcucore-bus-fav");
      if (favs.some(function (x) { return x[0] === from && x[1] === to; }))
        favs = favs.filter(function (x) { return !(x[0] === from && x[1] === to); });
      else favs.unshift([from, to]);
      store("dcucore-bus-fav", favs.slice(0, 8)); renderSaved(); render();
    });
    if (sb) sb.addEventListener("click", function () {
      var ds2 = direct(from, to).map(function (r) { return lang() === "en" ? r[1] : r[0]; }).join(", ");
      var txt = "🚌 " + name(BY[from]) + " → " + name(BY[to]) + "\n" +
        L("দূরত্ব", "Distance") + ": " + kmTxt + " " + L("কিমি", "km") + " · " +
        L("ভাড়া", "Fare") + ": ৳" + num(f) + " · " + L("শিক্ষার্থী", "Student") + ": ৳" + num(sf) + "\n" +
        (ds2 ? L("সরাসরি বাস", "Direct buses") + ": " + ds2 + "\n" : "") +
        "https://dcucore.vercel.app/tools#bus";
      function done() { sb.textContent = "✓ " + L("কপি হয়েছে!", "Copied!"); setTimeout(render, 1800); }
      if (navigator.share) { navigator.share({ title: "DCUCore", text: txt }).catch(function () {}); }
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); }
    });
  }

  function savedChips(list, kind) {
    return list.filter(function (x) { return BY[x[0]] && BY[x[1]]; }).map(function (x) {
      return '<button type="button" class="bus-saved-chip" data-' + kind + '="' + x[0] + "|" + x[1] + '">' +
        esc(name(BY[x[0]])) + " → " + esc(name(BY[x[1]])) +
        '<span class="bus-x" data-' + kind + '-x="' + x[0] + "|" + x[1] + '" aria-label="Remove">✕</span></button>';
    }).join("");
  }
  function renderSaved() {
    var favs = store("dcucore-bus-fav"), rec = store("dcucore-bus-recent");
    var fe = $("busFavs"), re = $("busRecent");
    if (fe) fe.innerHTML = favs.length ? '<div class="bus-saved"><div class="bus-saved-label">★ ' + L("ফেভারিট রুট", "Favourite routes") + '</div><div class="bus-saved-chips">' + savedChips(favs, "fav") + "</div></div>" : "";
    if (re) re.innerHTML = rec.length ? '<div class="bus-saved"><div class="bus-saved-label">🕘 ' + L("সাম্প্রতিক খোঁজ", "Recent searches") + '</div><div class="bus-saved-chips">' + savedChips(rec, "rec") + "</div></div>" : "";
  }
  function bindSaved(id, key) {
    var el = $(id); if (!el) return;
    el.addEventListener("click", function (e) {
      var x = e.target.closest("[data-fav-x],[data-rec-x]");
      if (x) {
        e.stopPropagation();
        var p = (x.getAttribute("data-fav-x") || x.getAttribute("data-rec-x")).split("|");
        store(key, store(key).filter(function (v) { return !(v[0] === p[0] && v[1] === p[1]); }));
        renderSaved(); render(); return;
      }
      var b = e.target.closest("[data-fav],[data-rec]"); if (!b) return;
      var q = (b.getAttribute("data-fav") || b.getAttribute("data-rec")).split("|");
      $("busFrom").value = q[0]; $("busTo").value = q[1]; render(true);
    });
  }

  function fillSelects() {
    var sorted = STOPS.slice().sort(function (a, b) { return name(a).localeCompare(name(b)); });
    ["busFrom", "busTo"].forEach(function (id) {
      var el = $(id), cur = el.value;
      el.innerHTML = sorted.map(function (s) {
        return '<option value="' + s[0] + '">' + esc(name(s)) + (s[5] ? " 🎓" : "") + "</option>";
      }).join("");
      if (cur) el.value = cur;
    });
    var chips = $("busColleges");
    if (chips) chips.innerHTML = STOPS.filter(function (s) { return s[5]; }).map(function (s) {
      return '<button type="button" class="dchip" data-bus-to="' + s[0] + '">🎓 ' + esc(name(s)) + "</button>";
    }).join("");
  }

  function init() {
    if (!$("busFrom")) return;
    fillSelects();
    $("busFrom").value = "mirpur10";
    $("busTo").value = "newmarket";
    $("busFrom").addEventListener("change", function () { render(true); });
    $("busTo").addEventListener("change", function () { render(true); });
    $("busSwap").addEventListener("click", function () {
      var a = $("busFrom").value; $("busFrom").value = $("busTo").value; $("busTo").value = a; render(true);
    });
    $("busColleges").addEventListener("click", function (e) {
      var b = e.target.closest("[data-bus-to]"); if (!b) return;
      $("busTo").value = b.getAttribute("data-bus-to"); render(true);
    });
    bindSaved("busFavs", "dcucore-bus-fav");
    bindSaved("busRecent", "dcucore-bus-recent");
    renderSaved();
    new MutationObserver(function () { fillSelects(); renderSaved(); render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.DCUBus = { STOPS: STOPS, ROUTES: ROUTES, distKm: distKm, fare: fare, direct: direct, busFare: busFare };
})();
