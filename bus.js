/* bus.js — বাস ভাড়া ও রুট (আনুমানিক গাইড)
 * ভাড়া: BRTA ঢাকা মহানগর নন-এসি ৳২.৭০/কিমি, সর্বনিম্ন ৳১০; শিক্ষার্থী হাফ ভাড়া (আইডি কার্ডসহ, সকাল ৭টা–রাত ৮টা, কর্মদিবসে), শিক্ষার্থীর ক্ষেত্রেও সর্বনিম্ন ৳১০। এসি বাসে হাফ ভাড়া নেই, আনুমানিক ৳৫–৭/কিমি (সর্বনিম্ন ৳৩০)।
 * দূরত্ব: স্টপের অবস্থান থেকে সরলরেখা × ১.৩ (সড়কপথের আনুমানিক হিসাব); প্রতি বাসের ভাড়া তার নিজের রুটের স্টপ-থেকে-স্টপ দূরত্ব যোগ করে হিসাব করা।
 * রুটের তথ্যসূত্র (ক্রস-চেক: ডিসেম্বর ২০২৬): dhakabusroute.com, dhakabusroutes.com, sadikhasan.com/bus-route.php,
 * smartroutebd.com, lifebd360, wikiofinfo, allofbd.com (কিছু তথ্য টেমপ্লেট-ভুল, মিলিয়ে বাদ দেওয়া), BRTA/গেজেট সংবাদ (সেপ্টেম্বর ২০২৬: ২.৭০/কিমি, সর্বনিম্ন ১০)।
 * সতর্কতা: ঢাকার বাসরুটের কোনো একক অফিসিয়াল পূর্ণ তালিকা প্রকাশ্যে নেই; সাইটগুলো অনেকাংশে একই কমিউনিটি ডেটা পুনঃপ্রকাশ করে,
 * তাই ১০০% নিশ্চয়তা দেওয়া যায় না। বেশিরভাগ রুট ২+ সোর্সে মিলেছে, কিছু একক-সোর্স/ভ্যারিয়েন্ট; রুট বদলাতে পারে — ওঠার আগে যাচাই করুন। */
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
    ["newmarket", "নিউ মার্কেট", "New Market", 23.7335, 90.3854],
    ["dhakacollege", "ঢাকা কলেজ", "Dhaka College", 23.7335, 90.3854, 1],
    ["azimpur", "আজিমপুর", "Azimpur", 23.7285, 90.3849],
    ["edencollege", "ইডেন মহিলা কলেজ", "Eden Mohila College", 23.7285, 90.3849, 1],
    ["sadarghat", "সদরঘাট", "Sadarghat", 23.7085, 90.4106],
    ["kabinazrul", "কবি নজরুল কলেজ", "Kabi Nazrul College", 23.7085, 90.4106, 1],
    ["suhrawardy", "শহীদ সোহরাওয়ার্দী কলেজ", "Shaheed Suhrawardy College", 23.7085, 90.4106, 1],
    ["bakshi", "বকশী বাজার", "Bakshi Bazar", 23.7197, 90.3917],
    ["badrunnesa", "বেগম বদরুন্নেসা কলেজ", "Begum Badrunnesa College", 23.7197, 90.3917, 1],
    ["mohammadpur", "মোহাম্মদপুর", "Mohammadpur", 23.7662, 90.3589],
    ["jigatola", "ধানমন্ডি / জিগাতলা", "Dhanmondi / Jigatola", 23.7397, 90.3758],
    ["shyamoli", "শ্যামলী", "Shyamoli", 23.7739, 90.3654],
    ["gabtoli", "গাবতলী", "Gabtoli", 23.7837, 90.3444],
    ["technical", "টেকনিক্যাল", "Technical", 23.7828, 90.3548],
    ["banglacollege", "সরকারি বাঙলা কলেজ", "Govt Bangla College", 23.7803, 90.3489, 1],
    ["mohakhali", "মহাখালী", "Mohakhali", 23.7806, 90.4058],
    ["titumircollege", "সরকারি তিতুমীর কলেজ", "Govt Titumir College", 23.7806, 90.4058, 1],
    ["banani", "বনানী", "Banani", 23.7937, 90.4066],
    ["gulshan1", "গুলশান ১", "Gulshan 1", 23.7805, 90.4161],
    ["baddalink", "বাড্ডা লিংক রোড", "Badda Link Road", 23.7775, 90.4245],
    ["khilgaon", "খিলগাঁও", "Khilgaon", 23.7509, 90.4255],
    ["kamalapur", "কমলাপুর", "Kamalapur", 23.7320, 90.4258],
    ["keraniganj", "কেরানীগঞ্জ / বাবুবাজার", "Keraniganj / Babubazar", 23.7050, 90.3980],
    ["tongi", "টঙ্গী / আব্দুল্লাহপুর", "Tongi / Abdullahpur", 23.8930, 90.4020],
    ["gazipur", "গাজীপুর চৌরাস্তা", "Gazipur Chowrasta", 23.9980, 90.4200],
    ["savar", "সাভার", "Savar", 23.8583, 90.2667],
    ["demra", "ডেমরা / স্টাফ কোয়ার্টার", "Demra / Staff Quarter", 23.7200, 90.4850],
    ["narayanganj", "নারায়ণগঞ্জ (চাষাড়া)", "Narayanganj (Chashara)", 23.6238, 90.5000],
    ["senpara", "সেনপাড়া", "Senpara", 23.8030, 90.3700],
    ["taltala", "তালতলা", "Taltala", 23.7890, 90.3790],
    ["nabisco", "নাবিস্কো", "Nabisco", 23.7720, 90.4000],
    ["wireless", "ওয়্যারলেস গেট", "Wireless Gate", 23.7780, 90.4070],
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
    ["purabi", "পুরবী (মিরপুর)", "Purabi (Mirpur)", 23.8220, 90.3700],
    ["mirpur2", "মিরপুর ২", "Mirpur 2", 23.8005, 90.3625],
    ["mirpur6", "মিরপুর ৬", "Mirpur 6", 23.806, 90.358],
    ["mirpur7", "মিরপুর ৭", "Mirpur 7", 23.812, 90.36],
    ["sonyhall", "সনি হল", "Sony Hall", 23.7985, 90.3595],
    ["ansarcamp", "আনসার ক্যাম্প", "Ansar Camp", 23.7855, 90.351],
    ["commercecollege", "কমার্স কলেজ", "Commerce College", 23.7885, 90.3525],
    ["shishumela", "শিশু মেলা", "Shishu Mela", 23.7705, 90.3685],
    ["collegegate", "কলেজ গেট", "College Gate", 23.7665, 90.37],
    ["dhanmondi15", "ধানমন্ডি ১৫", "Dhanmondi 15", 23.7435, 90.3745],
    ["citycollege", "সিটি কলেজ", "City College", 23.7415, 90.3815],
    ["batasignal", "বাটা সিগন্যাল", "Bata Signal", 23.7395, 90.3895],
    ["katabon", "কাঁটাবন", "Katabon", 23.739, 90.3925],
    ["etimkhana", "আজিমপুর এতিমখানা", "Azimpur Etimkhana", 23.7265, 90.3835],
    ["dhakeshwari", "ঢাকেশ্বরী", "Dhakeshwari", 23.7225, 90.3885],
    ["boardoffice", "বোর্ড অফিস", "Board Office", 23.721, 90.3915],
    ["lalbagh", "লালবাগ", "Lalbagh", 23.7185, 90.3885],
    ["anandabazar", "আনন্দবাজার", "Anandabazar", 23.722, 90.402],
    ["nimtoli", "নীমতলী", "Nimtoli", 23.7235, 90.4045],
    ["bongobazar", "বঙ্গবাজার", "Bongobazar", 23.725, 90.406],
    ["fulbaria", "ফুলবাড়িয়া", "Fulbaria", 23.7265, 90.4075],
    ["nayabazar", "নয়াবাজার", "Naya Bazar", 23.7145, 90.4065],
    ["bangshal", "বংশাল", "Bangshal", 23.7125, 90.408],
    ["victoriapark", "ভিক্টোরিয়া পার্ক", "Victoria Park", 23.7095, 90.4115],
    ["gpo", "জিপিও", "GPO", 23.7295, 90.4095],
    ["pressclub", "প্রেস ক্লাব", "Press Club", 23.7335, 90.4055],
    ["matsyabhaban", "মৎস্য ভবন", "Matsya Bhaban", 23.7355, 90.4025],
    ["banglamotor", "বাংলামোটর", "Bangla Motor", 23.7455, 90.3955],
    ["khamarbari", "খামারবাড়ী", "Khamarbari", 23.7585, 90.3815],
    ["jahangirgate", "জাহাঙ্গীর গেট", "Jahangir Gate", 23.7725, 90.3905],
    ["chairmanbari", "চেয়ারম্যান বাড়ী", "Chairman Bari", 23.7845, 90.4045],
    ["kakoli", "কাকলী", "Kakoli", 23.7965, 90.4085],
    ["mes", "এমইএস", "MES", 23.8075, 90.4115],
    ["shewra", "শেওড়া", "Shewra", 23.8155, 90.4165],
    ["nadda", "নর্দা", "Nadda", 23.8035, 90.4245],
    ["bashtola", "বাঁশতলা", "Bashtola", 23.7955, 90.426],
    ["uttarbadda", "উত্তর বাড্ডা", "Uttar Badda", 23.7865, 90.4265],
    ["madhyabadda", "মধ্য বাড্ডা", "Madhya Badda", 23.7785, 90.426],
    ["merul", "মেরুল বাড্ডা", "Merul Badda", 23.7725, 90.4255],
    ["rampurabridge", "রামপুরা ব্রিজ", "Rampura Bridge", 23.7675, 90.4235],
    ["tvcenter", "টিভি সেন্টার", "TV Center", 23.7595, 90.4195],
    ["malibaghraigate", "মালিবাগ রেলগেট", "Malibagh Railgate", 23.7515, 90.4195],
    ["satrasta", "সাতরাস্তা", "Satrasta", 23.7585, 90.4055],
    ["nabisco", "নাবিস্কো", "Nabisco", 23.7635, 90.4045],
    ["tibbat", "তিব্বত", "Tibbat", 23.7685, 90.404],
    ["fdc", "এফডিসি", "FDC", 23.7545, 90.4005],
    ["tejgaon", "তেজগাঁও", "Tejgaon", 23.7615, 90.3965],
    ["bailyroad", "বেইলি রোড", "Baily Road", 23.7415, 90.4105],
    ["dainikbangla", "দৈনিক বাংলা", "Dainik Bangla", 23.7295, 90.4155],
    ["notredame", "নটর ডেম কলেজ", "Notre Dame College", 23.7275, 90.4195],
    ["tikatuli", "টিকাটুলি", "Tikatuli", 23.7235, 90.4235],
    ["dholaipar", "ধোলাইপাড়", "Dholaipar", 23.7025, 90.4285],
    ["postagola", "পোস্তগোলা", "Postagola", 23.6955, 90.4315],
    ["babubazar", "বাবুবাজার", "Babubazar", 23.7065, 90.4015],
    ["chunkutia", "চুনকুটিয়া", "Chunkutia", 23.6985, 90.3935],
    ["shankar", "শংকর", "Shankar", 23.7515, 90.3675],
    ["ringroad", "রিং রোড", "Ring Road", 23.7655, 90.3565],
    ["japangarden", "জাপান গার্ডেন সিটি", "Japan Garden City", 23.7625, 90.3515],
    ["rayerbazar", "রায়ের বাজার", "Rayer Bazar", 23.7415, 90.3645],
    ["rajlakshmi", "রাজলক্ষ্মী", "Rajlakshmi", 23.8625, 90.3985],
    ["abdullahpur", "আব্দুল্লাহপুর", "Abdullahpur", 23.8875, 90.4005],
    ["cheragali", "চেরাগ আলী", "Cherag Ali", 23.9155, 90.4055],
    ["tongistation", "টঙ্গী স্টেশন রোড", "Tongi Station Road", 23.8985, 90.4035],
    ["tarabo", "তারাবো", "Tarabo", 23.7255, 90.5055],
    ["signboard", "সাইনবোর্ড", "Sign Board", 23.7005, 90.4525],
    ["chittagongroad", "চিটাগাং রোড", "Chittagong Road", 23.6955, 90.4625],
    ["aminbazar", "আমিন বাজার", "Amin Bazar", 23.8005, 90.3255],
    ["hemayetpur", "হেমায়েতপুর", "Hemayetpur", 23.8225, 90.3055],
    ["balughat", "বালুঘাট", "Balughat", 23.8225, 90.3985],
    ["adamjee", "আদমজী ক্যান্টনমেন্ট কলেজ", "Adamjee Cantonment College", 23.7855, 90.3945],
    ["nabinagar", "নবীনগর", "Nabinagar", 23.887, 90.259],
    ["jahangirnagar", "জাহাঙ্গীরনগর", "Jahangirnagar", 23.878, 90.266],
    ["radiocolony", "রেডিও কলোনি", "Radio Colony", 23.866, 90.260],
    ["genda", "গ্যান্ডা", "Genda", 23.846, 90.278],
    ["banktown", "ব্যাংক টাউন", "Bank Town", 23.839, 90.288],
    ["fulbariasavar", "ফুলবাড়িয়া (সাভার)", "Fulbaria (Savar)", 23.833, 90.295],
    ["jholpur", "ঝোলপুর", "Jholpur", 23.828, 90.300],
    ["boliarpur", "বলিয়ারপুর", "Boliarpur", 23.815, 90.312],
    ["bhangabridge", "ভাঙ্গা ব্রিজ", "Bhanga Bridge", 23.807, 90.320],
    ["kurmitola", "কুর্মিটোলা", "Kurmitola", 23.832, 90.405],
    ["matikata", "মাটিকাটা", "Matikata", 23.825, 90.397],
    ["kanchpur", "কাঁচপুর", "Kanchpur", 23.705, 90.505],
    ["shanirakhra", "শনির আখড়া", "Shanir Akhra", 23.702, 90.442],
    ["matuail", "মাতুয়াইল", "Matuail", 23.700, 90.460],
    ["sanarpar", "সানারপাড়", "Sanarpar", 23.698, 90.468],
    ["dayaganj", "দয়াগঞ্জ", "Dayaganj", 23.708, 90.422],
    ["tatibazar", "তাঁতীবাজার", "Tati Bazar", 23.711, 90.408],
    ["shahjahanpur", "শাহজাহানপুর", "Shahjahanpur", 23.741, 90.421],
    ["khilgaonrailgate", "খিলগাঁও রেলগেট", "Khilgaon Railgate", 23.748, 90.421],
    ["sahepratap", "সাহেপ্রতাপ মোড় (নরসিংদী)", "Sahepratap Mor (Narsingdi)", 23.90974, 90.68794],
    ["gausia", "গাউছিয়া", "Gausia", 23.79181, 90.61204],
    ["kanchan", "কাঞ্চন", "Kanchan", 23.83158, 90.56177],
    ["feet300", "৩০০ ফিট", "300 Feet", 23.828, 90.470],
    ["panthapath", "পান্থপথ", "Panthapath", 23.751, 90.386],
    ["kawla", "কাওলা", "Kawla", 23.839, 90.409],
    ["rajdhanimarket", "রাজধানী মার্কেট", "Rajdhani Market", 23.722, 90.422],
    ["joykali", "জয়কলী মন্দির", "Joy Kali Mandir", 23.7235, 90.419],
    ["rayerbag", "রায়েরবাগ", "Rayerbag", 23.701, 90.448],
    ["kajla", "কাজলা", "Kajla", 23.704, 90.437],
    ["raysahebbazar", "রায় সাহেব বাজার", "Ray Saheb Bazar", 23.710, 90.412]
  ];
  var BY = {};
  STOPS.forEach(function (s) { BY[s[0]] = s; });

  /* [বাংলা নাম, English name, স্টপের ক্রম, {ac:1} এসি হলে] — পরিচিত রুটের গাইড, স্টপ সবগুলো নয় */
  var ROUTES = [
    ["৭ নং", "7 No", ["gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gpo", "gulistan", "nayabazar", "bangshal", "sadarghat"]],
    ["৮ নং", "8 No", ["gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "khamarbari", "farmgate", "karwan", "banglamotor", "shahbagh", "matsyabhaban", "pressclub", "paltan", "motijheel", "dainikbangla", "notredame", "tikatuli", "sayedabad", "jatrabari"]],
    ["ফাল্গুন", "Falgun", ["azimpur", "nilkhet", "newmarket", "sciencelab", "batasignal", "katabon", "shahbagh", "kakrail", "shantinagar", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "baddalink", "badda", "uttarbadda", "bashtola", "shahjadpur", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding"]],
    ["ভিআইপি সিটি (সাবেক ভিআইপি ২৭)", "VIP City (ex VIP 27)", ["gazipur", "boardbazar", "tongistation", "tongi", "abdullahpur", "housebuilding", "uttara", "airport", "kuril", "shewra", "mes", "kakoli", "banani", "mohakhali", "jahangirgate", "bijoy", "farmgate", "kalabagan", "citycollege", "newmarket", "nilkhet", "azimpur", "dhakeshwari"]],
    ["পিপিবি সিটি (সাবেক বিকাশ/প্রজাপতি)", "PPB City (ex Bikash/Prajapati)", ["bosila", "mohammadpur", "asadgate", "collegegate", "shyamoli", "kalyanpur", "darussalam", "technical", "banglacollege", "ansarcamp", "mirpur1", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["বেস্ট শতাব্দী এসি", "Best Satabdi AC", ["azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "farmgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "diabari"], { ac: 1 }],
    ["রাইদা", "Raida", ["postagola", "dholaipar", "jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibaghraigate", "rampura", "rampurabridge", "merul", "madhyabadda", "badda", "uttarbadda", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "diabari"]],
    ["গ্রেট তুরাগ", "Great Turag", ["jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "uttarbadda", "badda", "shahjadpur", "bashtola", "nadda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "tongi"]],
    ["ভিক্টর ক্লাসিক", "Victor Classic", ["sadarghat", "bangshal", "nayabazar", "gulistan", "motijheel", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "uttarbadda", "badda", "shahjadpur", "bashtola", "nadda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "diabari"]],
    ["ভিক্টর পরিবহন", "Victor Paribahan", ["sadarghat", "bangshal", "nayabazar", "gulistan", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "baddalink", "badda", "uttarbadda", "kuril"]],
    ["সুপ্রভাত", "Supravat", ["sadarghat", "bangshal", "nayabazar", "gulistan", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "baddalink", "badda", "uttarbadda", "kuril", "airport", "uttara", "tongi"]],
    ["আকাশ", "Akash", ["keraniganj", "babubazar", "nayabazar", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi"]],
    ["মিডলাইন", "Midline", ["mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gulistan", "motijheel", "kamalapur", "basabo", "khilgaon"]],
    ["মেগা সিটি / রাজা সিটি", "Mega City / Raja City", ["postagola", "dholaipar", "gulistan", "paltan", "pressclub", "shahbagh", "batasignal", "sciencelab", "citycollege", "jigatola", "dhanmondi15", "shankar", "mohammadpur", "bosila"]],
    ["তরঙ্গ প্লাস", "Taranga Plus", ["mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "motijheel", "malibagh", "malibaghraigate", "tvcenter", "rampura", "banasree"]],
    ["রমজান আলী সিটি", "Ramzan Ali City", ["bosila", "mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "shahbagh", "matsyabhaban", "kakrail", "shantinagar", "malibagh", "malibaghraigate", "rampura", "rampurabridge", "banasree", "demra"]],
    ["চিড়িয়াখানা সিটি (সাবেক দিশারী/তানজিল)", "Chiriakhana City (ex Dishari/Tanjil)", ["mirpurzoo", "mirpur1", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "kalabagan", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "fulbaria", "nayabazar", "babubazar", "keraniganj"]],
    ["ঢাকা মেট্রো", "Dhaka Metro", ["mirpur1", "commercecollege", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "kalabagan", "sciencelab", "newmarket", "nilkhet", "azimpur"]],
    ["বিকল্প সুপার", "Bikalpa Super", ["mirpur12", "pallabi", "purabi", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "shyamoli", "shishumela", "collegegate", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "newmarket", "nilkhet", "azimpur", "palashi", "gulistan", "motijheel"]],
    ["নিসর্গ", "Nishorgo", ["mirpur14", "mirpur10", "kazipara", "shewrapara", "agargaon", "mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "newmarket", "nilkhet", "azimpur"]],
    ["৬ নং", "6 No", ["kamalapur", "motijheel", "gulistan", "gpo", "paltan", "kakrail", "shantinagar", "malibagh", "moghbazar", "satrasta", "fdc", "karwan", "farmgate", "bijoy", "jahangirgate", "mohakhali", "gulshan1", "gulshan2", "notunbazar"]],
    ["শিখর", "Shikhor", ["mirpur12", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "bijoy", "farmgate", "karwan", "banglamotor", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gpo", "gulistan", "sayedabad", "jatrabari"]],
    ["বেস্ট ট্রান্সপোর্ট (১৫ নং)", "Best Transport (15 No)", ["mirpur10", "kazipara", "shewrapara", "agargaon", "farmgate", "karwan", "banglamotor", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gpo", "gulistan", "motijheel", "dainikbangla", "notredame", "tikatuli", "sayedabad", "jatrabari"]],
    ["আলিফ", "Alif", ["mirpur1", "sonyhall", "mirpur2", "mirpur10", "senpara", "kazipara", "shewrapara", "taltala", "agargaon", "bijoy", "jahangirgate", "mohakhali", "wireless", "gulshan1", "baddalink", "uttarbadda", "madhyabadda", "merul", "rampurabridge", "rampura", "banasree"]],
    ["বিহঙ্গ", "Bihongo", ["mirpur12", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "bijoy", "jahangirgate", "mohakhali", "gulshan1", "badda", "notunbazar"]],
    ["অ্যাকটিভ", "Active", ["mohammadpur", "adabor", "shyamoli", "technical", "ansarcamp", "mirpur1", "sonyhall", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["আছিম", "Achim", ["gabtoli", "technical", "ansarcamp", "commercecollege", "mirpur1", "sonyhall", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "kuril", "bashundhara", "nadda", "notunbazar", "shahjadpur", "bashtola", "uttarbadda", "badda", "baddalink", "madhyabadda", "merul", "rampurabridge", "rampura", "banasree", "demra"]],
    ["বৈশাখী", "Boishakhi", ["savar", "hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "agargaon", "mohakhali", "gulshan1", "baddalink", "bashtola", "shahjadpur", "notunbazar"]],
    ["অগ্রদূত", "Agradut", ["savar", "hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "agargaon", "bijoy", "jahangirgate", "mohakhali", "baddalink", "uttarbadda", "shahjadpur", "bashtola", "nadda", "notunbazar"]],
    ["মৌমিতা", "Moumita", ["narayanganj", "chittagongroad", "signboard", "jatrabari", "sayedabad", "gulistan", "chankharpul", "bakshi", "azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "collegegate", "shishumela", "shyamoli", "kalyanpur", "darussalam", "technical", "gabtoli", "aminbazar", "hemayetpur", "savar"]],
    ["ঠিকানা", "Thikana", ["signboard", "jatrabari", "sayedabad", "gulistan", "chankharpul", "bakshi", "azimpur", "nilkhet", "newmarket", "citycollege", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "collegegate", "shishumela", "shyamoli", "kalyanpur", "darussalam", "technical", "gabtoli", "aminbazar", "hemayetpur", "savar"]],
    ["নিলাচল", "Nilachol", ["chittagongroad", "signboard", "jatrabari", "sayedabad", "gulistan", "chankharpul", "bakshi", "azimpur", "nilkhet", "newmarket", "citycollege", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "collegegate", "shishumela", "shyamoli", "kalyanpur", "darussalam", "technical", "gabtoli", "aminbazar", "hemayetpur", "savar"]],
    ["সাভার পরিবহন", "Savar Paribahan", ["sadarghat", "bangshal", "nayabazar", "gulistan", "gpo", "paltan", "pressclub", "matsyabhaban", "shahbagh", "katabon", "batasignal", "sciencelab", "kalabagan", "dhanmondi32", "dhanmondi27", "asadgate", "collegegate", "shishumela", "shyamoli", "kalyanpur", "technical", "gabtoli", "aminbazar", "hemayetpur", "savar"]],
    ["আজমী", "Ajmi", ["savar", "hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "citycollege", "newmarket", "nilkhet", "azimpur", "bakshi", "chankharpul", "gulistan", "sayedabad", "jatrabari", "signboard", "chittagongroad"]],
    ["অনাবিল সুপার", "Anabil Super", ["signboard", "jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "uttarbadda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["গ্রিন অনাবিল", "Green Anabil", ["narayanganj", "chittagongroad", "signboard", "jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "uttarbadda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["বলাকা", "Balaka", ["sayedabad", "kamalapur", "malibagh", "moghbazar", "satrasta", "nabisco", "tibbat", "mohakhali", "chairmanbari", "banani", "khilkhet", "airport", "uttara", "tongi", "tongistation", "cheragali", "boardbazar", "gazipur"]],
    ["এয়ারপোর্ট বঙ্গবন্ধু এভিনিউ", "Airport Bangabandhu Avenue", ["fulbaria", "gpo", "paltan", "pressclub", "matsyabhaban", "shahbagh", "banglamotor", "karwan", "farmgate", "bijoy", "jahangirgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["গাজীপুর পরিবহন", "Gazipur Paribahan", ["motijheel", "paltan", "kakrail", "shantinagar", "malibagh", "moghbazar", "satrasta", "nabisco", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["বিআরটিসি", "BRTC", ["motijheel", "gulistan", "shahbagh", "farmgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "airport", "uttara", "tongi"]],
    ["বিআরটিসি এসি (এলিভেটেড)", "BRTC AC (Elevated)", ["jasimuddin", "airport", "farmgate", "bijoy"], { ac: 1 }],
    ["লাব্বাইক", "Labbaik", ["savar", "hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "khamarbari", "farmgate", "karwan", "banglamotor", "moghbazar", "malibagh", "khilgaon", "basabo", "mugda", "sayedabad", "jatrabari", "signboard"]],
    ["এম এম লাভলী", "MM Lovely", ["savar", "hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "khamarbari", "farmgate", "karwan", "banglamotor", "moghbazar", "malibagh", "khilgaon", "basabo", "mugda", "sayedabad", "jatrabari", "signboard"]],
    ["দেওয়ান", "Dewan", ["azimpur", "nilkhet", "newmarket", "sciencelab", "citycollege", "katabon", "shahbagh", "banglamotor", "karwan", "farmgate", "jahangirgate", "mohakhali", "gulshan1", "baddalink", "uttarbadda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril"]],
    ["স্বাধীন", "Shadhin", ["bosila", "mohammadpur", "asadgate", "khamarbari", "farmgate", "karwan", "banglamotor", "moghbazar", "malibagh", "malibaghraigate", "rampura", "rampurabridge", "banasree", "demra"]],
    ["স্বাধীন এক্সপ্রেস", "Shadhin Express", ["mirpur12", "pallabi", "purabi", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "khamarbari", "farmgate", "karwan", "banglamotor", "shahbagh", "pressclub", "paltan", "gpo", "gulistan", "nayabazar", "babubazar", "keraniganj"]],
    ["৪ নং", "4 No", ["balughat", "adamjee", "jahangirgate", "bijoy", "farmgate", "karwan", "banglamotor", "shahbagh", "paltan", "gulistan", "motijheel"]],
    ["আজমেরী গ্লোরী", "Ajmeri Glory", ["sadarghat", "nayabazar", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "nabisco", "mohakhali", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["আসমানী", "Asmani", ["abdullahpur", "housebuilding", "uttara", "rajlakshmi", "jasimuddin", "airport", "khilkhet", "kuril", "bashundhara", "nadda", "notunbazar", "bashtola", "shahjadpur", "uttarbadda", "badda", "madhyabadda", "merul", "rampurabridge", "banasree", "demra", "tarabo"]],
    ["গ্রীন ঢাকা", "Green Dhaka", ["motijheel", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "tvcenter", "rampura", "merul", "madhyabadda", "uttarbadda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "housebuilding", "abdullahpur"]],
    ["স্কাইলাইন", "Skyline", ["sadarghat", "nayabazar", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "nabisco", "mohakhali", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["প্রচেষ্টা", "Prochesta", ["keraniganj", "chunkutia", "babubazar", "nayabazar", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "tvcenter", "rampura", "merul", "madhyabadda", "uttarbadda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "housebuilding", "abdullahpur"]],
    ["নিউ ভিশন", "New Vision", ["mirpurzoo", "mirpur1", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "khamarbari", "farmgate", "karwan", "banglamotor", "shahbagh", "pressclub", "paltan", "motijheel"]],
    ["মিরপুর ইউনাইটেড", "Mirpur United", ["sadarghat", "nayabazar", "gulistan", "paltan", "pressclub", "shahbagh", "banglamotor", "karwan", "farmgate", "khamarbari", "agargaon", "shewrapara", "kazipara", "mirpur10", "mirpur11", "purabi", "pallabi", "mirpur12"]],
    ["রানওয়ে এক্সপ্রেস", "Runway Express", ["keraniganj", "babubazar", "sadarghat", "nayabazar", "gulistan", "paltan", "pressclub", "shahbagh", "banglamotor", "karwan", "farmgate", "agargaon", "shewrapara", "kazipara", "mirpur10", "mirpur11", "mirpur12", "ecb"]],
    ["মৈত্রী", "Moitri", ["mohammadpur", "shankar", "jigatola", "sciencelab", "shahbagh", "paltan", "motijheel"]],
    ["রাজধানী সুপার", "Rajdhani Super", ["hemayetpur", "gabtoli", "technical", "ansarcamp", "mirpur1", "sonyhall", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "kuril", "bashundhara", "nadda", "notunbazar", "bashtola", "shahjadpur", "uttarbadda", "badda", "baddalink", "madhyabadda", "merul", "rampurabridge", "banasree", "demra"]],
    ["শতাব্দী", "Shatabdi", ["motijheel", "paltan", "kakrail", "malibagh", "moghbazar", "satrasta", "nabisco", "mohakhali", "chairmanbari", "banani", "kakoli", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["প্রভাতী বনশ্রী", "Provati Banasree", ["fulbaria", "gpo", "paltan", "kakrail", "shantinagar", "malibagh", "moghbazar", "satrasta", "nabisco", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["বাসমতি", "Basumati Transport", ["gabtoli", "technical", "mirpur1", "sonyhall", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["তেঁতুলিয়া", "Tetulia", ["mohammadpur", "japangarden", "ringroad", "adabor", "shyamoli", "shishumela", "agargaon", "shewrapara", "kazipara", "mirpur10", "mirpur11", "purabi", "pallabi", "kalshi", "ecb", "mes", "shewra", "kuril", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["উইনার", "Winner", ["azimpur", "nilkhet", "newmarket", "sciencelab", "citycollege", "kalabagan", "karwan", "nabisco", "mohakhali", "gulshan1", "baddalink", "uttarbadda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril"]],
    ["ঢাকা নগর পরিবহন এসি", "Dhaka Nagar Paribahan AC", ["gabtoli", "shyamoli", "kalabagan", "sciencelab", "batasignal", "katabon", "shahbagh", "gulistan", "jatrabari", "signboard", "chittagongroad", "narayanganj"], { ac: 1 }],
    ["অর্ণব", "Arnob", ["hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "agargaon", "bijoy", "jahangirgate", "mohakhali", "baddalink", "madhyabadda", "merul", "rampurabridge", "banasree", "demra"]],
    ["রবরব", "Robrob", ["gabtoli", "technical", "ansarcamp", "mirpur1", "mirpur2", "mirpur10", "purabi", "kalshi", "ecb", "mes", "banani", "kakoli", "gulshan2", "gulshan1", "baddalink", "merul", "rampurabridge", "banasree"]],
    ["ফোর স্টার সিটি (সাবেক সময়/মালঞ্চ)", "Four Star City (ex Somoy/Malancha)", ["bosila", "mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "shahbagh", "paltan", "gulistan", "sayedabad", "jatrabari", "signboard", "chittagongroad"]],
    ["৯ নং", "9 No", ["collegegate", "shishumela", "shyamoli", "kalyanpur", "darussalam", "technical", "banglacollege", "ansarcamp", "mirpur1", "sonyhall", "mirpur2", "pallabi", "mirpur12"]],
    ["বাহন", "Bahon", ["mirpur14", "mirpur10", "mirpur2", "mirpur1", "ansarcamp", "banglacollege", "technical", "darussalam", "kalyanpur", "shyamoli", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "sciencelab", "katabon", "shahbagh", "pressclub", "paltan", "motijheel", "kamalapur", "mugda", "basabo", "khilgaon"]],
    ["বন্ধু পরিবহন", "Bondhu Paribahan", ["gulistan", "gpo", "paltan", "kakrail", "shantinagar", "malibagh", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "shahjadpur", "bashtola", "notunbazar"]],
    ["মাঞ্জিল এক্সপ্রেস", "Manjil Express", ["chittagongroad", "signboard", "jatrabari", "sayedabad", "gulistan", "gpo", "paltan", "kakrail", "malibagh", "moghbazar", "satrasta", "nabisco", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["ছালছাবিল", "Salsabil", ["postagola", "dholaipar", "jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "uttarbadda", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
    ["দেশ বাংলা", "Desh Bangla", ["postagola", "dholaipar", "jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibagh", "rampura", "rampurabridge", "merul", "badda", "uttarbadda", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["জে এম সুপার", "JM Super", ["jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "uttarbadda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi"]],
    ["এলিট / জাবালে নুর", "Elite / Jabale Noor", ["agargaon", "shewrapara", "kazipara", "mirpur10", "mirpur11", "purabi", "pallabi", "kalshi", "kuril", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["আকিক", "Akik", ["ansarcamp", "mirpur1", "sonyhall", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "mes", "shewra", "kuril", "bashundhara", "nadda", "notunbazar", "bashtola", "shahjadpur", "uttarbadda"]],
    ["আল মক্কা", "Al Makka", ["motijheel", "gulistan", "gpo", "paltan", "kakrail", "shantinagar", "malibagh", "moghbazar", "nabisco", "mohakhali", "chairmanbari", "kakoli", "banani", "ecb", "kalshi", "purabi", "mirpur10", "mirpur2", "mirpur1"]],
    ["আশীর্বাদ", "Ashirbad", ["mirpur2", "mirpur1", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "citycollege", "newmarket", "nilkhet", "azimpur"]],
    ["লাল সবুজ এসি", "Lal Sabuj AC", ["savar", "hemayetpur", "aminbazar", "gabtoli", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "khamarbari", "farmgate", "karwan", "banglamotor", "shahbagh", "pressclub", "paltan", "gpo", "gulistan", "motijheel"], { ac: 1 }],
    ["সিটি লিংক", "City Link", ["chittagongroad", "signboard", "jatrabari", "sayedabad", "gulistan", "gpo", "paltan", "pressclub", "matsyabhaban", "shahbagh", "batasignal", "sciencelab", "citycollege", "jigatola", "dhanmondi15", "shankar", "mohammadpur", "bosila"]],
    ["এফটিসিএল", "FTCL", ["mohammadpur", "shankar", "jigatola", "citycollege", "sciencelab", "batasignal", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gpo", "gulistan", "sayedabad", "jatrabari", "signboard", "chittagongroad"]],
    /* ক্যাম্পাস বাস — প্ল্যানারের ভিতরেই; ভাড়া বানানো হয়নি, কলেজ/পাস থেকে যাচাই করতে হবে */
    ["শুভযাত্রা", "Shuvojatra", ["savar", "gabtoli", "technical", "kalyanpur", "shyamoli", "farmgate", "karwan", "shahbagh", "gulistan", "motijheel", "sayedabad", "jatrabari"]],
    ["খাজাবাবা", "Khajababa", ["mirpur10", "kazipara", "shewrapara", "agargaon", "farmgate", "karwan", "shahbagh", "gulistan", "motijheel", "sayedabad", "jatrabari"]],
    ["মেঘলা", "Meghla", ["mirpur10", "agargaon", "farmgate", "malibagh", "rampura", "badda", "kuril", "airport", "uttara"]],
    ["ইতিহাস", "Itihash", ["savar", "gabtoli", "mirpur1", "mirpur10", "agargaon", "farmgate", "shahbagh", "gulistan"]],
    ["ওয়েলকাম", "Welcome", ["gabtoli", "shyamoli", "farmgate", "shahbagh", "gulistan", "motijheel", "sayedabad", "jatrabari"]],
    ["ভূঁইয়া", "Bhuiyan", ["mohammadpur", "dhanmondi32", "newmarket", "shahbagh", "farmgate", "mohakhali", "banani", "airport", "uttara"]],
    ["গাজীপুর-গুলিস্তান", "Gazipur-Gulistan", ["gazipur", "tongi", "abdullahpur", "uttara", "airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan"]],
    ["ইকবাল", "Iqbal", ["uttara", "airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan", "sadarghat"]],
    ["বাহাদুর শাহ", "Bahadur Shah", ["sadarghat", "gulistan", "motijheel", "malibagh", "rampura", "badda", "kuril", "airport", "uttara", "tongi"]],
    ["আয়াত", "Ayat", ["mirpur10", "agargaon", "farmgate", "shahbagh", "motijheel", "malibagh", "rampura", "badda"]],
    ["ট্রান্স সিলভা", "Trans Silva", ["gabtoli", "mirpur1", "mirpur10", "agargaon", "farmgate", "shahbagh", "gulistan", "sayedabad", "jatrabari"]],
    ["মিরপুর মেট্রো", "Mirpur Metro", ["mirpur1", "mirpur10", "agargaon", "farmgate", "shahbagh", "newmarket", "azimpur"]],
    ["মিরপুর সুপার লিংক", "Mirpur Super Link", ["mirpur10", "agargaon", "shyamoli", "asadgate", "dhanmondi32", "newmarket", "azimpur"]],
    ["ঢাকা চাকা এসি", "Dhaka Chaka AC", ["tongi", "abdullahpur", "uttara", "airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan", "azimpur"], { ac: 1 }],
    ["হিমালয়", "Himaloy", ["kanchpur", "jatrabari", "sayedabad", "motijheel", "malibagh", "rampura", "badda", "kuril", "airport", "uttara"]],
    ["মেঘালয়", "Meghaloy", ["kanchpur", "jatrabari", "gulistan", "shahbagh", "farmgate", "agargaon", "mirpur10"]],
    ["দোয়েল", "Doel", ["kanchpur", "jatrabari", "sayedabad", "motijheel", "malibagh", "rampura", "badda", "kuril", "airport", "uttara"]],
    ["বোরাক", "Borak", ["kanchpur", "jatrabari", "gulistan", "shahbagh", "farmgate", "mohakhali", "airport", "uttara"]],
    ["শ্রাবণ", "Srabon", ["kanchpur", "jatrabari", "sayedabad", "motijheel", "malibagh", "khilgaon", "rampura", "badda"]],
    ["স্বদেশ", "Swadesh", ["kanchpur", "jatrabari", "gulistan", "motijheel", "malibagh", "rampura", "badda", "kuril", "airport"]],
    ["আশুলিয়া এক্সপ্রেস", "Ashulia Express", ["abdullahpur", "uttara", "airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan", "sadarghat"]],
    ["সিটি বন্ধন", "City Bandhan", ["airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan"]],
    ["উৎসব", "Utshab", ["airport", "kuril", "badda", "rampura", "malibagh", "gulistan"]],
    ["ক্যান্টনমেন্ট বাস", "Cantonment Bus", ["mirpur10", "mirpur1", "gabtoli", "shyamoli", "farmgate", "shahbagh", "gulistan", "sadarghat"]],
    ["বিজয় (বাংলা কলেজ)", "Bijoy (Bangla College)", ["nabinagar", "jahangirnagar", "radiocolony", "savar", "genda", "banktown", "fulbariasavar", "jholpur", "hemayetpur", "boliarpur", "bhangabridge", "aminbazar", "gabtoli", "banglacollege"], { campus: 1, college: ["সরকারি বাঙলা কলেজ", "Govt Bangla College"], sched: ["সকাল ৭:৩৫ নবীনগর থেকে, ক্যাম্পাস ৮:৪৫", "7:35 AM from Nabinagar, campus 8:45"] }],
    ["মুক্তি (বাংলা কলেজ)", "Mukti (Bangla College)", ["nabinagar", "savar", "hemayetpur", "gabtoli", "banglacollege"], { campus: 1, college: ["সরকারি বাঙলা কলেজ", "Govt Bangla College"], sched: ["সকাল ৭:২৫/৭:৩০ নবীনগর থেকে, ফেরত দুপুর ২:৩০", "7:25/7:30 AM from Nabinagar, return 2:30 PM"] }],
    ["স্বাধীনতা (বাংলা কলেজ)", "Swadhinata (Bangla College)", ["kuril", "kurmitola", "matikata", "ecb", "kalshi", "mirpur2", "mirpur1", "banglacollege"], { campus: 1, college: ["সরকারি বাঙলা কলেজ", "Govt Bangla College"], sched: ["সকাল ৭:৪০ কুড়িল বিশ্বরোড থেকে", "7:40 AM from Kuril Bishwa Road"] }],
    ["সৌহার্দ্য (তিতুমীর)", "Souhardya (Titumir)", ["abdullahpur", "housebuilding", "uttara", "rajlakshmi", "jasimuddin", "airport", "khilkhet", "kuril", "bashundhara", "notunbazar", "uttarbadda", "baddalink", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["সকাল ৭টা আব্দুল্লাহপুর থেকে, ফেরত বিকেল ৩:১০", "7:00 AM from Abdullahpur, return 3:10 PM"] }],
    ["সাদা সুন্দরী (তিতুমীর)", "Sada Sundori (Titumir)", ["boardbazar", "uttara", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["সকাল ৬:৫৫ বোর্ড বাজার থেকে, ফেরত বিকেল ৩:১০", "6:55 AM from Board Bazar, return 3:10 PM"] }],
    ["সম্পর্ক (তিতুমীর)", "Somporko (Titumir)", ["signboard", "matuail", "mugda", "gulshan1", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["সকাল ৬:৪৫ সাইনবোর্ড থেকে, ফেরত বিকেল ৩:১০", "6:45 AM from Signboard, return 3:10 PM"] }],
    ["চলন্তিকা (তিতুমীর)", "Cholontika (Titumir)", ["gulistan", "kakrail", "malibagh", "rampura", "gulshan1", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["সকাল ৭:৩০ গুলিস্তান থেকে, ফেরত বিকেল ৩:১০", "7:30 AM from Gulistan, return 3:10 PM"] }],
    ["BRTC (তিতুমীর ক্যাম্পাস)", "BRTC (Titumir Campus)", ["nabinagar", "savar", "gabtoli", "shyamoli", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["সকাল ৭টা নবীনগর থেকে, ফেরত বিকেল ৩:১০", "7:00 AM from Nabinagar, return 3:10 PM"] }],
    ["অগ্নিবীণা (কবি নজরুল)", "Agnibina (Kabi Nazrul)", ["demra", "chittagongroad", "signboard", "shanirakhra", "jatrabari", "sayedabad", "gulistan", "kabinazrul"], { campus: 1, college: ["কবি নজরুল কলেজ", "Kabi Nazrul College"], sched: ["সকাল ৭:১৫ আপ, বিকেল ৩টা ডাউন", "Up 7:15 AM, down 3:00 PM"] }],
    ["বিদ্রোহী (কবি নজরুল)", "Bidrohi (Kabi Nazrul)", ["rampurabridge", "tvcenter", "malibagh", "khilgaon", "khilgaonrailgate", "mugda", "sayedabad", "gulistan", "tatibazar", "raysahebbazar", "kabinazrul"], { campus: 1, college: ["কবি নজরুল কলেজ", "Kabi Nazrul College"], sched: ["সকাল ৭:১৫ আপ, বিকেল ৩টা ডাউন", "Up 7:15 AM, down 3:00 PM"] }],
    ["ক্যাম্পাস রুট ০১ (সোহরাওয়ার্দী)", "Campus Route 01 (Suhrawardy)", ["chittagongroad", "sanarpar", "signboard", "matuail", "shanirakhra", "jatrabari", "dholaipar", "dayaganj", "suhrawardy"], { campus: 1, college: ["শহীদ সোহরাওয়ার্দী কলেজ", "Shaheed Suhrawardy College"], sched: ["ছাড়ার সময় কলেজ অফিস থেকে যাচাই করুন", "Verify departure time from college office"] }],
    ["ক্যাম্পাস রুট ০২ (সোহরাওয়ার্দী)", "Campus Route 02 (Suhrawardy)", ["baddalink", "rampura", "malibagh", "khilgaon", "basabo", "kamalapur", "mugda", "sayedabad", "dayaganj", "suhrawardy"], { campus: 1, college: ["শহীদ সোহরাওয়ার্দী কলেজ", "Shaheed Suhrawardy College"], sched: ["ছাড়ার সময় কলেজ অফিস থেকে যাচাই করুন", "Verify departure time from college office"] }],
    ["রজনীগন্ধা (ইডেন)", "Rajanigandha (Eden)", ["kanchpur", "chittagongroad", "signboard", "rayerbag", "matuail", "shanirakhra", "kajla", "jatrabari", "dayaganj", "rajdhanimarket", "edencollege"], { campus: 1, college: ["ইডেন মহিলা কলেজ", "Eden Mohila College"], sched: ["সকাল ৭টা কাঁচপুর থেকে, ফেরত বিকেল ৩টা", "7:00 AM from Kanchpur, return 3:00 PM"] }],
    ["অপরাজিতা (ইডেন)", "Aparajita (Eden)", ["nabinagar", "savar", "edencollege"], { campus: 1, college: ["ইডেন মহিলা কলেজ", "Eden Mohila College"], sched: ["সকাল ৭:১৫, ফেরত বিকেল ৩টা; রুট বদলেছে বলে খবর আছে — কলেজ নোটিশে যাচাই করুন", "7:15 AM, return 3:00 PM; route reportedly changed — verify from college notice"] }],
    ["দোলনচাঁপা (ইডেন)", "Dolonchapa (Eden)", ["abdullahpur", "housebuilding", "uttara", "rajlakshmi", "jasimuddin", "airport", "kawla", "khilkhet", "kuril", "shewra", "banani", "mohakhali", "edencollege"], { campus: 1, college: ["ইডেন মহিলা কলেজ", "Eden Mohila College"], sched: ["সকাল ৭টা আব্দুল্লাহপুর থেকে, ফেরত বিকেল ৩টা (শিক্ষার্থীদের পোস্ট অনুযায়ী — যাচাই করুন)", "7:00 AM from Abdullahpur, return 3:00 PM (per student post — verify)"] }],
    ["রক্তকরবী (ইডেন)", "Raktokorobi (Eden)", ["jatrabari", "dholaipar", "dayaganj", "rajdhanimarket", "joykali", "gulistan", "edencollege"], { campus: 1, college: ["ইডেন মহিলা কলেজ", "Eden Mohila College"], sched: ["সকাল ৭:৪৫, ফেরত বিকেল ৩:১৫ (শিক্ষার্থীদের তথ্য অনুযায়ী — যাচাই করুন)", "7:45 AM, return 3:15 PM (per student info — verify)"] }],
    ["বীরশ্রেষ্ঠ মতিউর রহমান (তিতুমীর)", "Birshreshtha Motiur Rahman (Titumir)", ["sahepratap", "gausia", "kanchan", "feet300", "kuril", "banani", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["সকাল ৬:৪৫/৬:৫০ সাহেপ্রতাপ মোড় থেকে (সময় যাচাই করুন), ফেরত বিকেল ৩:১০", "6:45/6:50 AM from Sahepratap Mor (verify time), return 3:10 PM"] }],
    ["অগ্নিবীণা (তিতুমীর)", "Agnibina (Titumir)", ["azimpur", "newmarket", "kalabagan", "panthapath", "farmgate", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["পুরনো শিডিউল অনুযায়ী সকাল ৭:২০, ফেরত বিকেল ৩টা — কলেজ নোটিশে যাচাই করুন", "Older schedule: 7:20 AM, return 3:00 PM — verify from college notice"] }],
    ["সোনার তরী (তিতুমীর)", "Sonar Tori (Titumir)", ["banglacollege", "mirpur1", "mirpur2", "mirpur10", "kazipara", "shewrapara", "agargaon", "titumircollege"], { campus: 1, college: ["সরকারি তিতুমীর কলেজ", "Govt Titumir College"], sched: ["পুরনো শিডিউল অনুযায়ী সকাল ৭:২০, ফেরত বিকেল ৩টা — কলেজ নোটিশে যাচাই করুন", "Older schedule: 7:20 AM, return 3:00 PM — verify from college notice"] }],
    ["রুট ১ (ঢাকা কলেজ)", "Dhaka College Route 1", ["dhakacollege", "jigatola", "mohammadpur", "bosila"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; বসিলা (বেড়িবাঁধ) থেকে ৭টা/৯টা (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Bosila 7:00/9:00 (official notice, Sep 2026)"] }],
    ["রুট ২ (ঢাকা কলেজ)", "Dhaka College Route 2", ["dhakacollege", "asadgate", "technical", "mirpur1", "mirpur10"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; মিরপুর ১০ থেকে ৬:৪৫/৮:৫০ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Mirpur 10 6:45/8:50 (official notice, Sep 2026)"] }],
    ["রুট ৩ (ঢাকা কলেজ)", "Dhaka College Route 3", ["dhakacollege", "farmgate", "mohakhali", "airport", "rajlakshmi"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; রাজলক্ষ্মী থেকে ৬:৩৫/৮:৫০ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Rajlakshmi 6:35/8:50 (official notice, Sep 2026)"] }],
    ["রুট ৪ (ঢাকা কলেজ)", "Dhaka College Route 4", ["dhakacollege", "hatirjheel", "madhyabadda"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; মধ্য বাড্ডা থেকে ৭টা/৮:৫৫ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Madhya Badda 7:00/8:55 (official notice, Sep 2026)"] }],
    ["রুট ৫ (ঢাকা কলেজ)", "Dhaka College Route 5", ["dhakacollege", "kakrail", "shahjahanpur", "khilgaonrailgate"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; খিলগাঁও রেলগেট থেকে ৭টা/৮:৫৫ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Khilgaon Railgate 7:00/8:55 (official notice, Sep 2026)"] }],
    ["পুষ্পক / রুট ৬ (ঢাকা কলেজ)", "Pushpak (Dhaka College Route 6)", ["dhakacollege", "signboard", "chittagongroad"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["হানিফ ফ্লাইওভার হয়ে; কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; চিটাগাং রোড থেকে ৬:৫০/৮:৫৫ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "Via Hanif Flyover; from college 6:00/7:30/11:30/2:30; from Chittagong Road 6:50/8:55 (official notice, Sep 2026)"] }],
    ["রুট ৭ক (ঢাকা কলেজ)", "Dhaka College Route 7A", ["dhakacollege", "hemayetpur"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; হেমায়েতপুর থেকে ৮:৩০ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Hemayetpur 8:30 (official notice, Sep 2026)"] }],
    ["রুট ৭খ (ঢাকা কলেজ)", "Dhaka College Route 7B", ["dhakacollege", "signboard", "chittagongroad"], { campus: 1, college: ["ঢাকা কলেজ", "Dhaka College"], sched: ["কলেজ থেকে ৬টা/৭:৩০/১১:৩০/২:৩০; চিটাগাং রোড থেকে ৬:৫০ (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "From college 6:00/7:30/11:30/2:30; from Chittagong Road 6:50 (official notice, Sep 2026)"] }]
  ];

  function distKm(a, b) {
    var R = 6371, p = Math.PI / 180;
    var dLa = (b[3] - a[3]) * p, dLo = (b[4] - a[4]) * p;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[3] * p) * Math.cos(b[3] * p) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(h)) * 1.3;
  }
  function fare(km) { return Math.max(10, Math.round(km * 2.70)); }
  function walkMeters(a, b) { return Math.round(distKm(a, b) / 1.3 * 1.15 * 1000); }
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
      if (isCampus(r1) || r1[2].indexOf(from) < 0) return;
      r1[2].forEach(function (mid) {
        if (mid === from || mid === to || seen[mid]) return;
        var r2 = ROUTES.filter(function (r) { return r !== r1 && !isCampus(r) && r[2].indexOf(mid) > -1 && r[2].indexOf(to) > -1; })[0];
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
  function isCampus(r) { return !!(r[3] && r[3].campus); }
  function campusCollege(r) { return r[3] && r[3].college ? (lang() === "en" ? r[3].college[1] : r[3].college[0]) : ""; }
  function campusSched(r) { return r[3] && r[3].sched ? (lang() === "en" ? r[3].sched[1] : r[3].sched[0]) : ""; }
  function campusFareTxt() { return L("🏫 ক্যাম্পাস বাস", "🏫 Campus bus"); }
  function busFare(r, from, to) {
    var i = r[2].indexOf(from), j = r[2].indexOf(to);
    var seg = i < j ? r[2].slice(i, j + 1) : r[2].slice(j, i + 1).reverse();
    /* স্টপ-থেকে-স্টপ যোগফলে সড়ক-গুণক দুবার ধরা পড়ে, তাই ক্যালিব্রেশন: সরাসরি দূরত্বের কাছাকাছি রেখে রুটের ঘোরাপথ অনুযায়ী বাড়ে */
    var km = Math.max(distKm(BY[from], BY[to]) * 0.92, segKm(seg) * 0.82), ac = !!(r[3] && r[3].ac);
    var lo, hi, stu;
    if (isCampus(r)) { lo = hi = stu = null; }
    else if (ac) { lo = Math.max(30, Math.round(km * 5)); hi = Math.max(lo, Math.round(km * 7)); stu = null; }
    else { lo = hi = fare(km); stu = Math.max(10, Math.round(lo / 2)); }
    return { r: r, seg: seg, km: km, ac: ac, campus: isCampus(r), lo: lo, hi: hi, stu: stu };
  }
  function fareTxt(b) { return b.campus ? campusFareTxt() : (b.lo === b.hi ? "৳" + num(b.lo) : "৳" + num(b.lo) + "–" + num(b.hi)); }

/* ---------- জার্নি প্ল্যানার (Google Maps-ধাঁচে): হাঁটা + বাস + বদলি, সবচেয়ে কাছের/দ্রুত পথ ---------- */
  function rawKm(a, b) { return distKm(a, b) / 1.3; }
  var WALK_NB = {}, ROUTE_AT = {};
  STOPS.forEach(function (s) { WALK_NB[s[0]] = []; ROUTE_AT[s[0]] = []; });
  for (var wi = 0; wi < STOPS.length; wi++) for (var wj = wi + 1; wj < STOPS.length; wj++) {
    var wk = rawKm(STOPS[wi], STOPS[wj]) * 1.25;
    if (wk <= 1.0) { WALK_NB[STOPS[wi][0]].push([STOPS[wj][0], wk]); WALK_NB[STOPS[wj][0]].push([STOPS[wi][0], wk]); }
  }
  ROUTES.forEach(function (r, ri) {
    r[2].forEach(function (id, pos) { if (ROUTE_AT[id]) ROUTE_AT[id].push([ri, pos]); });
  });
  function segDist(r, p, q) { return distKm(BY[r[2][p]], BY[r[2][q]]) * 0.82; }

  /* Dijkstra: state = stop|route(-1=পায়ে)|rides; খরচ = আনুমানিক মিনিট */
  function dijkstra(from, to, penalty) {
    var dist = {}, parent = {}, pq = [];
    function key(stop, route, rides) { return stop + "|" + route + "|" + rides; }
    function push(k, t, par, act) {
      if (dist[k] !== undefined && dist[k] <= t) return;
      var wk = (par && parent[par] ? parent[par].walk : 0) + (act && act.type === "walk" ? act.km : 0);
      if (wk > 1.5) return;
      dist[k] = t; parent[k] = { par: par, act: act, t: t, walk: wk };
      pq.push([t, k]);
      var i = pq.length - 1;
      while (i > 0) { var p = (i - 1) >> 1; if (pq[p][0] <= pq[i][0]) break; var tmp = pq[p]; pq[p] = pq[i]; pq[i] = tmp; i = p; }
    }
    function pop() {
      var top = pq[0], last = pq.pop();
      if (pq.length) {
        pq[0] = last; var i = 0;
        for (;;) { var l = i * 2 + 1, r = l + 1, m = i;
          if (l < pq.length && pq[l][0] < pq[m][0]) m = l;
          if (r < pq.length && pq[r][0] < pq[m][0]) m = r;
          if (m === i) break; var tmp = pq[m]; pq[m] = pq[i]; pq[i] = tmp; i = m; }
      }
      return top;
    }
    push(key(from, -1, 0), 0, null, null);
    var goalKey = null;
    while (pq.length) {
      var cur = pop(), t = cur[0], k = cur[1];
      if (dist[k] < t) continue;
      var parts = k.split("|"), stop = parts[0], route = +parts[1], rides = +parts[2];
      if (stop === to) { goalKey = k; break; }
      /* হাঁটা: কাছের স্টপে (১ কিমি), আর গন্তব্যের কাছে হলে সরাসরি গন্তব্যে (১.৫ কিমি পর্যন্ত) */
      var nbs = WALK_NB[stop].slice();
      if (stop !== to) {
        var dk = rawKm(BY[stop], BY[to]) * 1.25;
        if (dk <= 1.2 && !nbs.some(function (n) { return n[0] === to; })) nbs.push([to, dk]);
      }
      if (stop === from && route === -1) {
        STOPS.forEach(function (s) {
          if (s[0] === from) return;
          var ok = rawKm(BY[from], s) * 1.25;
          if (ok > 1.0 && ok <= 1.5 && !nbs.some(function (n) { return n[0] === s[0]; })) nbs.push([s[0], ok]);
        });
      }
      nbs.forEach(function (n) {
        push(key(n[0], -1, rides), t + n[1] / 5 * 60 + 2, k, { type: "walk", from: stop, to: n[0], km: n[1] });
      });
      if (route === -1) {
        /* বাসে ওঠা: অপেক্ষা ৫ মিনিট + বদলি হলে বাড়তি ৩ মিনিট */
        var COLLEGE_STOP = { "সরকারি বাঙলা কলেজ": "banglacollege", "সরকারি তিতুমীর কলেজ": "titumircollege", "কবি নজরুল কলেজ": "kabinazrul", "শহীদ সোহরাওয়ার্দী কলেজ": "suhrawardy", "ইডেন মহিলা কলেজ": "edencollege", "ঢাকা কলেজ": "dhakacollege", "বেগম বদরুন্নেসা কলেজ": "badrunnesa" };
        if (rides < 3) ROUTE_AT[stop].forEach(function (rp) {
          var rr = ROUTES[rp[0]];
          if (rr[3] && rr[3].campus) {
            var cs = COLLEGE_STOP[rr[3].college[0]];
            if (cs && from !== cs && to !== cs) return;
          }
          var pen = (penalty && penalty[rp[0]]) || 0;
          push(key(stop, rp[0], rides + 1), t + 5 + (rides ? 5 : 0) + pen, k,
            { type: "board", route: rp[0], at: stop });
        });
      } else {
        var r = ROUTES[route], pos = r[2].indexOf(stop);
        [pos - 1, pos + 1].forEach(function (q) {
          if (q < 0 || q >= r[2].length) return;
          var skm = segDist(r, pos, q);
          push(key(r[2][q], route, rides), t + skm / 14 * 60 + 0.4, k,
            { type: "ride", route: route, from: stop, to: r[2][q], km: skm });
        });
      }
    }
    if (!goalKey) return null;
    var acts = [], ck = goalKey;
    while (parent[ck] && parent[ck].act) { acts.unshift(parent[ck].act); ck = parent[ck].par; }
    return { time: dist[goalKey], acts: acts };
  }

  function toJourney(res, from, to) {
    var legs = [];
    res.acts.forEach(function (a) {
      if (a.type === "walk") {
        var last = legs[legs.length - 1];
        if (last && last.type === "walk") { last.to = a.to; last.km += a.km; }
        else legs.push({ type: "walk", from: a.from, to: a.to, km: a.km });
      } else if (a.type === "ride") {
        var l2 = legs[legs.length - 1];
        if (l2 && l2.type === "bus" && l2.route === a.route) { l2.to = a.to; l2.stops++; }
        else legs.push({ type: "bus", route: a.route, from: a.from, to: a.to, stops: 1 });
      }
    });
    /* শুরু/শেষে ৮০ মিটারের কম হাঁটা বাদ */
    legs = legs.filter(function (l) { return l.type !== "walk" || l.km >= 0.08; });
    var fareLo = 0, fareHi = 0, stu = 0, buses = [], hasCampus = false;
    legs.forEach(function (l) {
      if (l.type !== "bus") return;
      var b = busFare(ROUTES[l.route], l.from, l.to);
      l.fare = b; if (b.campus) hasCampus = true; else { fareLo += b.lo; fareHi += b.hi; stu += b.ac ? b.lo : b.stu; }
      buses.push(l.route);
    });
    return { legs: legs, time: res.time, fareLo: fareLo, fareHi: fareHi, stu: stu, hasCampus: hasCampus,
             sig: buses.join(",") || "walk", buses: buses };
  }

  function planJourneys(from, to) {
    var out = [], seen = {}, penalty = {};
    for (var iter = 0; iter < 12 && out.length < 4; iter++) {
      var res = dijkstra(from, to, penalty);
      if (!res) break;
      var j = toJourney(res, from, to);
      if (!seen[j.sig]) { seen[j.sig] = 1; out.push(j); }
      if (!j.buses.length) break;
      j.buses.forEach(function (ri) { penalty[ri] = (penalty[ri] || 0) + 14; });
      j.legs.forEach(function (l) {
        if (l.type !== "bus") return;
        ROUTES.forEach(function (r, ri) {
          if (r[2].indexOf(l.from) > -1 && r[2].indexOf(l.to) > -1)
            penalty[ri] = (penalty[ri] || 0) + 5;
        });
      });
    }
    out = out.filter(function (j) { return !(j.hasCampus && j.buses.length > 1); });
    out.sort(function (a, b) { return a.time - b.time; });
    return out;
  }

  function journeyCard(j, idx, fastest, cheapest) {
    var steps = j.legs.map(function (l) {
      if (l.type === "walk") {
        var m = Math.round(l.km * 1000), mn = Math.max(1, Math.round(l.km / 5 * 60));
        return '<div class="bus-step walk"><span class="bus-step-ic">🚶</span><div><b>' +
          L("হাঁটুন", "Walk") + " " + num(m) + " " + L("মিটার", "m") + "</b> <span>(" + num(mn) + " " + L("মিনিট", "min") + ")</span>" +
          "<small>" + esc(name(BY[l.from])) + " → " + esc(name(BY[l.to])) + "</small></div></div>";
      }
      var r = ROUTES[l.route], b = l.fare;
      return '<div class="bus-step bus"><span class="bus-step-ic">' + (b.campus ? "🏫" : b.ac ? "❄️" : "🚌") + '</span><div><b>' +
        esc(lang() === "en" ? r[1] : r[0]) + "</b> " +
        (b.campus ? '<span class="bus-type campus">🏫 ' + L("ক্যাম্পাস বাস", "Campus bus") + " · " + esc(campusCollege(r)) + "</span>"
                  : "<span>" + fareTxt(b) + (b.ac ? "" : " · 🎓 ৳" + num(b.stu)) + "</span>") +
        "<small>" + esc(name(BY[l.from])) + " → " + esc(name(BY[l.to])) + " · " +
        num(l.stops) + " " + L("স্টপ", "stops") + " · " + num(b.km.toFixed(1)) + " " + L("কিমি", "km") + "</small>" +
        (b.campus && campusSched(r) ? "<small>🕘 " + esc(campusSched(r)) + "</small>" : "") + fullRouteBtn(r, l.from, l.to) + "</div></div>";
    }).join('<div class="bus-step-arrow">↓</div>');
    var tLo = j.time * 0.85, tHi = j.time * 1.4;
    return '<div class="bus-journey' + (fastest ? " fastest" : "") + '" style="animation-delay:' + (idx * 70) + 'ms">' +
      '<div class="bus-journey-head"><div class="bus-journey-badges">' +
      (fastest ? '<span class="bus-jbadge fast">⚡ ' + L("দ্রুততম", "Fastest") + "</span>" : "") +
      (cheapest ? '<span class="bus-jbadge cheap">🏆 ' + L("সবচেয়ে সস্তা", "Cheapest") + "</span>" : "") +
      (j.hasCampus ? '<span class="bus-jbadge campus">🏫 ' + L("ক্যাম্পাস বাস", "Campus bus") + "</span>" : "") +
      '<span class="bus-jbadge">' + (j.buses.length ? num(j.buses.length) + " " + L("টি বাস", j.buses.length > 1 ? "buses" : "bus") : L("শুধু হাঁটা", "Walk only")) + "</span></div>" +
      '<div class="bus-journey-total"><b>' + fmtMin(tLo) + " – " + fmtMin(tHi) + "</b><small>" +
      (j.hasCampus && !j.fareLo ? campusFareTxt()
        : j.fareLo ? "৳" + num(j.fareLo) + (j.fareHi > j.fareLo ? "–" + num(j.fareHi) : "") + " · 🎓 ৳" + num(j.stu) + (j.hasCampus ? " + 🏫" : "")
        : L("ফ্রি", "Free")) +
      "</small></div></div>" + steps + "</div>";
  }


  /* বাসের আসল ছবি: শুধু যাচাই করা অপারেটরের নিজের বাসের ছবি (নাম/লিভারি দেখে নিশ্চিত, ডিসে ২০২৬)।
   * যাদের যাচাইযোগ্য ছবি পাওয়া যায়নি তাদের ক্ষেত্রে ভুল/জেনেরিক ছবি নয় — নামপ্লেট গ্রাফিক দেখানো হয়। */
  var BUS_PHOTOS = {
    "7 No": "https://dhakajournal.net/wp-content/uploads/2022/10/18-7.jpg",
    "VIP City (ex VIP 27)": "https://thetimesofdhaka.com/wp-content/uploads/2025/02/3-1738669244.jpg",
    "Raida": "https://ajker-khobor.com/wp-content/uploads/2025/06/1000002416.jpg",
    "Great Turag": "https://dmpnews.org/wp-content/uploads/2017/04/Bus_turag.jpg",
    "Victor Classic": "https://www.dhakatoday24.com/uploads/2024/10/online/photos/victor-bus-edited-6713912a67e09.jpg",
    "Supravat": "https://www.tbsnews.net/sites/default/files/styles/social_share/public/images/2019/10/22/black_smoke.jpg",
    "Akash": "https://www.agaminews.com/media/PhotoAlbum/2022July/IMG_20231123_054030_(700_x_500_pixel)-20231123040716.jpg",
    "Taranga Plus": "https://www.tbsnews.net/bangla/sites/default/files/styles/big_3/public/images/2021/10/08/img_20211008_235610.jpg",
    "Achim": "https://dhakabusroute.com/wp-content/uploads/2023/09/achim-paribahan.jpg",
    "Moumita": "https://bojrodhoni.com/wp-content/uploads/2022/10/61465416.jpg",
    "Thikana": "https://i0.wp.com/www.paribahanjagot.com/wp-content/uploads/2021/11/thikana-bus-savar.jpg?resize=600%2C337&ssl=1",
    "Nilachol": "https://www.tbsnews.net/bangla/sites/default/files/styles/big_3/public/images/2021/04/04/buses_in_dhaka_2.jpg",
    "Savar Paribahan": "https://www.tbsnews.net/sites/default/files/styles/big_3/public/images/2025/04/11/bus_hijacking.gif",
    "Anabil Super": "https://steemitimages.com/p/JvFFVmatwWHRfvmtd53nmEJ94xpKydwmbSC5H5svBACH7z1L3AEcKaio7kKTypahoGnWZD1mfymjz9DbsMKk3JbBhojwVqEVuDSkTxHb4Pm6MziSrcgMUaHTTh799qvWhc9aeBSSTQ?mode=fit&format=match&width=640",
    "Gazipur Paribahan": "https://img.eurofotoart.ro/wp-content/uploads/2025/08/37B-Marian-Plaino-EFIAPs-.jpg",
    "BRTC": "https://classicbuses.co.uk/+++Bangladesh-January-February-2015-b.jpg",
    "BRTC AC (Elevated)": "https://publisher.tbsnews.net/sites/default/files/styles/big_3/public/images/2024/12/14/brtc_ac.jpg",
    "MM Lovely": "https://dainikbishawsongbad.com/wp-content/uploads/2026/04/images-25.jpeg",
    "Dewan": "https://i.pinimg.com/originals/75/cf/1d/75cf1deaa23d9ea87ea315bd5de0dd1c.jpg",
    "Ajmeri Glory": "https://ourtravelingshoes.weebly.com/uploads/5/6/1/9/56195995/bus-in-bondo_orig.jpg",
    "Green Dhaka": "https://futurestartup.com/wp-content/uploads/2020/06/fb7a646a-95fe-4699-a7d7-a6056bd2294d.jpg",
    "Prochesta": "https://dailysomoysangbad.com/assets/uploads/news-3470.jpg",
    "New Vision": "https://www.ajkalusa.com/media/imgAll/2018November/Bus-Dhaka-1902271405-1902280637.jpg",
    "Rajdhani Super": "https://padmasangbad.com/wp-content/uploads/2023/11/Screenshot_2023-11-22-21-58-26-801-edit_com.mi_.globalbrowser.mini_.jpg",
    "Shatabdi": "https://dailysdigantabd.com/uploads/2025/11/shatabdi-transport.png",
    "Basumati Transport": "https://www.tbsnews.net/bangla/sites/default/files/styles/infograph/public/images/2023/10/27/img_20231027_083631.jpg",
    "Dhaka Nagar Paribahan AC": "https://publisher.tbsnews.net/sites/default/files/styles/big_2/public/images/2025/02/25/480861240_967846322106927_3432061628989479197_n.jpg",
    "Manjil Express": "https://anondobarta24.com/wp-content/uploads/2022/07/hf-700x390.webp",
    "Salsabil": "https://bangkokbarcelonaonfoot.com/wp-content/uploads/IMG_20161020_091114.jpg",
    "Al Makka": "https://d36tnp772eyphs.cloudfront.net/blogs/1/2018/02/bang1.jpeg",
    "Lal Sabuj AC": "https://rakibulislamnayon.com/wp-content/uploads/2025/05/Lal-Sobuj-Bus-Counter-1024x683.jpg",
    "FTCL": "https://ekattorbangla.com/wp-content/uploads/2019/10/e-8.png",
    "Falgun": "https://dgikh81ssvyrj.cloudfront.net/media/images/road-safety-banne.2e16d0ba.fill-600x400-c100.format-jpeg.jpg",
    "PPB City (ex Bikash/Prajapati)": "https://images.ajkerpatrika.com/original_images/d3ca3b9d89e6db400ffa4a5853c876da-6159875d8a477.jpg",
    "Victor Paribahan": "https://www.dhakatoday24.com/uploads/2024/10/online/photos/victor-bus-edited-6713912a67e09.jpg",
    "Shikhor": "https://cdn.steemitimages.com/DQmQs2VJqMEB6zXgvv4P98p6pFxyfBbfox43rGjM8mRgYjo/1000049448.jpg",
    "Alif": "https://cdn.read.cash/images/1/d/d/imgd128e13de80982af-640.webp",
    "Himachal": "https://satkahonbd.com/wp-content/uploads/2026/10/Screenshot-2026-10-22-151943.png",
    "Green Anabil": "https://stock.pasgab.com/api/media/stock/d6325463-6c21-5c55-a35f-51e3011da734?variant=thumbnail",
    "Balaka": "https://bn.dailynewnation.com/wp-content/uploads/previewlayer-images/1785248873161147.jpg",
    "Labbaik": "https://ik.imagekit.io/o1sxwop3n/srb/buses/labbayek.jpg",
    "Shadhin": "https://ik.imagekit.io/o1sxwop3n/srb/buses/shadhin.jpg",
    "Shadhin Express": "https://cdn.read.cash/images/f/b/c/imgf36b8a7e31ea47bf-1600.webp",
    "Asmani": "https://ik.imagekit.io/o1sxwop3n/srb/buses/asmani.jpg",
    "Skyline": "https://ik.imagekit.io/o1sxwop3n/srb/buses/skyline.jpg",
    "Provati Banasree": "https://www.bhorerkagoj.net/uploads/2026/09/online/photos/Untitled-9-6ab3778224df4.jpg",
    "Tetulia": "https://ik.imagekit.io/o1sxwop3n/srb/buses/tetulia.jpg",
    "Robrob": "https://ik.imagekit.io/o1sxwop3n/srb/buses/robrob.jpg",
    "Bahon": "https://ik.imagekit.io/o1sxwop3n/srb/buses/bahon.jpg",
    "Bondhu Paribahan": "https://rudrabarta24.net/wp-content/uploads/2024/02/05-copy-2402042049.jpg",
    "Elite / Jabale Noor": "https://pbs.twimg.com/media/Djhl-6YVAAAfgbX.jpg",
    "Akik": "https://ik.imagekit.io/o1sxwop3n/srb/buses/akik.jpg",
    "Ashirbad": "https://ik.imagekit.io/o1sxwop3n/srb/buses/ashirbad_pahibahan.jpg",
    "Bijoy (Bangla College)": "https://www.bastobchitro.com/storage/media/2026/11/auto_6af1293953692_1794189625.webp",
    "Mukti (Bangla College)": "https://media.dainikanandabazar.com/dainikanandabazar/2026/10/fdf6852693a642f88bf194b5044faa98_og.jpg",
    "Raktokorobi (Eden)": "https://pbs.twimg.com/media/GkzgLgtXcAARAmW.jpg",
    "Pushpak (Dhaka College Route 6)": "https://cjimages.czn24.com/original_images/CznNewsLabed668415-1fca-42df-b5cb-26afc3a42e00.jpg"
};
  function routePhoto(r) { return BUS_PHOTOS[r[1]] || null; }
  function busPlate(r, big) {
    var hue = 0; for (var i = 0; i < r[1].length; i++) hue = (hue * 31 + r[1].charCodeAt(i)) % 360;
    return '<div class="bus-plate' + (big ? " big" : "") + '" style="--ph:' + hue + '" aria-hidden="true">' +
      '<span class="bus-plate-ic">🚌</span><span class="bus-plate-name">' + esc(lang() === "en" ? r[1] : r[0]) + "</span>" +
      (big ? '<span class="bus-plate-route">' + esc(name(BY[r[2][0]])) + " ⇄ " + esc(name(BY[r[2][r[2].length - 1]])) + "</span>" : "") + "</div>";
  }
  function fullRouteBtn(r, from, to) {
    return '<button type="button" class="bus-full-btn" data-fullroute="' + ROUTES.indexOf(r) + '" data-fr-from="' + from + '" data-fr-to="' + to + '">🗺️ ' + L("পূর্ণ রুট ও ছবি দেখুন", "Full route & photos") + "</button>";
  }
  function openFullRoute(ri, from, to) {
    var r = ROUTES[ri]; if (!r) return;
    var old = document.getElementById("busModal"); if (old) old.remove();
    var ph = routePhoto(r);
    var totalKm = segKm(r[2]) * 0.82;
    var gallery = ph
      ? '<figure class="bus-gallery-main"><img loading="lazy" src="' + ph + '" alt="' + esc(lang() === "en" ? r[1] : r[0]) + '" onerror="this.parentNode.style.display=\'none\'"></figure>'
      : busPlate(r, true);
    var items = r[2].map(function (id, k) {
      var cls = id === from ? " board" : id === to ? " alight" : (k === 0 || k === r[2].length - 1) ? " end" : "";
      var tag = id === from ? '<span class="bus-fr-tag">' + L("আপনি উঠবেন", "You board") + "</span>"
        : id === to ? '<span class="bus-fr-tag alt">' + L("আপনি নামবেন", "You get off") + "</span>" : "";
      return '<li class="bus-fr-stop' + cls + '"><span class="bus-fr-dot"></span><span>' + esc(name(BY[id])) + "</span>" + tag + "</li>";
    }).join("");
    var m = document.createElement("div");
    m.id = "busModal"; m.className = "bus-modal";
    m.innerHTML = '<div class="bus-modal-card" role="dialog" aria-modal="true"><button type="button" class="bus-modal-x" aria-label="Close">✕</button>' +
      "<h3>" + (isCampus(r) ? "🏫 " : r[3] && r[3].ac ? "❄️ " : "🚌 ") + esc(lang() === "en" ? r[1] : r[0]) + "</h3>" +
      (isCampus(r) ? '<p class="bus-fr-meta">🏫 ' + L("ক্যাম্পাস বাস", "Campus bus") + " · " + esc(campusCollege(r)) + (campusSched(r) ? " · 🕘 " + esc(campusSched(r)) : "") + "<br>" + campusFareTxt() + "</p>" : "") +
      '<p class="bus-fr-meta">' + esc(name(BY[r[2][0]])) + " ⇄ " + esc(name(BY[r[2][r[2].length - 1]])) + " · " +
      num(r[2].length) + " " + L("টি স্টপ", "stops") + " · " + L("আনুমানিক", "approx.") + " " + num(totalKm.toFixed(1)) + " " + L("কিমি", "km") + "</p>" +
      '<div class="bus-gallery">' + gallery + "</div>" +
      '<p class="bus-photo-note">' + (ph
        ? L("ছবি: এই অপারেটরের আসল বাস", "Photo: this operator's actual bus")
        : L("এই বাসের যাচাইযোগ্য ছবি পাওয়া যায়নি — নাম দেখে চিনুন", "No verified photo of this bus yet — recognise it by name")) + "</p>" +
      '<ol class="bus-fr-list">' + items + "</ol></div>";
    document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".bus-modal-x")) m.remove(); });
  }

  function routeCard(b, idx, cheapest) {
    var r = b.r;
    var chips = b.seg.map(function (id, k) {
      var on = k === 0 || k === b.seg.length - 1;
      return '<span class="bus-chip' + (on ? " on" : "") + '">' + esc(name(BY[id])) + "</span>";
    }).join('<span class="bus-arr">→</span>');
    var ends = esc(name(BY[r[2][0]])) + " ⇄ " + esc(name(BY[r[2][r[2].length - 1]]));
    var between = Math.max(0, b.seg.length - 2);
    return '<div class="bus-route' + (cheapest ? " cheapest" : "") + '" style="animation-delay:' + ((idx || 0) * 70) + 'ms">' +
      '<div class="bus-route-head"><div class="bus-route-name">' + (routePhoto(r) ? '<img class="bus-thumb" loading="lazy" src="' + routePhoto(r) + '" alt="" onerror="this.style.display=\'none\'">' : busPlate(r, false)) + '<span class="bus-route-ic" aria-hidden="true">' + (b.campus ? "🏫" : b.ac ? "❄️" : "🚌") + "</span>" +
      esc(lang() === "en" ? r[1] : r[0]) +
      (b.campus ? '<span class="bus-type campus">🏫 ' + L("ক্যাম্পাস বাস", "Campus bus") + " · " + esc(campusCollege(r)) + "</span>"
                : '<span class="bus-type' + (b.ac ? " ac" : "") + '">' + (b.ac ? L("এসি", "AC") : L("নন-এসি", "Non-AC")) + "</span>") +
      (cheapest ? '<span class="bus-cheapest">🏆 ' + L("সবচেয়ে সস্তা", "Cheapest") + "</span>" : "") + "</div>" +
      '<div class="bus-route-fare"><b>' + (b.campus ? "🏫" : fareTxt(b)) + "</b><small>" +
      (b.campus ? campusFareTxt() + (campusSched(r) ? "<br>🕘 " + esc(campusSched(r)) : "")
        : b.ac ? L("এসি আনুমানিক · হাফ ভাড়া নেই", "AC estimate · no half fare")
            : "🎓 " + L("শিক্ষার্থী", "Student") + " ৳" + num(b.stu)) + "</small></div></div>" +
      '<div class="bus-route-meta">' + ends + " · " + num(b.km.toFixed(1)) + " " + L("কিমি", "km") + " · " +
      (between ? num(between) + " " + L("টি স্টপ মাঝে", "stops between") : L("মাঝে কোনো স্টপ নেই", "no stops between")) + "</div>" +
      '<div class="bus-path">' + chips + "</div>" + fullRouteBtn(r, b.seg[0], b.seg[b.seg.length - 1]) + "</div>";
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
    var wM = walkMeters(BY[from], BY[to]), wMin = Math.max(1, Math.round(wM / 1000 / 5 * 60));
    var walkHtml = "";
    if (wM <= 700) {
      walkHtml = '<div class="bus-walk"><div class="bus-walk-ic" aria-hidden="true">🚶</div><div class="bus-walk-tx">' +
        "<b>" + L("হেঁটে যাওয়া যায়!", "You can walk!") + "</b>" +
        "<span>" + L("মাত্র আনুমানিক ", "Only about ") + num(wM) + " " + L("মিটার", "meters") + " · " +
        L("হাঁটতে প্রায় ", "about ") + num(wMin) + " " + L("মিনিট", "minutes") + " · " + L("সম্পূর্ণ ফ্রি 🎉", "completely free 🎉") + "</span>" +
        "<small>" + L("তবু বাসে যেতে চাইলে নিচে বাসের ভাড়া ও রুটও দেওয়া আছে।", "Prefer the bus? Fare and routes are shown below too.") + "</small></div></div>";
    } else if (wM <= 1200) {
      walkHtml = '<div class="bus-walk alt"><div class="bus-walk-ic" aria-hidden="true">🚶</div><div class="bus-walk-tx">' +
        "<b>" + L("হেঁটেও যাওয়া যায়", "Walking is also an option") + "</b>" +
        "<span>" + L("আনুমানিক ", "About ") + num(wM) + " " + L("মিটার", "meters") + " · " +
        L("হাঁটতে প্রায় ", "about ") + num(wMin) + " " + L("মিনিট", "minutes") + " · " + L("ফ্রি", "free") +
        " — " + L("নিচে বাসের তথ্যও আছে।", "bus info below too.") + "</span></div></div>";
    }
    var h = '<div class="bus-trip"><span class="bus-place">' + esc(name(BY[from])) + '</span><span class="bus-line" aria-hidden="true"><i>🚌</i></span><span class="bus-place">' + esc(name(BY[to])) + "</span></div>" + walkHtml +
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
    h +=  (mapImg ? '<img src="' + mapImg + '" alt="Campus map" style="width:100%;border-radius:14px;margin-top:10px">' : '') +
          '<div class="bus-map"><iframe title="Google Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?saddr=' + encodeURIComponent(BY[from][2] + ", Dhaka") + "&daddr=" + encodeURIComponent(BY[to][2] + ", Dhaka") + '&output=embed"></iframe>'
      + '<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(BY[from][2] + ", Dhaka") + "&destination=" + encodeURIComponent(BY[to][2] + ", Dhaka") + '&travelmode=transit">' + L("Google Maps-এ পুরো রুট দেখুন", "Open full route in Google Maps") + " ↗</a></div>";
    var journeys = planJourneys(from, to);
    if (journeys.length) {
      var pubJ = journeys.filter(function (j) { return !j.hasCampus && j.fareLo; });
      var minFare = pubJ.length ? Math.min.apply(null, pubJ.map(function (j) { return j.fareLo; })) : null;
      h += '<h3 class="bus-h">🧭 ' + L("সেরা রুট (হাঁটা + বাস)", "Best routes (walk + bus)") + "</h3>" +
        journeys.map(function (j, i) { return journeyCard(j, i, i === 0, !j.hasCampus && minFare !== null && j.fareLo === minFare && journeys.length > 1); }).join("");
    }
    if (window.DCUMetro) h += window.DCUMetro.suggest(BY[from], BY[to], tPeak, sf, journeys.length > 0);
    if (!journeys.length) {
      var oc = oneChange(from, to);
      if (!oc.length) h += '<p class="hint">' + L("এই রুটে বাসের তথ্য নেই। কাছের বড় স্টপ থেকে চেষ্টা করুন।", "No bus info for this route. Try a nearby major stop.") + "</p>";
    }
    h += '<p class="hint">' + L("ভাড়া আনুমানিক (BRTA হার)। ওঠার আগে যাচাই করুন।", "Fare is estimated (BRTA rate). Confirm before boarding.") + "</p>";
    box.innerHTML = h;
    box.querySelectorAll("[data-fullroute]").forEach(function (btn) { btn.addEventListener("click", function () { openFullRoute(+btn.getAttribute("data-fullroute"), btn.getAttribute("data-fr-from"), btn.getAttribute("data-fr-to")); }); });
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
        (wM <= 700 ? "🚶 " + L("হেঁটে যাওয়া যায়", "Walkable") + ": " + num(wM) + " " + L("মিটার", "m") + ", " + num(wMin) + " " + L("মিনিট", "min") + "\n" : "") +
        (journeys.length && journeys[0].buses.length ? "🧭 " + L("সেরা রুট", "Best route") + ": " + journeys[0].legs.map(function (l) { return l.type === "walk" ? "🚶" + num(Math.round(l.km * 1000)) + "m" : "🚌" + (lang() === "en" ? ROUTES[l.route][1] : ROUTES[l.route][0]); }).join(" → ") + " · ৳" + num(journeys[0].fareLo) + "\n" : "") +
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


  /* ক্যাম্পাস বাস (ডিসেম্বর ২০২৬ পর্যন্ত পাওয়া তথ্য; সূত্র: কলেজের অফিসিয়াল নোটিশ/ফেসবুক পেজ, সংবাদ)
     ঢাকা কলেজ: bdnews24.com/campus/e91b48d823a3 ; ইডেন: observerbd.com/news/596025, today.thefinancialexpress.com.bd/editorial/eden-college-needs-more-buses-1776870096
     বদরুন্নেসা: facebook.com/bbggc1948 (৩ অক্টো ২০২৬ নোটিশ); কবি নজরুল: অফিসিয়াল নোটিশ ৩০ নভে ২০২৬ (ফেসবুক)
     সোহরাওয়ার্দী: gssc.college.gov.bd নোটিশ ২১ সেপ্টে ২০২৬, dhakapost.com/campus/498421
     বাংলা কলেজ: thedailycampus.com (মুক্তি, ৩০ এপ্রি ২০২৫), facebook.com/groups/governmentbanglacollege (বিজয় রুট জানু ২০২৫, স্বাধীনতা ঘাটারচর মে ২০২৫ ও কুড়িল অক্টো ২০২৫, মুক্তি GPS সেপ্টে ২০২৬); তিতুমীর: অফিসিয়াল নোটিশ ৩০ আগস্ট ২০২৬, সাদা সুন্দরী পরীক্ষা নোটিশ ২ নভে ২০২৬, sadasundoricommunity.netlify.app
     যেখানে নির্ভরযোগ্য তথ্য মেলেনি সেখানে সময়/রুট বানানো হয়নি — কলেজ অফিস থেকে যাচাই করতে বলা হয়েছে। */
  var CAMPUS = [
    ["🎓 ঢাকা কলেজ", "🎓 Dhaka College", [
      ["বাস: বিজয় ৭১, শঙ্খনীল, পুষ্পক, পদ্মনীলসহ একাধিক", "Buses: Bijoy 71, Shankhoneel, Pushpak, Padmanil and more"],
      ["৭টি রুট (মিরপুর, উত্তরা, খিলগাঁও, চিটাগাং রোডসহ); কলেজ থেকে ছাড়ে সকাল ৬টা, ৯:৩০, ১১:৩০, দুপুর ২:৩০ (সেপ্টে ২০২৬ নোটিশ)", "7 routes (Mirpur, Uttara, Khilgaon, Chittagong Road etc.); departures 6:00, 9:30, 11:30, 2:30 (Sep 2026 notice)"],
      ["রুট ১ বসিলা, ২ মিরপুর ১০, ৩ রাজলক্ষ্মী, ৪ মধ্য বাড্ডা, ৫ খিলগাঁও রেলগেট, ৬ পুষ্পক চিটাগাং রোড, ৭ হেমায়েতপুর/চিটাগাং রোড — পূর্ণ রুট বাস সার্চে দেখুন (অফিসিয়াল নোটিশ, সেপ্টে ২০২৬)", "Route 1 Bosila, 2 Mirpur 10, 3 Rajlakshmi, 4 Madhya Badda, 5 Khilgaon Railgate, 6 Pushpak Chittagong Road, 7 Hemayetpur/Chittagong Road — see full routes in bus search (official notice, Sep 2026)"]]],
    ["🎓 ইডেন মহিলা কলেজ", "🎓 Eden Mohila College", [
      ["৫টি বাস: অপরাজিতা, দোলনচাঁপা, রক্তকরবী, রজনীগন্ধা, চন্দ্রমল্লিকা", "5 buses: Aparajita, Dolonchapa, Raktokorobi, Rajanigandha, Chandramallika"],
      ["রজনীগন্ধা: কাঁচপুর–চিটাগাং রোড–সাইনবোর্ড–শনির আখড়া–যাত্রাবাড়ী–কলেজ; সকাল ৭টা কাঁচপুর থেকে, বিকেল ৩টা কলেজ থেকে", "Rajanigandha: Kanchpur–Chittagong Road–Signboard–Shanir Akhra–Jatrabari–College; 7:00 AM from Kanchpur, 3:00 PM from college"],
      ["অপরাজিতা: সাভার/নবীনগর রুট; সকাল ৭:১৫, ফেরত বিকেল ৩টা — রুট বদলেছে বলে খবর আছে, কলেজ নোটিশে যাচাই করুন", "Aparajita: Savar/Nabinagar route; 7:15 AM, return 3:00 PM — route reportedly changed, verify from college notice"],
      ["দোলনচাঁপা: আব্দুল্লাহপুর সকাল ৭টা–উত্তরা–এয়ারপোর্ট–কুড়িল–বনানী–মহাখালী–কলেজ; রক্তকরবী: যাত্রাবাড়ী সকাল ৭:৪৫–ধোলাইপাড়–গুলিস্তান–কলেজ (শিক্ষার্থীদের তথ্য — যাচাই করুন)", "Dolonchapa: Abdullahpur 7:00 AM–Uttara–Airport–Kuril–Banani–Mohakhali–College; Raktokorobi: Jatrabari 7:45 AM–Dholaipar–Gulistan–College (student info — verify)"],
      ["রুট বদলাতে পারে — কলেজ অফিস থেকে যাচাই করুন", "Routes may change — verify from college office"]]],
    ["🎓 বেগম বদরুন্নেসা কলেজ", "🎓 Begum Badrunnesa College", [
      ["বাস: মধুবিলতা (BRTC দোতলা), নয়নতারা, দোলনচাঁপা, শাপলা + আরও একটি BRTC দোতলা", "Buses: Madhobilata (BRTC double-decker), Nayantara, Dolon Chapa, Shapla + one more BRTC double-decker"],
      ["সকালে বিভিন্ন পয়েন্ট থেকে কলেজে আসে (আগস্ট ২০২৫ নোটিশে সকাল ৭:৩০), ক্লাস শেষে ফেরত", "Morning pickup from various points (7:30 AM in Aug 2025 notice), return after classes"],
      ["রুটের স্টপেজের নির্ভরযোগ্য তালিকা পাওয়া যায়নি — কলেজ অফিস থেকে যাচাই করুন", "No reliable stop list found — verify from college office"]]],
    ["🎓 কবি নজরুল কলেজ", "🎓 Kabi Nazrul College", [
      ["অগ্নিবীণা: ডেমরা স্টাফ কোয়ার্টার–চিটাগাং রোড–সাইনবোর্ড–শনির আখড়া–যাত্রাবাড়ী–সায়েদাবাদ–গুলিস্তান–কলেজ", "Agnibina: Demra Staff Quarter–Chittagong Road–Signboard–Shanir Akhra–Jatrabari–Sayedabad–Gulistan–College"],
      ["বিদ্রোহী: রামপুরা ব্রিজ–টিভি সেন্টার–মালিবাগ–খিলগাঁও–মুগদা–সায়েদাবাদ–গুলিস্তান–তাঁতীবাজার–কলেজ", "Bidrohi: Rampura Bridge–TV Center–Malibagh–Khilgaon–Mugda–Sayedabad–Gulistan–Tati Bazar–College"],
      ["সকাল ৭:১৫ আপ, বিকেল ৩টা ডাউন (১–১৫ ডিসে ২০২৬ নোটিশ); আইডি কার্ড সঙ্গে রাখুন", "Up 7:15 AM, down 3:00 PM (1–15 Dec 2026 notice); carry college ID"]]],
    ["🎓 শহীদ সোহরাওয়ার্দী কলেজ", "🎓 Shaheed Suhrawardy College", [
      ["রুট ০১: চিটাগাং রোড–সানারপাড়–সাইনবোর্ড–মাতুয়াইল–শনির আখড়া–যাত্রাবাড়ী–ধোলাইরপাড়–দয়াগঞ্জ–ক্যাম্পাস", "Route 01: Chittagong Road–Sanarpar–Signboard–Matuail–Shanir Akhra–Jatrabari–Dholairpar–Dayaganj–Campus"],
      ["রুট ০২: বাড্ডা লিংক রোড–রামপুরা–মালিবাগ–খিলগাঁও–বাসাবো–কমলাপুর–মুগদা–সায়েদাবাদ–দয়াগঞ্জ–ক্যাম্পাস", "Route 02: Badda Link Road–Rampura–Malibagh–Khilgaon–Bashabo–Kamalapur–Mugda–Sayedabad–Dayaganj–Campus"],
      ["ছাড়ার সময় অনলাইনে পাওয়া যায়নি — কলেজ অফিস থেকে যাচাই করুন", "Departure times not found online — verify from college office"]]],
    ["🎓 সরকারি বাঙলা কলেজ", "🎓 Govt Bangla College", [
      ["৩টি বাস: বিজয় (হলুদ), স্বাধীনতা (সাদা), মুক্তি (লাল, BRTC দোতলা)", "3 buses: Bijoy (yellow), Swadhinata (white), Mukti (red, BRTC double-decker)"],
      ["বিজয়: নবীনগর সেনা শপিং ৭:৩৫–জাহাঙ্গীরনগর ৭:৪০–রেডিও কলোনি ৭:৪৫–সাভার বাজার ৭:৫০–সাভার থানা ৭:৫৫–গ্যান্ডা ৮:০০–ব্যাংক টাউন ৮:০৫–ফুলবাড়িয়া ৮:১০–ঝোলপুর ৮:১৫–হেমায়েতপুর ৮:২০–বলিয়ারপুর ৮:২৫–ভাঙ্গা ব্রিজ ৮:৩০–আমিন বাজার ৮:৩৫–গাবতলী ৮:৪০–ক্যাম্পাস ৮:৪৫ (ফেসবুক গ্রুপ, জানু ২০২৫)", "Bijoy: Nabinagar Sena Shopping 7:35–Jahangirnagar 7:40–Radio Colony 7:45–Savar Bazar 7:50–Savar Thana 7:55–Genda 8:00–Bank Town 8:05–Fulbaria 8:10–Jholpur 8:15–Hemayetpur 8:20–Boliarpur 8:25–Bhanga Bridge 8:30–Amin Bazar 8:35–Gabtoli 8:40–Campus 8:45 (Facebook group, Jan 2025)"],
      ["মুক্তি: নবীনগর সেনা মার্কেট সকাল ৭:২৫/৭:৩০–সাভার–হেমায়েতপুর–গাবতলী–ক্যাম্পাস; ফেরত দুপুর ২:৩০। My Gps অ্যাপে লাইভ ট্র্যাকিং (সেপ্টে ২০২৬)", "Mukti: Nabinagar Sena Market 7:25/7:30 AM–Savar–Hemayetpur–Gabtoli–Campus; return 2:30 PM. Live tracking in My Gps app (Sep 2026)"],
      ["স্বাধীনতা: কুড়িল বিশ্বরোড (BRTC কাউন্টার) সকাল ৭:৪০–কুর্মিটোলা–মাটিকাটা–ইসিবি–কালশী–মিরপুর ২ স্টেডিয়াম–মিরপুর ১–ক্যাম্পাস (ফেসবুক গ্রুপ, অক্টো ২০২৫)", "Swadhinata: Kuril Bishwa Road (BRTC counter) 7:40 AM–Kurmitola–Matikata–ECB–Kalshi–Mirpur 2 Stadium–Mirpur 1–Campus (Facebook group, Oct 2025)"],
      ["আগের রুটে স্বাধীনতা ঘাটারচর সকাল ৭:২০–মোহাম্মদপুর–আসাদগেট–শ্যামলী–কল্যাণপুর–ক্যাম্পাস চলত (মে ২০২৫); রুট বদলাতে পারে — অফিস/নোটিশ থেকে যাচাই করুন", "Earlier Swadhinata ran Ghatachar 7:20 AM–Mohammadpur–Asad Gate–Shyamoli–Kalyanpur–Campus (May 2025); routes may change — verify from office/notices"]]],
    ["🎓 সরকারি তিতুমীর কলেজ", "🎓 Govt Titumir College", [
      ["৯টি বাস: BRTC, সম্পর্ক, অগ্নিবীণা, সোনার তরী, সাদা সুন্দরী, চলন্তিকা, সৌহার্দ্য, বীরশ্রেষ্ঠ মতিউর রহমান, অনিন্দ্য; সব বাস ক্যাম্পাস থেকে বিকেল ৩:১০-এ ফেরে", "9 buses: BRTC, Somporko, Agnibina, Sonar Tori, Sada Sundori, Cholontika, Souhardya, Birshreshtha Motiur Rahman, Anindya; all return from campus at 3:10 PM"],
      ["সাদা সুন্দরী: জাতীয় বিশ্ববিদ্যালয় বোর্ড বাজার সকাল ৬:৫৫–উত্তরা–ক্যাম্পাস", "Sada Sundori: National University Board Bazar 6:55 AM–Uttara–Campus"],
      ["সম্পর্ক: সাইনবোর্ড সকাল ৬:৪৫–মাতুয়াইল–মুগদা–গুলশান ১–ক্যাম্পাস", "Somporko: Signboard 6:45 AM–Matuail–Mugda–Gulshan 1–Campus"],
      ["সৌহার্দ্য: আব্দুল্লাহপুর (পলওয়েল) সকাল ৭টা–হাউজ বিল্ডিং–আজমপুর–রাজলক্ষ্মী–জসীমউদ্দিন–এয়ারপোর্ট–খিলক্ষেত–কুড়িল–যমুনা ফিউচার পার্ক–নতুন বাজার–উত্তর বাড্ডা–লিংক রোড–ক্যাম্পাস (ফেসবুক গ্রুপ পোস্ট, আগস্ট ২০২৬)", "Souhardya: Abdullahpur (Polwel) 7:00 AM–House Building–Azampur–Rajlakshmi–Jasimuddin–Airport–Khilkhet–Kuril–Jamuna Future Park–Natun Bazar–Uttar Badda–Link Road–Campus (Facebook group post, Aug 2026)"],
      ["সাদা সুন্দরী লাইভ লোকেশন/নোটিশ: sadasundoricommunity.netlify.app (ডিসে ২০২৬)", "Sada Sundori live location/notices: sadasundoricommunity.netlify.app (Dec 2026)"],
      ["পরীক্ষার দিনে (নোটিশ অনুযায়ী): সকাল ১১টায় তিতুমীর থেকে বাংলা কলেজ, বিজয় সরণি–মিরপুর ১০ হয়ে, মাঝপথে থামে না; বিকেলে গাজীপুর রুট বন্ধ থাকে", "On exam days (per notice): 11:00 AM Titumir to Bangla College via Bijoy Sarani–Mirpur 10, no mid-way stops; afternoon Gazipur trip off"],
      ["চলন্তিকা: গুলিস্তান জিরো পয়েন্ট সকাল ৭:৩০–কাকরাইল–মালিবাগ–রামপুরা–গুলশান ১–ক্যাম্পাস; BRTC: নবীনগর সকাল ৭টা–সাভার–গাবতলী–শ্যামলী–ক্যাম্পাস", "Cholontika: Gulistan Zero Point 7:30 AM–Kakrail–Malibagh–Rampura–Gulshan 1–Campus; BRTC: Nabinagar 7:00 AM–Savar–Gabtoli–Shyamoli–Campus"],
      ["বীরশ্রেষ্ঠ মতিউর রহমান: সাহেপ্রতাপ মোড় সকাল ৬:৪৫/৬:৫০–গাউছিয়া–কাঞ্চন–৩০০ ফিট–কুড়িল–বনানী–ক্যাম্পাস", "Birshreshtha Motiur Rahman: Sahepratap Mor 6:45/6:50 AM–Gausia–Kanchan–300 Feet–Kuril–Banani–Campus"],
      ["অগ্নিবীণা ও সোনার তরী পুরনো শিডিউল অনুযায়ী বাস সার্চে দেওয়া — কলেজ নোটিশে যাচাই করুন", "Agnibina and Sonar Tori shown in bus search per older schedule — verify from college notice"],
      ["আইডি কার্ড সঙ্গে রাখুন; স্টপেজের সময় চালক/হেলপারের কাছে নিশ্চিত করুন", "Carry college ID; confirm stoppage times with driver/helper"]]]
  ];
  function renderCampus() {
    var el = $("busCampus"); if (!el) return;
    el.innerHTML = '<h3 class="bus-campus-h">🏫 ' + L("ক্যাম্পাস বাস", "Campus buses") + "</h3>" +
      '<div class="bus-campus-grid">' + CAMPUS.map(function (c) {
        var mapQ = encodeURIComponent((c[1].replace("🎓 ", "")) + ", Dhaka");
        var mapImg = c[1].indexOf("Bangla College") > -1 ? "data:image/jpeg;base64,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" : "";
        return '<details class="bus-campus-card"><summary>🎓 ' + esc(lang() === "en" ? c[1] : c[0]) +
          ' <span class="bus-campus-more">' + L("বিস্তারিত", "Details") + ' ▾</span></summary><ul>' +
          c[2].map(function (x) { return "<li>" + esc(lang() === "en" ? x[1] : x[0]) + "</li>"; }).join("") + "</ul>" +
           (mapImg ? '<img src="' + mapImg + '" alt="Campus map" style="width:100%;border-radius:14px;margin-top:10px">' : '') +
          '<div class="bus-map"><iframe title="Campus map" loading="lazy" src="https://www.google.com/maps?q=' + mapQ + '&t=k&z=17&output=embed"></iframe>' +
          '<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + mapQ + '">' + L("Google Maps-এ 3D দেখুন", "View 3D in Google Maps") + " ↗</a></div></details>";
      }).join("") + "</div>" +
      '<p class="hint">' + L("সময় বদলাতে পারে — কলেজ নোটিশ দেখুন।", "Times may change — check college notices.") + "</p>";
  }


  function nearestStop(lat, lng) {
    var best = null, bd = 1e9;
    STOPS.forEach(function (s) { var d = distKm({ 3: lat, 4: lng }, s); if (d < bd) { bd = d; best = s; } });
    return { stop: best, km: bd };
  }
  function locMsg(t) { var m = $("busLocMsg"); if (m) m.textContent = t; }
  function initLocSearch() {
    var dl = $("busSearchList");
    if (dl) dl.innerHTML = STOPS.map(function (s) { return '<option value="' + esc(s[1]) + '"></option><option value="' + esc(s[2]) + '"></option>'; }).join("");
    var my = $("busMyLoc");
    if (my) my.addEventListener("click", function () {
      if (!navigator.geolocation) { locMsg(L("এই ডিভাইসে লোকেশন নেই।", "No location on this device.")); return; }
      locMsg(L("লোকেশন খুঁজছি…", "Finding your location…"));
      navigator.geolocation.getCurrentPosition(function (pos) {
        var n = nearestStop(pos.coords.latitude, pos.coords.longitude);
        $("busFrom").value = n.stop[0]; render(true);
        locMsg(L("আপনার কাছের স্টপ: ", "Your nearest stop: ") + name(n.stop) + " (" + num(Math.round(n.km * 1000)) + "m)");
      }, function () { locMsg(L("লোকেশন অনুমতি দেওয়া হয়নি।", "Location permission denied.")); }, { enableHighAccuracy: true, timeout: 10000 });
    });
    function doSearch() {
      var q = ($("busSearch").value || "").trim();
      if (!q) return;
      var hit = STOPS.find(function (s) { return s[1] === q || s[2].toLowerCase() === q.toLowerCase(); })
        || STOPS.find(function (s) { return s[1].indexOf(q) >= 0 || s[2].toLowerCase().indexOf(q.toLowerCase()) >= 0; });
      if (hit) { $("busTo").value = hit[0]; render(true); locMsg(L("গন্তব্য: ", "Destination: ") + name(hit)); return; }
      locMsg(L("খুঁজছি…", "Searching…"));
      fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=bd&q=" + encodeURIComponent(q + ", Dhaka"))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.length) { locMsg(L("পাওয়া যায়নি, অন্য নামে খুঁজুন।", "Not found, try another name.")); return; }
          var n = nearestStop(+j[0].lat, +j[0].lon);
          $("busTo").value = n.stop[0]; render(true);
          locMsg(L("গন্তব্যের কাছের স্টপ: ", "Nearest stop to destination: ") + name(n.stop) + " (" + num(Math.round(n.km * 1000)) + "m)");
        })
        .catch(function () { locMsg(L("খোঁজা যায়নি, আবার চেষ্টা করুন।", "Search failed, try again.")); });
    }
    var sb = $("busSearchBtn");
    if (sb) sb.addEventListener("click", doSearch);
    var si = $("busSearch");
    if (si) si.addEventListener("keydown", function (e) { if (e.key === "Enter") doSearch(); });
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
    renderSaved(); renderCampus(); initLocSearch();
    new MutationObserver(function () { fillSelects(); renderSaved(); renderCampus(); render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.DCUBus = { STOPS: STOPS, ROUTES: ROUTES, distKm: distKm, fare: fare, direct: direct, busFare: busFare, walkMeters: walkMeters, planJourneys: planJourneys };
})();
