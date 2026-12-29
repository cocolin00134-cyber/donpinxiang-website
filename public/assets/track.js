/* 追蹤與自動下架：LINE 點擊、活動到期隱藏、門市互動事件。內容與 v10 相同，僅由內嵌改為獨立檔案。 */
/* GA4：LINE 點擊事件追蹤（事件名稱 line_click）。以事件委派監聽整頁，不修改、不阻擋任何連結。 */
(function () {
  if (window.__lineClickTracking) return;           // 避免重複安裝
  window.__lineClickTracking = true;

  var LINE_HOST = /^(?:[a-z0-9-]+\.)*(?:line\.me|lin\.ee|line\.naver\.jp)$/i;
  var STORES = [
    { re: /@469wmrul/i, name: "三重店" },
    { re: /@621eyvui/i, name: "基隆店" },
    { re: /@688bncqk/i, name: "板橋店" },
    { re: /~holy7758/i, name: "品牌合作" }
  ];
  var last = { url: "", t: 0 };
  var LINE_URL = "https://line.me/";                 // 傳送到 GA4 的 link_url 一律固定為此值（不含任何 LINE 帳號識別碼）

  function toUrl(a) {
    try { return new URL(a.getAttribute("href"), location.href); } catch (e) { return null; }
  }
  function isLine(u) {
    if (!u) return false;
    if (u.protocol === "line:") return true;
    return (u.protocol === "https:" || u.protocol === "http:") && LINE_HOST.test(u.hostname);
  }
  function storeName(a, u) {
    var h = u.href;
    try { h = decodeURIComponent(h); } catch (e) {}
    for (var i = 0; i < STORES.length; i++) if (STORES[i].re.test(h)) return STORES[i].name;
    if (a.closest && a.closest("#franchise")) return "品牌合作";
    return "其他 LINE 連結";
  }
  function linkText(a) {
    var t = a.textContent || "";
    if (!t.replace(/\s+/g, "")) {
      var im = a.querySelector("img");
      t = (im && im.getAttribute("alt")) || a.getAttribute("aria-label") || a.getAttribute("title") || "";
    }
    return t.replace(/\s+/g, " ").trim().slice(0, 100);
  }
  function handle(e) {
    if (e.__lineTracked) return;                     // 同一個點擊事件只處理一次
    var el = e.target;
    var a = el && el.closest ? el.closest("a[href]") : null;
    if (!a) return;
    var u = toUrl(a);
    if (!isLine(u)) return;
    e.__lineTracked = true;
    var now = Date.now();
    if (last.url === u.href && now - last.t < 500) return;   // 500ms 內同一連結的重複觸發不計
    last = { url: u.href, t: now };
    if (typeof window.gtag !== "function") return;   // GA4 的 gtag 尚未存在就不送（不影響連結開啟）
    var text = linkText(a);
    var where = location.href;
    try {
      window.gtag("event", "line_click", {
        link_url: LINE_URL,
        link_text: text,
        page_location: where,
        store_name: storeName(a, u)
      });
      if (a.closest && a.closest("#franchise")) {        // 只有「加盟與商業合作」區塊（id 為 franchise 的 section）內的 LINE 連結
        window.gtag("event", "franchise_line_click", {
          link_url: LINE_URL,
          link_text: text,
          page_location: where,
          store_name: "加盟合作"
        });
      }
    } catch (err) {}
  }
  document.addEventListener("click", handle, true);
  document.addEventListener("auxclick", function (e) { if (e.button === 1) handle(e); }, true);   // 滑鼠中鍵開新分頁
})();

/* 活動到期自動下架：卡片帶有 data-expire="YYYY-MM-DD"（含當天），以台北時間為準，過期後自動隱藏。 */
(function () {
  function taipeiToday() {
    try { return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" }); }
    catch (e) { var d = new Date(Date.now() + 8 * 3600 * 1000); return d.toISOString().slice(0, 10); }
  }
  try {
    var today = taipeiToday();
    var cards = document.querySelectorAll("[data-expire]");
    for (var i = 0; i < cards.length; i++) {
      if (today > cards[i].getAttribute("data-expire")) cards[i].style.display = "none";
    }
  } catch (e) {}
})();

/* GA4 階段 1：門市互動事件追蹤。與上方 LINE 追蹤各自獨立，不修改、不阻擋任何連結或按鈕。
   事件：store_click、map_click、phone_click、uber_eats_click、foodpanda_click、menu_view、franchise_view
   （line_click、franchise_line_click 由上方腳本負責；page_view 使用 GA4 原生追蹤。） */
(function () {
  if (window.__eventTrackingV10) return;             // 避免重複安裝
  window.__eventTrackingV10 = true;

  var STORE_BY_KEYWORD = [["三重", "三重店"], ["基隆", "基隆店"], ["板橋", "板橋店"]];
  var STORE_BY_PHONE = { "0963571849": "三重店", "0936366397": "基隆店", "0970396273": "板橋店" };
  var LINE_HOST = /^(?:[a-z0-9-]+\.)*(?:line\.me|lin\.ee|line\.naver\.jp)$/i;
  var last = {};

  function send(name, params) {
    if (typeof window.gtag !== "function") return;   // gtag 不存在就不送，不影響頁面功能
    try { window.gtag("event", name, params); } catch (e) {}
  }
  function toUrl(a) {
    try { return new URL(a.getAttribute("href"), location.href); } catch (e) { return null; }
  }
  function nameFromText(t) {
    t = t || "";
    for (var i = 0; i < STORE_BY_KEYWORD.length; i++) if (t.indexOf(STORE_BY_KEYWORD[i][0]) > -1) return STORE_BY_KEYWORD[i][1];
    return "";
  }
  function storeOf(a, u) {
    var card = a.closest(".store"), n = "";
    if (card) { var h = card.querySelector("h3"); n = nameFromText(h && h.textContent); }
    if (!n) { var d = a.closest(".dev"); if (d) { var b = d.querySelector("b"); n = nameFromText(b && b.textContent); } }
    if (!n && u && u.protocol === "tel:") n = STORE_BY_PHONE[u.pathname.replace(/[^0-9]/g, "")] || "";
    return n || "未分類";
  }
  function linkText(a) {
    var t = a.textContent || "";
    if (!t.replace(/\s+/g, "")) t = a.getAttribute("aria-label") || a.getAttribute("title") || "";
    return t.replace(/\s+/g, " ").trim().slice(0, 100);
  }
  function sectionOf(el) {
    var s = el.closest ? el.closest("section[id]") : null;
    return s ? s.id : "other";
  }
  function safeUrl(u) {                                // 只送網址的網域與路徑，不送查詢參數
    return u.origin + u.pathname;
  }
  function typeOf(u) {
    if (u.protocol === "tel:") return "phone";
    if (u.protocol === "line:") return "line";
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    var h = u.hostname.toLowerCase();
    if (LINE_HOST.test(h)) return "line";
    if (/(^|\.)ubereats\.com$/.test(h)) return "uber";
    if (/(^|\.)foodpanda\.com(\.tw)?$/.test(h)) return "panda";
    if (/(^|\.)google\.[a-z.]+$/.test(h) && /^\/maps/.test(u.pathname)) return "map";
    return "";
  }
  function dup(key) {
    var now = Date.now();
    if (last[key] && now - last[key] < 500) return true;   // 500ms 內同一目標重複觸發不計
    last[key] = now;
    return false;
  }

  function onLink(e) {
    if (e.__evTracked) return;                       // 同一個點擊事件只處理一次
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var u = toUrl(a); if (!u) return;
    var type = typeOf(u); if (!type) return;
    e.__evTracked = true;
    if (dup(type + "|" + u.href)) return;
    var store = storeOf(a, u), text = linkText(a), where = location.href, sec = sectionOf(a);
    var base = { link_text: text, page_location: where, store_name: store, section: sec };
    if (type === "phone") send("phone_click", { link_url: "tel:", link_text: text, page_location: where, store_name: store, section: sec });
    else if (type === "map") send("map_click", { link_url: safeUrl(u), link_text: text, page_location: where, store_name: store, section: sec });
    else if (type === "uber") send("uber_eats_click", { link_url: safeUrl(u), link_text: text, page_location: where, store_name: store, section: sec });
    else if (type === "panda") send("foodpanda_click", { link_url: safeUrl(u), link_text: text, page_location: where, store_name: store, section: sec });
    // store_click：線上點餐區「門市卡片」內任一操作按鈕（LINE、Uber Eats、foodpanda、導航、電話），用來統計各門市的整體互動
    if (a.closest(".store") && store !== "未分類") {
      send("store_click", { click_type: type, link_url: type === "phone" ? "tel:" : (type === "line" ? "https://line.me/" : safeUrl(u)), link_text: text, page_location: where, store_name: store, section: sec });
    }
  }
  document.addEventListener("click", onLink, true);
  document.addEventListener("auxclick", function (e) { if (e.button === 1) onLink(e); }, true);

  /* menu_view：切換菜單分類、點開餐點介紹 */
  document.addEventListener("click", function (e) {
    if (e.__menuTracked) return;
    var t = e.target; if (!t || !t.closest) return;
    var btn = t.closest("#cats button[data-c]");
    if (btn) {
      e.__menuTracked = true;
      var c = btn.getAttribute("data-c");
      if (dup("menu|cat|" + c)) return;
      send("menu_view", { view_type: "category", menu_category: c, link_text: c, page_location: location.href, section: "menu" });
      return;
    }
    var it = t.closest("#items .item[data-n]");
    if (it) {
      e.__menuTracked = true;
      var n = it.getAttribute("data-n");
      if (dup("menu|item|" + n)) return;
      send("menu_view", { view_type: "item", item_name: n, link_text: n, page_location: location.href, section: "menu" });
    }
  }, true);

  /* menu_view（區塊）／franchise_view：區塊進入畫面且「可見面積夠大」並停留 1 秒才算一次，每次載入頁面各最多一次。
     可見面積需達區塊的 25%，或達螢幕高度的 30%；停留 1 秒可避免按導覽列捲動時只是路過就被計入。 */
  function watch(id, fire) {
    var el = document.getElementById(id);
    if (!el || !("IntersectionObserver" in window)) return;
    var timer = null, done = false, th = [];
    for (var i = 0; i <= 50; i++) th.push(i / 50);
    var io = new IntersectionObserver(function (es) {
      if (done) return;
      es.forEach(function (en) {
        var big = en.isIntersecting && (en.intersectionRatio >= 0.25 || en.intersectionRect.height >= 0.3 * window.innerHeight);
        if (big) {
          if (!timer) timer = setTimeout(function () { if (!done) { done = true; io.disconnect(); fire(); } }, 1000);
        } else if (timer) { clearTimeout(timer); timer = null; }
      });
    }, { threshold: th });
    io.observe(el);
  }
  watch("menu", function () { send("menu_view", { view_type: "section", page_location: location.href, section: "menu" }); });
  watch("franchise", function () { send("franchise_view", { page_location: location.href, section: "franchise" }); });
})();
