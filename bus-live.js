/* bus-live.js — campus bus live report (crowd-sourced, Firestore REST)
   Students on board share GPS / stop reports; everyone sees live board.
   Requires Firestore rules for collection bus_live (read/create/update). */
(function(){
"use strict";
var PROJECT="dcu-blood-bank";
var API_KEY="AIzaSyD8placeholder";
try{var m=document.querySelector('meta[name="dcu-fb-key"]');if(m)API_KEY=m.content;}catch(e){}
var BASE="https://firestore.googleapis.com/v1/projects/"+PROJECT+"/databases/(default)/documents/bus_live";
var COLLEGES=[
 ["ঢাকা কলেজ","Dhaka College",["বিজয়-৭১","শঙ্খচিল","পুষ্পক","পদ্মনীল"]],
 ["ইডেন মহিলা কলেজ","Eden Mohila College",["অপরাজিতা","দোলনচাঁপা","রক্তকরবী","রজনীগন্ধা","চন্দ্রমল্লিকা"]],
 ["বদরুন্নেসা কলেজ","Badrunnesa College",["মধুবিলতা","নয়নতারা","দোলনচাঁপা","শাপলা"]],
 ["কবি নজরুল কলেজ","Kabi Nazrul College",["অগ্নিবীণা","বিদ্রোহী"]],
 ["সোহরাওয়ার্দী কলেজ","Suhrawardy College",["রুট-০১","রুট-০২"]],
 ["বাঙলা কলেজ","Bangla College",["বিজয়","স্বাধীনতা","মুক্তি"]],
 ["তিতুমীর কলেজ","Titumir College",["সাদা সুন্দরী","সম্পর্ক","সৌহার্দ্য","চলন্তিকা","বীরশ্রেষ্ঠ মতিউর"]]
];
function lang(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"bn";}
function L(bn,en){return lang()==="en"?en:bn;}
function num(n){return lang()==="en"?String(n):String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
var state={college:0,bus:"",reports:[],loaded:false,error:false,sharing:false,watchId:null,msg:""};
try{var sv=JSON.parse(localStorage.getItem("dcucore-buslive")||"{}");if(sv.college!==undefined)state.college=sv.college;if(sv.bus)state.bus=sv.bus;}catch(e){}
function savePref(){try{localStorage.setItem("dcucore-buslive",JSON.stringify({college:state.college,bus:state.bus}));}catch(e){}}
function ago(ts){
  var s=Math.max(0,Math.floor((Date.now()-ts)/1000));
  if(s<60)return L("এইমাত্র","just now");
  var m=Math.floor(s/60);
  if(m<60)return num(m)+" "+L("মিনিট আগে","min ago");
  return num(Math.floor(m/60))+" "+L("ঘণ্টা আগে","hr ago");
}
function freshness(ts){var m=(Date.now()-ts)/60000;return m<5?"live":m<15?"warm":"old";}
function parseDoc(d){
  var f=d.fields||{};
  function v(k){var x=f[k];if(!x)return "";return x.stringValue!==undefined?x.stringValue:x.integerValue!==undefined?+x.integerValue:x.doubleValue!==undefined?x.doubleValue:"";}
  return {id:d.name.split("/").pop(),bus:v("bus"),college:v("college"),stop:v("stop"),lat:+v("lat")||0,lng:+v("lng")||0,crowd:v("crowd"),ts:+v("ts")||0,confirm:+v("confirm")||0};
}
function load(){
  fetch(BASE+"?key="+API_KEY+"&pageSize=100")
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(function(j){
      state.reports=(j.documents||[]).map(parseDoc).filter(function(r){return Date.now()-r.ts<3*3600*1000;})
        .sort(function(a,b){return b.ts-a.ts;});
      state.loaded=true;state.error=false;render();
    })
    .catch(function(){state.loaded=true;state.error=true;render();});
}
function postReport(stop,lat,lng,crowd){
  var body={fields:{
    bus:{stringValue:state.bus},
    college:{stringValue:COLLEGES[state.college][1]},
    stop:{stringValue:stop||""},
    lat:{doubleValue:lat||0},lng:{doubleValue:lng||0},
    crowd:{stringValue:crowd||""},
    ts:{integerValue:String(Date.now())},
    confirm:{integerValue:"0"}
  }};
  return fetch(BASE+"?key="+API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
}
function shareGPS(){
  if(!state.bus){state.msg=L("আগে বাস বাছুন।","Pick a bus first.");render();return;}
  if(!navigator.geolocation){state.msg=L("এই ডিভাইসে GPS নেই।","No GPS on this device.");render();return;}
  if(state.sharing){
    navigator.geolocation.clearWatch(state.watchId);state.sharing=false;
    state.msg=L("লাইভ শেয়ার বন্ধ হয়েছে। ধন্যবাদ!","Live sharing stopped. Thank you!");render();return;
  }
  state.sharing=true;state.msg=L("GPS খুঁজছি…","Finding GPS…");render();
  var last=0;
  state.watchId=navigator.geolocation.watchPosition(function(pos){
    var now=Date.now();
    if(now-last<30000)return;last=now;
    postReport("",pos.coords.latitude,pos.coords.longitude,"")
      .then(function(){state.msg=L("লাইভ লোকেশন শেয়ার হচ্ছে — প্রতি ৩০ সেকেন্ডে আপডেট।","Sharing live location — updates every 30 seconds.");load();})
      .catch(function(){state.msg=L("শেয়ার করা যায়নি, আবার চেষ্টা করুন।","Could not share, try again.");render();});
  },function(){
    state.sharing=false;state.msg=L("লোকেশন অনুমতি দেওয়া হয়নি।","Location permission denied.");render();
  },{enableHighAccuracy:true,maximumAge:10000});
}
function reportStop(){
  var inp=document.getElementById("blStop");
  var stop=inp?inp.value.trim():"";
  if(!state.bus){state.msg=L("আগে বাস বাছুন।","Pick a bus first.");render();return;}
  if(!stop){state.msg=L("কোন জায়গায় দেখেছেন লিখুন।","Write where you saw it.");render();return;}
  var crowd=document.getElementById("blCrowd").value;
  postReport(stop,0,0,crowd)
    .then(function(){state.msg=L("রিপোর্ট পাঠানো হয়েছে। ধন্যবাদ!","Report sent. Thank you!");load();})
    .catch(function(){state.msg=L("রিপোর্ট যায়নি, আবার চেষ্টা করুন।","Report failed, try again.");render();});
}
function confirmReport(id,cur){
  var url=BASE+"/"+id+"?key="+API_KEY+"&updateMask.fieldPaths=confirm";
  fetch(url,{method:"PATCH",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({fields:{confirm:{integerValue:String(cur+1)}}})})
    .then(function(){load();}).catch(function(){});
}
var CSS="#blRoot .bl-bx{padding:20px;border-radius:24px;background:linear-gradient(180deg,#071426,#0b1e3a 340px,var(--surface) 341px);box-shadow:0 2px 4px rgba(15,23,42,.05),0 22px 40px -20px rgba(15,23,42,.38)}"
+"#blRoot .bl-hero{border-radius:24px;padding:26px 24px;color:#fff;background:radial-gradient(460px 220px at 90% -35%,rgba(52,211,153,.45),transparent 62%),radial-gradient(380px 240px at -8% 125%,rgba(232,196,108,.35),transparent 62%),linear-gradient(125deg,#050f20,#0b2a4a 55%,#065f46 130%)}"
+"#blRoot .bl-hero h2{margin:0;font-size:clamp(22px,5.4vw,31px);color:#fff}"
+"#blRoot .bl-hero p{margin:6px 0 0;color:rgba(255,255,255,.86);font-size:14.5px;line-height:1.65}"
+"#blRoot .bl-live{display:inline-flex;align-items:center;gap:8px;margin-top:14px;background:rgba(52,211,153,.15);border:1px solid rgba(52,211,153,.5);color:#a7f3d0;padding:6px 14px;border-radius:999px;font-weight:700;font-size:13px}"
+"#blRoot .bl-dot{width:9px;height:9px;border-radius:50%;background:#34d399;animation:blPulse 1.4s infinite}"
+"@keyframes blPulse{0%{box-shadow:0 0 0 0 rgba(52,211,153,.6)}70%{box-shadow:0 0 0 9px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}"
+"#blRoot .bl-chips{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 10px}"
+"#blRoot .bl-chips button{padding:9px 15px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-weight:700;cursor:pointer;min-height:44px}"
+"#blRoot .bl-chips button.on{background:var(--accent);color:#fff;border-color:var(--accent)}"
+"#blRoot .bl-panel{border:1px solid var(--border);border-radius:18px;padding:16px;background:var(--surface);margin-top:12px}"
+"#blRoot select,#blRoot input[type=text]{width:100%;padding:12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text);min-height:48px;margin:6px 0}"
+"#blRoot .bl-card{display:flex;gap:14px;align-items:center;padding:14px 16px;margin:8px 0;border:1px solid var(--border);border-radius:16px;background:var(--surface)}"
+"#blRoot .bl-ic{flex:none;width:52px;height:52px;display:grid;place-items:center;font-size:26px;border-radius:16px;background:var(--accent-soft)}"
+"#blRoot .bl-card h3{margin:0;font-size:16px}"
+"#blRoot .bl-meta{color:var(--muted);font-size:13px;margin-top:3px;line-height:1.6}"
+"#blRoot .bl-badge{margin-left:auto;flex:none;font-size:12px;font-weight:800;padding:5px 11px;border-radius:999px}"
+"#blRoot .bl-badge.live{background:#d1fae5;color:#065f46}#blRoot .bl-badge.warm{background:#fef3c7;color:#92400e}#blRoot .bl-badge.old{background:#e5e7eb;color:#4b5563}"
+"#blRoot .bl-empty{text-align:center;padding:26px 12px;color:var(--muted);line-height:1.7}"
+"#blRoot .bl-note{font-size:13px;color:var(--muted);line-height:1.7;margin-top:14px}"
+"#blRoot .bl-confirm{border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:999px;padding:6px 12px;cursor:pointer;font-weight:700}";
function render(){
  var root=document.getElementById("blRoot");if(!root)return;
  var college=COLLEGES[state.college];
  var liveCount=state.reports.filter(function(r){return freshness(r.ts)==="live";}).length;
  var mine=state.reports.filter(function(r){return r.college===college[1];});
  var h="<style>"+CSS+"</style><div class=\"bx bl-bx\">";
  h+="<div class=\"bl-hero\"><h2>🚌 "+L("ক্যাম্পাস বাস লাইভ","Campus Bus Live")+"</h2><p>"+L("বাসে থাকা শিক্ষার্থীরাই লাইভ লোকেশন শেয়ার করে — সবাই দেখতে পায় বাস এখন কোথায়, কতক্ষণ আগে আপডেট হয়েছে, ভিড় কেমন।","Students on board share live location — everyone sees where the bus is, how fresh the update is, and how crowded it is.")+"</p>";
  h+="<span class=\"bl-live\"><span class=\"bl-dot\"></span>"+num(liveCount)+" "+L("টি বাস এখন লাইভ","buses live now")+"</span></div>";
  h+="<div class=\"bl-chips\">"+COLLEGES.map(function(c,i){return "<button type=\"button\" data-college=\""+i+"\" class=\""+(i===state.college?"on":"")+"\">"+esc(lang()==="en"?c[1]:c[0])+"</button>";}).join("")+"</div>";
  h+="<div class=\"bl-panel\"><b>"+L("আমি বাসে আছি / বাস দেখেছি","I'm on the bus / I saw it")+"</b>";
  h+="<select id=\"blBus\"><option value=\"\">"+L("বাস বাছুন","Pick a bus")+"</option>"+college[2].map(function(b){return "<option"+(state.bus===b?" selected":"")+">"+esc(b)+"</option>";}).join("")+"</select>";
  h+="<button type=\"button\" class=\"bt\" id=\"blShare\">"+(state.sharing?"⏹ "+L("লাইভ শেয়ার বন্ধ করুন","Stop live sharing"):"📍 "+L("আমার লাইভ লোকেশন শেয়ার করুন","Share my live location"))+"</button>";
  h+="<input type=\"text\" id=\"blStop\" maxlength=\"60\" placeholder=\""+L("কোন জায়গায় দেখেছেন? যেমন: মিরপুর ১০","Where did you see it? e.g. Mirpur 10")+"\">";
  h+="<select id=\"blCrowd\"><option value=\"\">"+L("ভিড় কেমন? (ঐচ্ছিক)","Crowd? (optional)")+"</option><option value=\"empty\">"+L("খালি আছে","Seats available")+"</option><option value=\"medium\">"+L("মাঝারি ভিড়","Medium crowd")+"</option><option value=\"full\">"+L("পুরো ভরা","Fully packed")+"</option></select>";
  h+="<button type=\"button\" class=\"bs\" id=\"blReport\">"+L("রিপোর্ট পাঠান","Send report")+"</button>";
  if(state.msg)h+="<p class=\"hint\" role=\"status\">"+esc(state.msg)+"</p>";
  h+="</div>";
  if(!state.loaded)h+="<div class=\"bl-empty\">"+L("লাইভ তথ্য আসছে…","Loading live data…")+"</div>";
  else if(state.error)h+="<div class=\"bl-empty\">"+L("লাইভ সার্ভারে সংযোগ হচ্ছে না। একটু পরে আবার দেখুন।","Cannot reach the live server. Please check again shortly.")+"</div>";
  else if(!mine.length)h+="<div class=\"bl-empty\">"+L("এই কলেজের কোনো বাসের লাইভ রিপোর্ট এখন নেই।<br>বাসে উঠলে প্রথম রিপোর্টটা আপনিই দিন!","No live reports for this college yet.<br>Be the first to report when you board!")+"</div>";
  else{
    var seen={};
    mine.forEach(function(r){
      if(seen[r.bus])return;seen[r.bus]=1;
      var fr=freshness(r.ts);
      var crowdTxt=r.crowd==="empty"?L("খালি আছে","Seats available"):r.crowd==="medium"?L("মাঝারি ভিড়","Medium crowd"):r.crowd==="full"?L("পুরো ভরা","Fully packed"):"";
      h+="<div class=\"bl-card\"><div class=\"bl-ic\">🚌</div><div><h3>"+esc(r.bus)+"</h3><div class=\"bl-meta\">"
        +(r.stop?"📍 "+esc(r.stop):(r.lat?"📍 "+L("GPS লাইভ","GPS live"):""))
        +" · "+ago(r.ts)+(crowdTxt?" · "+crowdTxt:"")
        +(r.lat?" · <a target=\"_blank\" rel=\"noopener\" href=\"https://www.google.com/maps?q="+r.lat+","+r.lng+"\">"+L("ম্যাপে দেখুন","View on map")+" ↗</a>":"")
        +"<br><button type=\"button\" class=\"bl-confirm\" data-confirm=\""+esc(r.id)+"\" data-cur=\""+r.confirm+"\">✓ "+L("ঠিক আছে","Confirm")+(r.confirm?" ("+num(r.confirm)+")":"")+"</button>"
        +"</div></div><span class=\"bl-badge "+fr+"\">"+(fr==="live"?"● LIVE":fr==="warm"?L("কিছুক্ষণ আগে","Recent"):L("পুরনো","Old"))+"</span></div>";
    });
  }
  h+="<p class=\"bl-note\">"+L("লোকেশন শুধু আপনি শেয়ার করলেই যায়, নাম-পরিচয় ছাড়া। রিপোর্ট শিক্ষার্থীদের দেওয়া — বাসের সময় বদলাতে পারে।","Location is shared only when you choose, with no name or identity. Reports come from students — timings may vary.")+"</p>";
  h+="</div>";
  root.innerHTML=h;
  root.querySelectorAll("[data-college]").forEach(function(b){b.onclick=function(){state.college=+b.getAttribute("data-college");state.bus="";savePref();render();};});
  document.getElementById("blBus").onchange=function(e){state.bus=e.target.value;savePref();};
  document.getElementById("blShare").onclick=shareGPS;
  document.getElementById("blReport").onclick=reportStop;
  root.querySelectorAll("[data-confirm]").forEach(function(b){b.onclick=function(){confirmReport(b.getAttribute("data-confirm"),+b.getAttribute("data-cur"));};});
}
function setMode(mode){
  var bl=document.getElementById("blRoot"),fp=document.getElementById("busFarePanel"),mt=document.getElementById("metroRoot");
  var blBtn=document.getElementById("busModeLive"),bfBtn=document.getElementById("busModeFare"),mtBtn=document.getElementById("busModeMetro");
  var camp=document.getElementById("busCampus"); if(camp)camp.hidden=mode!=="live"; if(bl)bl.hidden=mode!=="live"; if(fp)fp.hidden=mode!=="fare"; if(mt)mt.hidden=mode!=="metro";
  if(blBtn)blBtn.classList.toggle("on",mode==="live");
  if(bfBtn)bfBtn.classList.toggle("on",mode==="fare");
  if(mtBtn)mtBtn.classList.toggle("on",mode==="metro");
  try{localStorage.setItem("dcucore-bus-mode",mode);}catch(e){}
}
function initMode(){
  var blBtn=document.getElementById("busModeLive"),bfBtn=document.getElementById("busModeFare"),mtBtn=document.getElementById("busModeMetro");
  if(blBtn)blBtn.onclick=function(){setMode("live");};
  if(bfBtn)bfBtn.onclick=function(){setMode("fare");};
  if(mtBtn)mtBtn.onclick=function(){setMode("metro");};
  if(location.hash==="#buslive"){location.hash="bus";setMode("live");return;}
  if(location.hash==="#metro"){location.hash="bus";setMode("metro");return;}
  var saved="fare";try{saved=localStorage.getItem("dcucore-bus-mode")||"fare";}catch(e){}
  setMode(["live","fare","metro"].indexOf(saved)>=0?saved:"fare");
}
document.addEventListener("DOMContentLoaded",function(){render();load();initMode();setInterval(load,20000);});
new MutationObserver(function(){render();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-lang"]});
if(document.readyState!=="loading"){render();load();initMode();setInterval(load,20000);}
})();
