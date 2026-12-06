(function(){
  var clock=document.getElementById("clock");
  function tick(){if(clock)clock.textContent=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});}
  tick();setInterval(tick,15000);

  var start=document.getElementById("start"),menu=document.getElementById("menu");
  if(start&&menu){
    var setMenu=function(o){menu.classList.toggle("open",o);start.setAttribute("aria-expanded",o);};
    start.addEventListener("click",function(e){e.stopPropagation();setMenu(!menu.classList.contains("open"));});
    document.addEventListener("click",function(){setMenu(false);});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")setMenu(false);});
  }

  var drag=null;
  document.querySelectorAll(".desktop .title").forEach(function(t){
    var w=t.parentNode;
    t.addEventListener("pointerdown",function(e){
      if(innerWidth<760||e.target.closest("button"))return;
      var m=/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(w.style.transform)||[0,0,0];
      drag={w:w,sx:e.clientX-m[1],sy:e.clientY-m[2]};
      document.querySelectorAll(".win.top").forEach(function(x){x.classList.remove("top");});
      w.classList.add("top");t.setPointerCapture(e.pointerId);t.style.cursor="grabbing";
    });
    t.addEventListener("pointermove",function(e){
      if(!drag||drag.w!==w)return;
      w.style.transform="translate("+(e.clientX-drag.sx)+"px,"+(e.clientY-drag.sy)+"px)";
    });
    t.addEventListener("pointerup",function(){drag=null;t.style.cursor="";});
  });
})();
