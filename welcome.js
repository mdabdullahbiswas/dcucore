/* DCUCore premium first-visit welcome — minimal */
(function(){"use strict";
if(window.__dcuWelcome)return;window.__dcuWelcome=1;
if(/admin/i.test(location.pathname))return;
var KEY="dcuWelcomeSeenV3";
function seen(){try{if(localStorage.getItem(KEY))return true}catch(e){}
 return document.cookie.split(";").some(function(c){return c.trim().indexOf(KEY+"=")===0})}
function markSeen(){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
 try{document.cookie=KEY+"=1; Max-Age=315360000; Path=/; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")}catch(e){}}
if(seen())return;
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
  '<div><i>🔒</i><span>'+t("তথ্য ব্রাউজারেই থাকে","Data stays in browser")+'</span></div>'+
  '<div><i>🛡️</i><span>'+t("পাসওয়ার্ড / OTP নয়","No password / OTP")+'</span></div>'+
  '<div><i>✅</i><span>'+t("অফিসিয়াল সূত্রে যাচাই","Verify officially")+'</span></div>'+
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
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(show,800)});
else setTimeout(show,800);
})();
