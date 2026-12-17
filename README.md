# EU C&I BESS Grid Compliance & Datasheet Reference MCP + REST API

**[Linker Technology GmbH (EN)](https://de-linker.com/)** · **[Deutsches Portal (DE)](https://de-linker.com/de/)** · [English Site Directory](https://de-linker.com/sitemap/) · [Deutsches Seitenverzeichnis](https://de-linker.com/de/seitenverzeichnis/)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Dataset DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24770020.svg)](https://doi.org/10.5281/zenodo.24770020)
[![Glama MCP Server](https://glama.ai/mcp/servers/Linker-Technology-GmbH/eu-bess-grid-mcp/badges/card.svg)](https://glama.ai/mcp/servers/Linker-Technology-GmbH/eu-bess-grid-mcp)

Public, zero-authentication, **read-only Model Context Protocol (MCP) server and OpenAPI 3.0.3 REST API** for European commercial & industrial battery energy storage systems (**C&I BESS, `30 kW` to `5 MWh`**), maintained by **[Linker Technology GmbH](https://de-linker.com/solution/commercial-storage/)** (Barleben, Germany).

Designed for solar installers, EPC contractors, electrical planners, and AI engineering assistants working across **Germany, Austria, Switzerland, and Denmark**.

## 1. Remote Endpoints (Zero Install · CORS `*` · Zero Auth)

- **Streamable HTTP MCP:** `POST https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp`
- **OpenAPI 3.0.3 Spec:** [`https://eu-bess-grid-mcp.srchesterjohn.workers.dev/openapi.json`](https://eu-bess-grid-mcp.srchesterjohn.workers.dev/openapi.json)
- **REST API Docs:** [`https://eu-bess-grid-mcp.srchesterjohn.workers.dev/docs`](https://eu-bess-grid-mcp.srchesterjohn.workers.dev/docs)
- **Health Probe:** [`https://eu-bess-grid-mcp.srchesterjohn.workers.dev/health`](https://eu-bess-grid-mcp.srchesterjohn.workers.dev/health)

### Read-Only REST Endpoints (`GET`, `Access-Control-Allow-Origin: *`)

| Endpoint | Query Parameters | Purpose |
| :--- | :--- | :--- |
| `GET /v1/grid-standards` | `country=DE\|AT\|CH\|DK\|ALL`, `topic=...`, `lang=en\|de` | Statutory DACH/DK grid codes & German `VDE-AR-N 4105` vs `4110` thresholds |
| `GET /v1/customs-adr` | `equipment_class=all\|inverter\|battery_rack\|...` | EU CN 2026 HS codes & ADR `UN 3480 / UN 3481` rules |
| `GET /v1/ci-bess-products` | `brand`, `device_class`, `min_kw`, `max_kw`, `min_kwh`, `max_kwh`, `query`, `limit` | Search 36 public `30 kW – 5 MWh` commercial models with hosted OEM PDFs |
| `GET /v1/compatibility` | `inverter_query`, `battery_query`, `lang=en\|de`, `limit` | Released commercial inverter-battery pairings & meter/SEC3000C/STS rules |

## 2. MCP Tools & Resources (4 Read-Only Tools + 3 Open CSV Resources)

Every tool strictly declares `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`. It serves only public technical documentation and regulatory rules—never pricing, never residential SKUs, and never private customer data.

| Tool | Engineering Scope | Authoritative Backing |
| :--- | :--- | :--- |
| `lookup_eu_bess_grid_standard` | German `VDE-AR-N 4105` vs. `4110` (`4.6 kVA`, `30 kVA zNAS`, `44 A` `VDE-AR-N 4100` CT metering, `135 kW` / `§ 2(4) NELEV`, `ZEREZ-ID`, `§ 14a EnWG`) plus **AT**, **CH**, and **DK** | [de-linker.com/eu-grid-compliance/](https://de-linker.com/eu-grid-compliance/) · [Zenodo DOI](https://doi.org/10.5281/zenodo.24770020) |
| `lookup_bess_customs_adr_classification` | EU Combined Nomenclature (**CN 2026**) HS codes & **ADR (`UN 3480 / UN 3481`)** road transport rules across six commercial BESS hardware classes | [de-linker.com/eu-grid-compliance/de-at-ch-dk-boundaries/](https://de-linker.com/eu-grid-compliance/de-at-ch-dk-boundaries/) |
| `search_ci_bess_specs` | Search 36 verified commercial C&I hardware models (`GoodWe`, `SAJ`, `Pylontech`, `Chint`) with hosted OEM datasheet PDF links | [de-linker.com/solution/commercial-storage/](https://de-linker.com/solution/commercial-storage/) |
| `check_inverter_battery_pairing` | Verify released two-way commercial inverter-battery pairings and mandatory external meter, CT, `SEC3000C`, or `STS` requirements in EN/DE | [de-linker.com/inverter-battery-compatibility/](https://de-linker.com/inverter-battery-compatibility/) |

## 3. Quick Start

### Option A · Remote Streamable HTTP (Zero Install)

```json
{
  "mcpServers": {
    "eu-bess-grid": {
      "url": "https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp"
    }
  }
}
```

### Option B · Local `stdio` via Node.js (`npx`)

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

### Option C · Local `stdio` via Python (`uvx`)

```json
{
  "mcpServers": {
    "eu-bess-grid": {
      "command": "uvx",
      "args": ["eu-bess-grid-mcp"]
    }
  }
}
```

### Option D · Gemini CLI Extension

```bash
gemini extensions install https://github.com/Linker-Technology-GmbH/eu-bess-grid-mcp
```

*(Configured via root [`gemini-extension.json`](gemini-extension.json); includes bundled offline CSV & commercial snapshot in `src/offline-fallback.js` + `packages/cli/lib/offline-fallback.js` for resilient zero-hang execution via `EU_BESS_OFFLINE=1` or when upstream raw/origin endpoints are unreachable.)*

## 4. Running Tests Locally

```bash
npm test
python3 -m unittest discover -s packages/python/tests
```

## 5. Authoritative Engineering Links & Contact

- **Official Website (EN / DE)**: [de-linker.com](https://de-linker.com/) · [de-linker.com/de/](https://de-linker.com/de/)
- **EU Grid Compliance Hub**: [de-linker.com/eu-grid-compliance/](https://de-linker.com/eu-grid-compliance/)
- **Commercial Storage Integration (`30 kW – 5 MWh`)**: [de-linker.com/solution/commercial-storage/](https://de-linker.com/solution/commercial-storage/) · [For EPC Contractors](https://de-linker.com/for-epc/)
- **Inverter & HV Battery Compatibility Matrix**: [de-linker.com/inverter-battery-compatibility/](https://de-linker.com/inverter-battery-compatibility/)
- **Open Reference Dataset**: [Zenodo CERN DOI `10.5281/zenodo.24770020`](https://doi.org/10.5281/zenodo.24770020) · [GitHub `eu-ci-bess-grid-reference`](https://github.com/Linker-Technology-GmbH/eu-ci-bess-grid-reference) · [Hugging Face](https://huggingface.co/datasets/Linker-Technology-GmbH/eu-ci-bess-grid-reference)
- **B2B Project Engineering Desk**: `chester@de-linker.com` · WhatsApp `+86 133 1289 2178` · [Request Written Quote](https://de-linker.com/contact/)
- **Legal & Privacy**: [Imprint](https://de-linker.com/imprint/) · [Privacy Policy](https://de-linker.com/privacy-policy/) · [Terms of Sale](https://de-linker.com/terms-of-sale/)

*Disclaimer: Engineering reference compiled from published European grid codes, official ZEREZ records, and hosted OEM datasheets. Final grid-connection approval remains exclusively with the local distribution system operator (DSO / VNB) and accredited certifier.*

## Go types and public directory

[Go package v1.3.0](https://pkg.go.dev/github.com/Linker-Technology-GmbH/eu-bess-grid-mcp@v1.3.0/mcpgrid) provides typed results for grid queries and catalog records. The [232-record verification directory](https://eu-bess-grid-mcp.srchesterjohn.workers.dev/european-b2b-registries-and-verification-directory.html) lists public records and 18 additional engineering references. [MCP developer portal](https://linker-technology-gmbh.github.io/eu-bess-grid-mcp/) publishes the OpenAPI 3.1 description.
