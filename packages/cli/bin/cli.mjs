#!/usr/bin/env node
// Standalone zero-dependency stdio MCP server for EU C&I BESS Grid Compliance & Datasheet Reference
// Runs locally via `npx -y @linker-technology/eu-bess-grid-mcp` or proxies when EU_BESS_MCP_URL is set.

import readline from "node:readline";
import { handleJsonRpcMessage } from "../lib/mcp-core.js";

const REMOTE_URL = process.env.EU_BESS_MCP_URL || "";

async function dispatch(msg) {
  if (REMOTE_URL) {
    const resp = await fetch(REMOTE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(msg),
    });
    if (resp.status === 202) return null;
    return resp.json();
  }
  return handleJsonRpcMessage(msg);
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      }) + "\n"
    );
    return;
  }

  try {
    const out = await dispatch(parsed);
    if (out !== null && out !== undefined) {
      process.stdout.write(JSON.stringify(out) + "\n");
    }
  } catch (err) {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: parsed?.id ?? null,
        error: {
          code: -32603,
          message: err instanceof Error ? err.message : String(err),
        },
      }) + "\n"
    );
  }
});
