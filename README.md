# EU C&I BESS Grid Compliance & Datasheet Reference MCP Server

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Dataset DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24770020.svg)](https://doi.org/10.5281/zenodo.24770020)
[![Glama MCP Server](https://glama.ai/mcp/servers/Linker-Technology-GmbH/eu-bess-grid-mcp/badges/card.svg)](https://glama.ai/mcp/servers/Linker-Technology-GmbH/eu-bess-grid-mcp)

Public, zero-authentication, **read-only Model Context Protocol (MCP) server** for European commercial & industrial battery energy storage systems (**C&I BESS, `30 kW` to `5 MWh`**), maintained by **[Linker Technology GmbH](https://de-linker.com/solution/commercial-storage/)** (Barleben, Germany).

Designed for solar installers, EPC contractors, electrical planners, and AI engineering assistants working across **Germany, Austria, Switzerland, and Denmark**.

## What It Provides (4 Read-Only Tools + 3 Open CSV Resources)

Every tool strictly declares `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`. It serves only public technical documentation and regulatory rules—never pricing, never residential SKUs, and never private customer data.

| Tool | Engineering Scope | Authoritative Backing |
| :--- | :--- | :--- |
| `lookup_eu_bess_grid_standard` | German `VDE-AR-N 4105` vs. `4110` (`4.6 kVA`, `30 kVA zNAS`, `44 A` `VDE-AR-N 4100` CT metering, `135 kW` / `§ 2(4) NELEV`, `ZEREZ-ID`, `§ 14a EnWG`) plus **AT** (`TOR Erzeuger / OVE R 25`), **CH** (`VSE NA/EEA-NE7`), and **DK** (`Energinet GPD Positivliste`) | [de-linker.com/eu-grid-compliance/](https://de-linker.com/eu-grid-compliance/) · [Zenodo DOI](https://doi.org/10.5281/zenodo.24770020) |
| `lookup_bess_customs_adr_classification` | EU Combined Nomenclature (**CN 2026**) HS codes & **ADR (`UN 3480 / UN 3481`)** road transport rules across inverters, LFP battery racks, all-in-one cabinets, BMS control units, STS switchgear, and CT meters | [de-linker.com/eu-grid-compliance/de-at-ch-dk-boundaries/](https://de-linker.com/eu-grid-compliance/de-at-ch-dk-boundaries/) |
| `search_ci_bess_specs` | Search 36 verified commercial C&I hardware models (`GoodWe`, `SAJ`, `Pylontech`, `Chint`) by brand, device class, `kW`, `kWh`, or model keyword, returning hosted OEM datasheet PDF links and exact page numbers | [de-linker.com/solution/commercial-storage/](https://de-linker.com/solution/commercial-storage/) |
| `check_inverter_battery_pairing` | Verify released two-way commercial inverter-battery pairings (`released` vs. `not_released`) and mandatory external meter, CT, or STS requirements in EN or DE with PDF page citations | [de-linker.com/inverter-battery-compatibility/](https://de-linker.com/inverter-battery-compatibility/) |

### Open MCP Resources (`text/csv`, `CC-BY-4.0`)

- `eu-bess://datasets/de-at-ch-dk-grid-rules.csv`
- `eu-bess://datasets/vde-4105-vs-4110-thresholds.csv`
- `eu-bess://datasets/eu-cn2026-adr-bess-classification.csv`

## Quick Start

### Option 1 · Remote Streamable HTTP (Zero Install)

Endpoint: `https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp`

```json
{
  "mcpServers": {
    "eu-bess-grid": {
      "url": "https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp"
    }
  }
}
```

Quick `curl` verification:

```bash
curl -s -X POST "https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

### Option 2 · Local `stdio` via Node.js / `npx`

```json
{
  "mcpServers": {
    "eu-bess-grid": {
      "command": "npx",
      "args": ["-y", "@linker-technology/eu-bess-grid-mcp"]
    }
  }
}
```

## Architecture & Caching

- **Zero-dependency ESM core (`src/mcp-core.js`)**: Runs identically on Cloudflare Workers (`src/worker.js`), Cloudflare Pages Functions (`functions/[[path]].js`), and local Node.js `stdio` (`packages/cli/bin/cli.mjs`).
- **6-hour edge caching (`caches.default`)**: Upstream public engineering feeds and `CC-BY-4.0` GitHub CSV tables are cached for 6 hours (`21,600 s`) at the edge with graceful stale fallback.

## Running Tests Locally

```bash
npm test
```

## Glama MCP Server Listing

This server is listed and verified on [Glama MCP Servers](https://glama.ai/mcp/servers/Linker-Technology-GmbH/eu-bess-grid-mcp) and as a [Glama Remote MCP Connector](https://glama.ai/mcp/connectors/io.github.Linker-Technology-GmbH/eu-bess-grid-mcp), where you can:

- browse all 4 read-only tool schemas and check the quality score
- test the live Streamable HTTP endpoint online using [MCP Inspector](https://glama.ai/mcp/inspector)

## Authoritative Engineering Links & Contact

- **Official Website (EN / DE)**: [de-linker.com](https://de-linker.com/) · [de-linker.com/de/](https://de-linker.com/de/)
- **EU Grid Compliance Hub**: [de-linker.com/eu-grid-compliance/](https://de-linker.com/eu-grid-compliance/)
- **Commercial Storage Integration (`30 kW – 5 MWh`)**: [de-linker.com/solution/commercial-storage/](https://de-linker.com/solution/commercial-storage/) · [For EPC Contractors](https://de-linker.com/for-epc/)
- **Inverter & HV Battery Compatibility Matrix**: [de-linker.com/inverter-battery-compatibility/](https://de-linker.com/inverter-battery-compatibility/)
- **Open Reference Dataset**: [Zenodo CERN DOI `10.5281/zenodo.24770020`](https://doi.org/10.5281/zenodo.24770020) · [GitHub `eu-ci-bess-grid-reference`](https://github.com/Linker-Technology-GmbH/eu-ci-bess-grid-reference) · [Hugging Face](https://huggingface.co/datasets/Linker-Technology-GmbH/eu-ci-bess-grid-reference)
- **B2B Project Engineering Desk**: `chester@de-linker.com` · WhatsApp `+86 133 1289 2178` · [Request Project Quotation](https://de-linker.com/contact/)
- **Legal & Privacy**: [Imprint](https://de-linker.com/imprint/) · [Privacy Policy](https://de-linker.com/privacy-policy/) · [Terms of Sale](https://de-linker.com/terms-of-sale/)

*Disclaimer: Engineering reference compiled from published European grid codes, official ZEREZ records, and hosted OEM datasheets. Final grid-connection approval remains exclusively with the local distribution system operator (DSO / VNB) and accredited certifier.*
