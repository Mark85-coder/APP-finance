const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== env.ALLOWED_ORIGIN) return json({ error: "Origen no autorizado" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { headers: {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization"
    }});
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ service: "Finanzas Monitor", status: "scaffold", marketData: "not_configured", notifications: "not_configured" });
    }
    // All personal endpoints require a server-side bearer token.
    if (!env.APP_TOKEN || request.headers.get("Authorization") !== `Bearer ${env.APP_TOKEN}`) {
      return json({ error: "No autorizado" }, 401);
    }
    if (url.pathname === "/api/portfolio/snapshots" && request.method === "GET") {
      const owner = "primary";
      const result = await env.DB.prepare(
        "SELECT total_cash, savings, investments, liabilities, captured_at FROM portfolio_snapshots WHERE owner_id = ? ORDER BY captured_at DESC LIMIT 90"
      ).bind(owner).all();
      return json({ data: result.results || [] });
    }
    if (url.pathname === "/api/quotes" && request.method === "GET") {
      const symbol = url.searchParams.get("symbol");
      if (!symbol) return json({ error: "Falta symbol" }, 400);
      const result = await env.DB.prepare(
        "SELECT symbol, market, price, currency, source, quote_time, fetched_at, status FROM quotes WHERE symbol = ? ORDER BY fetched_at DESC LIMIT 1"
      ).bind(symbol).first();
      return json({ data: result || null });
    }
    return json({ error: "Ruta no encontrada" }, 404);
  },
  async scheduled(event, env, ctx) {
    // Intentionally no polling until a licensed provider and its secret are configured.
    // Cron is scaffolded; never invent or label stale prices as real-time.
    ctx.waitUntil(Promise.resolve());
  }
};
