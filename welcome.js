/* DCUCore premium first-visit welcome */
(function(){"use strict";
if(window.__dcuWelcome)return;window.__dcuWelcome=1;
if(/admin/i.test(location.pathname))return;
var KEY="dcuWelcomeSeenV1";
try{if(localStorage.getItem(KEY))return;}catch(e){}
function lang(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"bn"}
function t(b,e){return lang()==="en"?e:b}
function greet(){var h=new Date().getHours();
 if(h<5)return t("শুভ রাত্রি","Good night");
 if(h<12)return t("সুপ্রভাত","Good morning");
 if(h<16)return t("শুভ দুপুর","Good afternoon");
 if(h<19)return t("শুভ সন্ধ্যা","Good evening");
 return t("শুভ রাত্রি","Good night");}
function show(){
 try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
 var css=document.createElement("style");css.textContent=
 ".dcw-ov{position:fixed;inset:0;z-index:99995;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,18,38,.62);backdrop-filter:blur(8px);opacity:0;transition:opacity .45s ease}"+
 ".dcw-ov.on{opacity:1}"+
 ".dcw-card{position:relative;width:min(480px,100%);overflow:hidden;text-align:center;color:#fff;border-radius:28px;padding:42px 30px 32px;background:linear-gradient(160deg,#0a2a52,#071c38 55%,#0d3560);border:1px solid rgba(212,175,55,.55);box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transform:translateY(26px) scale(.96);transition:transform .55s cubic-bezier(.2,.9,.25,1.2)}"+
 ".dcw-ov.on .dcw-card{transform:none}"+
 ".dcw-card:before{content:'';position:absolute;inset:-60% -20%;background:linear-gradient(115deg,transparent 42%,rgba(255,215,120,.22) 50%,transparent 58%);animation:dcwShine 3.6s ease-in-out infinite;pointer-events:none}"+
 "@keyframes dcwShine{0%{transform:translateX(-55%)}55%,100%{transform:translateX(55%)}}"+
 ".dcw-logo{width:76px;height:76px;margin:0 auto 16px;border-radius:22px;display:grid;place-items:center;background:linear-gradient(145deg,#f6d67c,#c9962e);box-shadow:0 14px 34px rgba(201,150,46,.45);animation:dcwFloat 3s ease-in-out infinite}"+
 ".dcw-logo img{width:58px;height:58px;object-fit:contain;border-radius:16px}"+
 "@keyframes dcwFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}"+
 ".dcw-greet{font-size:.95rem;letter-spacing:.14em;text-transform:uppercase;color:#f0cd72;font-weight:700}"+
 ".dcw-card h2{margin:8px 0 10px;font-size:clamp(1.7rem,6vw,2.3rem);line-height:1.25}"+
 ".dcw-card h2 span{background:linear-gradient(90deg,#f6d67c,#fff2c4,#d4af37);-webkit-background-clip:text;background-clip:text;color:transparent}"+
 ".dcw-card p{margin:0 auto 20px;max-width:38ch;line-height:1.75;color:rgba(255,255,255,.86)}"+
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
  '<p>'+t("ঢাকা কেন্দ্রীয় বিশ্ববিদ্যালয়ের শিক্ষার্থীদের জন্য সব প্রয়োজনীয় টুল এক জায়গায় — সম্পূর্ণ বিনামূল্যে। আপনার পড়াশোনা হোক আরও সহজ ও সুন্দর।","Every essential tool for Dhaka Central University students in one place — completely free. Make your study life easier and smarter.")+'</p>'+
  '<div class="dcw-chips"><span>'+t("কভার পেজ","Cover Page")+'</span><span>CV</span><span>CGPA</span><span>'+t("রুটিন","Routine")+'</span><span>'+t("লাইব্রেরি","Library")+'</span><span>'+t("ক্যালেন্ডার","Calendar")+'</span></div>'+
  '<button class="dcw-btn">'+t("শুরু করুন →","Get Started →")+'</button></div>';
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
