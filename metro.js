/* metro.js — Dhaka MRT Line-6 stations, exact fare chart, times (DMTCL) */
(function(){
"use strict";
var ST=[
 ["উত্তরা উত্তর","Uttara North"],["উত্তরা সেন্টার","Uttara Center"],["উত্তরা দক্ষিণ","Uttara South"],
 ["পল্লবী","Pallabi"],["মিরপুর ১১","Mirpur 11"],["মিরপুর ১০","Mirpur 10"],["কাজীপাড়া","Kazipara"],
 ["শেওড়াপাড়া","Shewrapara"],["আগারগাঁও","Agargaon"],["বিজয় সরণি","Bijoy Sarani"],["ফার্মগেট","Farmgate"],
 ["কারওয়ান বাজার","Karwan Bazar"],["শাহবাগ","Shahbag"],["ঢাকা বিশ্ববিদ্যালয়","Dhaka University"],
 ["বাংলাদেশ সচিবালয়","Bangladesh Secretariat"],["মতিঝিল","Motijheel"]
];
var FARE=[
 [0,20,20,30,30,40,40,50,60,60,70,80,80,90,90,100],
 [20,0,20,20,30,30,40,40,50,60,60,70,80,80,90,90],
 [20,20,0,20,20,30,30,40,40,50,60,60,70,70,80,90],
 [30,20,20,0,20,20,20,30,30,40,50,50,60,60,70,80],
 [30,30,20,20,0,20,20,20,30,40,40,50,50,60,70,70],
 [40,30,30,20,20,0,20,20,20,30,30,40,50,50,60,60],
 [40,40,30,20,20,20,0,20,20,20,30,40,40,50,50,60],
 [50,40,40,30,20,20,20,0,20,20,20,30,40,40,50,50],
 [60,50,40,30,30,20,20,20,0,20,20,20,30,30,40,50],
 [60,60,50,40,40,30,20,20,20,0,20,20,20,30,40,40],
 [70,60,60,50,40,30,30,20,20,20,0,20,20,20,30,30],
 [80,70,60,50,50,40,40,30,20,20,20,0,20,20,20,30],
 [80,80,70,60,50,50,40,40,30,20,20,20,0,20,20,20],
 [90,80,70,60,60,50,50,40,30,30,20,20,20,0,20,20],
 [90,90,80,70,70,60,50,50,40,40,30,20,20,20,0,20],
 [100,90,90,80,70,60,60,50,50,40,30,30,20,20,20,0]
];
var COORD=[[23.872,90.365],[23.860,90.370],[23.851,90.376],[23.8223,90.3654],[23.816,90.368],[23.8069,90.3687],[23.797,90.372],[23.788,90.377],[23.777,90.381],[23.765,90.387],[23.7561,90.3872],[23.7515,90.3935],[23.7389,90.3958],[23.733,90.398],[23.729,90.407],[23.7330,90.4172]];
function hav(a,b,c,d){var R=6371,p=Math.PI/180;var x=Math.sin((c-a)*p/2),y=Math.sin((d-b)*p/2);var h=x*x+Math.cos(a*p)*Math.cos(c*p)*y*y;return 2*R*Math.asin(Math.sqrt(h));}
function nearest(lat,lng){var best=-1,bd=1e9;COORD.forEach(function(c,i){var d=hav(lat,lng,c[0],c[1]);if(d<bd){bd=d;best=i;}});return{i:best,km:bd};}
window.DCUMetro={suggest:function(fromStop,toStop,busPeakMin,studentFare,hasBus){
  if(!fromStop||!toStop)return "";
  var a=nearest(fromStop[3],fromStop[4]),b=nearest(toStop[3],toStop[4]);
  if(a.i===b.i||a.km>1.2||b.km>1.2)return "";
  var fare=FARE[a.i][b.i],stops=Math.abs(b.i-a.i);
  var walkMin=(a.km+b.km)/5*60;
  var total=Math.round(stops*2.27+walkMin+5);
  var faster=total<busPeakMin*0.85, cheaper=fare<=studentFare;
  if(hasBus&&!faster&&!cheaper)return "";
  var reasons=[];
  if(faster)reasons.push(L("দ্রুত","Faster"));
  if(cheaper)reasons.push(L("খরচ কম","Cheaper"));
  if(!hasBus)reasons.push(L("বাসের ভালো উপায় নেই","No good bus option"));
  if(!reasons.length)reasons.push(L("সহজ","Easier"));
  function nm(i){return lang()==="en"?ST[i][1]:ST[i][0];}
  return '<div class="bus-walk" style="background:linear-gradient(120deg,#052e16,#14532d);color:#ecfdf5;border:0">'
    +'<div class="bus-walk-ic" aria-hidden="true">🚇</div><div class="bus-walk-tx">'
    +'<b>'+L("মেট্রোরেল সাজেশন","Metro suggestion")+" · "+reasons.join(" · ")+"</b>"
    +"<span>"+esc2(nm(a.i))+" → "+esc2(nm(b.i))+" · "+L("ভাড়া","Fare")+" ৳"+num(fare)
    +" ("+L("কার্ডে","card")+" ৳"+num(Math.round(fare*0.9))+") · "+num(stops)+" "+L("স্টেশন","stations")
    +" · "+L("সব মিলিয়ে প্রায়","about")+" "+num(total)+" "+L("মিনিট","min")+"</span>"
    +"<small>"+L("স্টেশন পর্যন্ত হাঁটা: ","Walk to station: ")+num(Math.round(a.km*1000))+"m + "+num(Math.round(b.km*1000))+"m · "
    +L("শুক্রবার বিকেল ৩টার আগে ট্রেন নেই।","No trains before 3pm on Friday.")+"</small></div></div>";
}};
function esc2(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function lang(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"bn";}
function L(bn,en){return lang()==="en"?en:bn;}
function num(n){return lang()==="en"?String(n):String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}
var state={from:5,to:12};
try{var sv=JSON.parse(localStorage.getItem("dcucore-metro")||"{}");if(sv.from!==undefined)state.from=sv.from;if(sv.to!==undefined)state.to=sv.to;}catch(e){}
var CSS="#metroRoot .mt-hero{border-radius:24px;padding:26px 24px;color:#fff;background:radial-gradient(460px 220px at 90% -35%,rgba(96,165,250,.5),transparent 62%),linear-gradient(125deg,#050f20,#0b2a4a 55%,#166534 130%);margin-top:14px}"
+"#metroRoot .mt-hero h2{margin:0;font-size:clamp(22px,5.4vw,31px);color:#fff}"
+"#metroRoot .mt-hero p{margin:6px 0 0;color:rgba(255,255,255,.86);font-size:14.5px;line-height:1.65}"
+"#metroRoot .mt-panel{border:1px solid var(--border);border-radius:18px;padding:16px;background:var(--surface);margin-top:12px}"
+"#metroRoot select{width:100%;padding:12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text);min-height:48px;margin:6px 0}"
+"#metroRoot .mt-fare{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}"
+"#metroRoot .mt-fare div{flex:1;min-width:130px;text-align:center;padding:16px;border-radius:16px;background:var(--accent-soft)}"
+"#metroRoot .mt-fare b{font-size:28px;display:block}"
+"#metroRoot .mt-line{margin:16px 0 4px;padding-left:8px}"
+"#metroRoot .mt-st{display:flex;gap:12px;align-items:center;padding:7px 0;position:relative}"
+"#metroRoot .mt-st:before{content:'';position:absolute;left:7px;top:0;bottom:0;width:3px;background:#22c55e;opacity:.45}"
+"#metroRoot .mt-st:first-child:before{top:50%}#metroRoot .mt-st:last-child:before{bottom:50%}"
+"#metroRoot .mt-dot{flex:none;width:17px;height:17px;border-radius:50%;background:var(--surface);border:4px solid #22c55e;z-index:1}"
+"#metroRoot .mt-st.on .mt-dot{background:#22c55e}"
+"#metroRoot .mt-st.on{font-weight:800}"
+"#metroRoot .mt-note{font-size:13px;color:var(--muted);line-height:1.75;margin-top:12px}"
+"#metroRoot .mt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}"
+"#metroRoot .mt-grid div{border:1px solid var(--border);border-radius:14px;padding:13px;background:var(--surface);font-size:13.5px;line-height:1.65}"
+"#metroRoot .mt-grid b{display:block;margin-bottom:4px}";
function opts(sel){return ST.map(function(s,i){return "<option value=\""+i+"\""+(i===sel?" selected":"")+">"+(lang()==="en"?s[1]:s[0])+"</option>";}).join("");}
function render(){
  var root=document.getElementById("metroRoot");if(!root)return;
  var f=FARE[state.from][state.to];
  var stops=Math.abs(state.to-state.from);
  var mins=Math.round(stops*2.27);
  var h="<style>"+CSS+"</style>";
  h+="<div class=\"mt-hero\"><h2>🚇 "+L("মেট্রোরেল — MRT লাইন ৬","Metro Rail — MRT Line 6")+"</h2><p>"+L("উত্তরা উত্তর থেকে মতিঝিল, ১৬টি স্টেশন। ভাড়া দূরত্বভিত্তিক ২০–১০০ টাকা, পুরো পথ প্রায় ৩৪ মিনিট।","Uttara North to Motijheel, 16 stations. Distance-based fare Tk 20–100, full trip about 34 minutes.")+"</p></div>";
  h+="<div class=\"mt-panel\"><label>"+L("কোথা থেকে","From")+"</label><select id=\"mtFrom\">"+opts(state.from)+"</select>";
  h+="<button type=\"button\" class=\"bs\" id=\"mtSwap\">⇄ "+L("অদলবদল","Swap")+"</button>";
  h+="<label>"+L("কোথায়","To")+"</label><select id=\"mtTo\">"+opts(state.to)+"</select>";
  if(state.from===state.to)h+="<p class=\"hint\">"+L("দুটি আলাদা স্টেশন বাছুন।","Pick two different stations.")+"</p>";
  else{
    h+="<div class=\"mt-fare\"><div><b>৳"+num(f)+"</b>"+L("টিকিট ভাড়া","Ticket fare")+"</div>"
      +"<div><b>৳"+num(Math.round(f*0.9))+"</b>"+L("কার্ডে (১০% ছাড়)","By card (10% off)")+"</div>"
      +"<div><b>"+num(stops)+"</b>"+L("স্টেশন · প্রায় ","stations · about ")+num(mins)+" "+L("মিনিট","min")+"</div></div>";
  }
  h+="</div>";
  h+="<div class=\"mt-grid\">"
    +"<div><b>🕕 "+L("প্রথম ও শেষ ট্রেন","First & last train")+"</b>"+L("শনি–বৃহস্পতি: উত্তরা উত্তর থেকে সকাল ৬:৩০–রাত ৯:৫০, মতিঝিল থেকে সকাল ৭:১৫–রাত ১০:৩০।","Sat–Thu: from Uttara North 6:30am–9:50pm, from Motijheel 7:15am–10:30pm.")+"</div>"
    +"<div><b>🕌 "+L("শুক্রবার","Friday")+"</b>"+L("বিকেল ৩টা থেকে চলে (উত্তরা উত্তর), মতিঝিল থেকে বিকেল ৩:২০। শেষ ট্রেন একই সময়ে।","Runs from 3:00pm (Uttara North), 3:20pm from Motijheel. Last trains as usual.")+"</div>"
    +"<div><b>⏱️ "+L("কত মিনিট পর পর","Frequency")+"</b>"+L("অফিস সময়ে প্রতি ৫ মিনিট, অন্য সময়ে ৬–৮ মিনিট পর পর।","Every 5 minutes at peak, 6–8 minutes otherwise.")+"</div>"
    +"<div><b>💳 "+L("কার্ড","Cards")+"</b>"+L("MRT Pass ৫০০ টাকা (২০০ জামানত + ৩০০ ব্যাল্যান্স), Rapid Pass ৪০০ টাকা — দুটোতেই ১০% ছাড়।","MRT Pass Tk 500 (200 deposit + 300 balance), Rapid Pass Tk 400 — both 10% off.")+"</div>"
    +"<div><b>🎟️ "+L("সিঙ্গেল টিকিট","Single ticket")+"</b>"+L("মেশিন/কাউন্টার থেকে, শুধু ওই দিনের জন্য। ঢোকার ৬০ মিনিটের মধ্যে বের হতে হবে।","From machine/counter, same day only. Exit within 60 minutes of entry.")+"</div>"
    +"<div><b>👴 "+L("ছাড়","Concession")+"</b>"+L("৬৫+ বয়সী ও প্রতিবন্ধী যাত্রীদের সিঙ্গেল টিকিটে ২৫% ছাড় (কাউন্টারে, NID/সুবর্ণ কার্ডে)। শিক্ষার্থী ছাড় নেই।","25% off single tickets for 65+ and disabled passengers (counter, with NID/Subarna card). No student discount.")+"</div>"
    +"</div>";
  h+="<div class=\"mt-panel\"><b>"+L("সব স্টেশন (উত্তরা উত্তর → মতিঝিল)","All stations (Uttara North → Motijheel)")+"</b><div class=\"mt-line\">"
    +ST.map(function(s,i){return "<div class=\"mt-st"+(i===state.from||i===state.to?" on":"")+"\"><span class=\"mt-dot\"></span><span>"+num(i+1)+". "+(lang()==="en"?s[1]:s[0])+"</span></div>";}).join("")
    +"</div><p class=\"mt-note\">"+L("কমলাপুর স্টেশন এখনো চালু হয়নি। ঈদের দিন ট্রেন চলে না; ছুটির দিনে সময় বদলাতে পারে — DMTCL-এর নোটিশ দেখুন। ভাড়া DMTCL-এর অফিসিয়াল চার্ট অনুযায়ী।","Kamalapur station is not open yet. No service on Eid day; holiday times may change — check DMTCL notices. Fares per DMTCL's official chart.")+"</p></div>";
  root.innerHTML=h;
  document.getElementById("mtFrom").onchange=function(e){state.from=+e.target.value;save();render();};
  document.getElementById("mtTo").onchange=function(e){state.to=+e.target.value;save();render();};
  document.getElementById("mtSwap").onclick=function(){var a=state.from;state.from=state.to;state.to=a;save();render();};
}
function save(){try{localStorage.setItem("dcucore-metro",JSON.stringify(state));}catch(e){}}
document.addEventListener("DOMContentLoaded",render);
new MutationObserver(function(){render();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-lang"]});
if(document.readyState!=="loading")render();
})();
