/* 企業餐券洽詢：在瀏覽器內整理洽詢文字並複製。
   不送出、不儲存任何資料，也不把填寫內容寫入網址或 GA4。
   本檔未載入時表單維持隱藏，頁面改顯示洽詢資訊清單與 LINE 連結。 */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  var form = $("inqForm"), out = $("inqOut"), text = $("inqText"), msg = $("inqMsg");
  if (!form || !out || !text) return;
  form.hidden = false;
  $("inqPlain").hidden = true;

  function val(k) { return $("q-" + k).value.trim(); }
  /* 全形數字轉半形 */
  function digits(s) { return s.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[,，\s]/g, ""); }
  function fail(k, m) {
    $("e-" + k).textContent = m;
    if (m) $("q-" + k).setAttribute("aria-invalid", "true"); else $("q-" + k).removeAttribute("aria-invalid");
    return !m;
  }

  var RULES = {
    company: function () { return val("company") ? "" : "請填寫公司名稱。"; },
    tax: function () { var v = digits(val("tax")); return !v || /^\d{8}$/.test(v) ? "" : "統一編號應為 8 位數字，也可以留空。"; },
    person: function () { return val("person") ? "" : "請填寫聯絡人。"; },
    phone: function () {
      var v = val("phone");
      if (!v) return val("email") ? "" : "請填寫電話或 Email，至少一項。";
      return digits(v).replace(/\D/g, "").length >= 8 ? "" : "請確認電話號碼是否完整。";
    },
    email: function () { var v = val("email"); return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "請確認 Email 格式。"; },
    qty: function () { return /^[1-9]\d*$/.test(digits(val("qty"))) ? "" : "請填寫大於 0 的整數。"; },
    use: function () { return val("use") ? "" : "請選擇預計用途。"; },
    corp: function () { return $("q-corp").checked ? "" : "企業餐券僅限企業客戶洽詢，請確認後勾選。"; }
  };

  function make() {
    var first = null;
    for (var k in RULES) if (!fail(k, RULES[k]()) && !first) first = k;
    if (first) {
      out.hidden = true;
      msg.textContent = "還有欄位需要確認，請依提示修改。";
      $("q-" + first).focus();
      return;
    }
    text.value = [
      "【丼品香企業餐券洽詢】",
      "公司名稱：" + val("company"),
      "統一編號：" + (digits(val("tax")) || "未提供"),
      "聯絡人：" + val("person"),
      "聯絡電話：" + (val("phone") || "未提供"),
      "Email：" + (val("email") || "未提供"),
      "預計數量：" + digits(val("qty")) + " 張（每張面額 NT$200）",
      "預計用途：" + val("use"),
      "備註：" + (val("note") || "無"),
      "以上為企業洽詢，條款與報價以正式訂購文件為準。"
    ].join("\n");
    msg.textContent = "";
    out.hidden = false;
    $("inqOutH").focus();
  }

  function copied(ok) {
    msg.textContent = ok ? "已複製，但尚未送出。請開啟下方的品牌合作 LINE，貼上後傳送。"
      : "無法自動複製。文字已選取，請手動複製後貼到 LINE 傳送。";
  }
  function legacy() {
    text.focus(); text.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    copied(ok);
  }

  $("inqMake").addEventListener("click", make);
  $("inqCopy").addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text.value).then(function () { copied(true); }, legacy);
    else legacy();
  });
  /* 絕不以網址參數送出表單，避免個資進入網址與流量統計 */
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  function changed(e) {
    var k = (e.target.id || "").slice(2);
    if (RULES[k] && $("e-" + k).textContent) fail(k, RULES[k]());
    if (k === "email" && $("e-phone").textContent) fail("phone", RULES.phone());
    if (!out.hidden) { out.hidden = true; msg.textContent = "內容已修改，請重新整理洽詢內容。"; }
  }
  form.addEventListener("input", changed);
  form.addEventListener("change", changed);
})();
