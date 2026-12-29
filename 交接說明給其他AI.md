# 丼品香網站交接說明（給協助修改網站的 AI 或工程師）

網站：https://donpinxiang.com.tw ／ Netlify 專案 imaginative-entremet-73ee36（siteId 773730f3-d074-4f69-b511-2d5196b53f35）
目前正式版本：本資料夾 netlify_ready_v22（Netlify 部署編號 6b31b7c17c8349d293f9bf90）

## 一、最重要的規則：不要用舊版覆蓋
Netlify 每次部署都是「整個網站的快照」。用舊資料夾部署，會把別人改好的內容全部蓋掉。
1. 動手前，先以本資料夾（或 Netlify 上最新的部署）為基礎，不要用更早的版本。
2. 每次修改都存到新資料夾（例如 netlify_ready_v23），不要覆蓋舊版。
3. 部署前，先確認 Netlify 目前的正式部署編號有沒有變。如果不是上面這個，代表別人已經改過，要先取得最新版再改。
4. 部署時必須上傳整個資料夾（含 netlify/、netlify.toml、package.json、public/），不能只上傳 public/，否則 API 會消失。

## 二、資料夾結構
- public/ 網站檔案（發布目錄）。頁面：/（首頁）、news、story、menu、order、media、blog、member、join、investor（投資人專區）、franchise、voucher（企業專屬餐券），各為 資料夾/index.html
- public/assets/ site.css、site.js（資料與共用功能）、nav.js（主選單收合，無追蹤）、track.js（GA4 事件追蹤）、blog.js（部落格）、voucher.js（企業餐券洽詢文字整理，不送出資料）、img/、menu/
- netlify/functions/posts.mts 與 netlify/lib/posts-core.mts：部落格 API（/api/posts）
- API說明.md：API 欄位與範例
- 頁首選單與頁尾在每一頁各有一份，修改時 12 頁要一起改
- 會員集點制度尚未上線：會員頁只是規則預告，上線前不可寫成可累點、查詢或兌換
- 企業專屬餐券（/voucher/）每張面額 NT$200，僅限企業客戶，尚未發行。使用期限、最低訂購量、折扣、付款、交付、適用門市與餐點、找零、退款等條款都未定案，負責人核准前不可寫出。不可和會員點數兌換的 NT$200 優惠券混為一談
- 企業餐券洽詢表單只在瀏覽器內整理文字，沒有收件後端；接上正式收件功能前，不可寫成「已送出」
- 投資人專區不可放營收、獲利、投報率、回本期或募資條件

## 三、不可違反的限制
- GA4 只用 gtag 直連，ID G-TJKXH480MP，每頁一份。不要加第二個 GA4 或 GTM。
- 不要把 LINE 帳號識別碼（@469wmrul、@621eyvui、@688bncqk、~holy7758）送到 GA4，LINE 的 link_url 固定為 https://line.me/。不要送個資到 GA4。
- 不要編造價格、電話、營業資訊、加盟金、回本期、獲利數字。資料不足就問負責人。
- 菜單價格維持隱藏（資料保留在程式裡）。
- 不要在網站提到孩童病情或家庭困境。
- 影片必須留在網站內播放（點封面在站內載入播放器），不要把客人導去別的網站。
- 不要刪除既有功能、菜單、門市資訊、品牌故事、圖片、按鈕與互動，除非負責人明確要求。
- 維持品牌外觀、色彩、版型與手機版。
- 每次修改都要交代：修改內容摘要、需要確認的項目、完整更新檔案、發布前測試清單。

## 四、目前仍缺的資料（請向負責人要，不要自己寫）
- 生日優惠的詳細內容
- 食材來源（目前只確認「米：紅藜麥飯」）
- IG 影片封面圖
- 板橋 foodpanda 連結、各店 Google 地圖與評論連結
- BLOG_API_KEY 尚未在 Netlify 設定，部落格寫入功能目前無法使用

## 五、門市資料（已確認）
三重雙園店 新北市三重區雙園街105號 0963-571-849 11:00–14:00／16:30–02:00 LINE @469wmrul
基隆新豐店 基隆市中正區新豐街283號 0936-366-397 11:00–21:00 LINE @621eyvui
板橋新埔店 新北市板橋區莊敬路210號 0970-396-273 11:00–21:00 LINE @688bncqk

## 六、設計 Token（視覺改版第一階段，public/assets/site.css 最上方 :root）
- 品牌色：--color-ivory #F5F0E7（背景）、--color-brown #4A3028（文字）、--color-red #9A4437（主色／按鈕／連結）、--color-brown-soft #756058（次要文字）、--color-gold #B18C5A（霧金，目前只定義、尚未使用；對比度僅 2.7:1，只能用於裝飾，不可用於文字）
- 字體：--font-serif（Noto Serif TC，h1～h3）、--font-sans（Noto Sans TC，內文）、--font-latin（Cormorant Garamond，英文小標）。字體由每頁 <head> 的 Google Fonts 連結載入，失敗時退回系統字體。
- 語意變數沿用原名稱：--bg、--ink、--accent、--mute、--card、--line。要改顏色請改 token，不要在樣式裡寫死色碼。
- 深色模式（prefers-color-scheme: dark）維持原有色票，尚未依 Figma 調整。
- 間距、圓角、按鈕尺寸、卡片樣式尚未改動，等負責人確認 PNG 設計稿後再做。

## 七、首頁視覺改版（Figma 首頁提案 A，已套用）
- 首頁最上方依設計稿新增：主視覺（「一碗好食，日常美好。」＋圓形餐點照片，使用既有菜單照片 assets/menu/m-817a4ba45b.jpg）、深咖啡色帶、三張卡片、深色合作區。原有輪播、點餐按鈕、事實列、門市、最新消息、認識丼品香、企業餐券、會員區塊全部保留在下方。
- 主要按鈕（.btn、底部點餐列、門市「線上點餐」）改為深咖啡實心膠囊（--btn-bg）；深色模式改用紅色。頁首底色 --color-paper #FFFCF6、頁尾 --color-footer #25211E。
- 頁首維持 Logo 圖加品牌名稱（負責人決定不改成純文字字標）。
- 設計稿的間距、圓角、字級是從低解析截圖估算，尚待 2 倍 PNG 或 Figma 讀取確認。
