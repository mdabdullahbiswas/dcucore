/* photo-resize.js — form photo (300x300) & signature (300x80) resizer, on-device */
(function(){
"use strict";
function lang(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"bn";}
function L(bn,en){return lang()==="en"?en:bn;}
function num(n){return lang()==="en"?String(n):String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}
var state={mode:"photo",img:null,zoom:1,ox:0,oy:0,drag:null};
var SIZES={photo:[300,300],signature:[300,80]};
var CSS="#photoresize .pr-bx{padding:20px;border-radius:24px;background:linear-gradient(180deg,color-mix(in srgb,var(--accent-soft) 50%,var(--surface)),var(--surface) 360px);box-shadow:0 2px 4px rgba(15,23,42,.05),0 22px 40px -20px rgba(15,23,42,.38)}"
+"#photoresize .pr-hero{border-radius:24px;padding:26px 24px;color:#fff;background:radial-gradient(460px 220px at 90% -35%,rgba(232,196,108,.5),transparent 62%),linear-gradient(125deg,#050f20,var(--navy) 48%,#065f46 125%)}"
+"#photoresize .pr-hero h2{margin:0;font-size:clamp(22px,5.4vw,31px);color:#fff}"
+"#photoresize .pr-hero p{margin:6px 0 0;color:rgba(255,255,255,.86);font-size:14.5px;line-height:1.65}"
+"#photoresize .pr-tabs{display:flex;gap:8px;margin:18px 0 12px;flex-wrap:wrap}"
+"#photoresize .pr-tabs button{padding:10px 18px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-weight:700;cursor:pointer;min-height:44px}"
+"#photoresize .pr-tabs button.on{background:var(--accent);color:#fff;border-color:var(--accent)}"
+"#photoresize .pr-stage{display:grid;place-items:center;background:repeating-conic-gradient(color-mix(in srgb,var(--surface) 85%,#888) 0 25%,var(--surface) 0 50%) 0 0/24px 24px;border:1px solid var(--border);border-radius:16px;padding:18px;min-height:220px}"
+"#photoresize canvas{max-width:100%;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.25);touch-action:none;cursor:grab;background:#fff}"
+"#photoresize .pr-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}"
+"#photoresize input[type=range]{flex:1;min-width:140px}"
+"#photoresize .pr-note{font-size:13px;color:var(--muted);line-height:1.7;margin-top:14px}"
+"#photoresize .pr-empty{color:var(--muted);text-align:center;padding:30px 10px}";
function draw(){
  var cv=document.getElementById("prCanvas");if(!cv||!state.img)return;
  var size=SIZES[state.mode],W=size[0],H=size[1];
  cv.width=W;cv.height=H;
  var ctx=cv.getContext("2d");
  ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
  var img=state.img;
  var scale=Math.max(W/img.width,H/img.height)*state.zoom;
  if(state.mode==="signature")scale=Math.min(W/img.width,H/img.height)*state.zoom;
  var dw=img.width*scale,dh=img.height*scale;
  var x=(W-dw)/2+state.ox,y=(H-dh)/2+state.oy;
  ctx.drawImage(img,x,y,dw,dh);
  if(state.mode==="signature"){
    var d=ctx.getImageData(0,0,W,H),px=d.data;
    for(var i=0;i<px.length;i+=4){
      var lum=0.299*px[i]+0.587*px[i+1]+0.114*px[i+2];
      var a=px[i+3]/255;
      var ink=Math.max(0,Math.min(1,(235-lum)/160))*a;
      px[i]=px[i+1]=px[i+2]=Math.round(255*(1-ink));
      px[i+3]=255;
    }
    ctx.putImageData(d,0,0);
  }
  var info=document.getElementById("prInfo");
  if(info)info.textContent=L("আউটপুট","Output")+": "+num(W)+"×"+num(H)+" px";
}
function download(type){
  var cv=document.getElementById("prCanvas");if(!cv||!state.img)return;
  var name=state.mode==="photo"?"photo-300x300":"signature-300x80";
  if(type==="jpg"){
    var q=0.92;
    var tryQ=function(){
      cv.toBlob(function(b){
        if(b&&b.size>100*1024&&q>0.4){q-=0.12;tryQ();return;}
        save(b,name+".jpg");
      },"image/jpeg",q);
    };tryQ();
  }else{
    cv.toBlob(function(b){save(b,name+".png");},"image/png");
  }
}
function save(blob,name){
  if(!blob)return;
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
}
function render(){
  var root=document.getElementById("prRoot");if(!root)return;
  var h="<style>"+CSS+"</style><div class=\"bx pr-bx\">";
  h+="<div class=\"pr-hero\"><h2>🖼️ "+L("ছবি ও স্বাক্ষর রিসাইজার","Photo & Signature Resizer")+"</h2><p>"+L("চাকরি, ভর্তি ও বিশ্ববিদ্যালয়ের ফর্মের জন্য — ছবি ৩০০×৩০০, স্বাক্ষর ৩০০×৮০। সব আপনার ডিভাইসেই হয়, কোথাও আপলোড হয় না।","For job, admission and university forms — photo 300×300, signature 300×80. Everything happens on your device, nothing is uploaded.")+"</p></div>";
  h+="<div class=\"pr-tabs\"><button type=\"button\" data-mode=\"photo\" class=\""+(state.mode==="photo"?"on":"")+"\">📷 "+L("ছবি ৩০০×৩০০","Photo 300×300")+"</button><button type=\"button\" data-mode=\"signature\" class=\""+(state.mode==="signature"?"on":"")+"\">✍️ "+L("স্বাক্ষর ৩০০×৮০","Signature 300×80")+"</button></div>";
  h+="<div class=\"pr-row\" style=\"margin-top:0\"><label class=\"bt\" style=\"cursor:pointer\">"+L("ছবি বাছুন","Choose image")+"<input id=\"prFile\" type=\"file\" accept=\"image/*\" hidden></label><span id=\"prInfo\" class=\"hint\"></span></div>";
  h+="<div class=\"pr-stage\" style=\"margin-top:14px\">"+(state.img?"<canvas id=\"prCanvas\"></canvas>":"<div class=\"pr-empty\">"+L(state.mode==="photo"?"আপনার ছবি বাছুন, তারপর টেনে ও জুম করে মুখ ঠিক জায়গায় বসান।":"সাদা কাগজে করা স্বাক্ষরের ছবি বাছুন — ব্যাকগ্রাউন্ড নিজে থেকেই সাদা হয়ে যাবে।",state.mode==="photo"?"Choose your photo, then drag and zoom to position your face.":"Choose a photo of your signature on white paper — the background becomes clean white automatically.")+"</div>")+"</div>";
  if(state.img){
    h+="<div class=\"pr-row\"><span>"+L("জুম","Zoom")+"</span><input id=\"prZoom\" type=\"range\" min=\"0.5\" max=\"3\" step=\"0.01\" value=\""+state.zoom+"\"></div>";
    h+="<div class=\"pr-row\"><button type=\"button\" class=\"bt\" id=\"prJpg\">JPG "+L("ডাউনলোড","Download")+" ("+L("১০০KB-এর নিচে","under 100KB")+")</button><button type=\"button\" class=\"bs\" id=\"prPng\">PNG "+L("ডাউনলোড","Download")+"</button></div>";
  }
  h+="<p class=\"pr-note\">"+L("টিপস: ছবিতে মুখ মাঝখানে রাখুন। স্বাক্ষর কালো কালিতে সাদা কাগজে করে ভালো আলোয় ছবি তুললে সবচেয়ে পরিষ্কার আসবে।","Tips: keep your face centred. For signatures, black ink on white paper in good light gives the cleanest result.")+"</p>";
  h+="</div>";
  root.innerHTML=h;
  root.querySelectorAll("[data-mode]").forEach(function(b){b.onclick=function(){state.mode=b.getAttribute("data-mode");state.zoom=1;state.ox=0;state.oy=0;render();};});
  document.getElementById("prFile").onchange=function(e){
    var f=e.target.files[0];if(!f)return;
    var img=new Image();
    img.onload=function(){state.img=img;state.zoom=1;state.ox=0;state.oy=0;render();};
    img.src=URL.createObjectURL(f);
  };
  var z=document.getElementById("prZoom");
  if(z)z.oninput=function(){state.zoom=+z.value;draw();};
  var j=document.getElementById("prJpg");if(j)j.onclick=function(){download("jpg");};
  var p=document.getElementById("prPng");if(p)p.onclick=function(){download("png");};
  var cv=document.getElementById("prCanvas");
  if(cv){
    draw();
    cv.addEventListener("pointerdown",function(e){state.drag={x:e.clientX,y:e.clientY,ox:state.ox,oy:state.oy};cv.setPointerCapture(e.pointerId);});
    cv.addEventListener("pointermove",function(e){
      if(!state.drag)return;
      var r=cv.getBoundingClientRect(),k=cv.width/r.width;
      state.ox=state.drag.ox+(e.clientX-state.drag.x)*k;
      state.oy=state.drag.oy+(e.clientY-state.drag.y)*k;
      draw();
    });
    cv.addEventListener("pointerup",function(){state.drag=null;});
  }
}
document.addEventListener("DOMContentLoaded",render);
new MutationObserver(function(){render();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-lang"]});
if(document.readyState!=="loading")render();
})();
