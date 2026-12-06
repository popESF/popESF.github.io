/* Shrinks the "Sign my Guestbook" button and docks it on the left, directly under the PSP.
   It measures the PSP, so it follows it whether the PSP is fixed, absolute or in the page flow. */
(function(){
  var btn = document.querySelector(".gb-cta"), psp = document.querySelector(".psp");
  if(!btn || !psp) return;

  var st = document.createElement("style");
  st.textContent =
    ".gb-cta.gb-mini{position:absolute;z-index:5;margin:0!important;width:auto!important;max-width:none!important;" +
    "padding:5px 9px!important;transform:none!important;font-size:15px!important;line-height:1!important;" +
    "display:inline-flex!important;flex-direction:column;align-items:center;gap:2px;text-align:center}" +
    ".gb-cta.gb-mini.fx{position:fixed}" +
    ".gb-cta.gb-mini .gb-main{font-size:15px!important;letter-spacing:0!important}" +
    ".gb-cta.gb-mini .gb-sub{display:none!important}" +
    ".gb-cta.gb-mini .gb-burst{transform:scale(.55)!important;transform-origin:top right;top:-8px!important;right:-10px!important;left:auto!important}";
  document.head.appendChild(st);

  var fixed = getComputedStyle(psp).position === "fixed";
  document.body.appendChild(btn);              // out of the layout flow, so the page doesn't leave a gap
  btn.classList.add("gb-mini");
  if(fixed) btn.classList.add("fx");

  function place(){
    var r = psp.getBoundingClientRect(), w = btn.offsetWidth;
    var x = r.left + (r.width - w) / 2;        // centred under the PSP
    var y = r.bottom + 8;
    btn.style.left = Math.max(6, x + (fixed ? 0 : window.scrollX)) + "px";
    btn.style.top  = (y + (fixed ? 0 : window.scrollY)) + "px";
  }
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  var img = psp.querySelector("img"); if(img) img.addEventListener("load", place);
  if(window.ResizeObserver) new ResizeObserver(place).observe(psp);
  setTimeout(place, 500); setTimeout(place, 1500);   // after the boot screen / fonts settle
})();
