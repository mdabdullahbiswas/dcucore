/* DCUCore premium first-visit welcome — minimal */
(function(){"use strict";
if(window.__dcuWelcome)return;window.__dcuWelcome=1;
if(/admin/i.test(location.pathname))return;
var KEY="dcuWelcomeSeenV4";
function seen(){try{if(localStorage.getItem(KEY))return true}catch(e){}
 return document.cookie.split(";").some(function(c){return c.trim().indexOf(KEY+"=")===0})}
function markSeen(){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
 try{document.cookie=KEY+"=1; Max-Age=315360000; Path=/; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")}catch(e){}}
var welcomeSeen=seen();
function en(){return document.documentElement.getAttribute("data-lang")==="en"}
function t(b,e){return en()?e:b}
function show(){
 markSeen();
 var css=document.createElement("style");css.textContent=
 ".dcw-ov{position:fixed;inset:0;z-index:99995;display:grid;place-items:center;padding:20px;background:rgba(5,15,32,.55);backdrop-filter:blur(10px) saturate(1.2);opacity:0;transition:opacity .4s ease}"+
 ".dcw-ov.on{opacity:1}"+
 ".dcw-card{position:relative;overflow:hidden;width:min(400px,100%);text-align:center;color:#fff;border-radius:30px;padding:38px 30px 30px;background:radial-gradient(120% 90% at 50% -10%,#16457c 0%,#0a2a52 45%,#061a34 100%);border:1px solid rgba(230,194,90,.5);box-shadow:0 34px 90px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.22);transform:translateY(24px) scale(.95);transition:transform .55s cubic-bezier(.2,.9,.25,1.15)}"+
 ".dcw-ov.on .dcw-card{transform:none}"+
 ".dcw-card:before{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,220,130,.16) 50%,transparent 60%);transform:translateX(-120%);animation:dcwShine 3.4s ease-in-out 1s infinite;pointer-events:none}"+
 "@keyframes dcwShine{0%{transform:translateX(-120%)}55%,100%{transform:translateX(120%)}}"+
 ".dcw-card:after{content:'';position:absolute;left:50%;top:-90px;width:260px;height:180px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(246,214,124,.4),transparent);pointer-events:none}"+
 ".dcw-logo{position:relative;z-index:1;width:72px;height:72px;margin:0 auto 16px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(145deg,#ffe9a8,#c9962e);box-shadow:0 16px 36px rgba(201,150,46,.5),inset 0 1px 0 rgba(255,255,255,.7);animation:dcwFloat 3.2s ease-in-out infinite}"+
 ".dcw-logo img{width:54px;height:54px;object-fit:contain;border-radius:18px}"+
 "@keyframes dcwFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}"+
 ".dcw-card h2{position:relative;z-index:1;margin:0 0 8px;font-size:1.85rem;line-height:1.25;font-weight:800}"+
 ".dcw-card h2 span{background:linear-gradient(90deg,#f6d67c,#fff2c4,#d4af37);-webkit-background-clip:text;background-clip:text;color:transparent}"+
 ".dcw-sub{position:relative;z-index:1;margin:0 auto 20px;color:rgba(255,255,255,.85);line-height:1.65;font-size:.98rem;max-width:30ch}"+
 ".dcw-row{position:relative;z-index:1;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:24px}"+
 ".dcw-row div{padding:12px 6px 10px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(230,194,90,.28)}"+
 ".dcw-row i{display:block;font-style:normal;font-size:1.25rem;margin-bottom:5px}"+
 ".dcw-row span{display:block;font-size:.76rem;font-weight:700;line-height:1.45;color:#ffe9a8}"+
 ".dcw-btn{position:relative;z-index:1;border:0;cursor:pointer;width:100%;padding:15px;border-radius:999px;font:inherit;font-weight:800;font-size:1.02rem;color:#241a02;background:linear-gradient(135deg,#ffe9a8,#d4af37 55%,#b8860b);box-shadow:0 14px 32px rgba(212,175,55,.42);transition:transform .25s,box-shadow .25s}"+
 ".dcw-btn:hover{transform:translateY(-2px);box-shadow:0 18px 40px rgba(212,175,55,.55)}"+
 ".dcw-btn:focus-visible,.dcw-x:focus-visible{outline:3px solid #ffe9a8;outline-offset:3px}"+
 ".dcw-x{position:absolute;top:13px;right:13px;z-index:2;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;font-size:14px;cursor:pointer}"+
 "@media(max-width:420px){.dcw-card{padding:34px 22px 26px}.dcw-row span{font-size:.72rem}}"+
 "@media(prefers-reduced-motion:reduce){.dcw-card,.dcw-ov{transition:none}.dcw-card:before,.dcw-logo{animation:none}}";
 document.head.appendChild(css);
 var ov=document.createElement("div");ov.className="dcw-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
 ov.innerHTML='<div class="dcw-card">'+
  '<button class="dcw-x" aria-label="'+t("বন্ধ করুন","Close")+'">✕</button>'+
  '<div class="dcw-logo"><img src="/logo.webp" alt="DCUCore"></div>'+
  '<h2>'+t("স্বাগতম ","Welcome to ")+'<span>DCUCore</span>'+t("-এ","")+'</h2>'+
  '<p class="dcw-sub">'+t("আনঅফিশিয়াল সাইট — শুধু শিক্ষার্থীদের জন্য।","Unofficial site — for students only.")+'</p>'+
  '<div class="dcw-row">'+
  '<div><i>✨</i><span>'+t("সম্পূর্ণ ফ্রি","Completely free")+'</span></div>'+
  '<div><i>🧰</i><span>'+t("সব টুল এক জায়গায়","All tools in one place")+'</span></div>'+
  '<div><i>🔒</i><span>'+t("গোপনীয়তা সুরক্ষিত","Privacy protected")+'</span></div>'+
  '</div>'+
  '<button class="dcw-btn">'+t("শুরু করুন →","Get started →")+'</button></div>';
 document.body.appendChild(ov);
 requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add("on")})});
 function close(){ov.classList.remove("on");document.removeEventListener("keydown",onKey);setTimeout(function(){ov.remove()},420)}
 function onKey(e){if(e.key==="Escape")close()}
 document.addEventListener("keydown",onKey);
 ov.addEventListener("click",function(e){if(e.target===ov)close()});
 ov.querySelector(".dcw-x").addEventListener("click",close);
 ov.querySelector(".dcw-btn").addEventListener("click",close);
 setTimeout(function(){var b=ov.querySelector(".dcw-btn");if(b)b.focus({preventScroll:true})},600);
}
/* ---------- Assalamu Alaikum greeting + party-popper confetti ---------- */
/* TEMPORARY TESTING: show the greeting on every reload. Set this to false to restore once-per-session. */
var GREETING_TESTING_EVERY_RELOAD=true;
var GKEY="dcuGreetingSeenV1";
function greetSeen(){if(GREETING_TESTING_EVERY_RELOAD)return false;try{return !!sessionStorage.getItem(GKEY)}catch(e){return false}}
function markGreet(){if(GREETING_TESTING_EVERY_RELOAD)return;try{sessionStorage.setItem(GKEY,"1")}catch(e){}}
function showGreeting(done){
 markGreet();
 var reduced=false;try{reduced=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
 var css=document.createElement("style");css.textContent=
 ".dcg-ov{position:fixed;inset:0;z-index:99996;display:grid;place-items:center;pointer-events:none;overflow:hidden;background:radial-gradient(58% 42% at 50% 44%,rgba(10,42,82,.14),transparent 72%);opacity:0;-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);transition:opacity .45s ease,-webkit-backdrop-filter .6s ease,backdrop-filter .6s ease}"+
 ".dcg-ov.on{opacity:1;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}.dcg-ov.out{opacity:0;-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);transition-duration:.7s}"+
 ".dcg-canvas{position:absolute;inset:0;width:100%;height:100%;will-change:transform,opacity}"+
 ".dcg-card{position:relative;text-align:center;padding:0 24px;opacity:0;transform:translateY(16px) scale(.96);transition:opacity .55s ease,transform .7s cubic-bezier(.2,.9,.25,1.12);will-change:transform,opacity}"+
 ".dcg-card:before{content:'';position:absolute;inset:-34% -22%;z-index:0;pointer-events:none;background:radial-gradient(ellipse 62% 58% at 50% 50%,rgba(6,26,52,.50) 0%,rgba(6,26,52,.34) 42%,rgba(201,150,46,.12) 68%,transparent 100%);filter:blur(28px)}"+
 ".dcg-card:after{content:'';position:absolute;inset:-18% -10%;z-index:0;pointer-events:none;background:radial-gradient(ellipse 58% 52% at 50% 48%,rgba(255,248,230,.14) 0%,rgba(232,201,106,.07) 48%,transparent 100%);filter:blur(18px)}"+
 ".dcg-ov.on .dcg-card{opacity:1;transform:none}"+
 ".dcg-ov.out .dcg-card{opacity:0;transform:translateY(-12px) scale(.98);transition-duration:.65s}"+
 ".dcg-text{position:relative;z-index:1;display:block;font-size:clamp(2.6rem,8.5vw,4.6rem);line-height:1.3;font-weight:800;letter-spacing:.01em;background:linear-gradient(92deg,#fffbe9 0%,#f0c75e 34%,#fff0bd 56%,#d9a83c 82%,#b8860b 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 1px rgba(4,18,38,.85)) drop-shadow(0 3px 6px rgba(4,18,38,.55)) drop-shadow(0 0 22px rgba(232,201,106,.45)) drop-shadow(0 12px 34px rgba(201,150,46,.35))}"+
 ".dcg-sub{position:relative;z-index:1;display:block;margin-top:6px;font-size:clamp(.95rem,2.6vw,1.08rem);font-weight:700;letter-spacing:.01em;color:#fff8e6;text-shadow:0 1px 2px rgba(4,18,38,.9),0 2px 8px rgba(4,18,38,.65),0 0 18px rgba(232,201,106,.35),0 8px 26px rgba(4,18,38,.5)}"+
 "@media(max-width:768px){.dcg-ov,.dcg-ov.on,.dcg-ov.out{-webkit-backdrop-filter:none;backdrop-filter:none;background:radial-gradient(72% 46% at 50% 44%,rgba(10,42,82,.20),transparent 74%)}.dcg-card:before,.dcg-card:after{filter:none}}"+
 "@media(max-width:480px){.dcg-card{padding:0 16px}}"+
 "@media(prefers-reduced-motion:reduce){.dcg-ov,.dcg-card{transition:opacity .25s ease}}";
 document.head.appendChild(css);
 var ov=document.createElement("div");ov.className="dcg-ov";ov.setAttribute("role","status");ov.setAttribute("aria-label","আসসালামু আলাইকুম");
 ov.innerHTML='<canvas class="dcg-canvas" aria-hidden="true"></canvas><div class="dcg-card"><span class="dcg-text">আসসালামু আলাইকুম</span><span class="dcg-sub">DCUCore-এ আপনাকে স্বাগতম</span></div>';
 document.body.appendChild(ov);
 requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add("on")})});
 if(!reduced){
  var cv=ov.querySelector("canvas"),ctx=cv.getContext("2d"),mobile=window.innerWidth<=768,dpr=Math.min(window.devicePixelRatio||1,mobile?1.5:2);
  var W=window.innerWidth,H=window.innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.scale(dpr,dpr);
  var colors=["#0a2a52","#16457c","#e8c96a","#d4af37","#e8a33d","#f7ead0","#fff8e6","#7fb5ad"];
  var parts=[],i;
  function burst(ox,oy,n,spread){
   for(var j=0;j<n;j++){
    var a=(-Math.PI/2)+(Math.random()-.5)*spread,sp=5+Math.random()*9;
    parts.push({x:ox,y:oy,vx:Math.cos(a)*sp+(Math.random()-.5)*2,vy:Math.sin(a)*sp-Math.random()*3,
     w:4+Math.random()*6,h:2+Math.random()*5,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.32,
     c:colors[(Math.random()*colors.length)|0],shape:(Math.random()*(mobile?2:3))|0,ph:Math.random()*Math.PI*2,life:1});
   }
  }
  if(mobile){burst(W/2,H*.5,24,2.5);burst(W*.14,H*.78,9,1.1);burst(W*.86,H*.78,9,1.1)}else{burst(W/2,H*.5,90,2.5);burst(W*.14,H*.78,30,1.1);burst(W*.86,H*.78,30,1.1)}
  var start=performance.now(),raf=0;ov.__stopConfetti=function(){if(raf)cancelAnimationFrame(raf);raf=0};
  (function frame(now){
   var t=(now-start)/1000;ctx.clearRect(0,0,W,H);
   for(i=0;i<parts.length;i++){var q=parts[i];
    q.vy+=.075;q.vx*=.988;q.vy*=.992;q.x+=q.vx+Math.sin(t*3.2+q.ph)*(.45+Math.min(t,2)*.35);q.y+=q.vy;q.r+=q.vr;
    q.life=t<2.15?1:Math.max(0,1-(t-2.15)/1.05);
    ctx.save();ctx.globalAlpha=q.life;ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.fillStyle=q.c;ctx.strokeStyle=q.c;
    if(q.shape===0){ctx.fillRect(-q.w/2,-q.h/2,q.w,q.h)}
    else if(q.shape===1){ctx.beginPath();ctx.arc(0,0,q.w/2.4,0,7);ctx.fill()}
    else{ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-q.w,0);ctx.quadraticCurveTo(0,-q.h*1.8,q.w,0);ctx.stroke()}
    ctx.restore();
   }
   if(t<3.3)raf=requestAnimationFrame(frame);else{raf=0;ctx.clearRect(0,0,W,H);parts.length=0}
  })(start);
 }
 var hold=reduced?1300:2350;
 setTimeout(function(){ov.classList.add("out")},hold);
 setTimeout(function(){if(ov.__stopConfetti)ov.__stopConfetti();var c=ov.querySelector("canvas");if(c)c.remove();ov.remove();css.remove();if(done)done()},hold+(reduced?350:800));
}
function start(){
 if(!greetSeen())showGreeting(function(){if(!welcomeSeen)setTimeout(show,250)});
 else if(!welcomeSeen)setTimeout(show,800);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(start,350)});
else setTimeout(start,350);
})();
