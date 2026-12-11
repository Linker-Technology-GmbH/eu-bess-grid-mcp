import { SERVER_INFO } from "./mcp-core.js";

const DEFAULT_PRODUCTION_SERVER = "https://eu-bess-grid-mcp.srchesterjohn.workers.dev";

export function buildOpenApiSpec(origin = DEFAULT_PRODUCTION_SERVER) {
  const cleanOrigin = String(origin || DEFAULT_PRODUCTION_SERVER).replace(/\/+$/, "");
  const servers = [
    {
      url: cleanOrigin,
      description:
        cleanOrigin === DEFAULT_PRODUCTION_SERVER
          ? "Production Cloudflare Worker endpoint (public read-only, zero auth, CORS *)"
          : "Active request origin (public read-only, zero auth, CORS *)",
    },
  ];
  if (cleanOrigin !== DEFAULT_PRODUCTION_SERVER) {
    servers.push({
      url: DEFAULT_PRODUCTION_SERVER,
      description: "Canonical Cloudflare Worker production endpoint",
    });
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "EU C&I BESS Grid Compliance, CN 2026/ADR & Compatibility API",
      version: SERVER_INFO.version,
      description:
        "Public, zero-authentication, read-only REST & MCP engineering API operated by Linker Technology GmbH (Barleben, Germany) for European commercial and industrial battery energy storage systems (30 kW to 5 MWh). Covers Germany VDE-AR-N 4105/4110/4100/NELEV/ZEREZ-ID thresholds, Austria/Switzerland/Denmark boundaries, EU CN 2026 & ADR transport rules, commercial OEM datasheets (GoodWe, SAJ, Pylontech, Chint), and verified inverter-battery compatibility. Strictly B2B; excludes unit pricing and residential products.",
      contact: {
        name: "Linker Technology GmbH - B2B Engineering Desk",
        url: SERVER_INFO.contactUrl,
        email: SERVER_INFO.contactEmail,
      },
      license: {
        name: "MIT",
        url: `${SERVER_INFO.repositoryUrl}/blob/main/LICENSE`,
      },
    },
    externalDocs: {
      description: "Authoritative EU Grid Compliance & Commercial Storage Documentation (de-linker.com)",
      url: SERVER_INFO.websiteUrl,
    },
    servers,
    security: [],
    tags: [
      {
        name: "Grid Compliance",
        description: "European DACH & Denmark C&I BESS grid-connection rules and German VDE thresholds",
      },
      {
        name: "Customs & ADR",
        description: "EU CN 2026 tariff codes and ADR dangerous-goods transport classifications",
      },
      {
        name: "Commercial Catalog",
        description: "Commercial 30 kW - 5 MWh OEM equipment specifications and PDF citations",
      },
      {
        name: "Compatibility",
        description: "Two-way OEM inverter-battery compatibility and mandatory meter/STS requirements",
      },
      {
        name: "System",
        description: "Health and capability status endpoints",
      },
    ],
    paths: {
      "/health": {
        get: {
          tags: ["System"],
          operationId: "getHealth",
          summary: "Check live API and dataset feed health",
          description:
            "Returns live commercial catalog counts, grid-rule country coverage, and upstream engineering feed timestamp.",
          security: [],
          responses: {
            "200": {
              description: "Service and cached upstream engineering feed are healthy.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/HealthResponse" },
                },
              },
            },
            "503": {
              description: "Upstream engineering feed or CSV dataset unavailable.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/v1/grid-standards": {
        get: {
          tags: ["Grid Compliance"],
          operationId: "getGridStandards",
          summary: "Lookup EU C&I BESS grid compliance thresholds (DE / AT / CH / DK)",
          description:
            "Returns statutory European commercial battery storage grid-connection rules for Germany (VDE-AR-N 4105, VDE-AR-N 4110, 4.6 kVA unbalance, 30 kVA zNAS, 44 A VDE-AR-N 4100 CT metering, 135 kW / Sec 2(4) NELEV, ZEREZ-ID, Sec 14a EnWG), Austria (TOR Erzeuger / OVE R 25), Switzerland (VSE NA/EEA-NE7), and Denmark (Energinet GPD Positivliste).",
          security: [],
          parameters: [
            {
              name: "country",
              in: "query",
              required: false,
              description: "Target European country code or ALL.",
              schema: {
                type: "string",
                enum: ["DE", "AT", "CH", "DK", "ALL"],
                default: "ALL",
              },
            },
            {
              name: "topic",
              in: "query",
              required: false,
              description: "Optional German threshold topic filter.",
              schema: {
                type: "string",
                enum: ["all", "vde_4105_vs_4110", "zerez_nelev", "enwg_14a", "metering_44a", "znas_30kva"],
                default: "all",
              },
            },
            {
              name: "lang",
              in: "query",
              required: false,
              description: "Preferred reference link language (en or de).",
              schema: {
                type: "string",
                enum: ["en", "de"],
                default: "en",
              },
            },
          ],
          responses: {
            "200": {
              description: "European grid compliance frameworks and German threshold rows.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/GridStandardsResponse" },
                },
              },
            },
            "400": {
              description: "Invalid query parameter value.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/v1/customs-adr": {
        get: {
          tags: ["Customs & ADR"],
          operationId: "getCustomsAdrClassification",
          summary: "Lookup EU CN 2026 HS codes and ADR road transport rules",
          description:
            "Returns Commission Implementing Regulation (EU) 2025/1926 Combined Nomenclature (CN 2026) HS tariff codes and ADR dangerous-goods status (UN 3480, UN 3481, non-dangerous assemblies) across six commercial BESS hardware classes.",
          security: [],
          parameters: [
            {
              name: "equipment_class",
              in: "query",
              required: false,
              description: "Hardware class filter, or 'all' for the complete 6-class EU table.",
              schema: {
                type: "string",
                enum: [
                  "all",
                  "inverter",
                  "battery_rack",
                  "all_in_one_cabinet",
                  "control_unit",
                  "switchgear",
                  "ems_accessory",
                ],
                default: "all",
              },
            },
          ],
          responses: {
            "200": {
              description: "EU CN 2026 and ADR classification rows.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CustomsAdrResponse" },
                },
              },
            },
            "400": {
              description: "Invalid equipment_class query value.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/v1/ci-bess-products": {
        get: {
          tags: ["Commercial Catalog"],
          operationId: "searchCommercialBessProducts",
          summary: "Search verified commercial C&I BESS OEM hardware specs",
          description:
            "Search publicly documented European commercial & industrial (30 kW to 5 MWh) inverters, HV battery racks, all-in-one cabinets, STS switchgear, and EMS controllers (GoodWe, SAJ, Pylontech, Chint) with hosted OEM PDF links and cited electrical figures. Zero pricing and zero residential SKUs.",
          security: [],
          parameters: [
            {
              name: "brand",
              in: "query",
              required: false,
              schema: { type: "string", enum: ["GoodWe", "SAJ", "Pylontech", "Chint"] },
            },
            {
              name: "device_class",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: [
                  "inverters",
                  "battery-systems",
                  "all-in-one-systems",
                  "ems-monitoring",
                  "accessories",
                ],
              },
            },
            { name: "min_kw", in: "query", required: false, schema: { type: "number" } },
            { name: "max_kw", in: "query", required: false, schema: { type: "number" } },
            { name: "min_kwh", in: "query", required: false, schema: { type: "number" } },
            { name: "max_kwh", in: "query", required: false, schema: { type: "number" } },
            { name: "query", in: "query", required: false, schema: { type: "string" } },
            {
              name: "limit",
              in: "query",
              required: false,
              schema: { type: "integer", minimum: 1, maximum: 36, default: 10 },
            },
          ],
          responses: {
            "200": {
              description: "Filtered commercial C&I BESS hardware list with hosted PDF citations.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CommercialProductsResponse" },
                },
              },
            },
            "400": {
              description: "Invalid filter parameter.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/v1/compatibility": {
        get: {
          tags: ["Compatibility"],
          operationId: "checkInverterBatteryCompatibility",
          summary: "Check commercial inverter-battery compatibility & meter/STS rules",
          description:
            "Verify released commercial three-phase inverter and HV battery rack pairings and mandatory smart meter, CT, parallel controller (SEC3000C), or STS transfer-switch requirements. When inverter_query is omitted, returns a summary of released commercial pairings and mandatory rules.",
          security: [],
          parameters: [
            {
              name: "inverter_query",
              in: "query",
              required: false,
              description: "Commercial inverter model or SKU (e.g. GW50K-ET-10, GW100K-ET-G10).",
              schema: { type: "string" },
            },
            {
              name: "battery_query",
              in: "query",
              required: false,
              description: "Commercial HV battery model or SKU (e.g. LX C101-10, GW261.2-BAT-LCD-G10).",
              schema: { type: "string" },
            },
            {
              name: "lang",
              in: "query",
              required: false,
              schema: { type: "string", enum: ["en", "de"], default: "en" },
            },
            {
              name: "limit",
              in: "query",
              required: false,
              schema: { type: "integer", minimum: 1, maximum: 100, default: 25 },
            },
          ],
          responses: {
            "200": {
              description: "Compatibility pairings and mandatory accessory rules.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CompatibilityResponse" },
                },
              },
            },
            "400": {
              description: "Invalid query parameter.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        ErrorResponse: {
          type: "object",
          required: ["error"],
          properties: {
            error: { type: "string" },
            endpoints: { type: "array", items: { type: "string" } },
          },
        },
        HealthResponse: {
          type: "object",
          required: ["status", "server", "version"],
          properties: {
            status: { type: "string", example: "ok" },
            server: { type: "string" },
            version: { type: "string", example: SERVER_INFO.version },
            commercial_products: { type: "integer" },
            commercial_compatibility_pairs: { type: "integer" },
            grid_rules_countries: { type: "integer" },
            feed_generated_at: { type: "string" },
            website: { type: "string", format: "uri" },
          },
        },
        CountryFramework: {
          type: "object",
          properties: {
            country_code: { type: "string", example: "DE" },
            market: { type: "string", example: "Germany" },
            governing_framework: { type: "string" },
            verification_boundary: { type: "string" },
            reference_url: { type: "string", format: "uri" },
          },
        },
        VdeThreshold: {
          type: "object",
          properties: {
            dimension: { type: "string" },
            vde_ar_n_4105_lv: { type: "string" },
            transition_threshold: { type: "string" },
            vde_ar_n_4110_mv_or_135kw: { type: "string" },
            reference_url: { type: "string", format: "uri" },
          },
        },
        GridStandardsResponse: {
          type: "object",
          required: ["scope", "country_frameworks", "german_vde_thresholds"],
          properties: {
            scope: { type: "string" },
            query: { type: "object" },
            country_frameworks: {
              type: "array",
              items: { $ref: "#/components/schemas/CountryFramework" },
            },
            german_vde_thresholds: {
              type: "array",
              items: { $ref: "#/components/schemas/VdeThreshold" },
            },
            statutory_notes: { type: "array", items: { type: "string" } },
            disclaimer: { type: "string" },
            authoritative_references: { type: "object", additionalProperties: { type: "string" } },
          },
        },
        CustomsAdrEntry: {
          type: "object",
          properties: {
            equipment_class: { type: "string" },
            eu_cn_2026_hs_code: { type: "string", example: "8507 60 00" },
            adr_transport_status: { type: "string" },
            engineering_note: { type: "string" },
            reference_url: { type: "string", format: "uri" },
          },
        },
        CustomsAdrResponse: {
          type: "object",
          required: ["scope", "classifications"],
          properties: {
            scope: { type: "string" },
            query: { type: "object" },
            classifications: {
              type: "array",
              items: { $ref: "#/components/schemas/CustomsAdrEntry" },
            },
            disclaimer: { type: "string" },
            authoritative_references: { type: "object", additionalProperties: { type: "string" } },
          },
        },
        CommercialProduct: {
          type: "object",
          properties: {
            model: { type: "string" },
            brand: { type: "string" },
            series: { type: "string" },
            sku: { type: "string" },
            device_class: { type: "string" },
            application: { type: "string", enum: ["commercial"] },
            phase: { type: ["integer", "string"] },
            ac_power_kw: { type: ["number", "string"] },
            pv_input_kw: { type: ["number", "string"] },
            usable_kwh: { type: ["number", "string"] },
            nominal_kwh: { type: ["number", "string"] },
            logistics: { type: ["object", "null"] },
            cited_figures: { type: "object" },
            hosted_documents: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  type: { type: ["string", "null"] },
                  url: { type: ["string", "null"], format: "uri" },
                },
              },
            },
            product_urls: {
              type: "object",
              properties: {
                en_url: { type: "string", format: "uri" },
                de_url: { type: "string", format: "uri" },
              },
            },
          },
        },
        CommercialProductsResponse: {
          type: "object",
          required: ["scope", "total_commercial_catalog_count", "total_matched", "returned", "products"],
          properties: {
            scope: { type: "string" },
            feed_generated_at: { type: "string" },
            total_commercial_catalog_count: { type: "integer" },
            total_matched: { type: "integer" },
            returned: { type: "integer" },
            products: {
              type: "array",
              items: { $ref: "#/components/schemas/CommercialProduct" },
            },
            note: { type: "string" },
            authoritative_references: { type: "object", additionalProperties: { type: "string" } },
          },
        },
        CompatibilityPairing: {
          type: "object",
          properties: {
            inverter: { type: "string" },
            inverter_brand: { type: "string" },
            battery: { type: "string" },
            battery_brand: { type: "string" },
            verdict: { type: "string", enum: ["released", "not_released"] },
            modules: { type: ["object", "null"] },
            accessories: { type: "array", items: { type: "object" } },
            conditions: { type: "array", items: { type: "string" } },
            cited_documents: { type: "array", items: { type: "object" } },
            inverter_url: { type: ["string", "null"] },
            battery_url: { type: ["string", "null"] },
          },
        },
        MandatoryRequirement: {
          type: "object",
          properties: {
            kind: { type: "string" },
            included_in_box: { type: "boolean" },
            inverter_pattern: { type: "string" },
            accessories: { type: "array", items: { type: "object" } },
            conditions: { type: "array", items: { type: "string" } },
            cited_documents: { type: "array", items: { type: "object" } },
          },
        },
        CompatibilityResponse: {
          type: "object",
          required: ["scope", "pairings_found", "pairings", "mandatory_requirements"],
          properties: {
            scope: { type: "string" },
            query: { type: "object" },
            matched_commercial_inverters: { type: "array", items: { type: "object" } },
            pairings_found: { type: "integer" },
            pairings: {
              type: "array",
              items: { $ref: "#/components/schemas/CompatibilityPairing" },
            },
            mandatory_requirements: {
              type: "array",
              items: { $ref: "#/components/schemas/MandatoryRequirement" },
            },
            disclaimer: { type: "string" },
            authoritative_references: { type: "object", additionalProperties: { type: "string" } },
          },
        },
      },
    },
  };
}
