package advisor

import (
	"fmt"
	"math"

	"app/models"
)

// Input is the evidence the advisor turns into an actionable response plan.
type Input struct {
	HazardCode string
	HazardName string
	Location   string
	RiskLevel  string
	Score      int64
	Population int64
	Province   *models.Province
	Volcano    *models.Volcano
	Route      *models.EvacuationRoute
	Shelter    *models.Shelter
}

// Plan is the recommended response, held in memory until the engine stores it.
type Plan struct {
	Summary             string
	Priority            string
	Immediate           []string
	ShortTerm           []string
	Resources           []models.ResourceNeed
	Evacuation          string
	EstimatedPopulation int64
	EstimatedCostIDR    int64
	Provider            string
}

// Build applies the national response playbook to a scored hazard.
func Build(in Input) Plan {
	population := in.Population
	if population <= 0 && in.Province != nil {
		population = in.Province.Population / 50
	}

	plan := Plan{
		Priority:            priorityFor(in.RiskLevel),
		EstimatedPopulation: population,
		EstimatedCostIDR:    population * costPerPerson(in.HazardCode),
		Provider:            "rule-engine-v1",
		Immediate:           immediateActions(in),
		ShortTerm:           shortTermActions(in),
		Resources:           resourcesFor(in, population),
		Evacuation:          evacuationAdvice(in),
	}

	plan.Summary = fmt.Sprintf(
		"Risiko %s di %s berada pada level %s (skor %d/100). Mesin merekomendasikan %s respons dalam 24 jam untuk melindungi sekitar %d jiwa.",
		in.HazardName, in.Location, in.RiskLevel, in.Score, plan.Priority, population,
	)

	return plan
}

func priorityFor(level string) string {
	switch level {
	case "ekstrem":
		return "kritis"
	case "tinggi":
		return "tinggi"
	case "sedang":
		return "sedang"
	default:
		return "rendah"
	}
}

func costPerPerson(hazard string) int64 {
	switch hazard {
	case "letusan_gunung_api":
		return 450_000
	case "banjir", "banjir_bandang":
		return 350_000
	case "tanah_longsor":
		return 300_000
	case "kebakaran", "kebakaran_hutan":
		return 250_000
	case "gempa_bumi", "tsunami":
		return 500_000
	default:
		return 200_000
	}
}

func immediateActions(in Input) []string {
	switch in.HazardCode {
	case "letusan_gunung_api":
		radius := 3.0
		if in.Volcano != nil {
			radius = in.Volcano.KRBRadiusKM
		}
		return []string{
			fmt.Sprintf("Aktifkan posko tanggap darurat dan evakuasi warga dalam radius KRB %.1f km.", radius),
			"Larang aktivitas di lembah dan alur sungai yang berpotensi dilalui awan panas.",
			"Distribusikan masker N95 dan lindungi kelompok rentan (balita, lansia, ibu hamil).",
			"Pantau status PVMBG/BMKG setiap 3 jam dan koordinasikan dengan BPBD setempat.",
		}
	case "banjir", "banjir_bandang":
		return []string{
			"Aktifkan peringatan dini dan evakuasi warga di bantaran serta kawasan rendah.",
			"Siapkan pompa mobile, perahu karet, dan jalur evakuasi yang tidak terendam.",
			"Amankan instalasi listrik serta pastikan akses air bersih dan sanitasi.",
			"Dirikan posko pengungsian dan lakukan pendataan keluarga terdampak.",
		}
	case "tanah_longsor":
		return []string{
			"Evakuasi warga pada lereng dan area retakan tanah segera setelah tanda awal muncul.",
			"Tutup akses jalan yang berada di bawah lereng berisiko dan alihkan lalu lintas.",
			"Pasang rambu peringatan dan batasi aktivitas di zona bahaya.",
			"Kerahkan tim SAR dengan peralatan penggalian dan pencarian korban tertimbun.",
		}
	case "kebakaran", "kebakaran_hutan":
		return []string{
			"Kerahkan damkar, water cannon, dan tim pemadaman darat serta udara.",
			"Evakuasi warga terdampak asap dan dirikan posko kesehatan pernapasan.",
			"Putus jalur penyebaran api dan lindungi permukiman prioritas.",
			"Bagikan masker dan terapkan sekolah/penerbangan sesuai tingkat kabut asap.",
		}
	default:
		return []string{
			"Aktifkan posko tanggap darurat dan koordinasi lintas instansi.",
			"Lakukan asesmen cepat korban, kerusakan, dan kebutuhan mendesak.",
			"Amankan area terdampak dan evakuasi kelompok rentan.",
			"Distribusikan bantuan dasar dan layanan kesehatan pertama.",
		}
	}
}

func shortTermActions(in Input) []string {
	base := []string{
		"Perbarui peta risiko dan jalur evakuasi bersama pemerintah daerah.",
		"Pastikan ketersediaan logistik untuk minimal 72 jam pertama.",
		"Jalankan simulasi evakuasi dan penguatan kapasitas relawan.",
	}
	if in.Volcano != nil {
		base = append(base, "Kalibrasi sensor dan sistem peringatan dini gunung api bersama PVMBG.")
	}
	if in.Province != nil {
		base = append(base, fmt.Sprintf("Tinjau rencana kontingensi %s dan perkuat koordinasi BPBD.", in.Province.Name))
	}

	return base
}

func resourcesFor(in Input, population int64) []models.ResourceNeed {
	items := []models.ResourceNeed{
		{Item: "Air bersih", Quantity: population * 9, Unit: "liter"},
		{Item: "Makanan siap saji", Quantity: population * 3, Unit: "paket"},
		{Item: "Tenda keluarga", Quantity: int64(math.Ceil(float64(population) / 50)), Unit: "unit"},
		{Item: "Tim medis", Quantity: int64(math.Ceil(float64(population) / 750)), Unit: "tim"},
		{Item: "Selimut", Quantity: population, Unit: "lembar"},
	}

	if in.HazardCode == "letusan_gunung_api" || in.HazardCode == "kebakaran" || in.HazardCode == "kebakaran_hutan" {
		items = append(items, models.ResourceNeed{Item: "Masker N95", Quantity: population * 2, Unit: "lembar"})
	}
	if in.HazardCode == "banjir" || in.HazardCode == "banjir_bandang" {
		items = append(items, models.ResourceNeed{Item: "Perahu karet", Quantity: int64(math.Ceil(float64(population) / 2000)), Unit: "unit"})
	}

	return items
}

func evacuationAdvice(in Input) string {
	if in.Route != nil && in.Shelter != nil {
		return fmt.Sprintf(
			"Gunakan jalur %s (%s → %s) sejauh %.1f km, estimasi %d menit. Titik akhir: %s dengan kapasitas %d orang (terisi %d). Ikuti %d titik evakuasi yang telah ditandai.",
			in.Route.Name, in.Route.FromArea, in.Shelter.Name, in.Route.DistanceKM,
			in.Route.EstimatedMinutes, in.Shelter.Name, in.Shelter.Capacity,
			in.Shelter.Occupancy, len(in.Route.Steps.V),
		)
	}

	if in.Volcano != nil {
		return fmt.Sprintf(
			"Jauhi kawasan dalam radius %.1f km dari kawah dan hindari alur sungai yang berhulu di gunung. Ikuti rambu evakuasi menuju posko terdekat.",
			in.Volcano.KRBRadiusKM,
		)
	}

	return "Ikuti arahan petugas dan rambu evakuasi menuju posko/pengungsian terdekat. Bawa dokumen penting, obat pribadi, dan kebutuhan dasar 3 hari."
}
