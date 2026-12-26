const corsHeaders = (origin) => ({
  ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Vary": "Origin"
});

const json = (data, status = 200, origin = null) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    ...corsHeaders(origin)
  }
});

async function databaseStatus(env) {
  const result = await env.DB.prepare(
    "SELECT COUNT(*) AS table_count FROM sqlite_master WHERE type = 'table' AND name IN ('assets','quotes','portfolio_snapshots','alert_rules','notification_subscriptions','notification_log')"
  ).first();
  return Number(result?.table_count) === 6 ? "connected" : "check_required";
}

export default {
  async fetch(request, env) {
    const requestOrigin = request.headers.get("Origin");
    const allowedOrigin = env.ALLOWED_ORIGIN;
    if (requestOrigin && requestOrigin !== allowedOrigin) {
      return json({ error: "Origen no autorizado" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(allowedOrigin) });
    }

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      try {
        const database = await databaseStatus(env);
        return json({
          service: "Finanzas Monitor",
          status: "scaffold",
          database,
          marketData: "not_configured",
          notifications: "not_configured"
        }, database === "connected" ? 200 : 503, allowedOrigin);
      } catch {
        return json({
          service: "Finanzas Monitor",
          status: "scaffold",
          database: "unavailable",
          marketData: "not_configured",
          notifications: "not_configured"
        }, 503, allowedOrigin);
      }
    }

    // Private endpoints require a high-entropy secret configured in Worker Secrets.
    if (!env.APP_TOKEN || request.headers.get("Authorization") !== `Bearer ${env.APP_TOKEN}`) {
      return json({ error: "No autorizado" }, 401, allowedOrigin);
    }

    if (url.pathname === "/api/session/check" && request.method === "GET") {
      try {
        return json({
          authenticated: true,
          database: await databaseStatus(env)
        }, 200, allowedOrigin);
      } catch {
        return json({ authenticated: true, database: "unavailable" }, 503, allowedOrigin);
      }
    }

    if (url.pathname === "/api/portfolio/snapshots" && request.method === "GET") {
      const result = await env.DB.prepare(
        "SELECT total_cash, savings, investments, liabilities, captured_at FROM portfolio_snapshots WHERE owner_id = ? ORDER BY captured_at DESC LIMIT 90"
      ).bind("primary").all();
      return json({ data: result.results || [] }, 200, allowedOrigin);
    }

    if (url.pathname === "/api/quotes" && request.method === "GET") {
      const symbol = url.searchParams.get("symbol");
      if (!symbol || symbol.length > 32) return json({ error: "Símbolo inválido" }, 400, allowedOrigin);
      const result = await env.DB.prepare(
        "SELECT symbol, market, price, currency, source, quote_time, fetched_at, status FROM quotes WHERE symbol = ? ORDER BY fetched_at DESC LIMIT 1"
      ).bind(symbol).first();
      return json({ data: result || null }, 200, allowedOrigin);
    }

    return json({ error: "Ruta no encontrada" }, 404, allowedOrigin);
  },

  async scheduled(event, env, ctx) {
    // No polling until a licensed market-data provider and its secret are configured.
    ctx.waitUntil(Promise.resolve());
  }
};
