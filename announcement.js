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
".dca-bar{position:sticky;top:0;z-index:60;display:flex;align-items:stretch;gap:0;min-height:34px;color:#fff3cf;background:radial-gradient(circle at 12% 50%,rgba(232,196,108,.35),transparent 32%),linear-gradient(90deg,#04101f,#0a2240 45%,#12325e 75%,#04101f);border-top:1px solid rgba(232,196,108,.45);border-bottom:1px solid #d4af37;box-shadow:0 8px 18px -14px rgba(4,16,31,.75);font-family:'Noto Serif Bengali','Inter',sans-serif;overflow:hidden;animation:dcaBarIn .55s cubic-bezier(.2,.9,.25,1.1) both}",
"html.dca-on body #hdr{top:34px}",
"@keyframes dcaBarIn{from{opacity:0;transform:translateY(-100%)}to{opacity:1;transform:none}}",
".dca-bar:before{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.14) 48%,transparent 64%);transform:translateX(-120%);animation:dcaShine 3.8s ease-in-out infinite;pointer-events:none}",
"@keyframes dcaShine{0%,55%{transform:translateX(-120%)}88%,100%{transform:translateX(120%)}}",
".dca-live{position:relative;z-index:2;overflow:hidden;flex:none;display:inline-flex;align-items:center;gap:7px;margin:4px 0 4px 10px;padding:3px 13px 3px 5px;border:1px solid rgba(255,240,200,.95);border-radius:999px;background:linear-gradient(120deg,#a87c14,#e9c766 38%,#fff0c2 52%,#d4af37 68%,#9a6f10);color:#132a4a;font:900 12.5px/1 'Noto Serif Bengali','Inter',sans-serif;letter-spacing:.2px;cursor:pointer;box-shadow:0 6px 16px rgba(212,175,55,.45),inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(122,84,8,.45);transition:transform .25s,box-shadow .25s}",
".dca-live:hover{transform:translateY(-1px) scale(1.04);box-shadow:0 9px 20px rgba(212,175,55,.6),inset 0 1px 0 rgba(255,255,255,.9)}",
".dca-live:before{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 32%,rgba(255,255,255,.65) 50%,transparent 66%);transform:translateX(-130%);animation:dcaBadgeShine 3.2s ease-in-out infinite;pointer-events:none}",
"@keyframes dcaBadgeShine{0%,58%{transform:translateX(-130%)}88%,100%{transform:translateX(130%)}}",
".dca-ic{position:relative;display:grid;place-items:center;width:19px;height:19px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#2a4d80,#0a2240 68%);color:#f6dfa8;box-shadow:inset 0 0 0 1px rgba(246,223,168,.65),0 2px 6px rgba(10,34,64,.4);animation:dcaWig 2.8s ease-in-out infinite}",
".dca-ic svg{width:11px;height:11px;display:block}",
"@keyframes dcaWig{0%,88%,100%{transform:rotate(0)}91%{transform:rotate(-10deg) scale(1.08)}94%{transform:rotate(9deg)}97%{transform:rotate(-5deg)}}",
".dca-ic:after{content:'';position:absolute;inset:-4px;border:2px solid rgba(232,196,108,.55);border-radius:50%;animation:dcaRing 2.2s ease-out infinite}",
"@keyframes dcaRing{from{transform:scale(.75);opacity:1}to{transform:scale(1.25);opacity:0}}",
".dca-dot{width:7px;height:7px;border-radius:50%;background:#d81f26;box-shadow:0 0 0 0 rgba(216,31,38,.65);animation:dcaPulse 1.5s ease-out infinite}",
"@keyframes dcaPulse{0%{box-shadow:0 0 0 0 rgba(216,31,38,.65)}70%,100%{box-shadow:0 0 0 8px rgba(216,31,38,0)}}",
".dca-viewport{position:relative;flex:1;min-width:0;display:flex;align-items:center;overflow:hidden;margin:0 6px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 34px,#000 calc(100% - 34px),transparent);mask-image:linear-gradient(90deg,transparent,#000 34px,#000 calc(100% - 34px),transparent);cursor:pointer}",
".dca-track{display:inline-flex;align-items:center;white-space:nowrap;will-change:transform;animation:dcaScroll var(--dca-dur,44s) linear infinite;animation-play-state:running}",
"@keyframes dcaScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}",
".dca-item{display:inline-flex;align-items:center;gap:7px;padding:0 20px;font-size:.92rem;color:#eaf1fb}",
".dca-item b{color:#f6dfa8;font-weight:900}",
".dca-item .dca-sep{color:#d4af37;font-size:11px}",
".dca-all{position:relative;z-index:2;flex:none;display:inline-flex;align-items:center;gap:6px;margin:4px 10px 4px 0;padding:3px 12px;border:1px solid rgba(232,196,108,.8);border-radius:999px;background:linear-gradient(135deg,#f6dfa8,#c9971f);color:#10233f;font:900 12px/1 'Noto Serif Bengali','Inter',sans-serif;cursor:pointer;box-shadow:0 6px 14px rgba(201,151,31,.35);transition:transform .25s}",
".dca-all:hover{transform:translateY(-1px) scale(1.03)}",
".dca-badge{min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:#d81f26;color:#fff;font:800 10px/17px Inter,sans-serif;text-align:center}",
"@media(max-width:640px){html.dca-on body #hdr{top:32px}.dca-bar{min-height:32px}.dca-live{margin-left:6px;padding:3px 8px;font-size:11px}.dca-all{margin-right:6px;padding:3px 9px;font-size:11px}.dca-all .dca-all-label{display:none}.dca-item{font-size:.92rem;padding:0 14px}}",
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
"@media(max-width:640px){.dca-ov{padding:8px}.dca-panel{max-height:calc(100dvh - 16px);border-radius:21px}.dca-head{padding:20px}.dca-list,.dca-tools{padding-left:13px;padding-right:13px}}",
"@media(prefers-reduced-motion:reduce){.dca-bar,.dca-bar:before,.dca-live:before,.dca-ic,.dca-ic:after,.dca-dot,.dca-track,.dca-panel,.dca-card{animation:none!important;transition:none!important}}"
].join("");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var bar=document.createElement("div");bar.className="dca-bar";bar.setAttribute("role","region");
bar.innerHTML='<button type="button" class="dca-live" aria-haspopup="dialog"><span class="dca-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zm7 11l.9 3.1L23 17l-3.1.9L19 21l-.9-3.1L15 17l3.1-.9L19 13z"/></svg></span><span class="dca-dot"></span><span class="dca-live-label"></span></button><div class="dca-viewport" title=""><div class="dca-track"></div></div><button type="button" class="dca-all" aria-haspopup="dialog"><span class="dca-all-label"></span><span aria-hidden="true">›</span></button>';
var btn=bar.querySelector(".dca-live");
function mountBtn(){if(bar.isConnected)return;var hdr=document.getElementById("hdr");if(hdr&&hdr.parentNode){hdr.parentNode.insertBefore(bar,hdr);return}var h=document.querySelector("header");if(h&&h.parentNode){h.parentNode.insertBefore(bar,h);return}document.body.insertBefore(bar,document.body.firstChild)}
var ov=document.createElement("div");ov.className="dca-ov";
ov.innerHTML='<section class="dca-panel" role="dialog" aria-modal="true"><div class="dca-head"><button class="dca-x" aria-label="Close">✕</button><h2></h2><p></p></div><div class="dca-tools"><input class="dca-search" type="search"><div class="dca-chips"></div></div><div class="dca-list"></div><div class="dca-foot"><button class="dca-readall"></button><button class="dca-close"></button></div></section>';
document.body.appendChild(ov);
var cats=[["all","সব","All"],["important","গুরুত্বপূর্ণ","Important"],["update","আপডেট","Updates"],["feature","নতুন ফিচার","New features"],["notice","নোটিশ","Notices"]];
var barSig="";
function liveItems(){var now=Date.now();return items.filter(function(x){return x.enabled!==false&&(x.priority==="important"||x.pinned)&&(!x.expires||+x.expires>now)}).sort(function(a,b){return (b.pinned-a.pinned)||((b.ts||0)-(a.ts||0))})}
function paintBtn(){bar.querySelector(".dca-live-label").textContent=t("আজকের আপডেট","Today's Updates");bar.setAttribute("aria-label",t("আজকের আপডেট","Today's updates"));bar.querySelector(".dca-viewport").title=t("সব ঘোষণা দেখতে ক্লিক করুন","Click to see all announcements");var all=bar.querySelector(".dca-all");all.querySelector(".dca-all-label").textContent=t("সব দেখুন","View all");all.setAttribute("aria-label",t("সব ঘোষণা দেখুন","View all announcements"));var b=all.querySelector(".dca-badge"),n=unread();if(n){if(!b){b=document.createElement("span");b.className="dca-badge";all.insertBefore(b,all.lastChild)}b.textContent=n>9?"9+":n}else if(b)b.remove();
var list=liveItems();bar.style.display=list.length?"":"none";document.documentElement.classList.toggle("dca-on",!!list.length);var sig=lang()+"|"+list.map(function(x){return x.id+":"+(x.title||"")+(x.body||"")}).join("|");if(sig===barSig)return;barSig=sig;
var html=list.map(function(x){var title=lang()==="en"&&x.titleEn?x.titleEn:x.title,body=lang()==="en"&&x.bodyEn?x.bodyEn:x.body;return '<span class="dca-item"><span class="dca-sep">◆</span><b>'+esc(title)+'</b><span>'+esc(body)+'</span></span>'}).join("");
var track=bar.querySelector(".dca-track");track.innerHTML='<span class="dca-half" style="display:inline-flex;align-items:center">'+html+'</span><span class="dca-half" aria-hidden="true" style="display:inline-flex;align-items:center">'+html+'</span>';
requestAnimationFrame(function(){var half=track.querySelector(".dca-half");if(half){var w=half.scrollWidth;track.style.setProperty("--dca-dur",Math.max(22,w/38)+"s")}})}
function visible(){var now=Date.now();return items.filter(function(x){return x.enabled!==false&&(!x.expires||+x.expires>now)}).filter(function(x){if(filter==="important")return x.priority==="important"||x.pinned;if(filter!=="all")return x.cat===filter;return true}).filter(function(x){var q=query.toLowerCase();return !q||((x.title||"")+" "+(x.body||"")+" "+(x.titleEn||"")+" "+(x.bodyEn||"")).toLowerCase().indexOf(q)>=0}).sort(function(a,b){return (b.pinned-a.pinned)||((b.ts||0)-(a.ts||0))})}
function paint(){paintBtn();ov.querySelector("h2").textContent=t("📣 ঘোষণা কেন্দ্র","📣 Announcement Centre");ov.querySelector(".dca-head p").textContent=t("DCUCore-এর সর্বশেষ আপডেট, নোটিশ ও নতুন ফিচার এক জায়গায়।","Latest DCUCore updates, notices and new features in one place.");ov.querySelector(".dca-search").placeholder=t("ঘোষণা খুঁজুন…","Search announcements…");ov.querySelector(".dca-readall").textContent=t("সব পঠিত হিসেবে চিহ্নিত করুন","Mark all as read");ov.querySelector(".dca-close").textContent=t("বন্ধ করুন","Close");
ov.querySelector(".dca-chips").innerHTML=cats.map(function(c){return '<button class="dca-chip'+(filter===c[0]?" on":"")+'" data-f="'+c[0]+'">'+esc(t(c[1],c[2]))+"</button>"}).join("");
var r=readIds(),list=visible();
ov.querySelector(".dca-list").innerHTML=list.length?list.map(function(x,i){var title=lang()==="en"&&x.titleEn?x.titleEn:x.title,body=lang()==="en"&&x.bodyEn?x.bodyEn:x.body;return '<article class="dca-card'+(r.indexOf(x.id)<0?" unread":"")+'" style="--i:'+i+'"><div class="dca-meta"><span class="dca-tag'+(x.priority==="important"?" imp":"")+'">'+esc(x.pinned?t("📌 পিন করা","📌 Pinned"):x.priority==="important"?t("গুরুত্বপূর্ণ","Important"):t("ঘোষণা","Announcement"))+'</span><span>'+ago(x.ts)+'</span></div><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="dca-actions">'+(x.link?'<a class="dca-link" href="'+esc(x.link)+'">'+t("বিস্তারিত দেখুন →","View details →")+'</a>':"")+'<button class="dca-share" data-share="'+esc(x.id)+'">'+t("শেয়ার করুন","Share")+'</button></div></article>'}).join(""):'<div class="dca-empty">'+t("কোনো ঘোষণা পাওয়া যায়নি।","No announcements found.")+"</div>"}
var trackEl=bar.querySelector(".dca-track"),keepRunning=false;
function resumeTicker(){trackEl.style.animationPlayState="running"}
function open(){paint();keepRunning=true;resumeTicker();ov.classList.add("on");ov.querySelector(".dca-x").focus()}
function close(){ov.classList.remove("on");keepRunning=bar.matches(":hover");resumeTicker();btn.focus();requestAnimationFrame(resumeTicker)}
bar.addEventListener("mouseenter",function(){if(!keepRunning)trackEl.style.animationPlayState="paused"});bar.addEventListener("mouseleave",function(){keepRunning=false;resumeTicker()});
btn.addEventListener("click",open);bar.querySelector(".dca-all").addEventListener("click",open);bar.querySelector(".dca-viewport").addEventListener("click",open);ov.querySelector(".dca-x").addEventListener("click",close);ov.querySelector(".dca-close").addEventListener("click",close);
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
