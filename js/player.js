(function boot(n){
  n=n||0;
  // wait until y2k.js has built the phone (it can appear late on the index, after the boot screen)
  if(!document.getElementById("pl-yt")||!document.getElementById("pl-play")||!document.getElementById("pl-now")){
    if(n<100)setTimeout(function(){boot(n+1);},200);
    return;
  }
  var list=window.PLAYLIST||[],pid=window.PLAYLIST_ID||"";
  var $=function(i){return document.getElementById(i);};
  var now=$("pl-now"),player,ready=false,playing=false;
  var b={prev:$("pl-prev"),play:$("pl-play"),next:$("pl-next")};
  function show(t){now.textContent=t;}
  if(!list.length&&!pid){show("No songs yet. Add them in js/playlist.js");Object.keys(b).forEach(function(k){b[k].disabled=true;});return;}

  // clear anything saved by the old version so nothing carries between pages
  try{sessionStorage.removeItem("poppyfm");}catch(e){}

  window.onYouTubeIframeAPIReady=function(){
    var vars={rel:0,playsinline:1,modestbranding:1,origin:location.origin};
    if(pid){vars.listType="playlist";vars.list=pid;}else{vars.playlist=list.slice(1).join(",");}
    player=new YT.Player("pl-yt",{width:"100%",height:"100%",videoId:pid?undefined:list[0],playerVars:vars,events:{
      onReady:function(){ready=true;show("Press play on the phone");},
      onStateChange:function(e){
        playing=e.data===1;
        b.play.setAttribute("aria-label",playing?"Pause":"Play");
        if(e.data===1||e.data===2){var d=player.getVideoData();if(d&&d.title)show((playing?"\u266A ":"")+d.title);}
      },
      onError:function(){show("Can't play this one, skipping...");player.nextVideo();}
    }});
  };
  if(window.YT&&window.YT.Player){window.onYouTubeIframeAPIReady();}
  else{var s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.appendChild(s);}

  b.play.addEventListener("click",function(){if(ready)playing?player.pauseVideo():player.playVideo();});
  b.next.addEventListener("click",function(){if(ready)player.nextVideo();});
  b.prev.addEventListener("click",function(){if(ready)player.previousVideo();});
})(0);