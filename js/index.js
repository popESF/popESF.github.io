window.PageInit=window.PageInit||{};
window.PageInit.index=function(first){
  if(window.__idxOff)window.__idxOff();
  var ac=new AbortController(),sig={signal:ac.signal};
  window.__idxOff=function(){ac.abort();};
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $=function(id){return document.getElementById(id);};

  // space cat 8-ball
  var msg=$("msg");
  function say(t){$("msg-text").textContent=t;msg.classList.add("show");$("msg-ok").focus();}
  function hideMsg(){msg.classList.remove("show");}
  $("msg-ok").addEventListener("click",hideMsg);
  document.addEventListener("keydown",function(e){if(e.key==="Escape")hideMsg();},sig);
  var answers=["The stars say yes. Probably.","Ask again after snacks.","The cosmic tuna is aligned in your favour.","Outlook fuzzy. Cat is sitting on the telescope.","Absolutely. The moon has signed the paperwork.","Nope. I knocked the answer off the table.","The universe says: hydrate first.","A mysterious paw points to... maybe.","Yes, but only if you believe in yourself (and treats).","404: certainty not found. Try again after a nap."];
  var cat=$("space-cat");
  function ask(){say(answers[Math.floor(Math.random()*answers.length)]);}
  cat.addEventListener("click",ask);
  cat.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();Sfx.play("meow");ask();}});

  // escape cat (mouse only)
  if(!reduce){
    var cool=false,timer,cx=0,cy=0,flees=0;
    addEventListener("pointermove",function(e){
      if(e.pointerType!=="mouse"||cool)return;
      var r=cat.getBoundingClientRect(),dx=r.left+r.width/2-e.clientX,dy=r.top+r.height/2-e.clientY;
      if(Math.hypot(dx,dy)>170)return;
      cool=true;flees=Math.min(flees+1,5);
      var a=Math.atan2(dy,dx)+(Math.random()-.5)*.9,j=150+Math.random()*100+flees*15;
      var nl=Math.max(12,Math.min(innerWidth-r.width-12,r.left+Math.cos(a)*j));
      var nt=Math.max(12,Math.min(innerHeight-r.height-12,r.top+Math.sin(a)*j));
      cx+=nl-r.left;cy+=nt-r.top;
      cat.style.transform="translate3d("+cx+"px,"+cy+"px,0)";
      clearTimeout(timer);setTimeout(function(){cool=false;},350);
      timer=setTimeout(function(){cat.style.transform="";cx=cy=flees=0;},1800);
    },sig);
  }

  // photo surprise
  var photo=document.querySelector(".about-image");
  function burst(){
    ["<3","\u2665","WOW!","OMG!","\u2665","<3","OMG!","\u2665"].forEach(function(w){
      var s=document.createElement("span");s.className="photo-reaction";s.textContent=w;
      s.style.setProperty("--x",(8+Math.random()*84)+"%");s.style.setProperty("--y",(12+Math.random()*72)+"%");
      s.style.animationDelay=(Math.random()*.18)+"s";photo.appendChild(s);setTimeout(function(){s.remove();},1500);
    });
  }
  photo.addEventListener("click",burst);
  photo.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();Sfx.play("sparkle");burst();}});

  // fake CV transfer
  var lines=["locating CV in the mainframe... 14%","bribing the firewall... 23%","convincing the robots you are friendly... 48%","decrypting highly classified achievements... 71%","bribing the firewall... 87%","removing suspiciously many cat photos... 96%","ACCESS GRANTED. CV transfer ready."];
  var btn=$("cv-download"),run=false;
  btn.addEventListener("click",function(){
    if(run)return;run=true;
    $("cv-status").classList.add("active");$("cv-final").style.display="none";$("cv-bar").style.width="0";$("ready").textContent="Downloading";
    var i=0;
    (function step(){
      $("cv-line").textContent=lines[i];$("cv-bar").style.width=Math.round((i+1)/lines.length*100)+"%";i++;
      if(i<lines.length){Sfx.play("tick");setTimeout(step,550);}
      else{Sfx.play("success");$("cv-final").style.display="block";btn.textContent="CV unlocked \u2713";$("ready").textContent="Ready";run=false;}
    })();
  });

  // boot screen (only on a fresh visit, not when swapping pages)
  var boot=$("boot");
  if(!first||reduce||!boot)return;
  var done=false;
  document.documentElement.classList.add("booting");
  function finish(){
    if(done)return;done=true;boot.classList.add("out");
    setTimeout(function(){document.documentElement.classList.remove("booting");},550);
  }
  boot.addEventListener("click",function(){Sfx.play("startup");finish();});
  setTimeout(finish,2800);
};
