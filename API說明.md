# 丼品香 部落格 API 說明

網址：`https://donpinxiang.com.tw/api/posts`

寫入（新增、修改、刪除）需要金鑰。讀取（GET）不需要金鑰，只會回傳已發布的文章。

## 認證

在 HTTP 標頭帶上：

    Authorization: Bearer 你的金鑰

金鑰存放在 Netlify 的環境變數 `BLOG_API_KEY`。請勿放在網頁、公開的程式碼或社群貼文裡。金鑰外洩時，到 Netlify 換一組新的並重新部署，舊的就失效。

## 新增或更新文章：POST /api/posts

    curl -X POST https://donpinxiang.com.tw/api/posts \
      -H "Authorization: Bearer 你的金鑰" \
      -H "Content-Type: application/json" \
      -d '{
        "title": "板橋新埔店開幕茶會花絮",
        "body": "第一段文字\n\n第二段文字",
        "summary": "列表上顯示的簡短介紹（選填）",
        "cover": "https://example.com/cover.jpg",
        "tags": ["板橋", "開幕"],
        "videos": ["https://youtu.be/17vy8U8pJSU"],
        "slug": "banqiao-opening",
        "status": "published",
        "date": "2026-12-27T20:00:00+08:00"
      }'

| 欄位 | 必填 | 說明 |
|---|---|---|
| title | 是 | 標題，最長 120 字 |
| body | 是 | 內文純文字，最長 20000 字。空一行代表新段落。不支援 HTML，會原樣顯示 |
| summary | 否 | 列表摘要，最長 200 字 |
| cover | 否 | 封面圖，必須是 https 網址 |
| tags | 否 | 文字陣列，最多 8 個，每個最長 20 字 |
| videos | 否 | 最多 4 支，只接受 YouTube、Instagram、Facebook 的 https 網址，會在文章裡直接播放 |
| slug | 否 | 文章代號，只能用英文小寫、數字、連字號。沒填會自動產生。相同 slug 會更新原文章 |
| status | 否 | `published`（預設）或 `draft`（草稿，網站不顯示） |
| date | 否 | 發布時間，ISO 8601 格式，沒填用現在時間。更新舊文章時沒填會保留原本時間 |

成功回應：`201`（新增）或 `200`（更新）

    {"ok": true, "created": true, "slug": "banqiao-opening", "url": "/blog/?p=banqiao-opening", "status": "published"}

## 讀取

- `GET /api/posts`：文章列表（最新在前，最多 100 篇，不含內文）
- `GET /api/posts/{slug}`：單篇文章（含內文）

## 刪除：DELETE /api/posts/{slug}

    curl -X DELETE https://donpinxiang.com.tw/api/posts/banqiao-opening \
      -H "Authorization: Bearer 你的金鑰"

## 錯誤代碼

| 代碼 | 意思 |
|---|---|
| 400 | 欄位格式錯誤，回應裡的 error 會說明 |
| 401 | 沒帶金鑰或金鑰錯誤 |
| 404 | 找不到文章 |
| 413 | 內容過大 |
| 429 | 呼叫太頻繁，每分鐘最多 60 次 |
| 503 | 伺服器尚未設定 BLOG_API_KEY |

## 限制與注意事項

- 圖片與影片不能直接上傳，要先放在可公開存取的 https 網址（封面圖用網址）。影片只接受上述三個平台的連結，內嵌播放是否成功取決於影片擁有者是否允許嵌入。
- 目前不支援 TikTok、抖音、Threads 的影片內嵌。
- 文章頁面是在瀏覽器載入後才顯示內容，Google 對這類頁面的收錄速度可能較慢。
- 可搭配 Make、Zapier、n8n 等自動化工具，在你發布到其他平台時，同步呼叫這個 API 把文章放到官網。
