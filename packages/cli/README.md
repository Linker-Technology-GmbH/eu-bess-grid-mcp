# `@linker-technology/eu-bess-grid-mcp`

Read-only Model Context Protocol (MCP) server for **European commercial & industrial battery energy storage systems (`30 kW` to `5 MWh`)**, maintained by [Linker Technology GmbH](https://de-linker.com/solution/commercial-storage/) (Barleben, Germany).

## Quick Start (`stdio`)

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

Zero API keys required. Includes a bundled offline CC-BY-4.0 CSV & commercial compatibility snapshot (`lib/offline-fallback.js`) with a 3.5 s upstream timeout so `npx` starts reliably behind restricted networks (`EU_BESS_OFFLINE=1` forces pure offline mode). Set `EU_BESS_MCP_URL` optionally to forward through a hosted Streamable HTTP endpoint.

## Read-Only Engineering Tools

1. `lookup_eu_bess_grid_standard`: German `VDE-AR-N 4105` vs. `4110`, `4.6 kVA` unbalance, `30 kVA zNAS`, `44 A` CT metering (`VDE-AR-N 4100`), `135 kW / § 2(4) NELEV`, `§ 14a EnWG`, plus `AT / CH / DK` boundaries.
2. `lookup_bess_customs_adr_classification`: EU CN 2026 HS tariff codes and ADR `UN 3480 / UN 3481` classifications across six BESS equipment classes.
3. `search_ci_bess_specs`: Search 36 verified commercial C&I inverters, HV battery racks, all-in-one cabinets, STS switchgear, and EMS controllers (`GoodWe`, `SAJ`, `Pylontech`, `Chint`) with hosted OEM datasheet PDF links and exact page numbers.
4. `check_inverter_battery_pairing`: Verify two-way OEM release status (`released` / `not_released`) and mandatory external meter, CT, or STS requirements in EN/DE.

## Authoritative Links

- [EU Grid Compliance Hub (de-linker.com)](https://de-linker.com/eu-grid-compliance/)
- [Commercial Storage Integration (30 kW – 5 MWh)](https://de-linker.com/solution/commercial-storage/)
- [Open CC-BY-4.0 Reference Dataset (CERN Zenodo DOI)](https://doi.org/10.5281/zenodo.24770020)
- [GitHub Repository](https://github.com/Linker-Technology-GmbH/eu-bess-grid-mcp)
- Engineering Desk: `chester@de-linker.com` · [de-linker.com/contact/](https://de-linker.com/contact/)
