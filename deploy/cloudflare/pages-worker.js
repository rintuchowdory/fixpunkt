// Cloudflare Pages advanced-mode worker: static assets plus an SPA fallback and
// a JSON 404 for the API namespace that this static deployment does not serve.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "not_found", detail: "static deployment: the JSON API runs on the application server" }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== "GET" || url.pathname.includes(".")) {
      return response;
    }

    const shell = await env.ASSETS.fetch(new URL("/index.html", url));
    return new Response(shell.body, {
      status: 200,
      headers: { ...Object.fromEntries(shell.headers), "content-type": "text/html; charset=utf-8" },
    });
  },
};
