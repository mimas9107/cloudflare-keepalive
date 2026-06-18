---
name:          "README.md"
description:   "專案說明文件"
created_date:  "2026/06/18 10:00:00"
modified_date: "2026/06/18 10:00:00"
project_version: "1.0.0"
document_version: "1.0.0"
agent_sign: ['mimas9107', 'gemini cli/gemini-2.0-flash-exp']
---

# Cloudflare Worker KeepAlive

本專案為一個 Cloudflare Worker 範例，用於定時「Ping」指定的目標 URL，確保目標服務維持活躍。  
功能與先前在 Vercel 上部署的 `ping.js` 類似，並支援以下功能：

- 讀取環境變數 `TARGET_URL` 作為目標網址
- 若未設定或為空，會安全跳過該次呼叫，不造成錯誤
- 防止無限自我呼叫（使用自訂 header `x-self-call` 來判斷）
- 以 GET 方法呼叫目標 URL，並加上標示自我呼叫的 header
- 回傳 JSON 格式結果，包含狀態碼與回應文字預覽
- 同時支援 GET與 HEAD方法，其他 HTTP 方法會被拒絕，以利 UptimeRobot服務使用。

# 核心構思:
## *讓免費版的 UptimeRobot定時用 HEAD去戳 cloudflare的 api, api再去 requests戳 <我的網站>*

---

## 使用說明

### 1. 設定環境變數

在 `wrangler.toml` 或 `wrangler.jsonc` 加入：

wrangler.toml:
```toml
[vars]
TARGET_URL = "https://your.target.url/"
```

wrangler.jsonc:
```json
"vars": {"TARGET_URL":"https://your.target.url/"}
```

### 2. Worker 程式碼範例 (src/index.js)

```javascript
export default {
  async fetch(request, env) {
    const TARGET_URL = (env.TARGET_URL || "").trim();

    if (request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (!TARGET_URL) {
      console.warn("[KeepAlive] TARGET_URL is not configured — skipping action.");
      return new Response(JSON.stringify({
        ok: true,
        skipped: true,
        reason: "TARGET_URL not configured or empty"
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (request.headers.get("x-self-call")) {
      console.log("[KeepAlive] Received self-call, exiting early.");
      return new Response("self-call acknowledged", { status: 200 });
    }

    try {
      const resp = await fetch(TARGET_URL, {
        method: "GET",
        headers: { "x-self-call": "1" }
      });

      const text = await resp.text().catch(() => "");

      console.log(`[KeepAlive] pinged ${TARGET_URL} => ${resp.status}`);

      return new Response(JSON.stringify({
        ok: true,
        skipped: false,
        status: resp.status,
        preview: text.slice(0, 200)
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    } catch (e) {
      console.error("[KeepAlive] Error while fetching TARGET_URL:", e);
      return new Response(JSON.stringify({
        ok: false,
        skipped: false,
        error: String(e)
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
}

```

### 3. 部署指令

#### * 這只是方便在本地端開發使用: *
```bash

npx wrangler deploy --env-file .env
```

佈署完或是佈署前先下此指令把環境變數上傳, 
例如這邊是 TARGET_URL=****************************這邊貼上要上傳的環境變數,
```bash
X:\Project\cloudflare-keepalive>wrangler secret put TARGET_URL

 ⛅️ wrangler 4.28.1
───────────────────
√ Enter a secret value: ... ***************************************  
🌀 Creating the secret for the Worker "cloudflare-keepalive"
✨ Success! Uploaded secret TARGET_URL
```

### 4. 使用
將 Cloudflare Worker 的部署 URL 設定為 UptimeRobot 或其他監控服務的目標 URL，Worker 會自動定期對 TARGET_URL 進行 Ping。