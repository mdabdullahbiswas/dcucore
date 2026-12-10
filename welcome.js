/* DCUCore premium first-visit welcome */
(function(){"use strict";
if(window.__dcuWelcome)return;window.__dcuWelcome=1;
if(/admin/i.test(location.pathname))return;
var KEY="dcuWelcomeSeenV2";
function seen(){try{if(localStorage.getItem(KEY))return true}catch(e){}
 return document.cookie.split(";").some(function(c){return c.trim().indexOf(KEY+"=")===0})}
function markSeen(){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
 try{document.cookie=KEY+"=1; Max-Age=315360000; Path=/; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")}catch(e){}}
if(seen())return;
function lang(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"bn"}
function t(b,e){return lang()==="en"?e:b}
function greet(){var h=new Date().getHours();
 if(h<5)return t("শুভ রাত্রি","Good night");
 if(h<12)return t("সুপ্রভাত","Good morning");
 if(h<16)return t("শুভ দুপুর","Good afternoon");
 if(h<19)return t("শুভ সন্ধ্যা","Good evening");
 return t("শুভ রাত্রি","Good night");}
function show(){
 markSeen();
 var css=document.createElement("style");css.textContent=
 ".dcw-ov{position:fixed;inset:0;z-index:99995;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,18,38,.62);backdrop-filter:blur(8px);opacity:0;transition:opacity .45s ease}"+
 ".dcw-ov.on{opacity:1}"+
 ".dcw-card{position:relative;width:min(540px,100%);max-height:calc(100dvh - 36px);overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;text-align:center;color:#fff;border-radius:28px;padding:34px 30px 28px;background:linear-gradient(160deg,#0a2a52,#071c38 55%,#0d3560);border:1px solid rgba(212,175,55,.55);box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transform:translateY(26px) scale(.96);transition:transform .55s cubic-bezier(.2,.9,.25,1.2)}"+
 ".dcw-ov.on .dcw-card{transform:none}"+
 ".dcw-card:before{content:'';position:absolute;inset:-60% -20%;background:linear-gradient(115deg,transparent 42%,rgba(255,215,120,.22) 50%,transparent 58%);animation:dcwShine 3.6s ease-in-out infinite;pointer-events:none}"+
 "@keyframes dcwShine{0%{transform:translateX(-55%)}55%,100%{transform:translateX(55%)}}"+
 ".dcw-logo{width:66px;height:66px;margin:0 auto 12px;border-radius:22px;display:grid;place-items:center;background:linear-gradient(145deg,#f6d67c,#c9962e);box-shadow:0 14px 34px rgba(201,150,46,.45);animation:dcwFloat 3s ease-in-out infinite}"+
 ".dcw-logo img{width:50px;height:50px;object-fit:contain;border-radius:16px}"+
 "@keyframes dcwFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}"+
 ".dcw-greet{font-size:.95rem;letter-spacing:.14em;text-transform:uppercase;color:#f0cd72;font-weight:700}"+
 ".dcw-card h2{margin:8px 0 10px;font-size:clamp(1.7rem,6vw,2.3rem);line-height:1.25}"+
 ".dcw-card h2 span{background:linear-gradient(90deg,#f6d67c,#fff2c4,#d4af37);-webkit-background-clip:text;background-clip:text;color:transparent}"+
 ".dcw-badge{display:inline-flex;align-items:center;gap:7px;margin:2px auto 14px;padding:7px 13px;border-radius:999px;font-size:.82rem;font-weight:800;color:#241a02;background:linear-gradient(135deg,#ffe9a8,#d4af37);box-shadow:0 8px 22px rgba(212,175,55,.35)}"+
 ".dcw-card p{margin:0 auto 16px;max-width:38ch;line-height:1.75;color:rgba(255,255,255,.86)}"+
 ".dcw-sec{display:grid;gap:9px;text-align:left;margin:0 0 18px}"+
 ".dcw-sec>div{display:flex;gap:11px;align-items:flex-start;padding:11px 13px;border-radius:16px;background:rgba(255,255,255,.075);border:1px solid rgba(212,175,55,.28)}"+
 ".dcw-sec>div>div{flex:1;min-width:0}"+
 ".dcw-sec i{flex:0 0 34px;width:34px;height:34px;display:grid;place-items:center;border-radius:11px;font-style:normal;background:rgba(212,175,55,.18);border:1px solid rgba(212,175,55,.38)}"+
 ".dcw-sec b{display:block;color:#ffe9a8;font-size:.94rem;margin-bottom:2px}"+
 ".dcw-sec span{display:block;color:rgba(255,255,255,.84);font-size:.88rem;line-height:1.55}"+
 ".dcw-links{margin-top:13px;font-size:.86rem}.dcw-links a{color:#f0cd72;font-weight:700;text-decoration:none}.dcw-links a:hover{text-decoration:underline}"+
 ".dcw-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:26px}"+
 ".dcw-chips span{padding:7px 13px;border-radius:999px;font-size:.85rem;font-weight:600;color:#ffe9a8;background:rgba(212,175,55,.14);border:1px solid rgba(212,175,55,.4)}"+
 ".dcw-btn{position:relative;border:0;cursor:pointer;padding:15px 38px;border-radius:999px;font:inherit;font-weight:800;font-size:1.02rem;color:#241a02;background:linear-gradient(135deg,#ffe9a8,#d4af37 55%,#b8860b);box-shadow:0 14px 32px rgba(212,175,55,.42);transition:transform .25s,box-shadow .25s}"+
 ".dcw-btn:hover{transform:translateY(-2px);box-shadow:0 18px 38px rgba(212,175,55,.55)}"+
 ".dcw-btn:focus-visible,.dcw-x:focus-visible{outline:3px solid #ffe9a8;outline-offset:3px}"+
 ".dcw-x{position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:17px;cursor:pointer;z-index:2}"+
 ".dcw-spark{position:absolute;border-radius:50%;background:#f6d67c;opacity:0;animation:dcwSpark 2.8s ease-in-out infinite;pointer-events:none}"+
 "@keyframes dcwSpark{0%,100%{opacity:0;transform:translateY(8px) scale(.6)}50%{opacity:.95;transform:translateY(-12px) scale(1.15)}}"+
 "@media(max-width:560px){.dcw-card{padding:36px 20px 28px;border-radius:24px}}"+
 "@media(prefers-reduced-motion:reduce){.dcw-card,.dcw-ov{transition:none}.dcw-card:before,.dcw-logo,.dcw-spark{animation:none}}";
 document.head.appendChild(css);
 var sparks="";for(var i=0;i<14;i++){var s=3+(i%3)*2;sparks+='<i class="dcw-spark" style="width:'+s+'px;height:'+s+'px;left:'+(6+i*6.8)+'%;top:'+(10+(i*37)%70)+'%;animation-delay:'+(i*.22)+'s"></i>'}
 var ov=document.createElement("div");ov.className="dcw-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
 ov.innerHTML='<div class="dcw-card">'+sparks+
  '<button class="dcw-x" aria-label="'+t("বন্ধ করুন","Close")+'">✕</button>'+
  '<div class="dcw-logo"><img src="/logo.webp" alt="DCUCore"></div>'+
  '<div class="dcw-greet">'+greet()+'</div>'+
  '<h2>'+t("স্বাগতম ","Welcome to ")+'<span>DCUCore</span>'+t("-এ","")+'</h2>'+
  '<div class="dcw-badge">🎓 '+t("আনঅফিশিয়াল শিক্ষার্থী উদ্যোগ · শুধু শিক্ষার্থীদের জন্য","Unofficial student initiative · For students only")+'</div>'+
  '<p>'+t("DCUCore Dhaka Central University-এর অফিসিয়াল ওয়েবসাইট নয়। এটি শিক্ষার্থীদের সুবিধার জন্য তৈরি একটি বিনামূল্যের টুলকিট।","DCUCore is not the official website of Dhaka Central University. It is a free toolkit made for students.")+'</p>'+
  '<div class="dcw-sec">'+
  '<div><i>🔒</i><div><b>'+t("ব্রাউজারেই প্রসেসিং","Processed in your browser")+'</b><span>'+t("বেশিরভাগ টুল আপনার ব্রাউজারেই চলে; কভার পেজ, CV ও CGPA-র তথ্য সাধারণত সার্ভারে পাঠানো হয় না।","Most tools run in your browser; cover page, CV and CGPA information is not normally sent to a server.")+'</span></div></div>'+
  '<div><i>🛡️</i><div><b>'+t("আপনার তথ্য, আপনার নিয়ন্ত্রণে","Your information, your control")+'</b><span>'+t("থিম ও ভাষার সেটিংস আপনার ডিভাইসেই থাকে। লাইব্রেরি, ডোনার, মতামত বা সাহায্যের তথ্য কেবল আপনি স্বেচ্ছায় জমা দিলেই সংরক্ষিত হয়।","Theme and language settings stay on your device. Library, donor, feedback or support information is stored only if you voluntarily submit it.")+'</span></div></div>'+
  '<div><i>⚠️</i><div><b>'+t("সংবেদনশীল তথ্যে সতর্ক থাকুন","Protect sensitive information")+'</b><span>'+t("অপ্রয়োজনে সংবেদনশীল ব্যক্তিগত তথ্য জমা দেবেন না এবং পাসওয়ার্ড বা OTP কারও সঙ্গে শেয়ার করবেন না।","Do not submit sensitive personal information unnecessarily, and never share your password or OTP with anyone.")+'</span></div></div>'+
  '<div><i>✅</i><div><b>'+t("অফিসিয়াল সূত্রে যাচাই করুন","Verify through official sources")+'</b><span>'+t("গুরুত্বপূর্ণ নোটিশ ও সিদ্ধান্ত সবসময় বিশ্ববিদ্যালয়ের অফিসিয়াল সূত্রে যাচাই করুন।","Always verify important notices and decisions through the university’s official sources.")+'</span></div></div>'+
  '</div>'+
  '<button class="dcw-btn">'+t("বুঝেছি, শুরু করুন →","I understand, get started →")+'</button><div class="dcw-links"><a href="/privacy">'+t("গোপনীয়তা নীতি","Privacy Policy")+'</a> · <a href="/terms">'+t("শর্তাবলি","Terms")+'</a></div></div>';
 document.body.appendChild(ov);
 requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add("on")})});
 function close(){ov.classList.remove("on");document.removeEventListener("keydown",onKey);setTimeout(function(){ov.remove()},480)}
 function onKey(e){if(e.key==="Escape")close()}
 document.addEventListener("keydown",onKey);
 ov.addEventListener("click",function(e){if(e.target===ov)close()});
 ov.querySelector(".dcw-x").addEventListener("click",close);
 ov.querySelector(".dcw-btn").addEventListener("click",close);
 setTimeout(function(){var b=ov.querySelector(".dcw-btn");if(b)b.focus({preventScroll:true})},650);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(show,900)});
else setTimeout(show,900);
})();
