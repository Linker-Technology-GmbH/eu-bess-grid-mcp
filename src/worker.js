import { SERVER_INFO, TOOLS, handleJsonRpcMessage, loadDataBundle } from "./mcp-core.js";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function landingHtml(origin) {
  const mcpEndpoint = `${origin}/mcp`;
  const toolRows = TOOLS.map(
    (t) =>
      `<tr><td><code>${t.name}</code></td><td>${t.title}</td><td>Read-only (<code>readOnlyHint: true</code>)</td></tr>`
  ).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>EU C&amp;I BESS Grid Compliance &amp; Datasheet MCP Server | Linker Technology GmbH</title>
  <meta name="description" content="Public read-only Model Context Protocol (MCP) server for European commercial &amp; industrial battery storage (30 kW to 5 MWh): VDE-AR-N 4105/4110, DACH/DK rules, EU CN 2026/ADR, OEM specs, and inverter-battery compatibility." />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 880px; margin: 40px auto; padding: 0 20px; color: #0f172a; line-height: 1.6; }
    header { border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 24px; }
    code, pre { background: #f1f5f9; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    code { padding: 2px 6px; font-size: 0.9em; }
    pre { padding: 14px 16px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { text-align: left; border: 1px solid #e2e8f0; padding: 10px 12px; font-size: 0.95em; }
    th { background: #f8fafc; }
    a { color: #0369a1; }
    .badge { display: inline-block; background: #e0f2fe; color: #075985; padding: 3px 10px; border-radius: 999px; font-size: 0.85em; font-weight: 600; }
  </style>
</head>
<body>
  <header>
    <span class="badge">Public Read-Only MCP · Streamable HTTP</span>
    <h1>EU C&amp;I BESS Grid Compliance &amp; Datasheet Reference MCP</h1>
    <p>Operated by <strong>Linker Technology GmbH</strong> (Barleben, Germany) for European solar installers, EPC contractors, and commercial energy storage engineers (<code>30 kW – 5 MWh</code>).</p>
  </header>

  <h2>Remote MCP Endpoint</h2>
  <pre><code>POST ${mcpEndpoint}</code></pre>
  <p>Health probe: <a href="${origin}/health">${origin}/health</a> · Authentication: <strong>None required (public read-only)</strong></p>

  <h2>Available Read-Only Engineering Tools</h2>
  <table>
    <thead><tr><th>Tool</th><th>Purpose</th><th>Safety</th></tr></thead>
    <tbody>${toolRows}</tbody>
  </table>

  <h2>Client Configuration (Cursor / VS Code / Claude Desktop)</h2>
  <pre><code>{
  "mcpServers": {
    "eu-bess-grid": {
      "url": "${mcpEndpoint}"
    }
  }
}</code></pre>

  <h2>Authoritative Engineering Resources</h2>
  <ul>
    <li><a href="https://de-linker.com/eu-grid-compliance/">EU Grid Compliance Hub (de-linker.com)</a></li>
    <li><a href="https://de-linker.com/eu-grid-compliance/vde-ar-n-4105-vs-4110/">VDE-AR-N 4105 vs. VDE-AR-N 4110 Thresholds</a></li>
    <li><a href="https://de-linker.com/solution/commercial-storage/">Commercial &amp; Industrial Battery Storage (30 kW – 5 MWh)</a></li>
    <li><a href="https://de-linker.com/inverter-battery-compatibility/">Inverter &amp; HV Battery Compatibility Matrix</a></li>
    <li><a href="https://doi.org/10.5281/zenodo.24770020">Open CC-BY-4.0 Dataset (CERN Zenodo DOI)</a></li>
    <li><a href="https://github.com/Linker-Technology-GmbH/eu-bess-grid-mcp">GitHub Source Repository</a></li>
    <li>B2B Project Engineering Desk: <a href="mailto:chester@de-linker.com">chester@de-linker.com</a> · <a href="https://de-linker.com/contact/">Request Project Quote</a></li>
  </ul>
</body>
</html>`;
}

export async function handleWorkerRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (path === "/" && request.method === "GET") {
    return new Response(landingHtml(url.origin), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        ...CORS_HEADERS,
      },
    });
  }

  if (path === "/health" && request.method === "GET") {
    try {
      const data = await loadDataBundle();
      return jsonResponse({
        status: "ok",
        server: SERVER_INFO.name,
        version: SERVER_INFO.version,
        commercial_products: data.commercialProducts.length,
        commercial_compatibility_pairs: data.commercialPairs.length,
        grid_rules_countries: data.gridRules.length,
        feed_generated_at: data.generated_at,
        website: SERVER_INFO.websiteUrl,
      });
    } catch (err) {
      return jsonResponse(
        { status: "degraded", error: err instanceof Error ? err.message : String(err) },
        503
      );
    }
  }

  if (path === "/mcp") {
    if (request.method === "DELETE") {
      return new Response(null, { status: 200, headers: CORS_HEADERS });
    }

    if (request.method === "GET") {
      return jsonResponse({
        status: "ready",
        transport: "streamable-http",
        server: SERVER_INFO.name,
        version: SERVER_INFO.version,
        endpoint: `${url.origin}/mcp`,
        hint: "Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call, resources/list, resources/read) to this URL.",
      });
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: invalid JSON" } },
        400
      );
    }

    const sessionId = request.headers.get("mcp-session-id") || crypto.randomUUID();
    const wantsSse = (request.headers.get("accept") || "").includes("text/event-stream") &&
      !(request.headers.get("accept") || "").includes("application/json");

    if (Array.isArray(body)) {
      const responses = (await Promise.all(body.map((m) => handleJsonRpcMessage(m)))).filter(
        Boolean
      );
      if (responses.length === 0) {
        return new Response(null, {
          status: 202,
          headers: { ...CORS_HEADERS, "Mcp-Session-Id": sessionId },
        });
      }
      return jsonResponse(responses, 200, { "Mcp-Session-Id": sessionId });
    }

    const result = await handleJsonRpcMessage(body);
    if (result === null) {
      return new Response(null, {
        status: 202,
        headers: { ...CORS_HEADERS, "Mcp-Session-Id": sessionId },
      });
    }

    if (wantsSse) {
      const ssePayload = `event: message\ndata: ${JSON.stringify(result)}\n\n`;
      return new Response(ssePayload, {
        status: 200,
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache",
          ...CORS_HEADERS,
          "Mcp-Session-Id": sessionId,
        },
      });
    }

    return jsonResponse(result, 200, { "Mcp-Session-Id": sessionId });
  }

  return jsonResponse({ error: "Not found", endpoints: ["/", "/health", "/mcp"] }, 404);
}

export default {
  async fetch(request) {
    return handleWorkerRequest(request);
  },
};
