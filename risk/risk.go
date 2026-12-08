package risk

import (
	"context"
	"fmt"
	"math"
	"sort"
	"strings"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/advisor"
	"app/ai"
	"app/models"
	"app/support/geo"
)

const ModelVersion = "risk-engine-v1.2"

// Engine scores hazards from live feeds, history, exposure, and readiness data.
type Engine struct {
	AI *ai.Client
}

type Result struct {
	Predictions int
	Solutions   int
	TopScore    int64
}

func (e *Engine) Refresh(ctx context.Context) (Result, error) {
	var result Result

	now := time.Now().UTC()
	weekAgo := now.AddDate(0, 0, -7)
	yearAgo := now.AddDate(-1, 0, 0)

	provinces, err := model.Query[models.Province]().Get(ctx)
	if err != nil {
		return result, err
	}
	volcanoes, err := model.Query[models.Volcano]().With("province").OrderByDesc("status_level").Get(ctx)
	if err != nil {
		return result, err
	}
	disasterTypes, err := model.Query[models.DisasterType]().Get(ctx)
	if err != nil {
		return result, err
	}
	quakes, err := model.Query[models.BMKGEvent]().Where("occurred_at", ">", weekAgo).Get(ctx)
	if err != nil {
		return result, err
	}
	reports, err := model.Query[models.CitizenReport]().Where("reported_at", ">", weekAgo).Get(ctx)
	if err != nil {
		return result, err
	}
	history, err := model.Query[models.Disaster]().With("disaster_type").Where("started_at", ">", yearAgo).Get(ctx)
	if err != nil {
		return result, err
	}
	routes, err := model.Query[models.EvacuationRoute]().With("to_shelter").OrderByDesc("estimated_minutes").Get(ctx)
	if err != nil {
		return result, err
	}
	readiness, err := model.Query[models.ReadinessItem]().WhereEq("cycle", "pra").Get(ctx)
	if err != nil {
		return result, err
	}

	if _, err := db.Table("solutions").Delete(ctx); err != nil {
		return result, err
	}
	if _, err := db.Table("predictions").Delete(ctx); err != nil {
		return result, err
	}

	typesByCode := make(map[string]models.DisasterType, len(disasterTypes))
	for _, t := range disasterTypes {
		typesByCode[t.Code] = t
	}
	preparedness := preparednessScore(readiness)

	volcanicPredictions := e.volcanic(ctx, volcanicInput{
		now: now, volcanoes: volcanoes, quakes: quakes, reports: reports,
		routes: routes, types: typesByCode, preparedness: preparedness,
	})
	provincialPredictions := e.provincial(ctx, provincialInput{
		now: now, provinces: provinces, reports: reports, history: history,
		types: typesByCode, preparedness: preparedness,
	})

	predictions := append(volcanicPredictions, provincialPredictions...)
	sort.Slice(predictions, func(i, j int) bool { return predictions[i].RiskScore > predictions[j].RiskScore })

	for i := range predictions {
		p := &predictions[i]
		plan := advisor.Build(advisor.Input{
			HazardCode: p.Hazard, HazardName: p.DisasterType.Name, Location: p.Title,
			RiskLevel: p.RiskLevel, Score: p.RiskScore, Population: estimatedPopulation(p, volcanoes),
			Province: p.Province, Volcano: p.Volcano,
			Route: routeFor(routes, p.VolcanoID), Shelter: shelterFor(routes, p.VolcanoID),
		})

		if i < 3 && e.AI != nil && e.AI.Enabled() {
			plan = e.enrich(ctx, *p, plan)
		}

		if err := model.Create(ctx, p); err != nil {
			return result, err
		}
		result.Predictions++

		solution := models.Solution{
			PredictionID:        p.ID,
			Summary:             plan.Summary,
			Priority:            plan.Priority,
			ImmediateActions:    db.NewJSON(plan.Immediate),
			ShortTermActions:    db.NewJSON(plan.ShortTerm),
			ResourceNeeds:       db.NewJSON(plan.Resources),
			EvacuationAdvice:    plan.Evacuation,
			EstimatedPopulation: plan.EstimatedPopulation,
			EstimatedCostIDR:    plan.EstimatedCostIDR,
			Provider:            plan.Provider,
		}
		if err := model.Create(ctx, &solution); err != nil {
			return result, err
		}
		result.Solutions++
		if p.RiskScore > result.TopScore {
			result.TopScore = p.RiskScore
		}
	}

	return result, nil
}

type volcanicInput struct {
	now          time.Time
	volcanoes    []models.Volcano
	quakes       []models.BMKGEvent
	reports      []models.CitizenReport
	routes       []models.EvacuationRoute
	types        map[string]models.DisasterType
	preparedness int64
}

func (e *Engine) volcanic(ctx context.Context, in volcanicInput) []models.Prediction {
	disasterType, ok := in.types["letusan_gunung_api"]
	if !ok {
		return nil
	}

	var predictions []models.Prediction
	for i := range in.volcanoes {
		volcano := &in.volcanoes[i]
		if volcano.StatusLevel < 2 {
			continue
		}

		quakeCount := quakesNear(in.quakes, volcano.Latitude, volcano.Longitude, 100)
		reportCount := reportsNear(in.reports, volcano.Latitude, volcano.Longitude, 40)

		statusPoints := volcano.StatusLevel * 15
		quakePoints := min64(15, quakeCount*3)
		reportPoints := min64(10, reportCount*2)
		exposurePoints := min64(15, volcano.PopulationAtRisk/800)
		radiusPoints := min64(10, int64(volcano.KRBRadiusKM/0.8))
		prepPoints := max64(0, 10-in.preparedness)

		factors := []models.RiskFactor{
			{Label: "Status gunung api", Value: volcano.StatusLabel, Points: statusPoints, MaxPoints: 60, Detail: "Level status resmi PVMBG menentukan radius ancaman."},
			{Label: "Kegempaan 7 hari", Value: fmt.Sprintf("%d gempa ≤100 km", quakeCount), Points: quakePoints, MaxPoints: 15, Detail: "Aktivitas seismik BMKG di sekitar gunung."},
			{Label: "Laporan warga", Value: fmt.Sprintf("%d laporan ≤40 km", reportCount), Points: reportPoints, MaxPoints: 10, Detail: "Laporan urun daya PetaBencana.id sebagai indikator dampak awal."},
			{Label: "Keterpaparan penduduk", Value: fmt.Sprintf("%d jiwa", volcano.PopulationAtRisk), Points: exposurePoints, MaxPoints: 15, Detail: "Penduduk dalam kawasan rawan bencana."},
			{Label: "Radius KRB", Value: fmt.Sprintf("%.0f km", volcano.KRBRadiusKM), Points: radiusPoints, MaxPoints: 10, Detail: "Luas kawasan rawan bencana yang harus dievakuasi."},
			{Label: "Kesiapsiagaan", Value: fmt.Sprintf("%d/100", in.preparedness), Points: prepPoints, MaxPoints: 10, Detail: "Kapasitas pengungsian dan kesiapan logistik."},
		}

		score := min64(99, statusPoints+quakePoints+reportPoints+exposurePoints+radiusPoints+prepPoints)
		confidence := min64(95, 60+quakePoints+reportPoints+5)

		predictions = append(predictions, models.Prediction{
			DisasterTypeID: disasterType.ID,
			ProvinceID:     volcano.ProvinceID,
			VolcanoID:      &volcano.ID,
			Title:          "Erupsi " + volcano.Name,
			Hazard:         disasterType.Code,
			RiskScore:      score,
			RiskLevel:      models.RiskLevelFor(score),
			Confidence:     confidence,
			WindowHours:    24,
			Factors:        db.NewJSON(factors),
			Narrative: fmt.Sprintf(
				"%s berstatus %s. Dalam 7 hari terakhir tercatat %d gempa dalam radius 100 km dan %d laporan warga. Sekitar %d jiwa berada di kawasan rawan; skor risiko %d/100.",
				volcano.Name, volcano.StatusLabel, quakeCount, reportCount, volcano.PopulationAtRisk, score,
			),
			ModelVersion: ModelVersion,
			AnalyzedAt:   in.now,
			ExpiresAt:    in.now.Add(6 * time.Hour),
			DisasterType: &disasterType,
			Province:     volcano.Province,
			Volcano:      volcano,
		})
	}

	return predictions
}

type provincialInput struct {
	now          time.Time
	provinces    []models.Province
	reports      []models.CitizenReport
	history      []models.Disaster
	types        map[string]models.DisasterType
	preparedness int64
}

func (e *Engine) provincial(ctx context.Context, in provincialInput) []models.Prediction {
	ranked := make([]models.Province, len(in.provinces))
	copy(ranked, in.provinces)
	sort.Slice(ranked, func(i, j int) bool { return ranked[i].RiskIndex > ranked[j].RiskIndex })

	season := seasonalFactor(in.now.Month())

	var predictions []models.Prediction
	seen := make(map[string]bool)

	for _, code := range []string{"banjir", "tanah_longsor", "kebakaran"} {
		disasterType, ok := in.types[code]
		if !ok {
			continue
		}

		for i := 0; i < 6 && i < len(ranked); i++ {
			province := ranked[i]
			key := fmt.Sprintf("%s-%d", code, province.ID)
			if seen[key] {
				continue
			}
			seen[key] = true

			reportCount := reportsInProvince(in.reports, province.ID, reportKeys(code))
			historyCount := historyInProvince(in.history, province, disasterTypesFor(code))

			reportPoints := min64(30, reportCount*6)
			historyPoints := min64(20, historyCount*5)
			seasonPoints := season[code]
			riskPoints := min64(40, province.RiskIndex/2)
			prepPoints := max64(0, 10-in.preparedness)

			score := min64(99, reportPoints+historyPoints+seasonPoints+riskPoints+prepPoints)
			confidence := min64(95, 55+reportPoints+min64(15, historyCount*3)+10)

			factors := []models.RiskFactor{
				{Label: "Laporan warga 7 hari", Value: fmt.Sprintf("%d laporan", reportCount), Points: reportPoints, MaxPoints: 30, Detail: "Laporan urun daya di provinsi ini."},
				{Label: "Riwayat 12 bulan", Value: fmt.Sprintf("%d kejadian", historyCount), Points: historyPoints, MaxPoints: 20, Detail: "Frekuensi bencana sejenis di provinsi ini."},
				{Label: "Faktor musiman", Value: seasonLabel(in.now.Month()), Points: seasonPoints, MaxPoints: 20, Detail: "Pola curah hujan dan musim kemarau."},
				{Label: "Indeks risiko wilayah", Value: fmt.Sprintf("%d/100", province.RiskIndex), Points: riskPoints, MaxPoints: 40, Detail: "Skor risiko komposit BNPB/InaRISK."},
				{Label: "Kesiapsiagaan", Value: fmt.Sprintf("%d/100", in.preparedness), Points: prepPoints, MaxPoints: 10, Detail: "Kesiapan logistik dan pengungsian nasional."},
			}

			title := fmt.Sprintf("%s — %s", disasterType.Name, province.Name)
			predictions = append(predictions, models.Prediction{
				DisasterTypeID: disasterType.ID,
				ProvinceID:     province.ID,
				Title:          title,
				Hazard:         disasterType.Code,
				RiskScore:      score,
				RiskLevel:      models.RiskLevelFor(score),
				Confidence:     confidence,
				WindowHours:    48,
				Factors:        db.NewJSON(factors),
				Narrative: fmt.Sprintf(
					"%s berisiko %s dalam 48 jam ke depan. %d laporan warga dan %d kejadian historis memperkuat skor %d/100; indeks risiko wilayah %d/100.",
					province.Name, models.RiskLevelFor(score), reportCount, historyCount, score, province.RiskIndex,
				),
				ModelVersion: ModelVersion,
				AnalyzedAt:   in.now,
				ExpiresAt:    in.now.Add(12 * time.Hour),
				DisasterType: &disasterType,
				Province:     &province,
			})
		}
	}

	return predictions
}

func (e *Engine) enrich(ctx context.Context, prediction models.Prediction, plan advisor.Plan) advisor.Plan {
	prompt := fmt.Sprintf(
		"Prediksi: %s. Level %s, skor %d/100, populasi terpapar %d. Faktor: %s. Susun ringkasan dan 4 aksi segera serta 3 aksi jangka pendek.",
		prediction.Title, prediction.RiskLevel, prediction.RiskScore, plan.EstimatedPopulation, factorsText(prediction.Factors.V),
	)

	suggestion, err := e.AI.Suggest(ctx, prompt)
	if err != nil {
		return plan
	}

	if suggestion.Summary != "" {
		plan.Summary = suggestion.Summary
	}
	if len(suggestion.Immediate) > 0 {
		plan.Immediate = suggestion.Immediate
	}
	if len(suggestion.ShortTerm) > 0 {
		plan.ShortTerm = suggestion.ShortTerm
	}
	plan.Provider = "llm:" + e.AI.Model

	return plan
}

func factorsText(factors []models.RiskFactor) string {
	parts := make([]string, 0, len(factors))
	for _, f := range factors {
		parts = append(parts, fmt.Sprintf("%s %s (%d poin)", f.Label, f.Value, f.Points))
	}

	return strings.Join(parts, "; ")
}

func preparednessScore(items []models.ReadinessItem) int64 {
	if len(items) == 0 {
		return 50
	}

	var total float64
	for _, item := range items {
		if item.TargetValue > 0 {
			total += math.Min(1, float64(item.AchievedValue)/float64(item.TargetValue))
		}
	}

	return int64(math.Round(total / float64(len(items)) * 100))
}

func seasonalFactor(month time.Month) map[string]int64 {
	rainy := month == time.November || month == time.December || month <= time.April
	dry := month >= time.June && month <= time.October

	factors := map[string]int64{"banjir": 8, "tanah_longsor": 8, "kebakaran": 5}
	if rainy {
		factors["banjir"] = 20
		factors["tanah_longsor"] = 20
	}
	if dry {
		factors["kebakaran"] = 20
	}

	return factors
}

func seasonLabel(month time.Month) string {
	if month >= time.November || month <= time.April {
		return "Musim hujan"
	}
	if month >= time.June && month <= time.October {
		return "Musim kemarau"
	}

	return "Peralihan musim"
}

func reportKeys(code string) []string {
	switch code {
	case "banjir":
		return []string{"flood"}
	case "tanah_longsor":
		return []string{"flood", "landslide"}
	case "kebakaran":
		return []string{"fire", "haze"}
	default:
		return []string{code}
	}
}

func disasterTypesFor(code string) []string {
	switch code {
	case "banjir":
		return []string{"banjir", "banjir_bandang"}
	case "tanah_longsor":
		return []string{"tanah_longsor", "banjir_bandang"}
	case "kebakaran":
		return []string{"kebakaran", "kebakaran_hutan"}
	default:
		return []string{code}
	}
}

func reportsInProvince(reports []models.CitizenReport, provinceID int64, types []string) int64 {
	var count int64
	for _, r := range reports {
		if r.ProvinceID == nil || *r.ProvinceID != provinceID {
			continue
		}
		for _, t := range types {
			if r.ReportType == t {
				count++
				break
			}
		}
	}

	return count
}

func historyInProvince(history []models.Disaster, province models.Province, types []string) int64 {
	var count int64
	for _, d := range history {
		if d.ProvinceID != province.ID {
			continue
		}
		for _, t := range types {
			if d.DisasterType != nil && d.DisasterType.Code == t {
				count++
				break
			}
		}
	}

	return count
}

func quakesNear(quakes []models.BMKGEvent, lat, lon, radiusKM float64) int64 {
	var count int64
	for _, q := range quakes {
		if geo.WithinRadius(q.Latitude, q.Longitude, lat, lon, radiusKM) {
			count++
		}
	}

	return count
}

func reportsNear(reports []models.CitizenReport, lat, lon, radiusKM float64) int64 {
	var count int64
	for _, r := range reports {
		if geo.WithinRadius(r.Latitude, r.Longitude, lat, lon, radiusKM) {
			count++
		}
	}

	return count
}

func routeFor(routes []models.EvacuationRoute, volcanoID *int64) *models.EvacuationRoute {
	if volcanoID == nil {
		return nil
	}
	for i := range routes {
		if routes[i].VolcanoID == *volcanoID && routes[i].ToShelter != nil {
			return &routes[i]
		}
	}

	return nil
}

func shelterFor(routes []models.EvacuationRoute, volcanoID *int64) *models.Shelter {
	route := routeFor(routes, volcanoID)
	if route == nil {
		return nil
	}

	return route.ToShelter
}

func estimatedPopulation(p *models.Prediction, volcanoes []models.Volcano) int64 {
	if p.Volcano != nil {
		return p.Volcano.PopulationAtRisk
	}
	if p.Province != nil {
		return p.Province.Population / 50
	}
	if p.VolcanoID != nil {
		for _, v := range volcanoes {
			if v.ID == *p.VolcanoID {
				return v.PopulationAtRisk
			}
		}
	}

	return 0
}

func min64(a, b int64) int64 {
	if a < b {
		return a
	}

	return b
}

func max64(a, b int64) int64 {
	if a > b {
		return a
	}

	return b
}
