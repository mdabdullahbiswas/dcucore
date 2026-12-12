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
    ["gulshan2", "গুলশান ২", "Gulshan 2", 23.7920, 90.4150], ["baridhara", "বারিধারা / শুটিং ক্লাব", "Baridhara / Shooting Club", 23.7869, 90.4205],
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
    ["dhakacantt", "ঢাকা ক্যান্টনমেন্ট রেলওয়ে স্টেশন", "Dhaka Cantt. Railway Station", 23.8155, 90.4106],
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
    ["ভিআইপি ২৭ / ভিআইপি সিটি", "VIP 27 / VIP City", ["gazipur", "boardbazar", "tongistation", "tongi", "abdullahpur", "housebuilding", "uttara", "airport", "khilkhet", "kurmitola", "kuril", "shewra", "dhakacantt", "mes", "kakoli", "banani", "mohakhali", "jahangirgate", "bijoy", "farmgate", "kalabagan", "citycollege", "newmarket", "nilkhet", "azimpur", "dhakeshwari"]],
    ["প্রজাপতি পরিবহন", "Projapoti Transport", ["bosila", "mohammadpur", "asadgate", "collegegate", "shyamoli", "kalyanpur", "darussalam", "technical", "banglacollege", "ansarcamp", "mirpur1", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "mes", "dhakacantt", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["বিকাশ পরিবহন", "Bkash Paribahan", ["azimpur", "nilkhet", "newmarket", "sciencelab", "kalabagan", "farmgate", "bijoy", "jahangirgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "dhakacantt", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["বেস্ট শতাব্দী এসি", "Best Satabdi AC", ["azimpur", "nilkhet", "newmarket", "kalabagan", "dhanmondi32", "dhanmondi27", "farmgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "diabari"], { ac: 1 }],
    ["রাইদা", "Raida", ["postagola", "dholaipar", "jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibaghraigate", "rampura", "rampurabridge", "merul", "madhyabadda", "baddalink", "badda", "uttarbadda", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "diabari"]],
    ["গ্রেট তুরাগ", "Great Turag", ["jatrabari", "sayedabad", "mugda", "basabo", "khilgaon", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "uttarbadda", "badda", "shahjadpur", "bashtola", "nadda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "tongi"]],
    ["ভিক্টর ক্লাসিক", "Victor Classic", ["sadarghat", "bangshal", "nayabazar", "gulistan", "motijheel", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "uttarbadda", "badda", "shahjadpur", "bashtola", "nadda", "notunbazar", "bashundhara", "kuril", "khilkhet", "airport", "uttara", "diabari"]],
    ["ভিক্টর পরিবহন", "Victor Paribahan", ["sadarghat", "bangshal", "nayabazar", "gulistan", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "baddalink", "badda", "uttarbadda", "kuril"]],
    ["সুপ্রভাত", "Supravat", ["sadarghat", "bangshal", "nayabazar", "gulistan", "malibagh", "malibaghraigate", "tvcenter", "rampura", "rampurabridge", "merul", "madhyabadda", "baddalink", "badda", "uttarbadda", "kuril", "airport", "uttara", "tongi"]],
    ["আকাশ", "Akash", ["keraniganj", "babubazar", "nayabazar", "gulistan", "paltan", "kakrail", "shantinagar", "malibagh", "malibaghraigate", "rampura", "rampurabridge", "merul", "badda", "shahjadpur", "bashtola", "notunbazar", "nadda", "bashundhara", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi"]],
    ["মিডলাইন", "Midline", ["mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gulistan", "motijheel", "kamalapur", "basabo", "khilgaon"]],
    ["মেগা সিটি / রাজা সিটি", "Mega City / Raja City", ["postagola", "dholaipar", "gulistan", "paltan", "pressclub", "shahbagh", "batasignal", "sciencelab", "citycollege", "jigatola", "dhanmondi15", "shankar", "mohammadpur", "bosila"]],
    ["তরঙ্গ প্লাস", "Taranga Plus", ["mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "motijheel", "malibagh", "malibaghraigate", "tvcenter", "rampura", "banasree"]],
    ["রমজান আলী সিটি", "Ramzan Ali City", ["bosila", "mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "batasignal", "shahbagh", "matsyabhaban", "kakrail", "shantinagar", "malibagh", "malibaghraigate", "rampura", "rampurabridge", "banasree", "demra"]],
    ["দিশারী / তানজিল (চিড়িয়াখানা সিটি)", "Dishari / Tanjil (Chiriakhana City)", ["mirpurzoo", "mirpur1", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "kalabagan", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "fulbaria", "nayabazar", "babubazar", "keraniganj"]],
    ["ঢাকা মেট্রো", "Dhaka Metro", ["mirpur1", "commercecollege", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "kalabagan", "sciencelab", "newmarket", "nilkhet", "azimpur"]],
    ["বিকল্প সুপার", "Bikalpa Super", ["mirpur12", "pallabi", "purabi", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "shyamoli", "shishumela", "collegegate", "asadgate", "dhanmondi27", "dhanmondi32", "kalabagan", "newmarket", "nilkhet", "azimpur", "palashi", "gulistan", "motijheel"]],
    ["নিসর্গ", "Nishorgo", ["mirpur14", "mirpur10", "kazipara", "shewrapara", "agargaon", "mohammadpur", "shankar", "dhanmondi15", "jigatola", "citycollege", "sciencelab", "newmarket", "nilkhet", "azimpur"]],
    ["৬ নং", "6 No", ["kamalapur", "motijheel", "gulistan", "gpo", "paltan", "kakrail", "shantinagar", "malibagh", "moghbazar", "satrasta", "fdc", "karwan", "farmgate", "bijoy", "jahangirgate", "mohakhali", "gulshan1", "gulshan2", "notunbazar"]],
    ["শিখর", "Shikhor", ["mirpur12", "mirpur11", "mirpur10", "kazipara", "shewrapara", "agargaon", "bijoy", "farmgate", "karwan", "banglamotor", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gpo", "gulistan", "sayedabad", "jatrabari"]],
    ["বেস্ট ট্রান্সপোর্ট (১৫ নং)", "Best Transport (15 No)", ["mirpur10", "kazipara", "shewrapara", "agargaon", "farmgate", "karwan", "banglamotor", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gpo", "gulistan", "motijheel", "dainikbangla", "notredame", "tikatuli", "sayedabad", "jatrabari"]],
    ["গুলশান চাকা", "Gulshan Chaka", ["banani", "gulshan2", "gulshan1", "baridhara", "baddalink", "notunbazar"], {ac: 1}], ["আলিফ", "Alif", ["mirpur1", "sonyhall", "mirpur2", "mirpur10", "senpara", "kazipara", "shewrapara", "taltala", "agargaon", "bijoy", "jahangirgate", "mohakhali", "wireless", "gulshan1", "baddalink", "uttarbadda", "madhyabadda", "merul", "rampurabridge", "rampura", "banasree"]],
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
    ["বিআরটিসি", "BRTC", ["motijheel", "gulistan", "shahbagh", "farmgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "dhakacantt", "shewra", "kuril", "kurmitola", "khilkhet", "airport", "uttara", "tongi"]],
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
    ["বসুমতি পরিবহন", "Basumoti Paribahan", ["gabtoli", "technical", "mirpur1", "sonyhall", "mirpur2", "mirpur10", "mirpur11", "purabi", "kalshi", "ecb", "mes", "dhakacantt", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur", "tongi", "tongistation", "boardbazar", "gazipur"]],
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
    ["ভূঁইয়া পরিবহন", "Bhuiyan Paribahan", ["japangarden", "ringroad", "adabor", "shyamoli", "shishumela", "agargaon", "bijoy", "jahangirgate", "mohakhali", "chairmanbari", "banani", "kakoli", "mes", "dhakacantt", "shewra", "kuril", "khilkhet", "airport", "jasimuddin", "rajlakshmi", "uttara", "housebuilding", "abdullahpur"]],
    ["গাজীপুর-গুলিস্তান", "Gazipur-Gulistan", ["gazipur", "tongi", "abdullahpur", "uttara", "airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan"]],
    ["ইকবাল", "Iqbal", ["uttara", "airport", "kuril", "badda", "rampura", "malibagh", "motijheel", "gulistan", "sadarghat"]],
    ["বাহাদুর শাহ", "Bahadur Shah", ["sadarghat", "gulistan", "motijheel", "malibagh", "rampura", "badda", "kuril", "airport", "uttara", "tongi"]],
    ["আয়াত", "Ayat", ["mirpur10", "agargaon", "farmgate", "shahbagh", "motijheel", "malibagh", "rampura", "badda"]],
    ["ট্রান্স সিলভা", "Trans Silva", ["mirpur1", "ansarcamp", "technical", "kalyanpur", "shyamoli", "shishumela", "collegegate", "asadgate", "kalabagan", "sciencelab", "batasignal", "katabon", "shahbagh", "matsyabhaban", "pressclub", "paltan", "gulistan", "sayedabad", "jatrabari"]],
    ["মিরপুর মেট্রো সার্ভিস", "Mirpur Metro Services", ["azimpur", "nilkhet", "newmarket", "kalabagan", "asadgate", "collegegate", "shishumela", "shyamoli", "kalyanpur", "technical", "banglacollege", "ansarcamp", "mirpur1"]],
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
    out.sort(function (a, b) { function s(j) { var w = 0; j.legs.forEach(function (l) { if (l.type === "walk") w += l.km; }); return j.time + Math.max(0, j.buses.length - 1) * 15 + w * 8; } return s(a) - s(b); });
    return out;
  }

  function legStops(r, from, to) {
    var i = r[2].indexOf(from), j = r[2].indexOf(to);
    if (i < 0 || j < 0 || i === j) return "";
    var seg = i < j ? r[2].slice(i, j + 1) : r[2].slice(j, i + 1).reverse();
    return '<details class="bus-stops"><summary>' + L("সব স্টপ দেখুন", "Show all stops") + " (" + num(seg.length) + ')</summary><ol class="bus-stops-list">' +
      seg.map(function (id, k) {
        var tag = k === 0 ? "<em>" + L("উঠুন", "Board") + "</em>" : k === seg.length - 1 ? "<em>" + L("নামুন", "Get off") + "</em>" : "";
        return '<li class="' + (k === 0 ? "board" : k === seg.length - 1 ? "alight" : "") + '">' + esc(name(BY[id])) + tag + "</li>";
      }).join("") + "</ol></details>";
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
        (b.campus && campusSched(r) ? "<small>🕘 " + esc(campusSched(r)) + "</small>" : "") + legStops(r, l.from, l.to) + fullRouteBtn(r, l.from, l.to) + "</div></div>";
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
    "VIP 27 / VIP City": "https://thetimesofdhaka.com/wp-content/uploads/2025/02/3-1738669244.jpg",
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
    h += '<div class="bus-map"><iframe title="Google Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?saddr=' + encodeURIComponent(BY[from][2] + ", Dhaka") + "&daddr=" + encodeURIComponent(BY[to][2] + ", Dhaka") + '&output=embed"></iframe>'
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
    var bj = journeys[0], bf = bj && bj.fareLo ? bj.fareLo : f, bst = bj && bj.fareLo ? bj.stu : sf;
    h = '<div class="bus-sum" role="status"><div><small>' + L("ভাড়া", "Fare") + "</small><b>৳" + num(bf) + "</b></div>" +
      "<div><small>" + L("সময়", "Time") + "</small><b>" + (bj ? fmtMin(bj.time * 0.85) + " – " + fmtMin(bj.time * 1.4) : fmtMin(tOff) + " – " + fmtMin(tPeak)) + "</b></div>" +
      "<div><small>🎓 " + L("শিক্ষার্থী", "Student") + "</small><b>৳" + num(bst) + "</b></div></div>" + h;
    box.innerHTML = h;
    var jc = box.querySelectorAll(".bus-journey");
    jc.forEach(function (c, i) {
      c.tabIndex = 0; if (!i) c.classList.add("sel");
      function pick() { jc.forEach(function (x) { x.classList.remove("sel"); }); c.classList.add("sel"); }
      c.addEventListener("click", function (e) { if (!e.target.closest("button,summary,a,details")) pick(); });
      c.addEventListener("keydown", function (e) { if (e.target === c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(); } });
    });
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
        var mapImg = c[1].indexOf("Bangla College") > -1 ? "<svg viewBox=\"0 0 720 460\" style=\"width:100%;border-radius:16px;background:linear-gradient(160deg,#f0fdf4,#eff6ff);margin-top:10px\"><text x=\"360\" y=\"34\" font-size=\"22\" font-weight=\"800\" fill=\"#065f46\" text-anchor=\"middle\">সরকারি বাঙলা কলেজ</text><text x=\"360\" y=\"56\" font-size=\"13\" fill=\"#475569\" text-anchor=\"middle\">স্থাপিত: ১৯৬২ · ক্যাম্পাস ম্যাপ</text><path d=\"M30 90 Q110 70 150 130 L130 400 Q60 420 30 360 Z\" fill=\"#38bdf8\"/><text x=\"82\" y=\"250\" font-size=\"15\" font-weight=\"700\" fill=\"#075985\" text-anchor=\"middle\" transform=\"rotate(-82 82 250)\">বাংলা কলেজ লেক</text><path d=\"M150 90 Q260 60 330 95 L300 150 L190 190 L150 140 Z\" fill=\"#e9d5ff\"/><text x=\"235\" y=\"120\" font-size=\"13\" font-weight=\"700\" fill=\"#6b21a8\" text-anchor=\"middle\">অধ্যাপক বাসভবন</text><path d=\"M190 190 Q300 130 420 105 L450 150 L330 230 L230 250 Z\" fill=\"#7dd3fc\"/><text x=\"320\" y=\"180\" font-size=\"15\" font-weight=\"700\" fill=\"#075985\" text-anchor=\"middle\" transform=\"rotate(-18 320 180)\">বাংলা কলেজ লেক</text><rect x=\"430\" y=\"130\" width=\"210\" height=\"150\" rx=\"20\" fill=\"#86efac\"/><text x=\"535\" y=\"210\" font-size=\"20\" font-weight=\"800\" fill=\"#14532d\" text-anchor=\"middle\">খেলার মাঠ</text><rect x=\"330\" y=\"235\" width=\"95\" height=\"44\" rx=\"8\" fill=\"#f59e0b\"/><text x=\"377\" y=\"262\" font-size=\"13\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\">প্রশাসনিক ভবন</text><rect x=\"250\" y=\"285\" width=\"85\" height=\"40\" rx=\"8\" fill=\"#6366f1\"/><text x=\"292\" y=\"310\" font-size=\"13\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\">লাইব্রেরি</text><rect x=\"370\" y=\"320\" width=\"90\" height=\"42\" rx=\"8\" fill=\"#ec4899\"/><text x=\"415\" y=\"346\" font-size=\"13\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\">শহীদ মিনার</text><rect x=\"180\" y=\"350\" width=\"110\" height=\"38\" rx=\"8\" fill=\"#14b8a6\"/><text x=\"235\" y=\"374\" font-size=\"13\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\">পুকুর</text><path d=\"M560 430 L680 110\" stroke=\"#475569\" stroke-width=\"30\" stroke-linecap=\"round\"/><text x=\"650\" y=\"280\" font-size=\"14\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\" transform=\"rotate(-69 650 280)\">প্রিন্সিপাল আবুল কাসেম রোড</text><circle cx=\"600\" cy=\"385\" r=\"17\" fill=\"#dc2626\"/><text x=\"600\" y=\"391\" font-size=\"13\" font-weight=\"800\" fill=\"#fff\" text-anchor=\"middle\">গেট</text></svg>" : "";
        return '<details class="bus-campus-card"><summary>🎓 ' + esc(lang() === "en" ? c[1] : c[0]) +
          ' <span class="bus-campus-more">' + L("বিস্তারিত", "Details") + ' ▾</span></summary><ul>' +
          c[2].map(function (x) { return "<li>" + esc(lang() === "en" ? x[1] : x[0]) + "</li>"; }).join("") + "</ul>" +
           (mapImg ? mapImg : '') +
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
  function locMsg(t) { var m = $("busLocMsg"); if (m) m.textContent = t; var o = $("busOut"); if (o) o.classList.toggle("is-loading", /…$/.test(t)); }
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
