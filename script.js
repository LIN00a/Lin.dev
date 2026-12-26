
(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

/* ---------- marquee ---------- */
var words = ["Landing Pages","Business Websites","Portfolio Sites","E-commerce Stores","Clean Design","Fast & Responsive"];
var half = words.map(function(w){return "<span>"+w+" <em>✦</em></span>"}).join("");
document.getElementById("marqueeTrack").innerHTML = half + half;

/* ---------- reveal on scroll ---------- */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} });
},{threshold:.14});
document.querySelectorAll(".rv").forEach(function(el){ io.observe(el); });

/* statement word reveal + brush highlight on key phrase */
var st = document.getElementById("statement");
(function(){
  var text = st.textContent.trim();
  var hl = "attract more customers";
  var idx = text.indexOf(hl);
  function words(t, base){ return t.split(" ").filter(Boolean).map(function(w,i){
    return '<span class="w" style="transition-delay:'+((base+i)*38)+'ms">'+w+"</span>"; }).join(" "); }
  var before = text.slice(0,idx), after = text.slice(idx+hl.length);
  var nBefore = before.split(" ").filter(Boolean).length;
  st.innerHTML = words(before,0) + ' <span class="hl">' + words(hl,nBefore) +
    '<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C 90 6, 210 18, 296 9"/></svg></span>' +
    words(after, nBefore + hl.split(" ").length);
  io.observe(st);
})();

/* ---------- scroll progress + parallax grid ---------- */
var progress = document.getElementById("progress"), grid = document.getElementById("gridBg");
var ticking = false;
function onScroll(){
  var h = document.documentElement;
  var p = h.scrollTop / Math.max(1,(h.scrollHeight - h.clientHeight));
  progress.style.width = (p*100) + "%";
  if(!reduced) grid.style.transform = "translateY(" + (h.scrollTop * -0.04 % 140) + "px)";
  ticking = false;
}
window.addEventListener("scroll", function(){ if(!ticking){ ticking=true; requestAnimationFrame(onScroll);} }, {passive:true});
onScroll();

/* ---------- hero 3D tilt + parallax layers ---------- */
var hero = document.getElementById("hero"), stage = document.getElementById("titleStage");
var layers = hero.querySelectorAll("[data-depth]");
var mx=0,my=0,tx=0,ty=0;
if(finePointer && !reduced){
  hero.addEventListener("pointermove", function(e){
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left)/r.width - .5) * 2;
    ty = ((e.clientY - r.top)/r.height - .5) * 2;
  });
  hero.addEventListener("pointerleave", function(){ tx=0; ty=0; });
  (function tiltLoop(){
    mx += (tx-mx)*.06; my += (ty-my)*.06;
    stage.style.transform = "rotateY("+(mx*7)+"deg) rotateX("+(-my*6)+"deg)";
    layers.forEach(function(el){
      var d = parseFloat(el.dataset.depth);
      el.style.translate = (-mx*d)+"px "+(-my*d*.7)+"px";
    });
    requestAnimationFrame(tiltLoop);
  })();
}

/* ---------- ink cursor ---------- */
var cursor = document.getElementById("cursor");
if(finePointer && !reduced){
  var cx=innerWidth/2, cy=innerHeight/2, px=cx, py=cy;
  window.addEventListener("pointermove", function(e){ px=e.clientX; py=e.clientY; });
  (function curLoop(){
    cx += (px-cx)*.16; cy += (py-cy)*.16;
    cursor.style.left = cx+"px"; cursor.style.top = cy+"px";
    requestAnimationFrame(curLoop);
  })();
  document.querySelectorAll("a,button,.card,.chip").forEach(function(el){
    el.addEventListener("pointerenter", function(){ cursor.classList.add("big"); });
    el.addEventListener("pointerleave", function(){ cursor.classList.remove("big"); });
  });
} else { cursor.style.display = "none"; }

/* ---------- magnetic buttons ---------- */
if(finePointer && !reduced){
  document.querySelectorAll(".magnet").forEach(function(el){
    el.addEventListener("pointermove", function(e){
      var r = el.getBoundingClientRect();
      el.style.transform = "translate("+((e.clientX-r.left-r.width/2)*.22)+"px,"+((e.clientY-r.top-r.height/2)*.32)+"px)";
    });
    el.addEventListener("pointerleave", function(){ el.style.transform=""; });
  });
}

/* ---------- project card 3D tilt ---------- */
if(finePointer && !reduced){
  document.querySelectorAll(".tilt").forEach(function(card){
    card.addEventListener("pointermove", function(e){
      var r = card.getBoundingClientRect();
      var x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
      card.style.transform = "rotateY("+((x-.5)*13)+"deg) rotateX("+((.5-y)*11)+"deg) translateY(-4px)";
      card.style.setProperty("--mx",(x*100)+"%");
      card.style.setProperty("--my",(y*100)+"%");
    });
    card.addEventListener("pointerleave", function(){ card.style.transform=""; });
  });
}

/* ---------- filters ---------- */
var filterBtns = document.querySelectorAll(".filter-btn");
var cards = document.querySelectorAll("#workGrid .card");
filterBtns.forEach(function(btn){
  btn.addEventListener("click", function(){
    filterBtns.forEach(function(b){ b.classList.remove("active"); });
    btn.classList.add("active");
    var f = btn.dataset.filter;
    cards.forEach(function(card){
      var show = f==="all" || card.dataset.cat===f;
      if(show){
        card.classList.remove("hide");
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ card.classList.remove("fading"); }); });
      } else {
        card.classList.add("fading");
        setTimeout(function(){ if(card.classList.contains("fading")) card.classList.add("hide"); }, 320);
      }
    });
  });
});

/* ---------- services accordion ---------- */
document.querySelectorAll(".svc").forEach(function(svc){
  var btn = svc.querySelector(".svc-btn");
  btn.addEventListener("click", function(){
    var wasOpen = svc.classList.contains("open");
    document.querySelectorAll(".svc.open").forEach(function(s){
      s.classList.remove("open"); s.querySelector(".svc-btn").setAttribute("aria-expanded","false");
    });
    if(!wasOpen){ svc.classList.add("open"); btn.setAttribute("aria-expanded","true"); }
  });
});

/* ---------- brief builder ---------- */
var briefText = document.getElementById("briefText");
var extra = document.getElementById("briefExtra");
function chipValue(id){ var el = document.querySelector("#"+id+" .chip.sel"); return el ? el.dataset.v : ""; }
function renderBrief(){
  var lines = [
    "Hi Lin! I'd like " + chipValue("typeChips") + ".",
    "My main goal is to " + chipValue("goalChips") + "."
  ];
  var ex = extra.value.trim();
  if(ex) lines.push(ex);
  lines.push("Could you let me know your price and timeline? Thanks!");
  briefText.textContent = lines.join("\n");
}
["typeChips","goalChips"].forEach(function(id){
  document.querySelectorAll("#"+id+" .chip").forEach(function(chip){
    chip.addEventListener("click", function(){
      document.querySelectorAll("#"+id+" .chip").forEach(function(c){ c.classList.remove("sel"); });
      chip.classList.add("sel"); renderBrief();
    });
  });
});
extra.addEventListener("input", renderBrief);
renderBrief();

var copyBtn = document.getElementById("copyBrief"), copyNote = document.getElementById("copyNote");
copyBtn.addEventListener("click", function(){
  function done(){ copyNote.textContent = "copied ✓ — paste it to Lin on Freelancer"; copyBtn.textContent = "Copied ✓"; }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(briefText.textContent).then(done, function(){ fallback(); });
  } else fallback();
  function fallback(){
    var ta = document.createElement("textarea");
    ta.value = briefText.textContent; document.body.appendChild(ta);
    ta.select(); try{ document.execCommand("copy"); done(); }catch(e){ copyNote.textContent = "select the text above and copy it ↑"; }
    ta.remove();
  }
});

document.getElementById("toTop").addEventListener("click", function(){
  window.scrollTo({top:0, behavior: reduced ? "auto" : "smooth"});
});

/* ---------- three.js ink sculpture ---------- */
try{
  if(window.THREE){
    var canvas = document.getElementById("scene");
    var renderer = new THREE.WebGLRenderer({canvas:canvas, alpha:true, antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    camera.position.set(0,0,11);

    scene.add(new THREE.AmbientLight(0xffffff,.85));
    var key = new THREE.DirectionalLight(0xffffff,1.6); key.position.set(4,6,6); scene.add(key);
    var rim = new THREE.DirectionalLight(0xffffff,.7); rim.position.set(-6,-3,4); scene.add(rim);

    var ink = 0x161410;
    var world = new THREE.Group(); scene.add(world);

    /* main sculpture: wireframe shell + solid core + orbit ring */
    var main = new THREE.Group();
    var shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7,1),
      new THREE.MeshBasicMaterial({color:ink, wireframe:true, transparent:true, opacity:.38}));
    var core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(.92,0),
      new THREE.MeshStandardMaterial({color:ink, roughness:.42, metalness:.25, flatShading:true}));
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.45,.016,10,140),
      new THREE.MeshBasicMaterial({color:ink, transparent:true, opacity:.65}));
    ring.rotation.x = Math.PI/2.35; ring.rotation.y = .4;
    var ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.75,.01,10,140),
      new THREE.MeshBasicMaterial({color:ink, transparent:true, opacity:.3}));
    ring2.rotation.x = Math.PI/1.7; ring2.rotation.y = -.6;
    main.add(shell, core, ring, ring2);
    world.add(main);

    /* small knot, lower left */
    var knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(.62,.2,110,14),
      new THREE.MeshBasicMaterial({color:ink, wireframe:true, transparent:true, opacity:.26}));
    world.add(knot);

    /* floating ink shards */
    var shards = [];
    var shardGeo = new THREE.TetrahedronGeometry(.3);
    var shardMat = new THREE.MeshBasicMaterial({color:ink, wireframe:true, transparent:true, opacity:.45});
    var seed = 7;
    function rnd(){ seed = (seed*16807)%2147483647; return seed/2147483647; }
    for(var i=0;i<14;i++){
      var s = new THREE.Mesh(shardGeo, shardMat);
      s.position.set((rnd()-.5)*16, (rnd()-.5)*8, -3.5+rnd()*2);
      var sc = .3+rnd()*.75; s.scale.set(sc,sc,sc);
      s.rotation.set(rnd()*3, rnd()*3, rnd()*3);
      s.userData = {rs:(rnd()-.5)*.012, fs:.4+rnd()*.9, y0:s.position.y, ph:rnd()*6.28};
      shards.push(s); world.add(s);
    }

    /* ink dust points with soft sprite */
    var cnv = document.createElement("canvas"); cnv.width = cnv.height = 64;
    var ctx = cnv.getContext("2d");
    var grad = ctx.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,"rgba(22,20,16,1)"); grad.addColorStop(.4,"rgba(22,20,16,.55)"); grad.addColorStop(1,"rgba(22,20,16,0)");
    ctx.fillStyle = grad; ctx.fillRect(0,0,64,64);
    var N = 260, pos = new Float32Array(N*3);
    for(var j=0;j<N;j++){ pos[j*3]=(rnd()-.5)*17; pos[j*3+1]=(rnd()-.5)*9; pos[j*3+2]=-3+rnd()*4; }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos,3));
    var dust = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size:.14, map:new THREE.CanvasTexture(cnv), transparent:true, opacity:.55, depthWrite:false}));
    world.add(dust);

    function layout(){
      var w = hero.clientWidth, h = hero.clientHeight;
      renderer.setSize(w,h,false);
      camera.aspect = w/h; camera.updateProjectionMatrix();
      var wide = w > 900;
      main.position.set(wide ? 4.7 : 2.0, wide ? 1.75 : 3.2, -0.6);
      var ms = wide ? .85 : .48; main.scale.set(ms,ms,ms);
      knot.position.set(wide ? -5.5 : -2.9, wide ? -2.5 : -3.5, -1.4);
      var ks = wide ? .8 : .6; knot.scale.set(ks,ks,ks);
    }
    layout();
    window.addEventListener("resize", layout);

    var visible = true;
    new IntersectionObserver(function(en){ visible = en[0].isIntersecting; }).observe(hero);

    var clock = new THREE.Clock();
    (function animate(){
      requestAnimationFrame(animate);
      if(!visible) return;
      var t = clock.getElapsedTime();
      var speed = reduced ? .12 : 1;
      shell.rotation.y = t*.22*speed; shell.rotation.x = t*.1*speed;
      core.rotation.y = -t*.34*speed; core.rotation.z = t*.12*speed;
      ring.rotation.z = t*.3*speed; ring2.rotation.z = -t*.18*speed;
      main.position.y += Math.sin(t*1.1*speed)*.0016;
      knot.rotation.x = t*.4*speed; knot.rotation.y = t*.55*speed;
      shards.forEach(function(s){
        s.rotation.x += s.userData.rs*speed*2; s.rotation.y += s.userData.rs*speed*3;
        s.position.y = s.userData.y0 + Math.sin(t*s.userData.fs*speed + s.userData.ph)*.28;
      });
      dust.rotation.y = t*.02*speed;
      world.rotation.y += ((mx*.32) - world.rotation.y)*.045;
      world.rotation.x += ((-my*.2) - world.rotation.x)*.045;
      var sc = window.scrollY || 0;
      world.position.y = sc * .0016;
      renderer.render(scene, camera);
    })();
  }
}catch(err){
  var c = document.getElementById("scene"); if(c) c.style.display = "none";
}
})();
