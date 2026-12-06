(function(){
  var ROOT=new URL("../",document.currentScript.src).href,S=ROOT+"assets/stickers/";
  var $=function(i){return document.getElementById(i);};

  /* ---------- sound effects (synthesised, no audio files) ---------- */
  var ctx,master,on=true;
  try{on=localStorage.getItem("sfx")!=="off";}catch(e){}
  function ac(){
    if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);}
    if(ctx.state==="suspended")ctx.resume();return ctx;
  }
  function tone(f,t,d,type,v,to){
    var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;
    o.type=type||"square";o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);
    g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v||.15,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);
    o.connect(g);g.connect(master);o.start(s);o.stop(s+d+.03);
  }
  var arp=function(n,step,len,type,v){return function(){n.forEach(function(f,i){tone(f,i*step,len,type,v);});};};
  var fx={
    click:function(){tone(900,0,.05,"square",.1,500);},
    menu:function(){tone(660,0,.07,"triangle",.18);tone(990,.06,.09,"triangle",.18);},
    open:arp([523,659,784],.07,.1,"triangle",.18),
    tick:function(){tone(1400,0,.03,"square",.07);},
    success:arp([523,659,784,1047],.09,.16,"triangle",.2),
    sparkle:arp([1319,1568,1976,2349,1976,2637],.05,.12,"sine",.14),
    startup:function(){arp([392,523,659,784],.12,.5,"triangle",.16)();tone(1047,.5,.9,"sine",.12);},
    meow:function(){
      var c=ac();if(!c)return;var o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),s=c.currentTime;
      o.type="sawtooth";f.type="lowpass";f.frequency.value=1700;
      o.frequency.setValueAtTime(480,s);o.frequency.exponentialRampToValueAtTime(980,s+.14);o.frequency.exponentialRampToValueAtTime(560,s+.42);
      g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.2,s+.05);g.gain.exponentialRampToValueAtTime(.0001,s+.45);
      o.connect(f);f.connect(g);g.connect(master);o.start(s);o.stop(s+.5);
    }
  };
  window.Sfx={play:function(n){if(on)(fx[n]||fx.click)();}};
  document.addEventListener("click",function(e){
    var t=e.target.closest("[data-sfx],a,button,[role=button],[role=menuitem]");
    if(!t||t.id==="snd"||t.disabled)return;
    Sfx.play(t.getAttribute("data-sfx")||"click");
  },true);

  /* ---------- shared chrome: music player, menu, taskbar ---------- */
  var pages=[["Portfolio","index.html",S+"bt-11.png"],["Awards","project-pages/page1.html",S+"bt-21.png"],["Work Experience","project-pages/page2.html",S+"bt-74.png"],["Projects","project-pages/page3.html",S+"bt-63.png"]];
  var extra=[["LinkedIn","https://www.linkedin.com/in/poppy-fynes-700a9b183/",S+"bt-14.png"],["GitHub","https://github.com/popESF",S+"bt-72.png"],["Contact Me","mailto:poppy.fynes@york.ac.uk",S+"bt-22.png"]];
  var item=function(x,p){return '<a href="'+(/^(https?|mailto)/.test(x[1])?x[1]:ROOT+x[1])+'" role="menuitem"><img src="'+x[2]+'" alt="">'+x[0]+"</a>";};
  var chrome='<aside class="win v-maroon phone-player" aria-label="Music player"><div class="title"><img src="'+S+'bt-13.png" alt=""><span>Poppy FM - Media Player</span><div class="tb" aria-hidden="true"><button tabindex="-1">_</button><button tabindex="-1">x</button></div></div>'
   +'<div class="body"><div class="phone"><div class="hole"><div><div id="pl-yt"></div></div></div><img src="'+S+'phone-frame.png" alt="">'
   +'<button id="pl-prev" type="button" aria-label="Previous song"></button><button id="pl-play" type="button" aria-label="Play"></button><button id="pl-next" type="button" aria-label="Next song"></button></div>'
   +'<div class="now" id="pl-now" aria-live="polite">Loading...</div></div></aside>'
   +'<div class="menu" id="menu" role="menu">'+pages.concat(extra).map(item).join("")+"</div>"
   +'<footer class="taskbar"><button class="start" id="start" type="button" data-sfx="menu" aria-expanded="false" aria-controls="menu"><img src="'+S+'bt-23.png" alt="">Start</button>'
   +'<nav class="tasks" aria-label="Pages">'+pages.map(function(x){return '<a href="'+ROOT+x[1]+'">'+x[0]+"</a>";}).join("")+'</nav>'
   +'<button class="tray" id="snd" type="button" aria-pressed="true" title="Turn sound effects on or off"></button><div class="clock" id="clock"></div></footer>';
  document.body.insertAdjacentHTML("beforeend",chrome);

  var snd=$("snd");
  function paintSnd(){snd.setAttribute("aria-pressed",on);snd.textContent=on?"\u266A SFX ON":"\u266A SFX OFF";}
  paintSnd();
  snd.addEventListener("click",function(){on=!on;try{localStorage.setItem("sfx",on?"on":"off");}catch(e){}paintSnd();Sfx.play("menu");});

  var clock=$("clock");
  function tick(){clock.textContent=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});}
  tick();setInterval(tick,15000);

  var start=$("start"),menu=$("menu");
  function setMenu(o){menu.classList.toggle("open",o);start.setAttribute("aria-expanded",o);}
  start.addEventListener("click",function(e){e.stopPropagation();setMenu(!menu.classList.contains("open"));});
  document.addEventListener("click",function(){setMenu(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")setMenu(false);});

  function norm(p){return p.replace(/\/$/,"/index.html");}
  function highlight(){
    document.querySelectorAll(".tasks a").forEach(function(a){
      if(norm(new URL(a.href).pathname)===norm(location.pathname))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });
  }

  /* ---------- draggable windows (works after page swaps) ---------- */
  var drag=null;
  document.addEventListener("pointerdown",function(e){
    var t=e.target.closest(".desktop .title");
    if(!t||innerWidth<760||e.target.closest("button"))return;
    var w=t.parentNode,m=/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(w.style.transform)||[0,0,0];
    drag={w:w,t:t,sx:e.clientX-m[1],sy:e.clientY-m[2]};
    document.querySelectorAll(".win.top").forEach(function(x){x.classList.remove("top");});
    w.classList.add("top");t.setPointerCapture(e.pointerId);t.style.cursor="grabbing";
  });
  document.addEventListener("pointermove",function(e){if(drag)drag.w.style.transform="translate("+(e.clientX-drag.sx)+"px,"+(e.clientY-drag.sy)+"px)";});
  document.addEventListener("pointerup",function(){if(drag){drag.t.style.cursor="";drag=null;}});

  /* ---------- page swapping so the music keeps playing ---------- */
  function init(first){
    highlight();
    if(window.PageInit&&$("space-cat"))window.PageInit.index(first);
  }
  var abs=function(v,base){return new URL(v,base).href;};
  document.querySelectorAll("link[rel=stylesheet]").forEach(function(l){l.setAttribute("data-abs",l.href);});
  function sheets(doc,base){return Array.prototype.map.call(doc.querySelectorAll("link[rel=stylesheet]"),function(l){return abs(l.getAttribute("data-abs")||l.getAttribute("href"),base);});}
  function go(url,push){
    var u=new URL(url,location.href);
    fetch(u.href).then(function(r){
      if(!r.ok||!/html/.test(r.headers.get("content-type")||""))throw 0;return r.text();
    }).then(function(t){
      var d=new DOMParser().parseFromString(t,"text/html"),np=d.getElementById("page");if(!np)throw 0;
      np.querySelectorAll("[src],[href]").forEach(function(el){["src","href"].forEach(function(at){
        var v=el.getAttribute(at);if(v&&!/^(#|mailto:|data:|https?:)/.test(v))el.setAttribute(at,abs(v,u.href));});});
      var want=sheets(d,u.href),have=sheets(document,location.href);
      return Promise.all(want.filter(function(h){return have.indexOf(h)<0;}).map(function(h){
        return new Promise(function(res){var l=document.createElement("link");l.rel="stylesheet";l.href=h;l.setAttribute("data-abs",h);l.onload=l.onerror=res;document.head.appendChild(l);});
      })).then(function(){
        if(push)history.pushState(null,"",u.href);
        $("page").replaceWith(np);document.title=d.title;
        document.querySelectorAll("link[rel=stylesheet]").forEach(function(l){if(want.indexOf(l.getAttribute("data-abs"))<0)l.remove();});
        var tgt=u.hash&&document.getElementById(u.hash.slice(1));tgt?tgt.scrollIntoView():scrollTo(0,0);
        setMenu(false);init(false);
      });
    }).catch(function(){location.href=u.href;});
  }
  document.addEventListener("click",function(e){
    var a=e.target.closest("a[href]");
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute("download"))return;
    var u=new URL(a.href,location.href);
    if(u.origin!==location.origin||location.protocol==="file:"||!/(\.html?|\/)$/.test(u.pathname))return;
    if(u.pathname===location.pathname&&u.hash)return;
    e.preventDefault();go(u.href,true);
  });
  addEventListener("popstate",function(){go(location.href,false);});
  document.addEventListener("DOMContentLoaded",function(){init(true);});
})();
