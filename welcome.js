/* DCUCore premium greeting — Assalamu Alaikum + confetti */
(function(){"use strict";
if(window.__dcuWelcome)return;window.__dcuWelcome=1;
if(/admin/i.test(location.pathname))return;
/* ---------- Assalamu Alaikum greeting + party-popper confetti ---------- */
/* Show once per day per device (local date). */
var GKEY="dcuGreetingSeenDate";
function greetToday(){var d=new Date();function pad(n){return (n<10?"0":"")+n}return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function greetSeen(){try{return localStorage.getItem(GKEY)===greetToday()}catch(e){return false}}
function markGreet(){try{localStorage.setItem(GKEY,greetToday())}catch(e){}try{sessionStorage.removeItem("dcuGreetingSeenV1")}catch(e){}}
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
 "@media(prefers-reduced-motion:reduce){.dcs-ov{transition:none}}";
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
/* ---------- Special-day poster splash (14 & 16 December) ----------
   Full-screen poster for exactly 5 seconds, only on its date
   (Asia/Dhaka), exactly once per user/device ever. Click / skip / Esc
   dismisses early. Greeting logic below is unchanged and runs after. */
var SPLASHES={
 "12-31":{key:"dcuNewYearCal2027SplashSeen",year:"2026",webp:"/newyear-calendar-2027.webp",jpg:"/newyear-calendar-2027.jpg",
  label:"নতুন বছর ২০২৭ — আপনার ক্যাম্পাসের দেয়াল ক্যালেন্ডার এসে গেছে, সম্পূর্ণ ফ্রি",link:"/calendar-2027",cta:"এখনই ডাউনলোড করুন",badge:"সম্পূর্ণ ফ্রি"},
 "01-01":{key:"dcuNewYearCal2027SplashSeen",year:"2027",webp:"/newyear-calendar-2027.webp",jpg:"/newyear-calendar-2027.jpg",
  label:"নতুন বছর ২০২৭ — আপনার ক্যাম্পাসের দেয়াল ক্যালেন্ডার এসে গেছে, সম্পূর্ণ ফ্রি",link:"/calendar-2027",cta:"এখনই ডাউনলোড করুন",badge:"সম্পূর্ণ ফ্রি"},
 "12-14":{key:"dcu14DecSplashSeen",webp:"/14dec-buddhijibi-poster.webp",jpg:"/14dec-buddhijibi-poster.jpg",
  label:"১৪ ডিসেম্বর শহীদ বুদ্ধিজীবী দিবস — বিনম্র শ্রদ্ধাঞ্জলি"},
 "12-16":{key:"dcu16DecSplashSeen",webp:"/16dec-vijoy-poster.webp",jpg:"/16dec-vijoy-poster.jpg",
  label:"১৬ ডিসেম্বর ৫৫তম বিজয় দিবস — বিজয়ের গৌরবে, শহীদদের স্মরণে"}
};
var splashCfg=null;
function dhakaToday(){
 try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
 catch(e){return greetToday()}
}
function splashDue(){
 var t=dhakaToday();splashCfg=SPLASHES[t.slice(5)]||null;if(splashCfg&&splashCfg.year&&splashCfg.year!==t.slice(0,4))splashCfg=null;
 if(!splashCfg)return false;
 try{return !localStorage.getItem(splashCfg.key)}catch(e){return true}
}
function showSplash(done){
 try{localStorage.setItem(splashCfg.key,"1")}catch(e){}
 var reduced=false;try{reduced=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
 var css=document.createElement("style");css.textContent=
 ".dcs-ov{position:fixed;inset:0;z-index:99997;display:grid;place-items:center;padding:18px;box-sizing:border-box;background:radial-gradient(90% 90% at 50% 42%,rgba(16,52,96,.96),rgba(4,18,38,.985) 72%);opacity:0;transition:opacity .38s ease;cursor:pointer;-webkit-tap-highlight-color:transparent}"+
 ".dcs-ov.on{opacity:1}.dcs-ov.out{opacity:0;transition-duration:.45s;pointer-events:none}"+
 ".dcs-frame{position:relative;max-width:min(520px,94vw);box-sizing:border-box}"+
 ".dcs-frame.has-cta{padding-bottom:66px}"+
   ".dcs-free{position:absolute;top:14px;left:14px;z-index:4;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;background:#c8101d;color:#fff;border:3px solid #f0c75e;font:800 clamp(1rem,4.4vw,1.22rem)/1 'Noto Serif Bengali',serif;padding:10px 19px;border-radius:999px;box-shadow:0 14px 34px rgba(0,0,0,.45);transform:rotate(-4deg);pointer-events:none}"+
 ".dcs-frame.has-cta img{max-height:calc(100dvh - 134px)}"+
 ".dcs-frame img{display:block;width:100%;height:auto;max-height:calc(100dvh - 64px);object-fit:contain;border-radius:18px;border:1px solid rgba(232,201,106,.55);box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 6px rgba(201,150,46,.10),0 0 44px rgba(201,150,46,.22)}"+
 ".dcs-skip{position:absolute;top:12px;right:12px;z-index:2;width:42px;height:42px;padding:0;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;border:1px solid rgba(232,201,106,.6);background:rgba(4,18,38,.72);color:#fff8e6;font:700 1.05rem/1 system-ui,sans-serif;border-radius:50%;cursor:pointer;backdrop-filter:blur(6px)}"+
 ".dcs-skip:focus-visible{outline:2px solid #e8c96a;outline-offset:2px}"+
 ".dcs-cta{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);opacity:1;z-index:2;white-space:nowrap;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;min-height:48px;box-sizing:border-box;background:#d4af37;color:#071a34;font:800 1.02rem/1 'Noto Serif Bengali',serif;padding:15px 32px;border-radius:999px;text-decoration:none!important;box-shadow:0 10px 30px rgba(0,0,0,.4)}"+
 ".dcs-bar{position:absolute;left:14px;right:14px;bottom:12px;height:3px;border-radius:99px;background:rgba(255,248,230,.22);overflow:hidden}"+
 ".dcs-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#b8860b,#f0c75e,#fff0bd)}"+
 ".dcs-ov.run .dcs-bar i{width:100%;transition:width 5s linear}"+
 "@media(max-width:480px){.dcs-ov{padding:14px}.dcs-frame img{border-radius:14px;max-height:calc(100dvh - 52px)}.dcs-frame.has-cta{padding-bottom:62px}.dcs-frame.has-cta img{max-height:calc(100dvh - 120px)}.dcs-free{top:12px;left:12px;padding:7px 12px;font-size:.82rem;border-width:2px}.dcs-skip{top:10px;right:10px;width:40px;height:40px}}"+
 document.head.appendChild(css);
 var ov=document.createElement("div");ov.className="dcs-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
 ov.setAttribute("aria-label",splashCfg.label);
 ov.innerHTML='<div class="dcs-frame'+(splashCfg.link?' has-cta':'')+'"><picture><source srcset="'+splashCfg.webp+'" type="image/webp"><img src="'+splashCfg.jpg+'" alt="'+splashCfg.label+'" fetchpriority="high"></picture>'+
 (splashCfg.badge?'<span class="dcs-free">'+splashCfg.badge+'</span>':'')+
 (splashCfg.link?'<a class="dcs-cta" href="'+splashCfg.link+'">'+splashCfg.cta+'</a>':'')+'<button type="button" class="dcs-skip" aria-label="বন্ধ করুন">✕</button>'+(splashCfg.link?'':'<span class="dcs-bar" aria-hidden="true"><i></i></span>')+'</div>';
 document.body.appendChild(ov);
 var prevOverflow=document.documentElement.style.overflow;
 document.documentElement.style.overflow="hidden";
 var closed=false,holdTimer=0,waitTimer=0;
 function close(){
  if(closed)return;closed=true;
  clearTimeout(holdTimer);clearTimeout(waitTimer);
  document.removeEventListener("keydown",onKey,true);
  ov.classList.add("out");
  setTimeout(function(){ov.remove();css.remove();document.documentElement.style.overflow=prevOverflow;if(done)done()},reduced?260:460);
 }
 function onKey(e){if(e.key==="Escape")close()}
 document.addEventListener("keydown",onKey,true);
 ov.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".dcs-cta"))return;close()});
 var img=ov.querySelector("img"),started=false;
 function begin(){
  if(started||closed)return;started=true;clearTimeout(waitTimer);
  requestAnimationFrame(function(){requestAnimationFrame(function(){
   ov.classList.add("on");ov.classList.add("run");
   if(!splashCfg.link)holdTimer=setTimeout(close,5000);
  })});
 }
 if(img.complete&&img.naturalWidth)begin();
 else{
  img.addEventListener("load",begin);
  img.addEventListener("error",function(){if(!started){started=true;close()}});
  waitTimer=setTimeout(begin,1500);
 }
}
function start(){
 if(splashDue())showSplash(function(){if(!greetSeen())showGreeting()});
 else if(!greetSeen())showGreeting();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(start,350)});
else setTimeout(start,350);
})();
