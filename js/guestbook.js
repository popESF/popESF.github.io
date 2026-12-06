/* Guestbook: stores signatures in a free Supabase table (see guestbook-setup.sql).
   The anon key below is MEANT to be public. The table's row-level-security rules
   let visitors add and read entries only; they can never edit or delete any. */
(function(){
  var SUPABASE_URL = "https://ifggygznubkccrppgnrw.supabase.co";   // e.g. https://abcdxyz.supabase.co
  var SUPABASE_KEY = "sb_publishable_ER9uRAPgIy7a3R2PGYFaxg_iGWpTdfT";
  var TABLE = "guestbook";
  var COOLDOWN_MS = 60000;                       // one signature per minute per browser

  var started = false;
  window.PageInit = window.PageInit || {};
  window.PageInit.guestbook = function(){
    if(started) return; started = true;
    var $ = function(id){ return document.getElementById(id); };
    var list = $("gb-list"), form = $("gb-form");
    if(!list || !form) return;
    var nameEl = $("gb-name"), msgEl = $("gb-msg"), trap = $("gb-website");
    var count = $("gb-count"), status = $("gb-status"), send = $("gb-send");
    var configured = !/PASTE_/.test(SUPABASE_URL + SUPABASE_KEY);
    var api = SUPABASE_URL + "/rest/v1/" + TABLE;
    var auth = { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY };

    function say(t, bad){ status.textContent = t; status.className = "gb-status" + (bad ? " err" : ""); }
    function note(t){
      list.textContent = "";
      var p = document.createElement("p"); p.className = "gb-note"; p.textContent = t; list.appendChild(p);
    }
    function fmt(iso){
      var d = new Date(iso);
      return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    }
    // everything is inserted with textContent, so a visitor can never inject HTML or script
    function entry(e){
      var a = document.createElement("article"); a.className = "gb-entry";
      var h = document.createElement("header");
      var b = document.createElement("b"); b.textContent = e.name;
      var t = document.createElement("time"); t.textContent = fmt(e.created_at);
      h.appendChild(b); h.appendChild(t);
      var p = document.createElement("p"); p.textContent = e.message;
      a.appendChild(h); a.appendChild(p);
      return a;
    }
    var title = document.querySelector(".gb-title");
    function render(rows){
      var top = list.scrollTop;
      list.textContent = "";
      if(title) title.textContent = rows.length ? "~ SIGN THE WALL (" + rows.length + ") ~" : "~ SIGN THE WALL ~";
      if(!rows.length){ note("No signatures yet. Be the first!"); return; }
      rows.forEach(function(r){ list.appendChild(entry(r)); });
      list.scrollTop = top;
    }

    var loaded = false;
    function load(){
      if(!configured){ note("Guestbook is not connected yet. See guestbook-setup.sql for the 3-minute setup."); return; }
      fetch(api + "?select=name,message,created_at&order=created_at.desc&limit=300", { headers: auth })
        .then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(rows){ loaded = true; render(rows); })
        .catch(function(){ if(!loaded) note("Couldn't load signatures right now. Try again in a bit!"); });
    }

    msgEl.addEventListener("input", function(){ count.textContent = msgEl.value.length + "/300"; });

    form.addEventListener("submit", function(e){
      e.preventDefault();
      if(!configured){ say("Not connected yet (see setup).", true); return; }
      if(trap.value){ form.reset(); say("Signed! Thank you \u2665"); return; }   // a bot filled the hidden field
      var name = nameEl.value.trim().slice(0, 30), message = msgEl.value.trim().slice(0, 300);
      if(!name || !message){ say("Please add a name and a message.", true); return; }
      var last = 0;
      try{ last = +localStorage.getItem("gb_last") || 0; }catch(err){}
      var wait = COOLDOWN_MS - (Date.now() - last);
      if(wait > 0){ say("Whoa, slow down! Try again in " + Math.ceil(wait / 1000) + "s.", true); return; }

      send.disabled = true; say("Signing...");
      fetch(api, {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json", Prefer: "return=minimal" }, auth),
        body: JSON.stringify({ name: name, message: message })
      }).then(function(r){
        if(!r.ok) throw 0;
        try{ localStorage.setItem("gb_last", String(Date.now())); }catch(err){}
        form.reset(); count.textContent = "0/300";
        say("Signed! Thank you \u2665");
        if(window.Sfx) Sfx.play("success");
        var first = list.querySelector(".gb-note");
        if(first) list.textContent = "";
        list.insertBefore(entry({ name: name, message: message, created_at: new Date().toISOString() }), list.firstChild);
        list.scrollTop = 0;
      }).catch(function(){
        say("Oops, that didn't send. Please try again.", true);
      }).then(function(){ send.disabled = false; });
    });

    load();
    // keep the wall live: pick up other visitors' messages every 30s while the tab is open
    setInterval(function(){ if(!document.hidden && !send.disabled) load(); }, 30000);
  };
  // start on our own: the page's data-page is "sub", so the site loader may never call PageInit.guestbook
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", window.PageInit.guestbook);
  else window.PageInit.guestbook();
})();
