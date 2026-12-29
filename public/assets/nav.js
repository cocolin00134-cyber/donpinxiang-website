/* 主選單增強：手機版收合、點外面或按 Esc 關閉。
   本檔載入失敗或瀏覽器停用 JavaScript 時，選單以原生 <details> 運作，所有連結仍可使用。
   不送出任何追蹤事件。 */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var wide = window.matchMedia("(min-width:1000px)");

  function groups() { return document.querySelectorAll(".gnav details"); }
  function closeGroups(except) {
    var g = groups();
    for (var i = 0; i < g.length; i++) if (g[i] !== except) g[i].open = false;
  }
  function setMenu(open) {
    var nav = document.getElementById("gnav"), btn = document.getElementById("navbtn");
    if (!nav || !btn) return;
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.querySelector("span").textContent = open ? "關閉" : "選單";
    if (!wide.matches) { var g = groups(); for (var i = 0; i < g.length; i++) g[i].open = open; }
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#navbtn")) {
      setMenu(!document.getElementById("gnav").classList.contains("open"));
      return;
    }
    if (wide.matches) { closeGroups(t.closest(".gnav details")); return; }
    if (!t.closest("header")) setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (wide.matches) {
      var o = document.querySelector(".gnav details[open]");
      if (o) { var had = o.contains(document.activeElement); o.open = false; if (had) o.querySelector("summary").focus(); }
    } else if (document.getElementById("gnav").classList.contains("open")) {
      setMenu(false);
      document.getElementById("navbtn").focus();
    }
  });

  /* 桌機版：鍵盤焦點離開下拉選單時收合 */
  document.addEventListener("focusin", function (e) {
    if (wide.matches && e.target.closest) closeGroups(e.target.closest(".gnav details"));
  });

  function reset() { closeGroups(null); setMenu(false); }
  if (wide.addEventListener) wide.addEventListener("change", reset);
})();
