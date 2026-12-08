package national

import (
	"context"
	"time"

	"go.laravel.com/model"

	"app/models"
)

type Summary struct {
	ActiveDisasters     int64 `json:"active_disasters"`
	AffectedPopulation  int64 `json:"affected_population"`
	DisplacedPopulation int64 `json:"displaced_population"`
	Casualties          int64 `json:"casualties"`
	Shelters            int64 `json:"shelters"`
	ShelterCapacity     int64 `json:"shelter_capacity"`
	ShelterOccupancy    int64 `json:"shelter_occupancy"`
	VolcanoesSiaga      int64 `json:"volcanoes_siaga"`
	Provinces           int64 `json:"provinces"`
	Predictions         int64 `json:"predictions"`
	HighRisk            int64 `json:"high_risk"`
	Reports24h          int64 `json:"reports_24h"`
	ReadinessPct        int64 `json:"readiness_pct"`
	TopRiskScore        int64 `json:"top_risk_score"`
}

var activeStatuses = []string{"waspada", "siaga", "tanggap", "terkendali"}

func LoadSummary(ctx context.Context) (Summary, error) {
	var summary Summary

	disasters, err := model.Query[models.Disaster]().WhereIn("status", activeStatuses).Get(ctx)
	if err != nil {
		return summary, err
	}

	summary.ActiveDisasters = int64(len(disasters))
	for _, d := range disasters {
		summary.AffectedPopulation += d.AffectedPopulation
		summary.DisplacedPopulation += d.DisplacedPopulation
		summary.Casualties += d.Casualties
	}

	shelters, err := model.Query[models.Shelter]().Get(ctx)
	if err != nil {
		return summary, err
	}
	summary.Shelters = int64(len(shelters))
	for _, s := range shelters {
		summary.ShelterCapacity += s.Capacity
		summary.ShelterOccupancy += s.Occupancy
	}

	count, err := model.Query[models.Volcano]().WhereGe("status_level", 3).Count(ctx)
	summary.VolcanoesSiaga = int64(count)
	if err != nil {
		return summary, err
	}
	count, err = model.Query[models.Province]().Count(ctx)
	summary.Provinces = int64(count)
	if err != nil {
		return summary, err
	}
	count, err = model.Query[models.Prediction]().Count(ctx)
	summary.Predictions = int64(count)
	if err != nil {
		return summary, err
	}
	count, err = model.Query[models.Prediction]().WhereIn("risk_level", []string{"tinggi", "ekstrem"}).Count(ctx)
	summary.HighRisk = int64(count)
	if err != nil {
		return summary, err
	}
	count, err = model.Query[models.CitizenReport]().Where("reported_at", ">", time.Now().UTC().Add(-24*time.Hour)).Count(ctx)
	summary.Reports24h = int64(count)
	if err != nil {
		return summary, err
	}

	if summary.Predictions > 0 {
		top, err := model.Query[models.Prediction]().OrderByDesc("risk_score").First(ctx)
		if err != nil {
			return summary, err
		}
		summary.TopRiskScore = top.RiskScore
	}

	readiness, err := model.Query[models.ReadinessItem]().WhereEq("cycle", "pra").Get(ctx)
	if err != nil {
		return summary, err
	}
	summary.ReadinessPct = readinessPercent(readiness)

	return summary, nil
}

type MapData struct {
	Provinces   []models.Province        `json:"provinces"`
	Disasters   []models.Disaster        `json:"disasters"`
	Volcanoes   []models.Volcano         `json:"volcanoes"`
	Shelters    []models.Shelter         `json:"shelters"`
	Routes      []models.EvacuationRoute `json:"routes"`
	Predictions []models.Prediction      `json:"predictions"`
	Reports     []models.CitizenReport   `json:"reports"`
	GeoJSONURL  string                   `json:"geojson_url"`
}

func LoadMapData(ctx context.Context) (MapData, error) {
	data := MapData{GeoJSONURL: "/geo/indonesia-38-provinces.geojson"}

	provinces, err := model.Query[models.Province]().OrderByDesc("risk_index").Get(ctx)
	if err != nil {
		return data, err
	}
	data.Provinces = provinces

	disasters, err := model.Query[models.Disaster]().
		With("disaster_type", "province", "volcano").
		OrderByDesc("started_at").Limit(150).Get(ctx)
	if err != nil {
		return data, err
	}
	data.Disasters = disasters

	volcanoes, err := model.Query[models.Volcano]().
		With("province").OrderByDesc("status_level").Get(ctx)
	if err != nil {
		return data, err
	}
	data.Volcanoes = volcanoes

	shelters, err := model.Query[models.Shelter]().With("volcano").Get(ctx)
	if err != nil {
		return data, err
	}
	data.Shelters = shelters

	routes, err := model.Query[models.EvacuationRoute]().With("to_shelter", "volcano").Get(ctx)
	if err != nil {
		return data, err
	}
	data.Routes = routes

	predictions, err := model.Query[models.Prediction]().
		With("disaster_type", "province", "volcano").
		OrderByDesc("risk_score").Get(ctx)
	if err != nil {
		return data, err
	}
	data.Predictions = predictions

	reports, err := model.Query[models.CitizenReport]().
		Where("reported_at", ">", time.Now().UTC().Add(-72*time.Hour)).
		OrderByDesc("reported_at").Limit(300).Get(ctx)
	if err != nil {
		return data, err
	}
	data.Reports = reports

	return data, nil
}

type ReadinessGroup struct {
	Cycle    string                 `json:"cycle"`
	Items    []models.ReadinessItem `json:"items"`
	Progress int64                  `json:"progress"`
}

func LoadReadiness(ctx context.Context) ([]ReadinessGroup, error) {
	items, err := model.Query[models.ReadinessItem]().OrderBy("cluster").Get(ctx)
	if err != nil {
		return nil, err
	}

	groups := []ReadinessGroup{
		{Cycle: "pra"}, {Cycle: "saat"}, {Cycle: "pasca"},
	}
	index := map[string]int{"pra": 0, "saat": 1, "pasca": 2}
	for _, item := range items {
		i := index[item.Cycle]
		groups[i].Items = append(groups[i].Items, item)
	}
	for i := range groups {
		groups[i].Progress = readinessPercent(groups[i].Items)
	}

	return groups, nil
}

func readinessPercent(items []models.ReadinessItem) int64 {
	if len(items) == 0 {
		return 0
	}

	var total int64
	for _, item := range items {
		if item.TargetValue == 0 {
			continue
		}
		ratio := float64(item.AchievedValue) / float64(item.TargetValue)
		if ratio > 1 {
			ratio = 1
		}
		total += int64(ratio * 100)
	}

	return total / int64(len(items))
}
