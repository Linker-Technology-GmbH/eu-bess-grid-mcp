// Pure-ESM zero-dependency MCP Server Core for European C&I BESS (30 kW to 5 MWh)
// Maintained by Linker Technology GmbH (Barleben, Germany) - https://de-linker.com/

import {
  OFFLINE_CSV_GRID_RULES,
  OFFLINE_CSV_VDE_THRESHOLDS,
  OFFLINE_CSV_CN_ADR,
  OFFLINE_SITEMAP_XML,
  OFFLINE_FEED_JSON,
} from "./offline-fallback.js";

export const SERVER_INFO = {
  name: "io.github.Linker-Technology-GmbH/eu-bess-grid-mcp",
  title: "EU C&I BESS Grid Compliance & Datasheet Reference",
  version: "1.1.0",
  websiteUrl: "https://de-linker.com/eu-grid-compliance/",
  repositoryUrl: "https://github.com/Linker-Technology-GmbH/eu-bess-grid-mcp",
  zenodoDoi: "https://doi.org/10.5281/zenodo.24770020",
  contactEmail: "chester@de-linker.com",
  contactUrl: "https://de-linker.com/contact/",
};

export const PROTOCOL_VERSION = "2025-03-26";
export const CACHE_TTL_SECONDS = 21600; // 6 hours edge/memory cache
export const FETCH_TIMEOUT_MS = 3500; // Prevent cold-start stalls when upstream is slow/blocked
const FALLBACK_RETRY_SECONDS = 900; // Retry upstream after 15 min when running on offline bundle

const UPSTREAM = {
  feed: "https://de-linker.com/wp-json/linker/v1/engineering-feed",
  sitemap: "https://de-linker.com/product-sitemap1.xml",
  gridRulesCsv:
    "https://raw.githubusercontent.com/Linker-Technology-GmbH/eu-ci-bess-grid-reference/main/data/de-at-ch-dk-grid-rules.csv",
  vdeThresholdsCsv:
    "https://raw.githubusercontent.com/Linker-Technology-GmbH/eu-ci-bess-grid-reference/main/data/vde-4105-vs-4110-thresholds.csv",
  cnAdrCsv:
    "https://raw.githubusercontent.com/Linker-Technology-GmbH/eu-ci-bess-grid-reference/main/data/eu-cn2026-adr-bess-classification.csv",
};

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const TOOLS = [
  {
    name: "lookup_eu_bess_grid_standard",
    title: "Lookup EU C&I BESS Grid Standards (DE / AT / CH / DK)",
    description:
      "Look up statutory European commercial & industrial battery energy storage (30 kW to 5 MWh) grid-connection thresholds and compliance boundaries for Germany (VDE-AR-N 4105, VDE-AR-N 4110, VDE-AR-N 4100 44 A CT metering, 30 kVA zNAS, 135 kW NELEV Sec 2(4), ZEREZ-ID, EnWG 14a), Austria (TOR Erzeuger / OVE R 25), Switzerland (VSE NA/EEA-NE7), and Denmark (Energinet GPD Positivliste). Read-only engineering reference.",
    inputSchema: {
      type: "object",
      properties: {
        country: {
          type: "string",
          enum: ["DE", "AT", "CH", "DK", "ALL"],
          default: "ALL",
          description: "Target European country code or ALL.",
        },
        topic: {
          type: "string",
          enum: [
            "all",
            "vde_4105_vs_4110",
            "zerez_nelev",
            "enwg_14a",
            "metering_44a",
            "znas_30kva",
          ],
          default: "all",
          description: "Optional German threshold topic filter.",
        },
        lang: {
          type: "string",
          enum: ["en", "de"],
          default: "en",
          description: "Preferred reference URL language (en or de).",
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "lookup_bess_customs_adr_classification",
    title: "Lookup EU CN 2026 Customs Codes & ADR Transport Rules",
    description:
      "Look up EU Combined Nomenclature (CN 2026) HS codes and ADR dangerous-goods transport classifications (UN 3480, UN 3481, non-dangerous switchgear/inverters/meters) for commercial BESS hardware shipped across Europe. Read-only reference.",
    inputSchema: {
      type: "object",
      properties: {
        equipment_class: {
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
          description: "Hardware class to filter, or 'all' for the complete 6-class EU table.",
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "search_ci_bess_specs",
    title: "Search Verified EU C&I BESS OEM Specs & Datasheet Citations",
    description:
      "Search publicly documented European commercial & industrial (C&I, 30 kW to 5 MWh) inverters, HV battery racks, all-in-one cabinets, STS switchgear, and EMS controllers (GoodWe, SAJ, Pylontech, Chint) with hosted OEM datasheet PDF links and exact page numbers. Strictly B2B commercial catalog; never returns pricing or residential products.",
    inputSchema: {
      type: "object",
      properties: {
        brand: {
          type: "string",
          enum: ["GoodWe", "SAJ", "Pylontech", "Chint"],
          description: "Optional OEM brand filter.",
        },
        device_class: {
          type: "string",
          enum: [
            "inverters",
            "battery-systems",
            "all-in-one-systems",
            "ems-monitoring",
            "accessories",
          ],
          description: "Optional equipment class filter.",
        },
        min_kw: {
          type: "number",
          description: "Minimum nominal AC power (kW).",
        },
        max_kw: {
          type: "number",
          description: "Maximum nominal AC power (kW).",
        },
        min_kwh: {
          type: "number",
          description: "Minimum usable or nominal battery energy (kWh).",
        },
        max_kwh: {
          type: "number",
          description: "Maximum usable or nominal battery energy (kWh).",
        },
        query: {
          type: "string",
          description: "Optional model, series, or SKU keyword (e.g. 'GW50K-ET-10', 'CHS2', 'L260', 'Lynx').",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 36,
          default: 10,
          description: "Maximum number of commercial models to return (default 10, max 36).",
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "check_inverter_battery_pairing",
    title: "Check Released C&I Inverter-Battery Compatibility & Meter/STS Rules",
    description:
      "Verify whether a commercial three-phase inverter and HV battery rack pairing is listed as released in hosted OEM compatibility documentation, along with mandatory meter, CT, or STS transfer-switch requirements and PDF page citations. Read-only engineering check.",
    inputSchema: {
      type: "object",
      properties: {
        inverter_query: {
          type: "string",
          description: "Commercial inverter model or SKU (e.g. 'GW50K-ET-10', 'GW100K-ET-G10', 'CHS2-50K-T6-X').",
        },
        battery_query: {
          type: "string",
          description: "Optional commercial HV battery model or SKU (e.g. 'LX C101-10', 'GW261.2-BAT-LCD-G10', 'CB2').",
        },
        lang: {
          type: "string",
          enum: ["en", "de"],
          default: "en",
          description: "Language for OEM release conditions and reference links (en or de).",
        },
      },
      required: ["inverter_query"],
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
];

export const RESOURCES = [
  {
    uri: "eu-bess://datasets/de-at-ch-dk-grid-rules.csv",
    name: "DE / AT / CH / DK C&I Grid Compliance Boundaries (CSV)",
    description: "CC-BY-4.0 machine-readable European commercial BESS grid frameworks (VDE, TOR, VSE, Energinet).",
    mimeType: "text/csv",
  },
  {
    uri: "eu-bess://datasets/vde-4105-vs-4110-thresholds.csv",
    name: "German VDE-AR-N 4105 vs 4110 Thresholds (CSV)",
    description: "CC-BY-4.0 threshold table covering 4.6 kVA, 30 kVA zNAS, 44 A CT metering, and 135 kW NELEV.",
    mimeType: "text/csv",
  },
  {
    uri: "eu-bess://datasets/eu-cn2026-adr-bess-classification.csv",
    name: "EU CN 2026 & ADR BESS Classification (CSV)",
    description: "CC-BY-4.0 customs HS codes and UN 3480 / UN 3481 ADR classifications for six BESS hardware classes.",
    mimeType: "text/csv",
  },
];

// In-memory cache (per isolate / CLI process) paired with optional Cloudflare caches.default
const memCache = new Map();

export function clearMemoryCache() {
  memCache.clear();
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const cleaned = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] ?? "").trim();
    });
    return obj;
  });
}

async function fetchCachedText(url, fallbackText = null) {
  const now = Date.now();
  const hit = memCache.get(url);
  if (hit && now - hit.ts < CACHE_TTL_SECONDS * 1000) {
    return hit.text;
  }

  const forceOffline =
    typeof process !== "undefined" &&
    Boolean(process?.env && process.env.EU_BESS_OFFLINE === "1");
  if (forceOffline && fallbackText !== null) {
    memCache.set(url, { text: fallbackText, ts: now });
    return fallbackText;
  }

  // Cloudflare Workers edge cache when running on Workers/Pages
  const cfCache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const cacheKey = cfCache ? new Request(`https://cache.eu-bess-grid-mcp.internal/${encodeURIComponent(url)}`) : null;

  if (cfCache && cacheKey) {
    try {
      const cachedResp = await cfCache.match(cacheKey);
      if (cachedResp) {
        const text = await cachedResp.text();
        memCache.set(url, { text, ts: now });
        return text;
      }
    } catch {
      // ignore edge cache read failures
    }
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;
  try {
    const resp = await fetch(url, {
      signal: controller ? controller.signal : undefined,
      headers: {
        "User-Agent": "Linker-EU-BESS-Grid-MCP/1.1 (+https://de-linker.com/eu-grid-compliance/)",
        Accept: "application/json, text/plain, application/xml, */*",
      },
    });
    if (!resp.ok) {
      throw new Error(`Upstream HTTP ${resp.status} for ${url}`);
    }
    const text = await resp.text();
    memCache.set(url, { text, ts: now });

    if (cfCache && cacheKey) {
      try {
        await cfCache.put(
          cacheKey,
          new Response(text, {
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": `public, max-age=${CACHE_TTL_SECONDS}`,
            },
          })
        );
      } catch {
        // ignore edge cache write failures
      }
    }
    return text;
  } catch (err) {
    if (hit) return hit.text;
    if (fallbackText !== null) {
      memCache.set(url, {
        text: fallbackText,
        ts: now - (CACHE_TTL_SECONDS - FALLBACK_RETRY_SECONDS) * 1000,
      });
      return fallbackText;
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function parseSitemapProductUrls(xml) {
  const urls = [];
  const re = /<loc>(.*?)<\/loc>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    urls.push(m[1].trim());
  }
  const en = urls.filter((u) => u.includes("/product/"));
  const de = urls.filter((u) => u.includes("/de/produkt/"));
  return { en, de };
}

function resolveProductUrls(product, sitemapUrls) {
  const modelKey = norm(product.model);
  const brandKey = norm(product.brand);
  const skuTail = norm(String(product.sku || "").replace(/^DLK-[A-Z]+-/i, ""));

  const matchFromList = (list) => {
    const scored = list
      .map((url) => {
        const slug = url.replace(/\/$/, "").split("/").pop() || "";
        const slugNorm = norm(slug);
        let score = 0;
        if (modelKey && slugNorm.includes(modelKey)) score += 100 + modelKey.length;
        if (skuTail && slugNorm.includes(skuTail)) score += 60 + skuTail.length;
        if (brandKey && slugNorm.includes(brandKey)) score += 15;
        return { url, score };
      })
      .filter((x) => x.score >= 60)
      .sort((a, b) => b.score - a.score);
    return scored[0]?.url || null;
  };

  return {
    en_url: matchFromList(sitemapUrls.en) || "https://de-linker.com/solution/commercial-storage/",
    de_url: matchFromList(sitemapUrls.de) || "https://de-linker.com/de/loesung/gewerbespeicher/",
  };
}

export async function loadDataBundle() {
  const [feedText, sitemapText, gridRulesText, vdeText, cnAdrText] = await Promise.all([
    fetchCachedText(UPSTREAM.feed, OFFLINE_FEED_JSON),
    fetchCachedText(UPSTREAM.sitemap, OFFLINE_SITEMAP_XML),
    fetchCachedText(UPSTREAM.gridRulesCsv, OFFLINE_CSV_GRID_RULES),
    fetchCachedText(UPSTREAM.vdeThresholdsCsv, OFFLINE_CSV_VDE_THRESHOLDS),
    fetchCachedText(UPSTREAM.cnAdrCsv, OFFLINE_CSV_CN_ADR),
  ]);

  const feed = JSON.parse(feedText);
  const sitemapUrls = parseSitemapProductUrls(sitemapText);
  const allProducts = Array.isArray(feed.products) ? feed.products : [];
  const commercialProducts = allProducts.filter((p) => p.application === "commercial");
  const commercialIds = new Set(commercialProducts.map((p) => p.id));
  const productById = new Map(allProducts.map((p) => [p.id, p]));

  const allPairs = Array.isArray(feed.compatibility?.pairs) ? feed.compatibility.pairs : [];
  const commercialPairs = allPairs.filter(
    (p) => commercialIds.has(p.inverter_product_id) || commercialIds.has(p.battery_product_id)
  );
  const requirements = Array.isArray(feed.compatibility?.requirements)
    ? feed.compatibility.requirements
    : [];

  return {
    generated_at: feed.generated_at,
    source_revision: feed.source_revision,
    commercialProducts,
    commercialIds,
    productById,
    commercialPairs,
    requirements,
    sitemapUrls,
    csvRaw: {
      gridRules: gridRulesText,
      vdeThresholds: vdeText,
      cnAdr: cnAdrText,
    },
    gridRules: parseCsv(gridRulesText),
    vdeThresholds: parseCsv(vdeText),
    cnAdr: parseCsv(cnAdrText),
  };
}

function toNum(v) {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function extractCompactFigures(figures) {
  if (!figures || typeof figures !== "object") return {};
  const priorityKeys = [
    "ac_output_kw_nominal",
    "ac_output_kw_max",
    "nominal_apparent_power_kva",
    "max_apparent_power_kva",
    "backup_power_kw",
    "max_pv_input_kw",
    "system_usable_energy_kwh",
    "nominal_energy_kwh",
    "nominal_voltage_v",
    "max_charge_discharge_current_a",
    "ip_rating",
    "transfer_time_ms",
    "grid_standards",
  ];
  const out = {};
  const keys = Object.keys(figures);
  const ordered = [
    ...priorityKeys.filter((k) => keys.includes(k)),
    ...keys.filter((k) => !priorityKeys.includes(k)).slice(0, 8),
  ];
  for (const k of ordered.slice(0, 14)) {
    const item = figures[k];
    if (!item || typeof item !== "object") continue;
    out[k] = {
      value: item.value ?? "unknown",
      unit: item.unit ?? null,
      citation: item.citation
        ? {
            doc: item.citation.doc || null,
            page: item.citation.page ?? null,
            url: item.citation.url || null,
          }
        : null,
    };
  }
  return out;
}

function buildLinks(lang = "en") {
  const isDe = lang === "de";
  return {
    grid_compliance_hub: isDe
      ? "https://de-linker.com/de/eu-netzkonformitaet/"
      : "https://de-linker.com/eu-grid-compliance/",
    vde_4105_vs_4110: isDe
      ? "https://de-linker.com/de/eu-netzkonformitaet/vde-ar-n-4105-vs-4110/"
      : "https://de-linker.com/eu-grid-compliance/vde-ar-n-4105-vs-4110/",
    dach_dk_boundaries: isDe
      ? "https://de-linker.com/de/eu-netzkonformitaet/de-at-ch-dk-grenzen/"
      : "https://de-linker.com/eu-grid-compliance/de-at-ch-dk-boundaries/",
    commercial_storage: isDe
      ? "https://de-linker.com/de/loesung/gewerbespeicher/"
      : "https://de-linker.com/solution/commercial-storage/",
    compatibility_matrix: isDe
      ? "https://de-linker.com/de/wechselrichter-speicher-kompatibilitaet/"
      : "https://de-linker.com/inverter-battery-compatibility/",
    project_quote_desk: isDe ? "https://de-linker.com/de/kontakt/" : "https://de-linker.com/contact/",
    contact_email: SERVER_INFO.contactEmail,
    zenodo_dataset_doi: SERVER_INFO.zenodoDoi,
  };
}

export async function executeTool(name, args = {}) {
  const data = await loadDataBundle();
  const lang = args.lang === "de" ? "de" : "en";
  const links = buildLinks(lang);

  if (name === "lookup_eu_bess_grid_standard") {
    const country = String(args.country || "ALL").toUpperCase();
    const topic = String(args.topic || "all").toLowerCase();

    const rules =
      country === "ALL"
        ? data.gridRules
        : data.gridRules.filter((r) => String(r.country_code).toUpperCase() === country);

    let thresholds = data.vdeThresholds;
    if (topic !== "all" && topic !== "vde_4105_vs_4110") {
      const topicMap = {
        znas_30kva: "grid_protection",
        metering_44a: "metering",
        zerez_nelev: "plant_certification",
        enwg_14a: "metering",
      };
      const kw = topicMap[topic] || "";
      if (kw) {
        thresholds = thresholds.filter((t) =>
          String(t.dimension || "").toLowerCase().includes(kw)
        );
      }
    }

    const extraNotes = [];
    if (country === "DE" || country === "ALL") {
      extraNotes.push(
        "Germany § 14a EnWG applies to controllable consumption devices above 4.2 kW (e.g., grid-charging commercial batteries) with DSO dimmability control requirements.",
        "Germany § 2(4) NELEV allows qualifying Type B plants (up to 270 kW agreed export and 500 kW installed active power, subject to local DSO protection and voltage checks) to use a simplified evidence route at >= 135 kW."
      );
    }

    return {
      scope: "European B2B C&I Battery Energy Storage (30 kW to 5 MWh) - Read-Only Regulatory Reference",
      query: { country, topic, lang },
      country_frameworks: rules,
      german_vde_thresholds: country === "ALL" || country === "DE" ? thresholds : [],
      statutory_notes: extraNotes,
      disclaimer:
        "Reference compiled from published European grid rules and open CC-BY-4.0 datasets. Final grid-connection permission rests solely with the local DSO (VNB) and accredited plant certifier.",
      authoritative_references: {
        grid_compliance_hub: links.grid_compliance_hub,
        vde_4105_vs_4110: links.vde_4105_vs_4110,
        dach_dk_boundaries: links.dach_dk_boundaries,
        zenodo_dataset_doi: links.zenodo_dataset_doi,
        project_engineering_desk: `${links.contact_email} | ${links.project_quote_desk}`,
      },
    };
  }

  if (name === "lookup_bess_customs_adr_classification") {
    const eq = String(args.equipment_class || "all").toLowerCase();
    const filterMap = {
      inverter: ["inverter"],
      battery_rack: ["lfp_battery"],
      all_in_one_cabinet: ["all_in_one"],
      control_unit: ["control_top"],
      switchgear: ["sts_ats"],
      ems_accessory: ["meters", "ct_kits", "control_top", "sts_ats"],
    };

    let rows = data.cnAdr;
    if (eq !== "all" && filterMap[eq]) {
      rows = rows.filter((r) =>
        filterMap[eq].some((kw) => String(r.equipment_class || "").toLowerCase().includes(kw))
      );
    }

    return {
      scope: "EU Combined Nomenclature (CN 2026) & ADR Road Transport Reference for C&I BESS Hardware",
      query: { equipment_class: eq },
      classifications: rows,
      disclaimer:
        "Indicative engineering classification reference. Confirm binding tariff classification (BTI / vZTA) and ADR P903/LP903 packaging certificates with your customs broker and OEM MSDS before dispatch.",
      authoritative_references: {
        dach_dk_boundaries: links.dach_dk_boundaries,
        zenodo_dataset_doi: links.zenodo_dataset_doi,
        project_engineering_desk: `${links.contact_email} | ${links.project_quote_desk}`,
      },
    };
  }

  if (name === "search_ci_bess_specs") {
    const brand = args.brand ? String(args.brand).toLowerCase() : null;
    const deviceClass = args.device_class ? String(args.device_class).toLowerCase() : null;
    const minKw = toNum(args.min_kw);
    const maxKw = toNum(args.max_kw);
    const minKwh = toNum(args.min_kwh);
    const maxKwh = toNum(args.max_kwh);
    const query = args.query ? String(args.query).trim().toLowerCase() : null;
    const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 36);

    let matches = data.commercialProducts.filter((p) => {
      if (brand && String(p.brand || "").toLowerCase() !== brand) return false;
      if (deviceClass && String(p.device_class || "").toLowerCase() !== deviceClass) return false;

      const kw = toNum(p.ac_power_kw);
      if (minKw !== null && (kw === null || kw < minKw)) return false;
      if (maxKw !== null && (kw === null || kw > maxKw)) return false;

      const kwh = toNum(p.usable_kwh) ?? toNum(p.nominal_kwh);
      if (minKwh !== null && (kwh === null || kwh < minKwh)) return false;
      if (maxKwh !== null && (kwh === null || kwh > maxKwh)) return false;

      if (query) {
        const hay = `${p.brand} ${p.model} ${p.series} ${p.sku} ${p.device_class}`.toLowerCase();
        const hayNorm = norm(hay);
        const qNorm = norm(query);
        if (!hay.includes(query) && (!qNorm || !hayNorm.includes(qNorm))) return false;
      }
      return true;
    });

    const totalMatched = matches.length;
    matches = matches.slice(0, limit).map((p) => {
      const urls = resolveProductUrls(p, data.sitemapUrls);
      const hostedDocs = Array.isArray(p.documents)
        ? p.documents.slice(0, 6).map((d) => ({
            title: d.title || d.name || d.type || "OEM Document",
            type: d.type || null,
            url: d.url || null,
          }))
        : [];
      return {
        model: p.model,
        brand: p.brand,
        series: p.series || "unknown",
        sku: p.sku,
        device_class: p.device_class,
        application: p.application,
        phase: p.phase ?? "unknown",
        ac_power_kw: p.ac_power_kw ?? "unknown",
        pv_input_kw: p.pv_input_kw ?? "unknown",
        usable_kwh: p.usable_kwh ?? "unknown",
        nominal_kwh: p.nominal_kwh ?? "unknown",
        logistics: p.logistics || null,
        cited_figures: extractCompactFigures(p.figures),
        hosted_documents: hostedDocs,
        product_urls: urls,
      };
    });

    return {
      scope: "Commercial & Industrial BESS Catalog Only (36 public C&I models; zero pricing, zero residential SKUs)",
      feed_generated_at: data.generated_at,
      total_commercial_catalog_count: data.commercialProducts.length,
      total_matched: totalMatched,
      returned: matches.length,
      products: matches,
      note:
        "Commercial B2B projects are quoted individually based on site load profile, grid-connection rules, and BOM scope. Pricing is intentionally excluded from this read-only engineering feed.",
      authoritative_references: {
        commercial_storage_hub: links.commercial_storage,
        compatibility_matrix: links.compatibility_matrix,
        project_engineering_desk: `${links.contact_email} | ${links.project_quote_desk}`,
      },
    };
  }

  if (name === "check_inverter_battery_pairing") {
    const invQ = String(args.inverter_query || "").trim();
    const batQ = args.battery_query ? String(args.battery_query).trim() : "";
    if (!invQ) {
      throw new Error("inverter_query is required (e.g. 'GW50K-ET-10').");
    }
    const invNorm = norm(invQ);
    const batNorm = norm(batQ);

    const matchingInverters = data.commercialProducts.filter((p) => {
      const h = norm(`${p.brand} ${p.model} ${p.sku} ${p.series}`);
      return h.includes(invNorm) || invNorm.includes(norm(p.model));
    });
    const invIds = new Set(matchingInverters.map((p) => p.id));

    const matchedPairs = data.commercialPairs
      .filter((pair) => {
        const invProd = data.productById.get(pair.inverter_product_id);
        const batProd = data.productById.get(pair.battery_product_id);
        const invHit =
          invIds.has(pair.inverter_product_id) ||
          norm(pair.inverter || invProd?.model || "").includes(invNorm);
        if (!invHit) return false;
        if (!batNorm) return true;
        const batHay = norm(
          `${pair.battery || ""} ${batProd?.brand || ""} ${batProd?.model || ""} ${batProd?.sku || ""}`
        );
        return batHay.includes(batNorm) || batNorm.includes(norm(batProd?.model || ""));
      })
      .sort((a, b) => (a.verdict === "released" ? -1 : 1) - (b.verdict === "released" ? -1 : 1))
      .slice(0, 15)
      .map((pair) => {
        const invProd = data.productById.get(pair.inverter_product_id);
        const batProd = data.productById.get(pair.battery_product_id);
        return {
          inverter: invProd?.model || pair.inverter || String(pair.inverter_product_id),
          inverter_brand: invProd?.brand || "unknown",
          battery: batProd?.model || pair.battery || String(pair.battery_product_id),
          battery_brand: batProd?.brand || "unknown",
          verdict: pair.verdict,
          modules: pair.modules || null,
          accessories: pair.accessories || [],
          conditions: (pair.conditions || []).map((c) => c[lang] || c.en || c.de || ""),
          cited_documents: (pair.documents || []).slice(0, 4),
          inverter_url: invProd ? resolveProductUrls(invProd, data.sitemapUrls).en_url : null,
          battery_url: batProd ? resolveProductUrls(batProd, data.sitemapUrls).en_url : null,
        };
      });

    // Match mandatory meter / CT / STS requirements by regex on inverter model
    const invModelsToCheck = matchingInverters.length
      ? matchingInverters.map((p) => p.model)
      : [invQ];
    const matchedRequirements = data.requirements
      .filter((req) => {
        if (!req.inverter) return false;
        try {
          const rx = new RegExp(req.inverter, "i");
          return invModelsToCheck.some((m) => rx.test(m));
        } catch {
          return false;
        }
      })
      .map((req) => ({
        kind: req.kind,
        included_in_box: Boolean(req.included),
        inverter_pattern: req.inverter,
        accessories: req.accessories || [],
        conditions: (req.conditions || []).map((c) => c[lang] || c.en || c.de || ""),
        cited_documents: (req.documents || []).slice(0, 3),
      }));

    return {
      scope: "Commercial C&I Two-Way Inverter-Battery Compatibility & Mandatory Accessory Verification",
      query: { inverter_query: invQ, battery_query: batQ || null, lang },
      matched_commercial_inverters: matchingInverters.map((p) => ({
        brand: p.brand,
        model: p.model,
        sku: p.sku,
        ac_power_kw: p.ac_power_kw,
      })),
      pairings_found: matchedPairs.length,
      pairings: matchedPairs,
      mandatory_requirements: matchedRequirements,
      disclaimer:
        "A 'not_released' verdict means the cited OEM documents do not explicitly list that combination; always verify latest OEM compatibility lists and firmware versions before commissioning.",
      authoritative_references: {
        compatibility_matrix: links.compatibility_matrix,
        commercial_storage_hub: links.commercial_storage,
        project_engineering_desk: `${links.contact_email} | ${links.project_quote_desk}`,
      },
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

export async function queryCompatibilityRest(args = {}) {
  if (args.inverter_query && String(args.inverter_query).trim()) {
    return executeTool("check_inverter_battery_pairing", args);
  }
  const data = await loadDataBundle();
  const lang = args.lang === "de" ? "de" : "en";
  const links = buildLinks(lang);
  const batQ = args.battery_query ? String(args.battery_query).trim() : "";
  const batNorm = norm(batQ);
  const limit = Math.min(Math.max(Number(args.limit) || 25, 1), 100);

  const matchedPairs = data.commercialPairs
    .filter((pair) => {
      if (!batNorm && pair.verdict !== "released") return false;
      if (!batNorm) return true;
      const batProd = data.productById.get(pair.battery_product_id);
      const batHay = norm(
        `${pair.battery || ""} ${batProd?.brand || ""} ${batProd?.model || ""} ${batProd?.sku || ""}`
      );
      return batHay.includes(batNorm) || batNorm.includes(norm(batProd?.model || ""));
    })
    .sort((a, b) => (a.verdict === "released" ? -1 : 1) - (b.verdict === "released" ? -1 : 1))
    .slice(0, limit)
    .map((pair) => {
      const invProd = data.productById.get(pair.inverter_product_id);
      const batProd = data.productById.get(pair.battery_product_id);
      return {
        inverter: invProd?.model || pair.inverter || String(pair.inverter_product_id),
        inverter_brand: invProd?.brand || "unknown",
        battery: batProd?.model || pair.battery || String(pair.battery_product_id),
        battery_brand: batProd?.brand || "unknown",
        verdict: pair.verdict,
        modules: pair.modules || null,
        accessories: pair.accessories || [],
        conditions: (pair.conditions || []).map((c) => c[lang] || c.en || c.de || ""),
        cited_documents: (pair.documents || []).slice(0, 4),
        inverter_url: invProd ? resolveProductUrls(invProd, data.sitemapUrls).en_url : null,
        battery_url: batProd ? resolveProductUrls(batProd, data.sitemapUrls).en_url : null,
      };
    });

  const commercialModels = data.commercialProducts.map((p) => p.model);
  const commercialReqs = data.requirements
    .filter((req) => {
      if (!req.inverter) return false;
      try {
        const rx = new RegExp(req.inverter, "i");
        return commercialModels.some((m) => rx.test(m));
      } catch {
        return false;
      }
    })
    .slice(0, 20)
    .map((req) => ({
      kind: req.kind,
      included_in_box: Boolean(req.included),
      inverter_pattern: req.inverter,
      accessories: req.accessories || [],
      conditions: (req.conditions || []).map((c) => c[lang] || c.en || c.de || ""),
      cited_documents: (req.documents || []).slice(0, 3),
    }));

  return {
    scope: "Commercial C&I Two-Way Inverter-Battery Compatibility & Mandatory Accessory Summary",
    query: { inverter_query: null, battery_query: batQ || null, lang, limit },
    pairings_found: matchedPairs.length,
    pairings: matchedPairs,
    mandatory_requirements: commercialReqs,
    disclaimer:
      "Summary defaults to released commercial pairings when inverter_query is omitted. Pass ?inverter_query=GW50K-ET-10 for model-specific released and not_released records.",
    authoritative_references: {
      compatibility_matrix: links.compatibility_matrix,
      commercial_storage_hub: links.commercial_storage,
      project_engineering_desk: `${links.contact_email} | ${links.project_quote_desk}`,
    },
  };
}

export async function readResource(uri) {
  const data = await loadDataBundle();
  const map = {
    "eu-bess://datasets/de-at-ch-dk-grid-rules.csv": data.csvRaw.gridRules,
    "eu-bess://datasets/vde-4105-vs-4110-thresholds.csv": data.csvRaw.vdeThresholds,
    "eu-bess://datasets/eu-cn2026-adr-bess-classification.csv": data.csvRaw.cnAdr,
  };
  if (!(uri in map)) {
    throw new Error(`Resource not found: ${uri}`);
  }
  return {
    contents: [
      {
        uri,
        mimeType: "text/csv",
        text: map[uri],
      },
    ],
  };
}

export async function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || !msg.method) {
    return {
      jsonrpc: "2.0",
      id: msg?.id ?? null,
      error: { code: -32600, message: "Invalid JSON-RPC 2.0 request" },
    };
  }

  const { id, method, params } = msg;

  // Notifications carry no id and expect no JSON-RPC response body
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  try {
    if (method === "initialize") {
      const requestedVersion =
        typeof params?.protocolVersion === "string" ? params.protocolVersion : PROTOCOL_VERSION;
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: requestedVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          serverInfo: {
            name: SERVER_INFO.name,
            title: SERVER_INFO.title,
            version: SERVER_INFO.version,
            websiteUrl: SERVER_INFO.websiteUrl,
          },
          instructions:
            "Read-only European C&I battery energy storage (30 kW to 5 MWh) grid compliance, CN 2026/ADR logistics, OEM datasheet specification, and two-way inverter-battery compatibility server operated by Linker Technology GmbH (Barleben, Germany). Never fabricates pricing or unverified specs; direct B2B project quotes to chester@de-linker.com or https://de-linker.com/contact/.",
        },
      };
    }

    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }

    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }

    if (method === "tools/call") {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      const payload = await executeTool(toolName, toolArgs);
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(payload, null, 2),
            },
          ],
          structuredContent: payload,
          isError: false,
        },
      };
    }

    if (method === "resources/list") {
      return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
    }

    if (method === "resources/read") {
      const res = await readResource(params?.uri);
      return { jsonrpc: "2.0", id, result: res };
    }

    if (method === "prompts/list") {
      return { jsonrpc: "2.0", id, result: { prompts: [] } };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        content: [
          {
            type: "text",
            text: `Error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      },
    };
  }
}
