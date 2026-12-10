/* DCUCore premium announcement centre — every public page */
(function(){"use strict";if(window.__dcuAnnounce)return;window.__dcuAnnounce=1;
var path=location.pathname;if(/admin/i.test(path))return;
var KEY="AIzaSyBgaBKzAAwzHI7ahGKqzbrX9MknWWIm9j0",URL="https://firestore.googleapis.com/v1/projects/dcu-blood-bank/databases/(default)/documents/site_settings/support?key="+KEY;
var DEFAULTS=[
{id:"welcome",title:"DCUCore-এ স্বাগতম",titleEn:"Welcome to DCUCore",body:"কভার পেজ, CV, CGPA, রুটিন, লাইব্রেরি, বাস ও ক্যালেন্ডার—সব শিক্ষার্থী টুল এক জায়গায়, সম্পূর্ণ বিনামূল্যে।",bodyEn:"Cover page, CV, CGPA, routine, library, bus and calendar — every student tool in one place, completely free.",cat:"update",priority:"important",pinned:true,link:"/tools",ts:Date.now()-864e5},
{id:"feedback",title:"আপনার মতামত এখন সরাসরি পৌঁছাবে",titleEn:"Your feedback now reaches us directly",body:"নতুন মতামত ব্যবস্থায় রেটিং ও পরামর্শ সরাসরি DCUCore টিমের কাছে জমা হবে।",bodyEn:"Ratings and suggestions now go directly to the DCUCore team.",cat:"feature",priority:"normal",pinned:false,link:"/feedback",ts:Date.now()-432e5},
{id:"calendar",title:"প্রতিদিনের স্টুডেন্ট ক্যালেন্ডার",titleEn:"Daily student calendar",body:"বাংলা, ইংরেজি ও হিজরি তারিখ, ছুটি এবং নামাজের সময় এক কার্ডেই দেখুন ও শেয়ার করুন।",bodyEn:"Bangla, English and Hijri dates, holidays and prayer times in one shareable card.",cat:"feature",priority:"normal",pinned:false,link:"/dcu-calendar",ts:Date.now()-36e5}];
var items=DEFAULTS.slice(),filter="all",query="";
function lang(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"bn"}
function t(b,e){return lang()==="en"?e:b}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function readIds(){try{return JSON.parse(localStorage.getItem("dcuAnnounceRead")||"[]")}catch(e){return[]}}
function saveRead(a){try{localStorage.setItem("dcuAnnounceRead",JSON.stringify(a.slice(-200)))}catch(e){}}
function unread(){var r=readIds();return items.filter(function(x){return r.indexOf(x.id)<0}).length}
function ago(ts){var d=Math.max(0,Date.now()-(+ts||Date.now())),m=Math.floor(d/6e4),h=Math.floor(m/60),dd=Math.floor(h/24);if(dd)return t(dd+" দিন আগে",dd+"d ago");if(h)return t(h+" ঘণ্টা আগে",h+"h ago");if(m)return t(m+" মিনিট আগে",m+"m ago");return t("এইমাত্র","Just now")}
var css=[
".dca-btn{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:6px 15px 6px 7px;border:1px solid rgba(232,196,108,.8);border-radius:999px;color:#fff3cf;background:linear-gradient(135deg,#06142a,#0a2240 55%,#173d73);font:800 14px/1 'Noto Serif Bengali','Inter',sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(6,20,42,.35),inset 0 1px 0 rgba(255,255,255,.18);overflow:hidden;transition:transform .25s,box-shadow .25s}",
".dca-btn:before{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 25%,rgba(255,255,255,.28) 48%,transparent 68%);transform:translateX(-120%);animation:dcaShine 3.8s ease-in-out infinite}",
"@keyframes dcaShine{0%,55%{transform:translateX(-120%)}85%,100%{transform:translateX(120%)}}",
".dca-btn:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 16px 34px rgba(6,20,42,.45)}",
".dca-ic{position:relative;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#f6dfa8,#c9971f);color:#10233f;animation:dcaWig 2.8s ease-in-out infinite}",
"@keyframes dcaWig{0%,88%,100%{transform:rotate(0)}91%{transform:rotate(-10deg) scale(1.08)}94%{transform:rotate(9deg)}97%{transform:rotate(-5deg)}}",
".dca-ic:after{content:'';position:absolute;inset:-5px;border:2px solid rgba(232,196,108,.55);border-radius:50%;animation:dcaRing 2.2s ease-out infinite}",
"@keyframes dcaRing{from{transform:scale(.75);opacity:1}to{transform:scale(1.25);opacity:0}}",
".dca-badge{position:absolute;top:-6px;right:-4px;z-index:2;min-width:21px;height:21px;padding:0 5px;border:2px solid #fff;border-radius:999px;background:#d81f26;color:#fff;font:800 11px/17px Inter,sans-serif;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.3)}",
".dca-float{position:fixed;top:14px;right:14px;z-index:65}",
".dca-ov{position:fixed;inset:0;z-index:90;display:none;background:rgba(3,10,24,.58);backdrop-filter:blur(7px);padding:18px}",
".dca-ov.on{display:flex;align-items:flex-start;justify-content:center}",
".dca-panel{width:min(680px,100%);max-height:calc(100dvh - 36px);overflow:auto;border:1px solid rgba(232,196,108,.65);border-radius:26px;background:linear-gradient(180deg,#fffdf7,#f7f1df);color:#10233f;box-shadow:0 34px 90px rgba(0,0,0,.5);animation:dcaIn .45s cubic-bezier(.2,.9,.25,1.15) both;font-family:'Noto Serif Bengali','Inter',sans-serif}",
"@keyframes dcaIn{from{opacity:0;transform:translateY(-28px) scale(.96)}to{opacity:1;transform:none}}",
".dca-head{position:sticky;top:0;z-index:2;padding:24px 26px 18px;color:#fff;background:radial-gradient(circle at 88% 0,rgba(232,196,108,.5),transparent 34%),linear-gradient(135deg,#06142a,#0a2240 60%,#173d73);border-bottom:2px solid #d4af37}",
".dca-head h2{margin:0;font-size:27px}.dca-head p{margin:5px 0 0;color:#dbe7f7}",
".dca-x{float:right;width:38px;height:38px;border:1px solid rgba(255,255,255,.35);border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:18px;cursor:pointer;transition:.25s}.dca-x:hover{transform:rotate(90deg);background:rgba(255,255,255,.25)}",
".dca-tools{padding:16px 20px 4px}.dca-search{width:100%;box-sizing:border-box;padding:13px 16px;border:1.5px solid #e3d9bd;border-radius:15px;background:#fff;font:inherit}.dca-search:focus{outline:0;border-color:#c9971f;box-shadow:0 0 0 4px rgba(212,175,55,.22)}",
".dca-chips{display:flex;gap:8px;flex-wrap:wrap;margin:13px 0}.dca-chip{border:1px solid #ddcf9f;background:#fff;border-radius:999px;padding:8px 14px;font:700 13px inherit;cursor:pointer;transition:.2s}.dca-chip.on{background:linear-gradient(135deg,#f2d98c,#c9971f);color:#10233f;transform:translateY(-1px)}",
".dca-list{display:grid;gap:13px;padding:8px 20px 22px}.dca-card{position:relative;padding:18px;border:1px solid #e8dcb8;border-radius:19px;background:rgba(255,255,255,.88);box-shadow:0 12px 28px rgba(16,35,63,.09);animation:dcaCard .5s both;animation-delay:calc(var(--i)*70ms);transition:transform .25s,box-shadow .25s}.dca-card:hover{transform:translateY(-3px);box-shadow:0 18px 36px rgba(16,35,63,.15)}",
"@keyframes dcaCard{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}",
".dca-card.unread:before{content:'';position:absolute;left:0;top:16px;bottom:16px;width:4px;border-radius:99px;background:linear-gradient(#f2d98c,#c9971f)}",
".dca-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;color:#7a6a45;font-size:12.5px;font-weight:700}.dca-tag{padding:3px 9px;border-radius:999px;background:#f3e6c4;color:#6d5410}.dca-tag.imp{background:#ffe1e1;color:#9b1c1c}",
".dca-card h3{margin:8px 0 5px;font-size:20px;color:#0a2240}.dca-card p{margin:0;color:#4b5b73;line-height:1.7}",
".dca-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}.dca-link,.dca-share{border:0;border-radius:999px;padding:10px 16px;font:800 13.5px inherit;cursor:pointer;text-decoration:none}.dca-link{background:linear-gradient(135deg,#f2d98c,#c9971f);color:#10233f}.dca-share{background:#eaf0f8;color:#0a2240}",
".dca-empty{text-align:center;padding:38px 16px;color:#6b7686}.dca-foot{display:flex;justify-content:space-between;gap:10px;padding:0 20px 20px}.dca-foot button{border:0;background:none;color:#8a6d1f;font:800 13.5px inherit;cursor:pointer}",
"@media(max-width:640px){.dca-btn{padding-right:12px}.dca-btn .dca-label{display:none}.dca-ov{padding:8px}.dca-panel{max-height:calc(100dvh - 16px);border-radius:21px}.dca-head{padding:20px}.dca-list,.dca-tools{padding-left:13px;padding-right:13px}}",
"@media(prefers-reduced-motion:reduce){.dca-btn:before,.dca-ic,.dca-ic:after,.dca-panel,.dca-card{animation:none!important;transition:none!important}}"
].join("");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var btn=document.createElement("button");btn.type="button";btn.className="dca-btn";btn.setAttribute("aria-haspopup","dialog");
btn.innerHTML='<span class="dca-ic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-7-4 16-5-5-5 4v-5z"/><path d="M12 15l9-11"/></svg></span><span class="dca-label"></span>';
function mountBtn(){if(btn.isConnected)return;var actions=document.querySelector(".dl-actions");if(actions){actions.insertBefore(btn,actions.firstChild);return}var hdr=document.querySelector("header");if(hdr){hdr.appendChild(btn);return}btn.classList.add("dca-float");document.body.appendChild(btn)}
var ov=document.createElement("div");ov.className="dca-ov";
ov.innerHTML='<section class="dca-panel" role="dialog" aria-modal="true"><div class="dca-head"><button class="dca-x" aria-label="Close">✕</button><h2></h2><p></p></div><div class="dca-tools"><input class="dca-search" type="search"><div class="dca-chips"></div></div><div class="dca-list"></div><div class="dca-foot"><button class="dca-readall"></button><button class="dca-close"></button></div></section>';
document.body.appendChild(ov);
var cats=[["all","সব","All"],["important","গুরুত্বপূর্ণ","Important"],["update","আপডেট","Updates"],["feature","নতুন ফিচার","New features"],["notice","নোটিশ","Notices"]];
function paintBtn(){btn.querySelector(".dca-label").textContent=t("ঘোষণা","Announcements");btn.setAttribute("aria-label",t("ঘোষণা দেখুন","View announcements"));var b=btn.querySelector(".dca-badge"),n=unread();if(n){if(!b){b=document.createElement("span");b.className="dca-badge";btn.appendChild(b)}b.textContent=n>9?"9+":n}else if(b)b.remove()}
function visible(){var now=Date.now();return items.filter(function(x){return x.enabled!==false&&(!x.expires||+x.expires>now)}).filter(function(x){if(filter==="important")return x.priority==="important"||x.pinned;if(filter!=="all")return x.cat===filter;return true}).filter(function(x){var q=query.toLowerCase();return !q||((x.title||"")+" "+(x.body||"")+" "+(x.titleEn||"")+" "+(x.bodyEn||"")).toLowerCase().indexOf(q)>=0}).sort(function(a,b){return (b.pinned-a.pinned)||((b.ts||0)-(a.ts||0))})}
function paint(){paintBtn();ov.querySelector("h2").textContent=t("📣 ঘোষণা কেন্দ্র","📣 Announcement Centre");ov.querySelector(".dca-head p").textContent=t("DCUCore-এর সর্বশেষ আপডেট, নোটিশ ও নতুন ফিচার এক জায়গায়।","Latest DCUCore updates, notices and new features in one place.");ov.querySelector(".dca-search").placeholder=t("ঘোষণা খুঁজুন…","Search announcements…");ov.querySelector(".dca-readall").textContent=t("সব পঠিত হিসেবে চিহ্নিত করুন","Mark all as read");ov.querySelector(".dca-close").textContent=t("বন্ধ করুন","Close");
ov.querySelector(".dca-chips").innerHTML=cats.map(function(c){return '<button class="dca-chip'+(filter===c[0]?" on":"")+'" data-f="'+c[0]+'">'+esc(t(c[1],c[2]))+"</button>"}).join("");
var r=readIds(),list=visible();
ov.querySelector(".dca-list").innerHTML=list.length?list.map(function(x,i){var title=lang()==="en"&&x.titleEn?x.titleEn:x.title,body=lang()==="en"&&x.bodyEn?x.bodyEn:x.body;return '<article class="dca-card'+(r.indexOf(x.id)<0?" unread":"")+'" style="--i:'+i+'"><div class="dca-meta"><span class="dca-tag'+(x.priority==="important"?" imp":"")+'">'+esc(x.pinned?t("📌 পিন করা","📌 Pinned"):x.priority==="important"?t("গুরুত্বপূর্ণ","Important"):t("ঘোষণা","Announcement"))+'</span><span>'+ago(x.ts)+'</span></div><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="dca-actions">'+(x.link?'<a class="dca-link" href="'+esc(x.link)+'">'+t("বিস্তারিত দেখুন →","View details →")+'</a>':"")+'<button class="dca-share" data-share="'+esc(x.id)+'">'+t("শেয়ার করুন","Share")+'</button></div></article>'}).join(""):'<div class="dca-empty">'+t("কোনো ঘোষণা পাওয়া যায়নি।","No announcements found.")+"</div>"}
function open(){paint();ov.classList.add("on");ov.querySelector(".dca-x").focus()}
function close(){ov.classList.remove("on");btn.focus()}
btn.addEventListener("click",open);ov.querySelector(".dca-x").addEventListener("click",close);ov.querySelector(".dca-close").addEventListener("click",close);
ov.addEventListener("click",function(e){if(e.target===ov)close()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ov.classList.contains("on"))close()});
ov.querySelector(".dca-search").addEventListener("input",function(e){query=e.target.value;paint()});
ov.querySelector(".dca-chips").addEventListener("click",function(e){var b=e.target.closest("[data-f]");if(b){filter=b.dataset.f;paint()}});
ov.querySelector(".dca-readall").addEventListener("click",function(){saveRead(items.map(function(x){return x.id}));paint()});
ov.querySelector(".dca-list").addEventListener("click",function(e){var b=e.target.closest("[data-share]");if(!b)return;var x=items.find(function(y){return y.id===b.dataset.share});if(!x)return;var data={title:x.title,text:x.title+" — "+x.body,url:x.link?new URL(x.link,location.origin).href:location.href};if(navigator.share)navigator.share(data).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(data.text+" "+data.url).then(function(){b.textContent=t("কপি হয়েছে ✓","Copied ✓")})});
new MutationObserver(function(){mountBtn();paintBtn()}).observe(document.documentElement,{attributes:true,attributeFilter:["data-lang"]});
mountBtn();paint();
fetch(URL).then(function(r){return r.ok?r.json():null}).then(function(j){var v=j&&j.fields&&j.fields.announcementsJson&&j.fields.announcementsJson.stringValue;if(v){var a=JSON.parse(v);if(Array.isArray(a)&&a.length)items=a}paint()}).catch(function(){});
})();
