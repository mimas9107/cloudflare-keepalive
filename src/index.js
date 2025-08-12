/**
 * Welcome to Cloudflare Workers! This is your first worker.
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 * Learn more at https://developers.cloudflare.com/workers/
 */
/* ** default npm wrangler cli tool 產生的範例程式: 
export default {
	async fetch(request, env, ctx) {
		return new Response('Hello World!');
	},
};
** */
/* 第一版
export default {
  async fetch(request, env, ctx) {
    // 允許 HEAD 與 GET
    if (request.method === "HEAD" || request.method === "GET") {
      return new Response("OK", {
        status: 200,
        headers: {
          "Content-Type": "text/plain",
          "Cache-Control": "no-store"
        }
      });
    }

    // 其他 HTTP 方法回傳 405
    return new Response("Method Not Allowed", { status: 405 });
  }
};
*/

export default {
  async fetch(request, env) {
    const TARGET_URL = (env.TARGET_URL || "").trim();

    // 只支援 GET，其他方法直接拒絕
    if (request.method === "HEAD" || request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    // 無 TARGET_URL，安全跳過
    if (!TARGET_URL) {
      console.warn("[KeepAlive] TARGET_URL is not configured — skipping action.");
      return new Response(JSON.stringify({
        ok: true,
        skipped: true,
        reason: "REASON: TARGET_URL not configured or empty"
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    // 防止無限自我呼叫
    if (request.headers.get("x-self-call")) {
      console.log("[KeepAlive] Received self-call, exiting early.");
      return new Response("self-call acknowledged", { status: 200 });
    }

    try {
      // 發送 fetch 請求到目標 URL，帶 x-self-call header 標記自我呼叫
      const resp = await fetch(TARGET_URL, {
        method: "GET",
        headers: { "x-self-call": "1" }
      });

      // 讀取回應文字（最多 200 字）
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


