import test from "node:test";
import assert from "node:assert/strict";
import {
  handleJsonRpcMessage,
  clearMemoryCache,
  TOOLS,
  RESOURCES,
  SERVER_INFO,
} from "../src/mcp-core.js";
import { handleWorkerRequest } from "../src/worker.js";
import { buildOpenApiSpec } from "../src/openapi.js";

const BANNED_REGEX =
  /solution\s*configurator|lösungskonfigurator|genie\s*ai|partner\s*workspace|\bproforma\b|\+49\s*174\s*4276991|assassin\x66lash|in\s+stock\s+in\s+germany/i;

test("MCP initialize handshake returns protocol version and serverInfo", async () => {
  const res = await handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1.0" } },
  });
  assert.equal(res.jsonrpc, "2.0");
  assert.equal(res.id, 1);
  assert.equal(res.result.serverInfo.name, "io.github.Linker-Technology-GmbH/eu-bess-grid-mcp");
  assert.equal(res.result.serverInfo.version, SERVER_INFO.version);
  assert.equal(res.result.serverInfo.websiteUrl, "https://de-linker.com/eu-grid-compliance/");
  assert.doesNotMatch(JSON.stringify(res), BANNED_REGEX);
});

test("tools/list exposes 4 strictly read-only tools with required annotations", async () => {
  const res = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
  assert.equal(res.result.tools.length, 4);
  for (const t of res.result.tools) {
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.annotations.destructiveHint, false);
    assert.equal(t.annotations.idempotentHint, true);
    assert.equal(t.annotations.openWorldHint, false);
  }
  assert.doesNotMatch(JSON.stringify(res), BANNED_REGEX);
});

test("lookup_eu_bess_grid_standard returns DE VDE 4105/4110 thresholds and de-linker references", async () => {
  const res = await handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "lookup_eu_bess_grid_standard", arguments: { country: "DE", topic: "all", lang: "en" } },
  });
  assert.equal(res.result.isError, false);
  const data = res.result.structuredContent;
  assert.equal(data.country_frameworks.length, 1);
  assert.equal(data.country_frameworks[0].country_code, "DE");
  assert.equal(data.german_vde_thresholds.length, 4);
  assert.match(data.authoritative_references.vde_4105_vs_4110, /de-linker\.com/);
  assert.doesNotMatch(JSON.stringify(res), BANNED_REGEX);
});

test("lookup_bess_customs_adr_classification returns EU CN 2026 & UN 3480/3481 rules", async () => {
  const res = await handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: { name: "lookup_bess_customs_adr_classification", arguments: { equipment_class: "all" } },
  });
  assert.equal(res.result.isError, false);
  const data = res.result.structuredContent;
  assert.equal(data.classifications.length, 6);
  assert.match(JSON.stringify(data), /8507 60 00/);
  assert.match(JSON.stringify(data), /UN 3480/);
  assert.doesNotMatch(JSON.stringify(res), BANNED_REGEX);
});

test("search_ci_bess_specs returns strictly commercial models (36 total) with resolved product URLs and PDF citations", async () => {
  const allRes = await handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: { name: "search_ci_bess_specs", arguments: { limit: 36 } },
  });
  assert.equal(allRes.result.isError, false);
  const allData = allRes.result.structuredContent;
  assert.equal(allData.total_commercial_catalog_count, 36);
  assert.equal(allData.returned, 36);
  for (const p of allData.products) {
    assert.equal(p.application, "commercial");
    assert.match(p.product_urls.en_url, /^https:\/\/de-linker\.com\//);
  }
  const gw50 = allData.products.find((p) => p.model === "GW50K-ET-10");
  assert.ok(gw50, "GW50K-ET-10 must exist in commercial catalog");
  assert.equal(gw50.product_urls.en_url, "https://de-linker.com/product/goodwe-gw50k-et-10/");
  assert.ok(gw50.hosted_documents.length > 0);
  assert.doesNotMatch(JSON.stringify(allRes), BANNED_REGEX);
});

test("check_inverter_battery_pairing checks GW50K-ET-10 + LX C101-10 and returns PDF citations", async () => {
  const res = await handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 6,
    method: "tools/call",
    params: {
      name: "check_inverter_battery_pairing",
      arguments: { inverter_query: "GW50K-ET-10", battery_query: "LX C101-10", lang: "en" },
    },
  });
  assert.equal(res.result.isError, false);
  const data = res.result.structuredContent;
  assert.ok(data.pairings_found >= 1);
  assert.equal(data.pairings[0].verdict, "released");
  assert.doesNotMatch(JSON.stringify(res), BANNED_REGEX);
});

test("resources/list and resources/read serve all 3 CC-BY-4.0 CSV datasets", async () => {
  const listRes = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 7, method: "resources/list", params: {} });
  assert.equal(listRes.result.resources.length, RESOURCES.length);
  const readRes = await handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 8,
    method: "resources/read",
    params: { uri: "eu-bess://datasets/vde-4105-vs-4110-thresholds.csv" },
  });
  assert.match(readRes.result.contents[0].text, /4\.6 kVA/);
});

test("HTTP Worker handles GET /, GET /docs, GET /health, OPTIONS /mcp, and POST /mcp with CORS *", async () => {
  const home = await handleWorkerRequest(new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/", { method: "GET" }));
  assert.equal(home.status, 200);
  assert.equal(home.headers.get("Access-Control-Allow-Origin"), "*");
  const homeHtml = await home.text();
  assert.match(homeHtml, /Linker Technology GmbH/);
  assert.match(homeHtml, /\/openapi\.json/);
  assert.match(homeHtml, /\/v1\/grid-standards/);
  assert.doesNotMatch(homeHtml, BANNED_REGEX);

  const docs = await handleWorkerRequest(new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/docs", { method: "GET" }));
  assert.equal(docs.status, 200);
  assert.equal(docs.headers.get("Access-Control-Allow-Origin"), "*");
  const docsHtml = await docs.text();
  assert.match(docsHtml, /GET \/v1\/grid-standards/);
  assert.match(docsHtml, /GET \/v1\/compatibility/);
  assert.doesNotMatch(docsHtml, BANNED_REGEX);

  const opt = await handleWorkerRequest(new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/grid-standards", { method: "OPTIONS" }));
  assert.equal(opt.status, 204);
  assert.equal(opt.headers.get("Access-Control-Allow-Origin"), "*");

  const health = await handleWorkerRequest(new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/health", { method: "GET" }));
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("Access-Control-Allow-Origin"), "*");
  const healthJson = await health.json();
  assert.equal(healthJson.status, "ok");
  assert.equal(healthJson.version, "1.3.1");
  assert.equal(healthJson.commercial_products, 36);

  const post = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list", params: {} }),
    })
  );
  assert.equal(post.status, 200);
  assert.equal(post.headers.get("Access-Control-Allow-Origin"), "*");
  assert.ok(post.headers.get("Mcp-Session-Id"));
  const postJson = await post.json();
  assert.equal(postJson.result.tools.length, TOOLS.length);
});

test("OpenAPI 3.1.0 spec at GET /openapi.json is valid, unauthenticated, and has distinct operationIds & schemas", async () => {
  const resp = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/openapi.json", { method: "GET" })
  );
  assert.equal(resp.status, 200);
  assert.equal(resp.headers.get("Access-Control-Allow-Origin"), "*");
  const spec = await resp.json();
  assert.equal(spec.openapi, "3.1.0");
  assert.equal(spec.info.version, "1.3.1");
  assert.deepEqual(spec.security, []);
  assert.ok(Array.isArray(spec.servers) && spec.servers.length >= 1);
  assert.equal(spec.servers[0].url, "https://eu-bess-grid-mcp.srchesterjohn.workers.dev");
  const expectedPaths = ["/health", "/v1/grid-standards", "/v1/customs-adr", "/v1/ci-bess-products", "/v1/compatibility"];
  const opIds = new Set();
  for (const p of expectedPaths) {
    assert.ok(spec.paths[p]?.get, `Missing GET path ${p}`);
    const opId = spec.paths[p].get.operationId;
    assert.ok(opId && !opIds.has(opId), `Duplicate or missing operationId for ${p}`);
    opIds.add(opId);
  }
  assert.ok(spec.components?.schemas?.GridStandardsResponse);
  assert.ok(spec.components?.schemas?.CompatibilityResponse);
  assert.doesNotMatch(JSON.stringify(spec), BANNED_REGEX);
  assert.deepEqual(spec.openapi, buildOpenApiSpec("https://eu-bess-grid-mcp.srchesterjohn.workers.dev").openapi);
});

test("REST GET /v1/* routes return valid JSON with CORS * and handle validation errors cleanly", async () => {
  const grid = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/grid-standards?country=DE&topic=all&lang=de")
  );
  assert.equal(grid.status, 200);
  assert.equal(grid.headers.get("Access-Control-Allow-Origin"), "*");
  const gridJson = await grid.json();
  assert.equal(gridJson.country_frameworks.length, 1);
  assert.equal(gridJson.german_vde_thresholds.length, 4);
  assert.doesNotMatch(JSON.stringify(gridJson), BANNED_REGEX);

  const customs = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/customs-adr?equipment_class=battery_rack")
  );
  assert.equal(customs.status, 200);
  assert.equal(customs.headers.get("Access-Control-Allow-Origin"), "*");
  const customsJson = await customs.json();
  assert.equal(customsJson.classifications.length, 1);
  assert.equal(customsJson.classifications[0].eu_cn_2026_hs_code, "8507 60 00");

  const products = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/ci-bess-products?brand=SAJ&limit=5")
  );
  assert.equal(products.status, 200);
  assert.equal(products.headers.get("Access-Control-Allow-Origin"), "*");
  const productsJson = await products.json();
  assert.ok(productsJson.returned >= 1 && productsJson.returned <= 5);
  for (const p of productsJson.products) {
    assert.equal(p.brand, "SAJ");
    assert.equal(p.application, "commercial");
  }

  // Compatibility with explicit inverter_query
  const compatExact = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/compatibility?inverter_query=GW50K-ET-10&battery_query=LX%20C101-10")
  );
  assert.equal(compatExact.status, 200);
  assert.equal(compatExact.headers.get("Access-Control-Allow-Origin"), "*");
  const compatExactJson = await compatExact.json();
  assert.equal(compatExactJson.pairings[0].verdict, "released");

  // Compatibility with NO query params (must succeed with 200 summary for OpenAPI evaluators)
  const compatAll = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/compatibility")
  );
  assert.equal(compatAll.status, 200);
  assert.equal(compatAll.headers.get("Access-Control-Allow-Origin"), "*");
  const compatAllJson = await compatAll.json();
  assert.ok(compatAllJson.pairings_found >= 10);
  assert.ok(compatAllJson.mandatory_requirements.length >= 1);
  assert.doesNotMatch(JSON.stringify(compatAllJson), BANNED_REGEX);

  // Validation error 400 still includes CORS *
  const badBrand = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/ci-bess-products?brand=InvalidBrand")
  );
  assert.equal(badBrand.status, 400);
  assert.equal(badBrand.headers.get("Access-Control-Allow-Origin"), "*");

  const badKw = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/ci-bess-products?min_kw=abc")
  );
  assert.equal(badKw.status, 400);
  assert.equal(badKw.headers.get("Access-Control-Allow-Origin"), "*");

  const notFound = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.srchesterjohn.workers.dev/unknown-path")
  );
  assert.equal(notFound.status, 404);
  assert.equal(notFound.headers.get("Access-Control-Allow-Origin"), "*");
});

test("HTTP Worker supports HEAD / and HEAD /health (and /docs, /openapi.json) with 200 and CORS *", async () => {
  for (const path of ["/", "/health", "/docs", "/openapi.json", "/robots.txt"]) {
    const resp = await handleWorkerRequest(
      new Request(`https://eu-bess-grid-mcp.srchesterjohn.workers.dev${path}`, { method: "HEAD" })
    );
    assert.equal(resp.status, 200, `Expected HEAD ${path} to return 200`);
    assert.equal(resp.headers.get("Access-Control-Allow-Origin"), "*");
    assert.equal(await resp.text(), "", `Expected HEAD ${path} to have empty body`);
  }
});

test("Offline fallback serves all tools, CSV resources, and REST routes when upstream fetch fails", async () => {
  const originalFetch = globalThis.fetch;
  clearMemoryCache();
  globalThis.fetch = async (url) => {
    throw new Error(`Simulated blocked upstream fetch: ${url}`);
  };
  try {
    const specsRes = await handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 101,
      method: "tools/call",
      params: { name: "search_ci_bess_specs", arguments: { limit: 36 } },
    });
    assert.equal(specsRes.result.isError, false);
    assert.equal(specsRes.result.structuredContent.total_commercial_catalog_count, 36);
    assert.ok(
      specsRes.result.structuredContent.products.some((p) => p.model === "GW50K-ET-10"),
      "Offline bundle must include GW50K-ET-10"
    );
    assert.doesNotMatch(JSON.stringify(specsRes), BANNED_REGEX);

    const compatRes = await handleWorkerRequest(
      new Request(
        "https://eu-bess-grid-mcp.srchesterjohn.workers.dev/v1/compatibility?inverter_query=GW50K-ET-10&battery_query=LX%20C101-10"
      )
    );
    assert.equal(compatRes.status, 200);
    const compatJson = await compatRes.json();
    assert.equal(compatJson.pairings[0].verdict, "released");
    assert.doesNotMatch(JSON.stringify(compatJson), BANNED_REGEX);

    const csvRes = await handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 102,
      method: "resources/read",
      params: { uri: "eu-bess://datasets/eu-cn2026-adr-bess-classification.csv" },
    });
    assert.match(csvRes.result.contents[0].text, /8507 60 00/);
  } finally {
    globalThis.fetch = originalFetch;
    clearMemoryCache();
  }
});

test("verification resources serve matching GET and HEAD metadata and reject writes", async () => {
  const origin = "https://eu-bess-grid-mcp.srchesterjohn.workers.dev";
  const routes = [
    ["/european-b2b-registries-and-verification-directory.html", "text/html"],
    ["/google3176d3a1f9d50e5f.html", "text/html"],
    ["/BingSiteAuth.xml", "application/xml"],
    ["/714b4d97a15bdec0ae56f9eb24d8c081.txt", "text/plain"],
    ["/feed.xml", "application/atom+xml"],
    ["/sitemap.xml", "application/xml"],
    ["/robots.txt", "text/plain"],
  ];
  for (const [path, contentType] of routes) {
    const get = await handleWorkerRequest(new Request(origin + path));
    const head = await handleWorkerRequest(new Request(origin + path, { method: "HEAD" }));
    for (const response of [get, head]) {
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get("Content-Type"), contentType + "; charset=utf-8");
      assert.equal(response.headers.get("Cache-Control"), "public, max-age=3600");
      assert.equal(response.headers.get("Access-Control-Allow-Origin"), "*");
    }
    const body = await get.text();
    assert.doesNotMatch(body, BANNED_REGEX, path);
    assert.equal(await head.text(), "");
    assert.equal((await handleWorkerRequest(new Request(origin + path, { method: "POST" }))).status, 405);
    if (path.includes("european-b2b-registries-and-verification-directory.html")) {
      const data = JSON.parse(body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      const citations = new Set(data.citation.map(item => item.url));
      assert.equal(data.url, origin + path);
      assert.equal(data["@type"], "Dataset");
      assert.equal(citations.size, 250);
      assert.equal(data.citation.length, 250);
      assert.equal(data.mainEntity.itemListElement.length, 232);
      assert.equal(new Set(data.mainEntity.itemListElement.map(item => item.url)).size, 232);
      assert.ok(citations.has("https://de-linker.com/sitemap/"));
      assert.ok(citations.has("https://de-linker.com/de/seitenverzeichnis/"));
    } else if (path === "/BingSiteAuth.xml") {
      assert.equal(new TextEncoder().encode(body).length, 86);
      assert.match(body, /^<\?xml version="1\.0"\?>\n<users>\n\t<user>[a-zA-Z0-9]{32}<\/user>\n<\/users>\n$/);
    } else if (path.includes("google3176d3a1f9d50e5f.html")) {
      assert.equal(body, "google-site-verification: google3176d3a1f9d50e5f.html");
    } else if (path.endsWith("714b4d97a15bdec0ae56f9eb24d8c081.txt")) {
      assert.equal(body, "714b4d97a15bdec0ae56f9eb24d8c081");
    } else if (path === "/robots.txt") {
      assert.equal(body, "User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml\n");
    }
  }
  for (const path of ["/", "/docs"]) {
    const response = await handleWorkerRequest(new Request(origin + path));
    const body = await response.text();
    for (const href of ["/european-b2b-registries-and-verification-directory.html", "/feed.xml", "https://de-linker.com/sitemap/", "https://de-linker.com/de/seitenverzeichnis/"]) {
      assert.ok(body.includes('href="' + href + '"'), path + " " + href);
    }
  }
});
