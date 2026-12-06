(function boot(n){
  n=n||0;
  // wait until y2k.js has built the phone (it can appear late on the index, after the boot screen)
  if(!document.getElementById("pl-yt")||!document.getElementById("pl-play")||!document.getElementById("pl-now")){
    if(n<100)setTimeout(function(){boot(n+1);},200);
    return;
  }
  var list=window.PLAYLIST||[],pid=window.PLAYLIST_ID||"",KEY="poppyfm";
  var $=function(i){return document.getElementById(i);};
  var now=$("pl-now"),player,ready=false,playing=false;
  var wantPlay=false,restoring=false,leaving=false,settleTimer=null;
  var b={prev:$("pl-prev"),play:$("pl-play"),next:$("pl-next")};
  function show(t){now.textContent=t;}
  if(!list.length&&!pid){show("No songs yet. Add them in js/playlist.js");Object.keys(b).forEach(function(k){b[k].disabled=true;});return;}

  function load(){try{return JSON.parse(sessionStorage.getItem(KEY)||"null");}catch(e){return null;}}
  function save(){
    if(!ready||restoring||leaving||!player.getPlaylistIndex)return;
    try{sessionStorage.setItem(KEY,JSON.stringify({i:player.getPlaylistIndex(),t:player.getCurrentTime(),p:wantPlay,at:Date.now()}));}catch(e){}
  }
  function restore(s){
    if(!s||s.i<0)return;
    var t=(s.t||0)+(s.p?Math.min((Date.now()-(s.at||Date.now()))/1000,30):0);
    var o=pid?{listType:"playlist",list:pid,index:s.i,startSeconds:t}:{playlist:list,index:s.i,startSeconds:t};
    wantPlay=!!s.p;restoring=true;
    clearTimeout(settleTimer);
    settleTimer=setTimeout(function(){restoring=false;},3000);
    wantPlay?player.loadPlaylist(o):player.cuePlaylist(o);
  }

  setInterval(save,1000);
  addEventListener("pagehide",function(){save();leaving=true;});
  addEventListener("pageshow",function(e){if(e.persisted&&ready){leaving=false;restore(load());}});
  addEventListener("pointerdown",function(){if(ready&&wantPlay&&!playing)player.playVideo();},true);

  window.onYouTubeIframeAPIReady=function(){
    var vars={rel:0,playsinline:1,modestbranding:1,origin:location.origin};
    if(pid){vars.listType="playlist";vars.list=pid;}else{vars.playlist=list.slice(1).join(",");}
    player=new YT.Player("pl-yt",{width:"100%",height:"100%",videoId:pid?undefined:list[0],playerVars:vars,events:{
      onReady:function(){
        ready=true;show("Press play on the phone");
        restore(load());
      },
      onStateChange:function(e){
        if(leaving)return;
        playing=e.data===1;
        b.play.setAttribute("aria-label",playing?"Pause":"Play");
        if(playing){wantPlay=true;restoring=false;}
        else if(e.data===2&&!restoring){wantPlay=false;}
        if(e.data===1||e.data===2){var d=player.getVideoData();if(d&&d.title)show((playing?"\u266A ":"")+d.title);}
      },
      onError:function(){show("Can't play this one, skipping...");player.nextVideo();}
    }});
  };
  // if the YouTube API script already loaded, call the ready handler directly
  if(window.YT&&window.YT.Player){window.onYouTubeIframeAPIReady();}
  else{var s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.appendChild(s);}

  b.play.addEventListener("click",function(){
    if(!ready)return;
    if(playing){wantPlay=false;player.pauseVideo();}else{wantPlay=true;player.playVideo();}
  });
  b.next.addEventListener("click",function(){if(ready)player.nextVideo();});
  b.prev.addEventListener("click",function(){if(ready)player.previousVideo();});
})(0);