(function(){
  var list=window.PLAYLIST||[],pid=window.PLAYLIST_ID||"",KEY="poppyfm";
  var $=function(i){return document.getElementById(i);};
  var now=$("pl-now"),player,ready=false,playing=false;
  var wantPlay=false,restoring=false,leaving=false,settleTimer=null;
  var b={prev:$("pl-prev"),play:$("pl-play"),next:$("pl-next")};
  function show(t){now.textContent=t;}
  if(!list.length&&!pid){show("No songs yet. Add them in js/playlist.js");Object.keys(b).forEach(function(k){b[k].disabled=true;});return;}

  function load(){try{return JSON.parse(sessionStorage.getItem(KEY)||"null");}catch(e){return null;}}
  function save(){
    // never save while restoring or leaving, so a half-loaded player can't overwrite good state
    if(!ready||restoring||leaving||!player.getPlaylistIndex)return;
    try{sessionStorage.setItem(KEY,JSON.stringify({i:player.getPlaylistIndex(),t:player.getCurrentTime(),p:wantPlay,at:Date.now()}));}catch(e){}
  }
  function restore(s){
    if(!s||s.i<0)return;
    // add the time that passed since the last save (capped) so there's no jump back
    var t=(s.t||0)+(s.p?Math.min((Date.now()-(s.at||Date.now()))/1000,30):0);
    var o=pid?{listType:"playlist",list:pid,index:s.i,startSeconds:t}:{playlist:list,index:s.i,startSeconds:t};
    wantPlay=!!s.p;restoring=true;
    clearTimeout(settleTimer);
    settleTimer=setTimeout(function(){restoring=false;},3000);
    wantPlay?player.loadPlaylist(o):player.cuePlaylist(o);
  }

  setInterval(save,1000);
  addEventListener("pagehide",function(){save();leaving=true;});
  // back/forward cache: page comes back frozen, so re-sync from the latest saved state
  addEventListener("pageshow",function(e){if(e.persisted&&ready){leaving=false;restore(load());}});
  // if autoplay was blocked, the first click anywhere resumes the music
  addEventListener("pointerdown",function(){if(ready&&wantPlay&&!playing)player.playVideo();},true);

  window.onYouTubeIframeAPIReady=function(){
    var vars={rel:0,playsinline:1,modestbranding:1,origin:location.origin};
    if(pid){vars.listType="playlist";vars.list=pid;}else{vars.playlist=list.slice(1).join(",");}
    player=new YT.Player("pl-yt",{width:"100%",height:"100%",videoId:pid?undefined:list[0],playerVars:vars,events:{
      onReady:function(){
        ready=true;show("Press play on the phone");
        restore(load());
      },
      onAutoplayBlocked:function(){show("Click anywhere to resume the music");},
      onStateChange:function(e){
        if(leaving)return;                       // ignore the pause the iframe reports while unloading
        playing=e.data===1;
        b.play.setAttribute("aria-label",playing?"Pause":"Play");
        if(playing){wantPlay=true;restoring=false;}
        else if(e.data===2&&!restoring){wantPlay=false;}
        if(e.data===1||e.data===2){var d=player.getVideoData();if(d&&d.title)show((playing?"\u266A ":"")+d.title);}
      },
      onError:function(){show("Can't play this one, skipping...");player.nextVideo();}
    }});
  };
  var s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.appendChild(s);
  b.play.addEventListener("click",function(){
    if(!ready)return;
    if(playing){wantPlay=false;player.pauseVideo();}else{wantPlay=true;player.playVideo();}
  });
  b.next.addEventListener("click",function(){if(ready)player.nextVideo();});
  b.prev.addEventListener("click",function(){if(ready)player.previousVideo();});
})();