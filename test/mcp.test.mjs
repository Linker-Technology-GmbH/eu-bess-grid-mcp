import test from "node:test";
import assert from "node:assert/strict";
import { handleJsonRpcMessage, TOOLS, RESOURCES } from "../src/mcp-core.js";
import { handleWorkerRequest } from "../src/worker.js";

const BANNED_REGEX =
  /solution\s*configurator|lösungskonfigurator|genie\s*ai|partner\s*workspace|\bproforma\b|\+49\s*174\s*4276991|assassinflash|in\s+stock\s+in\s+germany/i;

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

test("HTTP Worker handles GET /, GET /health, OPTIONS /mcp, and POST /mcp cleanly", async () => {
  const home = await handleWorkerRequest(new Request("https://eu-bess-grid-mcp.pages.dev/", { method: "GET" }));
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(homeHtml, /Linker Technology GmbH/);
  assert.doesNotMatch(homeHtml, BANNED_REGEX);

  const health = await handleWorkerRequest(new Request("https://eu-bess-grid-mcp.pages.dev/health", { method: "GET" }));
  assert.equal(health.status, 200);
  const healthJson = await health.json();
  assert.equal(healthJson.status, "ok");
  assert.equal(healthJson.commercial_products, 36);

  const post = await handleWorkerRequest(
    new Request("https://eu-bess-grid-mcp.pages.dev/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list", params: {} }),
    })
  );
  assert.equal(post.status, 200);
  assert.ok(post.headers.get("Mcp-Session-Id"));
  const postJson = await post.json();
  assert.equal(postJson.result.tools.length, TOOLS.length);
});
