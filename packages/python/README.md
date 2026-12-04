# `eu-bess-grid-mcp` (Python `uvx` / `stdio` Bridge)

Lightweight zero-dependency Python `stdio` bridge for the **[EU C&I BESS Grid Compliance & Datasheet Reference MCP Server](https://eu-bess-grid-mcp.srchesterjohn.workers.dev/)**, maintained by **[Linker Technology GmbH](https://de-linker.com/solution/commercial-storage/)** (Barleben, Germany).

## Quick Start (`uvx` / `pip`)

```bash
uvx eu-bess-grid-mcp
```

Or install into a Python environment:

```bash
pip install eu-bess-grid-mcp
eu-bess-grid-mcp
```

### MCP Client Configuration (Claude Desktop / Cursor / VS Code)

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

Set `EU_BESS_MCP_URL` (or pass `--url`) to point to a custom Streamable HTTP MCP endpoint. Zero API keys required.

## Read-Only Engineering Tools (`30 kW – 5 MWh`)

1. `lookup_eu_bess_grid_standard`: German `VDE-AR-N 4105` vs `4110`, `4.6 kVA` unbalance, `30 kVA zNAS`, `44 A` CT metering (`VDE-AR-N 4100`), `135 kW / § 2(4) NELEV`, `ZEREZ-ID`, `§ 14a EnWG`, plus `AT`, `CH`, and `DK` boundaries.
2. `lookup_bess_customs_adr_classification`: EU CN 2026 HS tariff codes and ADR `UN 3480 / UN 3481` rules across six BESS equipment classes.
3. `search_ci_bess_specs`: Search 36 verified commercial C&I inverters, HV battery racks, all-in-one cabinets, STS switchgear, and EMS controllers (`GoodWe`, `SAJ`, `Pylontech`, `Chint`) with hosted OEM datasheet PDF links.
4. `check_inverter_battery_pairing`: Verify released commercial inverter-battery pairings and mandatory meter, CT, `SEC3000C`, or `STS` requirements.

## Authoritative References

- **EU Grid Compliance Hub:** [de-linker.com/eu-grid-compliance/](https://de-linker.com/eu-grid-compliance/)
- **Inverter & HV Battery Compatibility Matrix:** [de-linker.com/inverter-battery-compatibility/](https://de-linker.com/inverter-battery-compatibility/)
- **Open Dataset DOI:** [10.5281/zenodo.24770020](https://doi.org/10.5281/zenodo.24770020)
- **Engineering Desk:** `chester@de-linker.com` · [de-linker.com/contact/](https://de-linker.com/contact/)
