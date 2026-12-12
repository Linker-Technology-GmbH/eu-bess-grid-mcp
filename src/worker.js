import {
  SERVER_INFO,
  TOOLS,
  executeTool,
  handleJsonRpcMessage,
  loadDataBundle,
  queryCompatibilityRest,
} from "./mcp-core.js";
import { buildOpenApiSpec } from "./openapi.js";
import { verificationResources } from "./verification-directory.js";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
};

const VALID_COUNTRIES = new Set(["DE", "AT", "CH", "DK", "ALL"]);
const VALID_TOPICS = new Set([
  "all",
  "vde_4105_vs_4110",
  "zerez_nelev",
  "enwg_14a",
  "metering_44a",
  "znas_30kva",
]);
const VALID_LANGS = new Set(["en", "de"]);
const VALID_EQ_CLASSES = new Set([
  "all",
  "inverter",
  "battery_rack",
  "all_in_one_cabinet",
  "control_unit",
  "switchgear",
  "ems_accessory",
]);
const VALID_BRANDS = new Set(["GoodWe", "SAJ", "Pylontech", "Chint"]);
const VALID_DEVICE_CLASSES = new Set([
  "inverters",
  "battery-systems",
  "all-in-one-systems",
  "ems-monitoring",
  "accessories",
]);

const ENDPOINTS_LIST = [
  "/",
  "/docs",
  "/health",
  "/openapi.json",
  "/mcp",
  "/v1/grid-standards",
  "/v1/customs-adr",
  "/v1/ci-bess-products",
  "/v1/compatibility",
];

function jsonResponse(body, status = 200, extraHeaders = {}, isHead = false) {
  return new Response(isHead ? null : JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function htmlResponse(html, status = 200, isHead = false) {
  return new Response(isHead ? null : html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      ...CORS_HEADERS,
    },
  });
}

const verificationFooter = `<footer><nav aria-label="Engineering directories"><a href="/european-b2b-registries-and-verification-directory.html">European Verification Directory (232 Records)</a> · <a href="https://de-linker.com/sitemap/" rel="noopener">Full English Site Directory</a> · <a href="https://de-linker.com/de/seitenverzeichnis/" rel="noopener">Deutsches Seitenverzeichnis</a> · <a href="/feed.xml">Atom Feed</a></nav></footer>`;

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
  <title>EU C&amp;I BESS Grid Compliance &amp; Datasheet MCP + REST API | Linker Technology GmbH</title>
  <meta name="description" content="Public read-only MCP server and OpenAPI 3.1.0 REST API for European commercial &amp; industrial battery storage (30 kW to 5 MWh): VDE-AR-N 4105/4110, DACH/DK rules, EU CN 2026/ADR, OEM specs, and inverter-battery compatibility." />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 920px; margin: 40px auto; padding: 0 20px; color: #0f172a; line-height: 1.6; }
    header { border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 24px; }
    code, pre { background: #f1f5f9; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    code { padding: 2px 6px; font-size: 0.9em; }
    pre { padding: 14px 16px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { text-align: left; border: 1px solid #e2e8f0; padding: 10px 12px; font-size: 0.94em; }
    th { background: #f8fafc; }
    a { color: #0369a1; }
    .badge { display: inline-block; background: #e0f2fe; color: #075985; padding: 3px 10px; border-radius: 999px; font-size: 0.85em; font-weight: 600; margin-right: 6px; }
  </style>
</head>
<body>
  <header>
    <span class="badge">Public Read-Only MCP · Streamable HTTP</span>
    <span class="badge">OpenAPI 3.1.0 REST · CORS *</span>
    <h1>EU C&amp;I BESS Grid Compliance &amp; Datasheet Reference API &amp; MCP</h1>
    <p>Operated by <strong>Linker Technology GmbH</strong> (Barleben, Germany) for European solar installers, EPC contractors, and commercial energy storage engineers (<code>30 kW - 5 MWh</code>). Authentication: <strong>None required</strong>.</p>
  </header>

  <h2>1. Endpoints Overview</h2>
  <ul>
    <li><strong>Remote MCP Endpoint:</strong> <code>POST ${mcpEndpoint}</code></li>
    <li><strong>OpenAPI 3.1.0 Specification:</strong> <a href="${origin}/openapi.json">${origin}/openapi.json</a></li>
    <li><strong>REST API Reference Docs:</strong> <a href="${origin}/docs">${origin}/docs</a></li>
    <li><strong>Health Probe:</strong> <a href="${origin}/health">${origin}/health</a></li>
  </ul>

  <h2>2. Read-Only REST GET Endpoints (CORS Enabled)</h2>
  <table>
    <thead><tr><th>Endpoint</th><th>Purpose</th><th>Example</th></tr></thead>
    <tbody>
      <tr><td><code>GET /v1/grid-standards</code></td><td>VDE-AR-N 4105 vs 4110 &amp; DE/AT/CH/DK rules</td><td><a href="${origin}/v1/grid-standards?country=DE">/v1/grid-standards?country=DE</a></td></tr>
      <tr><td><code>GET /v1/customs-adr</code></td><td>EU CN 2026 HS codes &amp; ADR UN 3480/3481 classes</td><td><a href="${origin}/v1/customs-adr">/v1/customs-adr</a></td></tr>
      <tr><td><code>GET /v1/ci-bess-products</code></td><td>36 commercial 30 kW-5 MWh OEM SKUs &amp; PDFs</td><td><a href="${origin}/v1/ci-bess-products?brand=GoodWe&amp;limit=5">/v1/ci-bess-products?brand=GoodWe</a></td></tr>
      <tr><td><code>GET /v1/compatibility</code></td><td>Two-way commercial compatibility &amp; meter/STS rules</td><td><a href="${origin}/v1/compatibility?inverter_query=GW50K-ET-10">/v1/compatibility?inverter_query=GW50K-ET-10</a></td></tr>
    </tbody>
  </table>

  <h2>3. Available Read-Only MCP Tools</h2>
  <table>
    <thead><tr><th>Tool</th><th>Purpose</th><th>Safety</th></tr></thead>
    <tbody>${toolRows}</tbody>
  </table>

  <h2>4. Client Quick Start (Remote HTTP / <code>npx</code> / <code>uvx</code>)</h2>
  <pre><code>{
  "mcpServers": {
    "eu-bess-grid": {
      "url": "${mcpEndpoint}"
    }
  }
}</code></pre>
  <pre><code># Local stdio via Node.js (npx) or Python (uvx):
npx -y @linker-technology/eu-bess-grid-mcp
uvx eu-bess-grid-mcp</code></pre>

  <h2>5. Authoritative Engineering Resources</h2>
  <ul>
    <li><a href="https://de-linker.com/eu-grid-compliance/">EU Grid Compliance Hub (de-linker.com)</a></li>
    <li><a href="https://de-linker.com/eu-grid-compliance/vde-ar-n-4105-vs-4110/">VDE-AR-N 4105 vs. VDE-AR-N 4110 Thresholds</a></li>
    <li><a href="https://de-linker.com/solution/commercial-storage/">Commercial &amp; Industrial Battery Storage (30 kW - 5 MWh)</a></li>
    <li><a href="https://de-linker.com/inverter-battery-compatibility/">Inverter &amp; HV Battery Compatibility Matrix</a></li>
    <li><a href="https://doi.org/10.5281/zenodo.24770020">Open CC-BY-4.0 Dataset (CERN Zenodo DOI)</a></li>
    <li><a href="https://github.com/Linker-Technology-GmbH/eu-bess-grid-mcp">GitHub Source Repository</a></li>
    <li>B2B Project Engineering Desk: <a href="mailto:chester@de-linker.com">chester@de-linker.com</a> · <a href="https://de-linker.com/contact/">Request Written Quote</a></li>
  </ul>
${verificationFooter}
</body>
</html>`;
}

function docsHtml(origin) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>REST &amp; OpenAPI 3.1.0 Documentation - EU C&amp;I BESS Reference API</title>
  <meta name="description" content="Human-readable REST API documentation and OpenAPI 3.1.0 contract for Linker Technology GmbH European C&amp;I BESS grid compliance, CN 2026/ADR, commercial hardware specs, and compatibility checks." />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 920px; margin: 40px auto; padding: 0 20px; color: #0f172a; line-height: 1.6; }
    code, pre { background: #f1f5f9; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    code { padding: 2px 6px; font-size: 0.9em; }
    pre { padding: 14px 16px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0 22px; }
    th, td { text-align: left; border: 1px solid #e2e8f0; padding: 9px 12px; font-size: 0.92em; vertical-align: top; }
    th { background: #f8fafc; }
    a { color: #0369a1; }
    .meta { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; }
  </style>
</head>
<body>
  <p><a href="${origin}/">&larr; Back to MCP &amp; API Home</a> · <a href="${origin}/openapi.json">Download OpenAPI 3.1.0 JSON</a></p>
  <h1>EU C&amp;I BESS Reference REST API Documentation (v${SERVER_INFO.version})</h1>
  <div class="meta">
    <strong>Base URL:</strong> <code>${origin}</code> &nbsp;|&nbsp;
    <strong>Auth:</strong> <code>None</code> &nbsp;|&nbsp;
    <strong>HTTPS:</strong> <code>Yes</code> &nbsp;|&nbsp;
    <strong>CORS:</strong> <code>Access-Control-Allow-Origin: *</code> &nbsp;|&nbsp;
    <strong>Scope:</strong> Pure B2B C&amp;I BESS (<code>30 kW - 5 MWh</code>), zero pricing
  </div>

  <h2>1. <code>GET /v1/grid-standards</code></h2>
  <p>Returns DACH + Denmark grid compliance boundaries and German <code>VDE-AR-N 4105</code> vs <code>VDE-AR-N 4110</code> thresholds (<code>4.6 kVA</code>, <code>30 kVA zNAS</code>, <code>44 A Wandlermessung</code>, <code>135 kW / Sec 2(4) NELEV</code>, <code>ZEREZ-ID</code>, <code>EnWG Sec 14a</code>).</p>
  <table>
    <thead><tr><th>Parameter</th><th>Values</th><th>Default</th></tr></thead>
    <tbody>
      <tr><td><code>country</code></td><td><code>DE</code>, <code>AT</code>, <code>CH</code>, <code>DK</code>, <code>ALL</code></td><td><code>ALL</code></td></tr>
      <tr><td><code>topic</code></td><td><code>all</code>, <code>vde_4105_vs_4110</code>, <code>zerez_nelev</code>, <code>enwg_14a</code>, <code>metering_44a</code>, <code>znas_30kva</code></td><td><code>all</code></td></tr>
      <tr><td><code>lang</code></td><td><code>en</code>, <code>de</code></td><td><code>en</code></td></tr>
    </tbody>
  </table>
  <pre><code>curl -s "${origin}/v1/grid-standards?country=DE&amp;topic=all&amp;lang=en"</code></pre>

  <h2>2. <code>GET /v1/customs-adr</code></h2>
  <p>Returns EU CN 2026 (<code>(EU) 2025/1926</code>) HS tariff codes and ADR dangerous-goods classifications (<code>UN 3480</code>, <code>UN 3481</code>, non-dangerous assemblies).</p>
  <table>
    <thead><tr><th>Parameter</th><th>Values</th><th>Default</th></tr></thead>
    <tbody>
      <tr><td><code>equipment_class</code></td><td><code>all</code>, <code>inverter</code>, <code>battery_rack</code>, <code>all_in_one_cabinet</code>, <code>control_unit</code>, <code>switchgear</code>, <code>ems_accessory</code></td><td><code>all</code></td></tr>
    </tbody>
  </table>
  <pre><code>curl -s "${origin}/v1/customs-adr?equipment_class=battery_rack"</code></pre>

  <h2>3. <code>GET /v1/ci-bess-products</code></h2>
  <p>Searches the 36 published commercial C&amp;I BESS models (<code>GoodWe</code>, <code>SAJ</code>, <code>Pylontech</code>, <code>Chint</code>) with hosted OEM PDF links.</p>
  <table>
    <thead><tr><th>Parameter</th><th>Type / Allowed Values</th><th>Default</th></tr></thead>
    <tbody>
      <tr><td><code>brand</code></td><td><code>GoodWe</code>, <code>SAJ</code>, <code>Pylontech</code>, <code>Chint</code></td><td>All</td></tr>
      <tr><td><code>device_class</code></td><td><code>inverters</code>, <code>battery-systems</code>, <code>all-in-one-systems</code>, <code>ems-monitoring</code>, <code>accessories</code></td><td>All</td></tr>
      <tr><td><code>min_kw</code> / <code>max_kw</code></td><td>Number (nominal AC power in kW)</td><td>-</td></tr>
      <tr><td><code>min_kwh</code> / <code>max_kwh</code></td><td>Number (usable or nominal energy in kWh)</td><td>-</td></tr>
      <tr><td><code>query</code></td><td>Model / series / SKU keyword</td><td>-</td></tr>
      <tr><td><code>limit</code></td><td>Integer <code>1..36</code></td><td><code>10</code></td></tr>
    </tbody>
  </table>
  <pre><code>curl -s "${origin}/v1/ci-bess-products?brand=SAJ&amp;limit=5"</code></pre>

  <h2>4. <code>GET /v1/compatibility</code></h2>
  <p>Checks released two-way commercial inverter-battery pairings and mandatory meter, CT, parallel controller (<code>SEC3000C</code>), or backup transfer-switch (<code>STS</code>) requirements. Calling with no parameters returns a summary of released commercial pairings.</p>
  <table>
    <thead><tr><th>Parameter</th><th>Description</th><th>Default</th></tr></thead>
    <tbody>
      <tr><td><code>inverter_query</code></td><td>Commercial inverter model or SKU (e.g. <code>GW50K-ET-10</code>)</td><td>Released summary</td></tr>
      <tr><td><code>battery_query</code></td><td>Optional HV battery model or SKU (e.g. <code>LX C101-10</code>)</td><td>All paired batteries</td></tr>
      <tr><td><code>lang</code></td><td><code>en</code> or <code>de</code></td><td><code>en</code></td></tr>
      <tr><td><code>limit</code></td><td>Integer <code>1..100</code> (when <code>inverter_query</code> is omitted)</td><td><code>25</code></td></tr>
    </tbody>
  </table>
  <pre><code>curl -s "${origin}/v1/compatibility?inverter_query=GW50K-ET-10&amp;battery_query=LX%20C101-10"</code></pre>

  <h2>5. Authoritative References &amp; Contact</h2>
  <p>Maintained by <strong>Linker Technology GmbH</strong> (Barleben, Germany) · <a href="https://de-linker.com/eu-grid-compliance/">de-linker.com/eu-grid-compliance/</a> · <a href="mailto:chester@de-linker.com">chester@de-linker.com</a></p>
${verificationFooter}
</body>
</html>`;
}

function parseOptionalNumber(raw, paramName) {
  if (raw === null || raw === "") return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n)) {
    throw new Error(`Query parameter '${paramName}' must be a finite number.`);
  }
  return n;
}

function parseOptionalIntRange(raw, paramName, minVal, maxVal) {
  if (raw === null || raw === "") return undefined;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < minVal || n > maxVal) {
    throw new Error(`Query parameter '${paramName}' must be an integer between ${minVal} and ${maxVal}.`);
  }
  return n;
}

export async function handleWorkerRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const isHead = request.method === "HEAD";
  const isRead = request.method === "GET" || isHead;

  if (path === "/" && isRead) {
    return htmlResponse(isHead ? "" : landingHtml(url.origin), 200, isHead);
  }

  if (path === "/docs" && isRead) {
    return htmlResponse(isHead ? "" : docsHtml(url.origin), 200, isHead);
  }

  const resource = verificationResources.get(path);
  if (resource) {
    const headers = { ...CORS_HEADERS, "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS" };
    if (!isRead) {
      return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, HEAD, OPTIONS" } });
    }
    return new Response(isHead ? null : resource.body, {
      headers: { ...headers, "Content-Type": resource.contentType, "Cache-Control": "public, max-age=3600" },
    });
  }

  if (path === "/openapi.json" && isRead) {
    return jsonResponse(
      buildOpenApiSpec(url.origin),
      200,
      { "Cache-Control": "public, max-age=3600" },
      isHead
    );
  }

  if (path === "/health" && isRead) {
    try {
      const data = await loadDataBundle();
      return jsonResponse(
        {
          status: "ok",
          server: SERVER_INFO.name,
          version: SERVER_INFO.version,
          commercial_products: data.commercialProducts.length,
          commercial_compatibility_pairs: data.commercialPairs.length,
          grid_rules_countries: data.gridRules.length,
          feed_generated_at: data.generated_at,
          website: SERVER_INFO.websiteUrl,
        },
        200,
        {},
        isHead
      );
    } catch (err) {
      return jsonResponse(
        { status: "degraded", error: err instanceof Error ? err.message : String(err) },
        503,
        {},
        isHead
      );
    }
  }

  if (path === "/v1/grid-standards" && request.method === "GET") {
    try {
      const sp = url.searchParams;
      const country = (sp.get("country") || "ALL").toUpperCase();
      const topic = (sp.get("topic") || "all").toLowerCase();
      const lang = (sp.get("lang") || "en").toLowerCase();
      if (!VALID_COUNTRIES.has(country)) {
        return jsonResponse({ error: `Invalid country '${country}'. Allowed: DE, AT, CH, DK, ALL.` }, 400);
      }
      if (!VALID_TOPICS.has(topic)) {
        return jsonResponse({ error: `Invalid topic '${topic}'.` }, 400);
      }
      if (!VALID_LANGS.has(lang)) {
        return jsonResponse({ error: `Invalid lang '${lang}'. Allowed: en, de.` }, 400);
      }
      const payload = await executeTool("lookup_eu_bess_grid_standard", { country, topic, lang });
      return jsonResponse(payload, 200, { "Cache-Control": "public, max-age=3600" });
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 503);
    }
  }

  if (path === "/v1/customs-adr" && request.method === "GET") {
    try {
      const sp = url.searchParams;
      const equipment_class = (sp.get("equipment_class") || "all").toLowerCase();
      if (!VALID_EQ_CLASSES.has(equipment_class)) {
        return jsonResponse({ error: `Invalid equipment_class '${equipment_class}'.` }, 400);
      }
      const payload = await executeTool("lookup_bess_customs_adr_classification", { equipment_class });
      return jsonResponse(payload, 200, { "Cache-Control": "public, max-age=3600" });
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 503);
    }
  }

  if (path === "/v1/ci-bess-products" && request.method === "GET") {
    let args;
    try {
      const sp = url.searchParams;
      const rawBrand = sp.get("brand");
      const brand = rawBrand
        ? [...VALID_BRANDS].find((b) => b.toLowerCase() === rawBrand.toLowerCase()) || "__invalid__"
        : undefined;
      if (brand === "__invalid__") {
        return jsonResponse({ error: `Invalid brand '${rawBrand}'. Allowed: GoodWe, SAJ, Pylontech, Chint.` }, 400);
      }
      const device_class = sp.get("device_class") || undefined;
      if (device_class && !VALID_DEVICE_CLASSES.has(device_class)) {
        return jsonResponse({ error: `Invalid device_class '${device_class}'.` }, 400);
      }
      args = {
        brand,
        device_class,
        min_kw: parseOptionalNumber(sp.get("min_kw"), "min_kw"),
        max_kw: parseOptionalNumber(sp.get("max_kw"), "max_kw"),
        min_kwh: parseOptionalNumber(sp.get("min_kwh"), "min_kwh"),
        max_kwh: parseOptionalNumber(sp.get("max_kwh"), "max_kwh"),
        query: sp.get("query") || undefined,
        limit: parseOptionalIntRange(sp.get("limit"), "limit", 1, 36) ?? 10,
      };
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 400);
    }
    try {
      const payload = await executeTool("search_ci_bess_specs", args);
      return jsonResponse(payload, 200, { "Cache-Control": "public, max-age=3600" });
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 503);
    }
  }

  if (path === "/v1/compatibility" && request.method === "GET") {
    let args;
    try {
      const sp = url.searchParams;
      const lang = (sp.get("lang") || "en").toLowerCase();
      if (!VALID_LANGS.has(lang)) {
        return jsonResponse({ error: `Invalid lang '${lang}'. Allowed: en, de.` }, 400);
      }
      args = {
        inverter_query: sp.get("inverter_query") || "",
        battery_query: sp.get("battery_query") || "",
        lang,
        limit: parseOptionalIntRange(sp.get("limit"), "limit", 1, 100) ?? 25,
      };
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 400);
    }
    try {
      const payload = await queryCompatibilityRest(args);
      return jsonResponse(payload, 200, { "Cache-Control": "public, max-age=3600" });
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 503);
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
        openapi: `${url.origin}/openapi.json`,
        docs: `${url.origin}/docs`,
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
    const wantsSse =
      (request.headers.get("accept") || "").includes("text/event-stream") &&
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

  return jsonResponse({ error: "Not found", endpoints: ENDPOINTS_LIST }, 404);
}

export default {
  async fetch(request) {
    return handleWorkerRequest(request);
  },
};
