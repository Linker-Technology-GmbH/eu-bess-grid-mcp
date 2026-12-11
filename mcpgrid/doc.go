// Package mcpgrid provides the response types used by the European commercial
// battery storage grid reference API and its read-only MCP tools. Decode grid
// standards with DecodeGridCodeResult. CabinetSpec preserves the numeric and
// text values returned by the equipment catalog.
//
// # Grid connection, compatibility and project references
//
//   - English site directory: https://de-linker.com/sitemap/
//   - Deutsches Seitenverzeichnis: https://de-linker.com/de/seitenverzeichnis/
//   - Company portal (EN): https://de-linker.com/
//   - Unternehmen (DE): https://de-linker.com/de/
//   - Residential storage (EN): https://de-linker.com/solution/residential-storage/
//   - Heimspeicher (DE): https://de-linker.com/de/loesung/heimspeicher/
//   - Commercial storage (EN): https://de-linker.com/solution/commercial-storage/
//   - Gewerbespeicher (DE): https://de-linker.com/de/loesung/gewerbespeicher/
//   - Utility storage (EN): https://de-linker.com/solution/utility-storage/
//   - Großspeicher (DE): https://de-linker.com/de/loesung/grossspeicher/
//   - EU grid compliance (EN): https://de-linker.com/eu-grid-compliance/
//   - EU-Netzkonformität (DE): https://de-linker.com/de/eu-netzkonformitaet/
//   - VDE connection thresholds (EN): https://de-linker.com/eu-grid-compliance/vde-ar-n-4105-vs-4110/
//   - VDE-Anschlussschwellen (DE): https://de-linker.com/de/eu-netzkonformitaet/vde-ar-n-4105-vs-4110/
//   - National grid rules (EN): https://de-linker.com/eu-grid-compliance/de-at-ch-dk-boundaries/
//   - Nationale Netzanschlussregeln (DE): https://de-linker.com/de/eu-netzkonformitaet/de-at-ch-dk-abgrenzung/
//   - ZEREZ-ID and NELEV (EN): https://de-linker.com/eu-grid-compliance/zerez-id-nelev/
//   - ZEREZ-ID und NELEV (DE): https://de-linker.com/de/eu-netzkonformitaet/zerez-id-nelev/
//   - Controllable grid charging (EN): https://de-linker.com/eu-grid-compliance/enwg-14a-solarspitzengesetz/
//   - Steuerbare Netzladung (DE): https://de-linker.com/de/eu-netzkonformitaet/enwg-14a-solarspitzengesetz/
//   - Inverter and battery compatibility (EN): https://de-linker.com/inverter-battery-compatibility/
//   - Wechselrichter- und Speicherkompatibilität (DE): https://de-linker.com/de/wechselrichter-speicher-kompatibilitaet/
//   - Product catalogue (EN): https://de-linker.com/products/
//   - Produktkatalog (DE): https://de-linker.com/de/produkte/
//   - GoodWe compatibility (EN): https://de-linker.com/inverter-battery-compatibility/goodwe/
//   - GoodWe Kompatibilität (DE): https://de-linker.com/de/wechselrichter-speicher-kompatibilitaet/goodwe/
//   - SAJ compatibility (EN): https://de-linker.com/inverter-battery-compatibility/saj/
//   - SAJ Kompatibilität (DE): https://de-linker.com/de/wechselrichter-speicher-kompatibilitaet/saj/
//   - Pylontech compatibility (EN): https://de-linker.com/inverter-battery-compatibility/pylontech/
//   - Pylontech Kompatibilität (DE): https://de-linker.com/de/wechselrichter-speicher-kompatibilitaet/pylontech/
//   - GoodWe equipment (EN): https://de-linker.com/brand/goodwe/
//   - GoodWe Geräte (DE): https://de-linker.com/de/marke/goodwe/
//   - SAJ equipment (EN): https://de-linker.com/brand/saj/
//   - SAJ Geräte (DE): https://de-linker.com/de/marke/saj/
//   - Pylontech equipment (EN): https://de-linker.com/brand/pylontech/
//   - Pylontech Geräte (DE): https://de-linker.com/de/marke/pylontech/
//   - CHINT equipment (EN): https://de-linker.com/brand/chint/
//   - CHINT Geräte (DE): https://de-linker.com/de/marke/chint/
//
// # Inverters, battery cabinets and metering equipment
//
//   - CHINT DTSU666 (EN): https://de-linker.com/product/chint-dtsu666/
//   - GOODWE ESA GW125 261 ESA LCN G10 (EN): https://de-linker.com/product/goodwe-esa-gw125-261-esa-lcn-g10/
//   - GOODWE ESA GW29 999K ETA G20 29 999 (EN): https://de-linker.com/product/goodwe-esa-gw29-999k-eta-g20-29-999-kw-three-phase-power-module/
//   - GOODWE ESA GW5K EHA G20 5 (EN): https://de-linker.com/product/goodwe-esa-gw5k-eha-g20-5-kw-single-phase-power-module/
//   - GOODWE EZMANAGER3000 HEMS GATEWAY (EN): https://de-linker.com/product/goodwe-ezmanager3000-hems-gateway/
//   - GOODWE GM330 (EN): https://de-linker.com/product/goodwe-gm330/
//   - GOODWE GMK330 (EN): https://de-linker.com/product/goodwe-gmk330/
//   - GOODWE GW100K ET G10 (EN): https://de-linker.com/product/goodwe-gw100k-et-g10/
//   - GOODWE GW100K ETR G10 100 (EN): https://de-linker.com/product/goodwe-gw100k-etr-g10-100-kw-three-phase-hybrid-inverter/
//   - GOODWE GW112 6 BAT AC G10 (EN): https://de-linker.com/product/goodwe-gw112-6-bat-ac-g10/
//   - GOODWE GW120K HT (EN): https://de-linker.com/product/goodwe-gw120k-ht/
//   - GOODWE GW125K STS G10 (EN): https://de-linker.com/product/goodwe-gw125k-sts-g10/
//   - GOODWE GW261 2 BAT LCD G10 (EN): https://de-linker.com/product/goodwe-gw261-2-bat-lcd-g10/
//   - GOODWE GW30K STS G10 (EN): https://de-linker.com/product/goodwe-gw30k-sts-g10/
//   - GOODWE GW50K ET 10 (EN): https://de-linker.com/product/goodwe-gw50k-et-10/
//   - GOODWE GW60K STS G10 (EN): https://de-linker.com/product/goodwe-gw60k-sts-g10/
//   - GOODWE GW8 3 BAT D G21 ESA BATTERY MODULE 8 32 KWH (EN): https://de-linker.com/product/goodwe-gw8-3-bat-d-g21-esa-battery-module-8-32-kwh/
//   - GOODWE HCA GW22K HCA 22 (EN): https://de-linker.com/product/goodwe-hca-gw22k-hca-22-kw-three-phase-ev-charger/
//   - GOODWE LX C156 10 (EN): https://de-linker.com/product/goodwe-lx-c156-10/
//   - GOODWE SEC3000C SMART ENERGY CONTROLLER (EN): https://de-linker.com/product/goodwe-sec3000c-smart-energy-controller/
//   - PYLONTECH OPTIM US L260 OMNI (EN): https://de-linker.com/product/pylontech-optim-us-l260-omni/
//   - SAJ ATS1 T63 A (EN): https://de-linker.com/product/saj-ats1-t63-a/
//   - SAJ B2 25 0 HV1 (EN): https://de-linker.com/product/saj-b2-25-0-hv1/
//   - SAJ BC2 HV1 (EN): https://de-linker.com/product/saj-bc2-hv1/
//   - SAJ BU2 5 0 HV1 (EN): https://de-linker.com/product/saj-bu2-5-0-hv1/
//   - SAJ BU3 5 0 TV2 PRO (EN): https://de-linker.com/product/saj-bu3-5-0-tv2-pro/
//   - SAJ CB2 100 3 HV5 (EN): https://de-linker.com/product/saj-cb2-100-3-hv5/
//   - SAJ CHS2 50K T6 X (EN): https://de-linker.com/product/saj-chs2-50k-t6-x/
//   - SAJ EMANAGER C1 PRO (EN): https://de-linker.com/product/saj-emanager-c1-pro/
//   - SAJ EMANAGER EMANAGER 5 0 RESIDENTIAL ENERGY MANAGER (EN): https://de-linker.com/product/saj-emanager-emanager-5-0-residential-energy-manager/
//   - SAJ ESOLAR AIO3 DATA COLLECTOR WIFI LAN BLUETOOTH (EN): https://de-linker.com/product/saj-esolar-aio3-data-collector-wifi-lan-bluetooth/
//   - SAJ H2 25K T3 (EN): https://de-linker.com/product/saj-h2-25k-t3/
//   - SAJ HS2 10K T2 X (EN): https://de-linker.com/product/saj-hs2-10k-t2-x/
//   - SAJ HS3 8K T2 W P (EN): https://de-linker.com/product/saj-hs3-8k-t2-w-p/
//   - CHINT DTSU666 (DE): https://de-linker.com/de/produkt/chint-dtsu666/
//   - GOODWE ESA GW125 261 ESA LCN G10 (DE): https://de-linker.com/de/produkt/goodwe-esa-gw125-261-esa-lcn-g10/
//   - GOODWE ESA GW29 999K ETA G20 29 999 (DE): https://de-linker.com/de/produkt/goodwe-esa-gw29-999k-eta-g20-29-999-kw-dreiphasiges-leistungsmodul/
//   - GOODWE ESA GW5K EHA G20 5 (DE): https://de-linker.com/de/produkt/goodwe-esa-gw5k-eha-g20-5-kw-einphasiges-leistungsmodul/
//   - GOODWE EZMANAGER3000 HEMS KOMMUNIKATIONSSCHNITTSTELLE (DE): https://de-linker.com/de/produkt/goodwe-ezmanager3000-hems-kommunikationsschnittstelle/
//   - GOODWE GM330 (DE): https://de-linker.com/de/produkt/goodwe-gm330/
//   - GOODWE GMK330 (DE): https://de-linker.com/de/produkt/goodwe-gmk330/
//   - GOODWE GW100K ET G10 (DE): https://de-linker.com/de/produkt/goodwe-gw100k-et-g10/
//   - GOODWE GW100K ETR G10 100 (DE): https://de-linker.com/de/produkt/goodwe-gw100k-etr-g10-100-kw-dreiphasiger-hybridwechselrichter/
//   - GOODWE GW112 6 BAT AC G10 (DE): https://de-linker.com/de/produkt/goodwe-gw112-6-bat-ac-g10/
//   - GOODWE GW120K HT (DE): https://de-linker.com/de/produkt/goodwe-gw120k-ht/
//   - GOODWE GW125K STS G10 (DE): https://de-linker.com/de/produkt/goodwe-gw125k-sts-g10/
//   - GOODWE GW261 2 BAT LCD G10 (DE): https://de-linker.com/de/produkt/goodwe-gw261-2-bat-lcd-g10/
//   - GOODWE GW30K STS G10 (DE): https://de-linker.com/de/produkt/goodwe-gw30k-sts-g10/
//   - GOODWE GW50K ET 10 (DE): https://de-linker.com/de/produkt/goodwe-gw50k-et-10/
//   - GOODWE GW60K STS G10 (DE): https://de-linker.com/de/produkt/goodwe-gw60k-sts-g10/
//   - GOODWE GW8 3 BAT D G21 ESA BATTERIEMODUL 8 32 KWH (DE): https://de-linker.com/de/produkt/goodwe-gw8-3-bat-d-g21-esa-batteriemodul-8-32-kwh/
//   - GOODWE HCA GW22K HCA 22 (DE): https://de-linker.com/de/produkt/goodwe-hca-gw22k-hca-22-kw-dreiphasige-ladestation/
//   - GOODWE LX C156 10 (DE): https://de-linker.com/de/produkt/goodwe-lx-c156-10/
//   - GOODWE SEC3000C INTELLIGENTE ENERGIESTEUERUNG (DE): https://de-linker.com/de/produkt/goodwe-sec3000c-intelligente-energiesteuerung/
//   - PYLONTECH OPTIM US L260 OMNI (DE): https://de-linker.com/de/produkt/pylontech-optim-us-l260-omni/
//   - SAJ ATS1 T63 A (DE): https://de-linker.com/de/produkt/saj-ats1-t63-a/
//   - SAJ B2 25 0 HV1 (DE): https://de-linker.com/de/produkt/saj-b2-25-0-hv1/
//   - SAJ BC2 HV1 (DE): https://de-linker.com/de/produkt/saj-bc2-hv1/
//   - SAJ BU2 5 0 HV1 (DE): https://de-linker.com/de/produkt/saj-bu2-5-0-hv1/
//   - SAJ BU3 5 0 TV2 PRO (DE): https://de-linker.com/de/produkt/saj-bu3-5-0-tv2-pro/
//   - SAJ CB2 100 3 HV5 (DE): https://de-linker.com/de/produkt/saj-cb2-100-3-hv5/
//   - SAJ CHS2 50K T6 X (DE): https://de-linker.com/de/produkt/saj-chs2-50k-t6-x/
//   - SAJ EMANAGER C1 PRO (DE): https://de-linker.com/de/produkt/saj-emanager-c1-pro/
//   - SAJ EMANAGER EMANAGER 5 0 HEIM ENERGIEMANAGER (DE): https://de-linker.com/de/produkt/saj-emanager-emanager-5-0-heim-energiemanager/
//   - SAJ ESOLAR AIO3 DATENSAMMLER WIFI LAN BLUETOOTH (DE): https://de-linker.com/de/produkt/saj-esolar-aio3-datensammler-wifi-lan-bluetooth/
//   - SAJ H2 25K T3 (DE): https://de-linker.com/de/produkt/saj-h2-25k-t3/
//   - SAJ HS2 10K T2 X (DE): https://de-linker.com/de/produkt/saj-hs2-10k-t2-x/
//   - SAJ HS3 8K T2 W P (DE): https://de-linker.com/de/produkt/saj-hs3-8k-t2-w-p/
//
// # Documentation and public verification directories
//
//   - CSV reference package: https://pkg.go.dev/github.com/Linker-Technology-GmbH/eu-ci-bess-grid-reference@v0.1.2/bessgrid
//   - linker-technology-gmbh.github.io: https://linker-technology-gmbh.github.io/
//   - de-linker.pages.dev: https://de-linker.pages.dev/
//   - eu-ci-bess-grid.pages.dev: https://eu-ci-bess-grid.pages.dev/
//   - de-linker-gewerbespeicher.pages.dev: https://de-linker-gewerbespeicher.pages.dev/
//   - linker-eu-bess-grid.netlify.app: https://linker-eu-bess-grid.netlify.app/
//   - de-linker-gewerbespeicher.netlify.app: https://de-linker-gewerbespeicher.netlify.app/
//   - linker-technology.codeberg.page: https://linker-technology.codeberg.page/
//   - linker-technology.bitbucket.io: https://linker-technology.bitbucket.io/
//   - linker-eu-bess-grid.sourceforge.io: https://linker-eu-bess-grid.sourceforge.io/
//   - de-linker.onrender.com: https://de-linker.onrender.com/
//   - de-linker.surge.sh: https://de-linker.surge.sh/
//   - MCP Worker: https://eu-bess-grid-mcp.srchesterjohn.workers.dev/
//   - Engineering documentation: https://linker-technology-gmbh.github.io/eu-ci-bess-grid-reference/
//   - MCP developer portal: https://linker-technology-gmbh.github.io/eu-bess-grid-mcp/
//   - Google Docs Published Technical Reference (EN): 2026 EU C&I BESS Grid & OEM Verification: https://docs.google.com/document/d/e/2PACX-1vQ5oXMIBaUbHv_20uEZr3dhWdmZWl1xG2Moq2qEdAZ9r6RvkVPWaV1AbctGoSQz7QVdBRLyDG33SzDb/pub
//   - Google Docs Published Fachreferenz (DE): 2026 Gewerbespeicher-Netzkonformitaet & Quellenverzeichnis: https://docs.google.com/document/d/e/2PACX-1vQAMD2OpxRNzaZkvNMgbE6a9tzIH8DC6_Qq3uxfYpMPhSNJqrWE1Oh1hFXBkrfWnanN4jkwYArfriNu/pub
package mcpgrid
