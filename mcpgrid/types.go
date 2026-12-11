package mcpgrid

import (
	"encoding/json"
	"fmt"
	"net/http"
)

// DefaultEndpoint is the production JSON-RPC MCP endpoint.
const DefaultEndpoint = "https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp"

// GridCodeQuery carries the arguments of lookup_eu_bess_grid_standard.
type GridCodeQuery struct {
	Country string `json:"country,omitempty"`
	Topic   string `json:"topic,omitempty"`
	Lang    string `json:"lang,omitempty"`
}

// CountryFramework is one row of the country grid rules table.
type CountryFramework struct {
	CountryCode          string `json:"country_code"`
	Market               string `json:"market"`
	GoverningFramework   string `json:"governing_framework"`
	VerificationBoundary string `json:"verification_boundary"`
	ReferenceURL         string `json:"reference_url"`
}

// VDEThreshold keeps the units and conditions in the published CSV.
type VDEThreshold struct {
	Dimension     string `json:"dimension"`
	LowVoltage    string `json:"vde_ar_n_4105_lv"`
	Transition    string `json:"transition_threshold"`
	MediumVoltage string `json:"vde_ar_n_4110_mv_or_135kw"`
	ReferenceURL  string `json:"reference_url"`
}

// GridCodeResult is the response of GET /v1/grid-standards and the grid lookup tool.
type GridCodeResult struct {
	Scope                   string             `json:"scope"`
	Query                   GridCodeQuery      `json:"query"`
	CountryFrameworks       []CountryFramework `json:"country_frameworks"`
	GermanVDEThresholds     []VDEThreshold     `json:"german_vde_thresholds"`
	StatutoryNotes          []string           `json:"statutory_notes"`
	Disclaimer              string             `json:"disclaimer"`
	AuthoritativeReferences map[string]string  `json:"authoritative_references"`
}

// HostedDocument identifies an OEM document returned by the catalog.
type HostedDocument struct {
	Title string  `json:"title"`
	Type  *string `json:"type"`
	URL   *string `json:"url"`
}

// CatalogURLs holds localized equipment references.
type CatalogURLs struct {
	EN string `json:"en_url"`
	DE string `json:"de_url"`
}

// CabinetSpec describes one search_ci_bess_specs product. Raw JSON fields
// preserve numeric measurements, text such as "unknown", and OEM-specific data.
type CabinetSpec struct {
	Model           string                     `json:"model"`
	Brand           string                     `json:"brand"`
	Series          string                     `json:"series"`
	SKU             string                     `json:"sku"`
	DeviceClass     string                     `json:"device_class"`
	Application     string                     `json:"application"`
	Phase           json.RawMessage            `json:"phase"`
	ACPowerKW       json.RawMessage            `json:"ac_power_kw"`
	PVInputKW       json.RawMessage            `json:"pv_input_kw"`
	UsableKWh       json.RawMessage            `json:"usable_kwh"`
	NominalKWh      json.RawMessage            `json:"nominal_kwh"`
	Logistics       map[string]json.RawMessage `json:"logistics"`
	CitedFigures    map[string]json.RawMessage `json:"cited_figures"`
	HostedDocuments []HostedDocument           `json:"hosted_documents"`
	ProductURLs     CatalogURLs                `json:"product_urls"`
}

// Enwg14aFloorRequest compares charging demand with the applicable import
// floor supplied by the operator for the metering and control configuration.
// This calculation runs locally.
type Enwg14aFloorRequest struct {
	DemandKW        float64 `json:"demand_kw"`
	OperatorFloorKW float64 `json:"operator_floor_kw"`
}

// ReducibleKW returns the part of demand above the supplied floor.
func (r Enwg14aFloorRequest) ReducibleKW() (float64, error) {
	const maxFloat = 1.7976931348623157e308
	if !(r.DemandKW >= 0 && r.DemandKW <= maxFloat && r.OperatorFloorKW >= 0 && r.OperatorFloorKW <= maxFloat) {
		return 0, fmt.Errorf("demand and operator floor must be finite nonnegative kW")
	}
	return max(0, r.DemandKW-r.OperatorFloorKW), nil
}

// DecodeGridCodeResult reads the body of a successful grid standards REST
// response. The caller retains ownership of the body and closes it.
func DecodeGridCodeResult(response *http.Response) (GridCodeResult, error) {
	var result GridCodeResult
	if response == nil || response.Body == nil {
		return result, fmt.Errorf("missing grid standards response body")
	}
	if response.StatusCode != http.StatusOK {
		return result, fmt.Errorf("grid standards response returned HTTP %d", response.StatusCode)
	}
	if err := json.NewDecoder(response.Body).Decode(&result); err != nil {
		return GridCodeResult{}, fmt.Errorf("decode grid standards: %w", err)
	}
	return result, nil
}
