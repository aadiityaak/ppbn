package seeders

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

type routeSeed struct {
	Name       string
	Volcano    string
	Corridor   string
	FromArea   string
	Shelter    string
	Distance   float64
	Minutes    int64
	Difficulty string
	Geometry   [][2]float64
	Steps      []string
}

var routeSeeds = []routeSeed{
	{
		Name: "Kaliurang - GOR Sleman", Volcano: "Gunung Merapi", Corridor: "Jalur Utama Kaliurang",
		FromArea: "Kaliurang, Pakem", Shelter: "GOR Sleman", Distance: 18.4, Minutes: 35, Difficulty: "mudah",
		Geometry: [][2]float64{{110.4185, -7.6480}, {110.4148, -7.6600}, {110.4010, -7.6750}, {110.3800, -7.6850}, {110.3550, -7.6890}},
		Steps: []string{
			"Kumpulkan warga di titik kumpul Kaliurang dan lakukan penghitungan kepala.",
			"Ikuti Jalan Kaliurang menuju selatan ke arah Pakem selama 6 km.",
			"Belok kanan ke Jalan Raya Sleman, lanjutkan 10 km.",
			"Tiba di GOR Sleman; lapor ke posko penerimaan pengungsi.",
		},
	},
	{
		Name: "Kinahrejo - Barak Glagaharjo", Volcano: "Gunung Merapi", Corridor: "Koridor Cangkringan",
		FromArea: "Kinahrejo, Cangkringan", Shelter: "Barak Pengungsian Glagaharjo", Distance: 6.2, Minutes: 18, Difficulty: "mudah",
		Geometry: [][2]float64{{110.4400, -7.5750}, {110.4330, -7.5900}, {110.4250, -7.6100}, {110.4180, -7.6478}},
		Steps: []string{
			"Turun melalui Jalan Kinahrejo menuju Glagaharjo.",
			"Jangan berhenti di lembah sungai; awan panas dapat mengalir cepat.",
			"Ikuti rambu evakuasi oranye menuju barak pengungsian.",
		},
	},
	{
		Name: "Umbulharjo - Balai Desa Umbulharjo", Volcano: "Gunung Merapi", Corridor: "Koridor Umbulharjo",
		FromArea: "Umbulharjo, Cangkringan", Shelter: "Balai Desa Umbulharjo", Distance: 3.1, Minutes: 9, Difficulty: "mudah",
		Geometry: [][2]float64{{110.4380, -7.6000}, {110.4350, -7.6060}, {110.4310, -7.6120}},
		Steps: []string{
			"Gunakan jalur desa yang sudah ditandai.",
			"Prioritaskan lansia, ibu hamil, dan anak-anak.",
			"Lapor kedatangan di meja registrasi posko.",
		},
	},
	{
		Name: "Sumberwuluh - RSUD Lumajang", Volcano: "Gunung Semeru", Corridor: "Jalur Candipuro",
		FromArea: "Sumberwuluh, Candipuro", Shelter: "RSUD Dr. Haryoto Lumajang", Distance: 12.8, Minutes: 28, Difficulty: "sedang",
		Geometry: [][2]float64{{113.0870, -8.1660}, {113.1100, -8.1700}, {113.1800, -8.1500}, {113.2250, -8.1350}},
		Steps: []string{
			"Evakuasi korban luka ke Posko Candipuro untuk triase awal.",
			"Ambulans bergerak melalui Jalan Raya Lumajang.",
			"Korban luka bakar langsung dirujuk ke RSUD Dr. Haryoto.",
		},
	},
	{
		Name: "Candipuro - Balai Desa Sumberwuluh", Volcano: "Gunung Semeru", Corridor: "Koridor Besuk Kobokan",
		FromArea: "Candipuro", Shelter: "Balai Desa Sumberwuluh", Distance: 5.4, Minutes: 14, Difficulty: "mudah",
		Geometry: [][2]float64{{113.0700, -8.1900}, {113.0780, -8.1800}, {113.0870, -8.1660}},
		Steps: []string{
			"Jauhi alur Besuk Kobokan dan hindari tepi sungai.",
			"Ikuti jalur evakuasi ke utara menuju Sumberwuluh.",
			"Gunakan masker untuk melindungi dari abu vulkanik.",
		},
	},
	{
		Name: "Brastagi - Posko Brastagi", Volcano: "Gunung Sinabung", Corridor: "Jalur Karo",
		FromArea: "Desa Payung, Karo", Shelter: "Posko Brastagi", Distance: 9.0, Minutes: 22, Difficulty: "sedang",
		Geometry: [][2]float64{{98.4400, 3.1200}, {98.4700, 3.1500}, {98.5100, 3.1900}},
		Steps: []string{
			"Hindari zona merah 5 km dari kawah.",
			"Ikuti Jalan Raya Brastagi menuju posko.",
			"Jangan kembali ke rumah sebelum status dinyatakan aman.",
		},
	},
	{
		Name: "Kalianda - Bakauheni", Volcano: "Gunung Anak Krakatau", Corridor: "Jalur Pesisir Selat Sunda",
		FromArea: "Kalianda, Lampung Selatan", Shelter: "Gedung Serbaguna Bakauheni", Distance: 28.0, Minutes: 45, Difficulty: "mudah",
		Geometry: [][2]float64{{105.5900, -5.7400}, {105.6500, -5.7900}, {105.7600, -5.8700}},
		Steps: []string{
			"Pantau peringatan tsunami BMKG sebelum bergerak.",
			"Jauhi pantai dan bergerak ke arah perbukitan.",
			"Ikuti Jalur Lintas Sumatera menuju Bakauheni.",
		},
	},
	{
		Name: "Ngadisari - Pendopo Probolinggo", Volcano: "Gunung Bromo", Corridor: "Jalur Tengger",
		FromArea: "Ngadisari, Sukapura", Shelter: "Pendopo Kabupaten Probolinggo", Distance: 38.0, Minutes: 70, Difficulty: "sedang",
		Geometry: [][2]float64{{112.9690, -7.9180}, {113.0000, -7.8500}, {113.1200, -7.7900}, {113.2200, -7.7500}},
		Steps: []string{
			"Turun dari kaldera melalui Jalur Sukapura.",
			"Gunakan masker dan lampu kendaraan karena abu dapat menurunkan jarak pandang.",
			"Lapor ke posko Pendopo untuk pendataan.",
		},
	},
	{
		Name: "Rendang - GOR Klungkung", Volcano: "Gunung Agung", Corridor: "Jalur Karangasem",
		FromArea: "Rendang, Karangasem", Shelter: "GOR Swecapura Klungkung", Distance: 24.0, Minutes: 45, Difficulty: "mudah",
		Geometry: [][2]float64{{115.4300, -8.3900}, {115.4200, -8.4500}, {115.4000, -8.5400}},
		Steps: []string{
			"Hindari lembah Sungai Unda dari aliran lahar.",
			"Ikuti Jalan Raya Karangasem menuju Klungkung.",
			"Gunakan masker N95 bila abu tebal.",
		},
	},
	{
		Name: "Konga - Puskesmas Larantuka", Volcano: "Gunung Lewotobi Laki-laki", Corridor: "Jalur Flores Timur",
		FromArea: "Konga, Flores Timur", Shelter: "Puskesmas Larantuka", Distance: 18.0, Minutes: 35, Difficulty: "sedang",
		Geometry: [][2]float64{{122.8000, -8.5000}, {122.8600, -8.4300}, {122.9800, -8.3400}},
		Steps: []string{
			"Evakuasi ke luar radius 4 km dari kawah.",
			"Korban luka bakar dirujuk ke Puskesmas Larantuka.",
			"Anak-anak dan lansia diprioritaskan pada kendaraan evakuasi.",
		},
	},
	{
		Name: "Siau - Posko Manado", Volcano: "Gunung Karangetang", Corridor: "Jalur Laut Siau",
		FromArea: "Kecamatan Siau Timur", Shelter: "Posko Manado", Distance: 92.0, Minutes: 150, Difficulty: "sulit",
		Geometry: [][2]float64{{125.4070, 2.7810}, {125.3500, 2.6000}, {125.2000, 2.2000}, {124.8400, 1.4700}},
		Steps: []string{
			"Gunakan kapal evakuasi dari Pelabuhan Ulu Siau.",
			"Jauhi pantai saat guguran lava mencapai laut.",
			"Setibanya di Manado, lapor ke posko penerimaan.",
		},
	},
	{
		Name: "Bukittinggi - Posko Bukittinggi", Volcano: "Gunung Marapi", Corridor: "Jalur Agam",
		FromArea: "Batu Palano, Agam", Shelter: "Posko Bukittinggi", Distance: 14.0, Minutes: 30, Difficulty: "mudah",
		Geometry: [][2]float64{{100.4740, -0.3810}, {100.4500, -0.3600}, {100.3700, -0.3100}},
		Steps: []string{
			"Jauhi radius 4 km dari kawah dan alur sungai.",
			"Ikuti Jalan Raya Bukittinggi menuju posko.",
			"Gunakan masker untuk mencegah ISPA akibat abu.",
		},
	},
}

func evacuationRoutes(ctx context.Context) error {
	for _, r := range routeSeeds {
		vid, err := volcanoID(ctx, r.Volcano)
		if err != nil {
			return err
		}

		values := db.Values{
			"volcano_id": vid, "name": r.Name, "corridor": r.Corridor, "from_area": r.FromArea,
			"distance_km": r.Distance, "estimated_minutes": r.Minutes, "difficulty": r.Difficulty,
			"geometry": db.NewJSON(r.Geometry), "steps": db.NewJSON(r.Steps), "status": "aktif",
		}

		shelter, err := model.Query[models.Shelter]().WhereEq("name", r.Shelter).First(ctx)
		if err != nil {
			return err
		}
		values["to_shelter_id"] = shelter.ID

		if err := firstOrCreate[models.EvacuationRoute](ctx, db.Values{"name": r.Name}, values); err != nil {
			return err
		}
	}

	return nil
}
