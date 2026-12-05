/* bus.js — বাস ভাড়া ও রুট (আনুমানিক গাইড)
 * ভাড়া: BRTA ঢাকা মহানগর নন-এসি ৳২.৭০/কিমি, সর্বনিম্ন ৳১০; শিক্ষার্থী হাফ ভাড়া (আইডি কার্ডসহ, সকাল ৭টা–রাত ৮টা, কর্মদিবসে)।
 * দূরত্ব: স্টপের অবস্থান থেকে সরলরেখা × ১.৩ (সড়কপথের আনুমানিক হিসাব)। */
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
    ["narayanganj", "নারায়ণগঞ্জ (চাষাড়া)", "Narayanganj (Chashara)", 23.6238, 90.5000]
  ];
  var BY = {};
  STOPS.forEach(function (s) { BY[s[0]] = s; });

  /* [বাংলা নাম, English name, স্টপের ক্রম] — পরিচিত রুটের গাইড, স্টপ সবগুলো নয় */
  var ROUTES = [
    ["৭ নং", "7 No", ["gabtoli", "technical", "shyamoli", "mohammadpur", "jigatola", "newmarket", "azimpur", "bakshi", "gulistan", "sadarghat"]],
    ["ফাল্গুন", "Falgun", ["azimpur", "newmarket", "shahbagh", "karwan", "malibagh", "rampura", "badda", "kuril", "airport", "uttara", "tongi"]],
    ["অনিক / সূচনা", "Anik / Suchona", ["azimpur", "newmarket", "shahbagh", "farmgate", "mohakhali", "banani", "airport", "uttara", "tongi"]],
    ["ভিআইপি ২৭", "VIP 27", ["azimpur", "newmarket", "shahbagh", "farmgate", "mohakhali", "banani", "airport", "uttara", "tongi", "gazipur"]],
    ["বিকাশ", "Bikash", ["azimpur", "newmarket", "shahbagh", "farmgate", "mohakhali", "banani", "airport", "uttara"]],
    ["রাইদা", "Raida", ["sadarghat", "jatrabari", "sayedabad", "khilgaon", "rampura", "badda", "kuril", "airport", "uttara"]],
    ["গ্রেট তুরাগ", "Great Turag", ["jatrabari", "sayedabad", "khilgaon", "malibagh", "rampura", "badda", "kuril", "airport", "tongi"]],
    ["ভিক্টর ক্লাসিক", "Victor Classic", ["sadarghat", "gulistan", "motijheel", "malibagh", "rampura", "badda", "kuril", "airport", "uttara"]],
    ["মিডলাইন", "Midline", ["sadarghat", "gulistan", "shahbagh", "farmgate", "mohakhali", "banani", "airport", "uttara"]],
    ["প্রজাপতি / পরিস্থান", "Prajapati / Paristhan", ["gabtoli", "shyamoli", "farmgate", "karwan", "shahbagh", "gulistan", "motijheel", "sayedabad", "jatrabari"]],
    ["রমজান আলী", "Ramzan Ali", ["mohammadpur", "jigatola", "newmarket", "shahbagh", "malibagh", "rampura", "khilgaon", "demra"]],
    ["দিশারী / তানজিল", "Dishari / Tanjil", ["pallabi", "mirpur10", "mirpur1", "banglacollege", "technical", "shyamoli", "mohammadpur", "jigatola", "newmarket", "azimpur", "bakshi", "keraniganj"]],
    ["৬ নং", "6 No", ["kamalapur", "motijheel", "malibagh", "mohakhali", "banani", "gulshan1", "badda"]],
    ["শিখর", "Shikhor", ["mirpur10", "farmgate", "karwan", "shahbagh", "gulistan", "sayedabad", "jatrabari"]],
    ["বেস্ট ট্রান্সপোর্ট (১৫ নং)", "Best Transport (15 No)", ["mirpur10", "farmgate", "shahbagh", "motijheel", "sayedabad", "jatrabari"]],
    ["বৈশাখী", "Boishakhi", ["savar", "gabtoli", "technical", "shyamoli", "mohakhali", "gulshan1", "badda"]],
    ["অনাবিল সুপার", "Anabil Super", ["jatrabari", "sayedabad", "malibagh", "rampura", "badda", "kuril", "airport", "tongi", "gazipur"]],
    ["গ্রিন অনাবিল", "Green Anabil", ["narayanganj", "jatrabari", "sayedabad", "malibagh", "rampura", "badda", "airport", "tongi", "gazipur"]],
    ["বিআরটিসি", "BRTC", ["motijheel", "gulistan", "shahbagh", "farmgate", "mohakhali", "banani", "airport", "tongi"]],
    ["আছিম", "Achim", ["gabtoli", "technical", "shyamoli", "farmgate", "karwan", "malibagh", "rampura", "khilgaon", "demra"]],
    ["রাজধানী সুপার", "Rajdhani Super", ["gabtoli", "mirpur1", "mirpur10", "kuril", "badda", "rampura", "demra"]],
    ["তরঙ্গ প্লাস", "Taranga Plus", ["mohammadpur", "jigatola", "shahbagh", "malibagh", "rampura"]]
  ];

  function distKm(a, b) {
    var R = 6371, p = Math.PI / 180;
    var dLa = (b[3] - a[3]) * p, dLo = (b[4] - a[4]) * p;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[3] * p) * Math.cos(b[3] * p) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(h)) * 1.3;
  }
  function fare(km) { return Math.max(10, Math.round(km * 2.70)); }
  function name(s) { return lang() === "en" ? s[2] : s[1]; }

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

  function routeCard(r, from, to) {
    var i = r[2].indexOf(from), j = r[2].indexOf(to);
    var seg = i < j ? r[2].slice(i, j + 1) : r[2].slice(j, i + 1).reverse();
    var chips = seg.map(function (id, k) {
      var on = k === 0 || k === seg.length - 1;
      return '<span class="bus-chip' + (on ? " on" : "") + '">' + esc(name(BY[id])) + "</span>";
    }).join('<span class="bus-arr">→</span>');
    return '<div class="bus-route"><b>🚌 ' + esc(lang() === "en" ? r[1] : r[0]) + "</b>" +
      '<div class="bus-path">' + chips + "</div></div>";
  }

  function render() {
    var from = $("busFrom").value, to = $("busTo").value, box = $("busOut");
    if (!from || !to || from === to) {
      box.innerHTML = '<p class="hint">' + L("কোথা থেকে কোথায় যাবেন বেছে নিন।", "Choose where you are going from and to.") + "</p>";
      return;
    }
    var km = distKm(BY[from], BY[to]), f = fare(km), sf = Math.max(5, Math.round(f / 2));
    var kmTxt = num(km.toFixed(1));
    var h = '<div class="bus-cards">' +
      '<div class="bus-card"><small>' + L("আনুমানিক দূরত্ব", "Approx. distance") + '</small><b>' + kmTxt + " " + L("কিমি", "km") + "</b></div>" +
      '<div class="bus-card gold"><small>' + L("আনুমানিক ভাড়া", "Estimated fare") + '</small><b>৳' + num(f) + "</b></div>" +
      '<div class="bus-card"><small>' + L("শিক্ষার্থী হাফ ভাড়া", "Student half fare") + '</small><b>৳' + num(sf) + "</b></div></div>";
    var ds = direct(from, to);
    if (ds.length) {
      h += '<h3 class="bus-h">' + L("সরাসরি বাস", "Direct buses") + " (" + num(ds.length) + ")</h3>" +
        ds.map(function (r) { return routeCard(r, from, to); }).join("");
    } else {
      var oc = oneChange(from, to);
      if (oc.length) {
        h += '<h3 class="bus-h">' + L("সরাসরি বাস নেই — একবার বদলে যান", "No direct bus — change once") + "</h3>" +
          oc.map(function (o) {
            return '<div class="bus-route"><b>🚌 ' + esc(lang() === "en" ? o.a[1] : o.a[0]) + "</b> → " +
              L("নামুন", "get off at") + " <b>" + esc(name(BY[o.mid])) + "</b> → <b>🚌 " +
              esc(lang() === "en" ? o.b[1] : o.b[0]) + "</b></div>";
          }).join("");
      } else {
        h += '<p class="hint">' + L("এই রুটে সরাসরি বাসের তথ্য নেই। কাছের বড় স্টপ থেকে চেষ্টা করুন।", "No direct bus info for this route. Try a nearby major stop.") + "</p>";
      }
    }
    h += '<p class="hint">' + L("ভাড়া BRTA হার (৳২.৭০/কিমি, সর্বনিম্ন ৳১০) অনুযায়ী আনুমানিক। শিক্ষার্থী হাফ ভাড়া আইডি কার্ডসহ সকাল ৭টা–রাত ৮টা (কর্মদিবসে)। রুট গাইড হিসেবে দেওয়া, বাসে ওঠার আগে যাচাই করে নিন।",
      "Fare is estimated at the BRTA rate (Tk 2.70/km, minimum Tk 10). Student half fare with ID, 7am–8pm on working days. Routes are a guide — please confirm before boarding.") + "</p>";
    box.innerHTML = h;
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
    $("busFrom").addEventListener("change", render);
    $("busTo").addEventListener("change", render);
    $("busSwap").addEventListener("click", function () {
      var a = $("busFrom").value; $("busFrom").value = $("busTo").value; $("busTo").value = a; render();
    });
    $("busColleges").addEventListener("click", function (e) {
      var b = e.target.closest("[data-bus-to]"); if (!b) return;
      $("busTo").value = b.getAttribute("data-bus-to"); render();
    });
    new MutationObserver(function () { fillSelects(); render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.DCUBus = { STOPS: STOPS, ROUTES: ROUTES, distKm: distKm, fare: fare, direct: direct };
})();
