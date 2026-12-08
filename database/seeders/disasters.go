package seeders

import (
	"context"
	"time"

	"go.laravel.com/db"

	"app/models"
)

type disasterSeed struct {
	Code        string
	Type        string
	Province    string
	Volcano     string
	Title       string
	Location    string
	Description string
	Latitude    float64
	Longitude   float64
	Severity    string
	Status      string
	Cycle       string
	StartedAt   time.Time
	EndedAt     *time.Time
	Affected    int64
	Displaced   int64
	Casualties  int64
	Injured     int64
	Damage      int64
}

func date(y int, m time.Month, d int) time.Time {
	return time.Date(y, m, d, 3, 0, 0, 0, time.UTC)
}

func ended(y int, m time.Month, d int) *time.Time {
	t := date(y, m, d)

	return &t
}

var disasterSeeds = []disasterSeed{
	{
		Code: "DSC-2026-1206-MERAPI", Type: "letusan_gunung_api", Province: "Daerah Istimewa Yogyakarta", Volcano: "Gunung Merapi",
		Title: "Erupsi Gunung Merapi", Location: "Sleman, DIY", Severity: "berat", Status: "siaga", Cycle: "saat",
		Description: "Erupsi eksplosif disertai guguran awan panas sejauh 4 km. 1.000 warga terdampak telah dievakuasi ke barak pengungsian Glagaharjo dan GOR Sleman.",
		Latitude:    -7.5407, Longitude: 110.4461, StartedAt: date(2026, 12, 6),
		Affected: 1000, Displaced: 780, Casualties: 0, Injured: 12, Damage: 18_500_000_000,
	},
	{
		Code: "DSC-2026-1204-SUMBAR", Type: "banjir_bandang", Province: "Sumatera Barat",
		Title: "Banjir Bandang Tanah Datar", Location: "Tanah Datar, Sumatera Barat", Severity: "berat", Status: "tanggap", Cycle: "saat",
		Description: "Banjir bandang membawa material vulkanik Marapi setelah hujan ekstrem. Akses jalan nasional terputus.",
		Latitude:    -0.4630, Longitude: 100.5780, StartedAt: date(2026, 12, 4),
		Affected: 4250, Displaced: 1210, Casualties: 6, Injured: 24, Damage: 240_000_000_000,
	},
	{
		Code: "DSC-2026-1128-CIANJUR", Type: "tanah_longsor", Province: "Jawa Barat",
		Title: "Tanah Longsor Cianjur", Location: "Cugenang, Cianjur", Severity: "sedang", Status: "pemulihan", Cycle: "pasca",
		Description: "Longsor pada lereng dengan kemiringan 45 derajat menimbun 34 rumah. Relokasi bertahap dimulai.",
		Latitude:    -6.8160, Longitude: 107.1420, StartedAt: date(2026, 11, 28), EndedAt: ended(2026, 12, 2),
		Affected: 1870, Displaced: 640, Casualties: 3, Injured: 9, Damage: 56_000_000_000,
	},
	{
		Code: "DSC-2026-1201-RIAU", Type: "kebakaran_hutan", Province: "Riau",
		Title: "Karhutla Riau", Location: "Bengkalis, Riau", Severity: "berat", Status: "terkendali", Cycle: "saat",
		Description: "Kebakaran lahan gambut seluas 1.240 hektare. Kabut asap meningkatkan kasus ISPA di tiga kabupaten.",
		Latitude:    1.4800, Longitude: 102.0800, StartedAt: date(2026, 12, 1),
		Affected: 15300, Displaced: 0, Casualties: 0, Injured: 210, Damage: 32_000_000_000,
	},
	{
		Code: "DSC-2026-1202-JAKUT", Type: "banjir", Province: "DKI Jakarta",
		Title: "Banjir Jakarta Utara", Location: "Penjaringan, Jakarta Utara", Severity: "sedang", Status: "tanggap", Cycle: "saat",
		Description: "Curah hujan 148 mm/hari dan rob pesisir merendam 27 RW. Pompa mobile dan posko pengungsian dioperasikan.",
		Latitude:    -6.1200, Longitude: 106.8100, StartedAt: date(2026, 12, 2),
		Affected: 8400, Displaced: 2200, Casualties: 2, Injured: 17, Damage: 88_000_000_000,
	},
	{
		Code: "DSC-2026-1120-CIANJUR-GEMPA", Type: "gempa_bumi", Province: "Jawa Barat",
		Title: "Gempa Bumi Cianjur M5,6", Location: "Cianjur, Jawa Barat", Severity: "berat", Status: "pemulihan", Cycle: "pasca",
		Description: "Gempa dangkal merusak 4.100 rumah dan 18 fasilitas kesehatan. Tahap rekonstruksi berjalan.",
		Latitude:    -6.8400, Longitude: 107.0500, StartedAt: date(2026, 11, 20), EndedAt: ended(2026, 11, 27),
		Affected: 6200, Displaced: 2100, Casualties: 11, Injured: 130, Damage: 310_000_000_000,
	},
	{
		Code: "DSC-2026-1015-NTT", Type: "kekeringan", Province: "Nusa Tenggara Timur",
		Title: "Kekeringan NTT", Location: "Timor Tengah Selatan", Severity: "sedang", Status: "waspada", Cycle: "pra",
		Description: "Hari tanpa hujan mencapai 94 hari. Sumber air utama mengering dan panen gagal.",
		Latitude:    -9.8600, Longitude: 124.2800, StartedAt: date(2026, 10, 15),
		Affected: 24000, Displaced: 0, Casualties: 0, Injured: 0, Damage: 12_000_000_000,
	},
	{
		Code: "DSC-2026-1207-TSUNAMI", Type: "tsunami", Province: "Sumatera Barat",
		Title: "Peringatan Dini Tsunami Mentawai", Location: "Kepulauan Mentawai", Severity: "berat", Status: "waspada", Cycle: "pra",
		Description: "Gempa M7,2 di zona megathrust memicu peringatan dini tsunami. Warga pesisir diminta menjauhi pantai.",
		Latitude:    -2.2000, Longitude: 99.6000, StartedAt: date(2026, 12, 7),
		Affected: 0, Displaced: 0, Casualties: 0, Injured: 0, Damage: 0,
	},
	{
		Code: "DSC-2026-1130-BANDUNG", Type: "angin_puting_beliung", Province: "Jawa Barat",
		Title: "Puting Beliung Bandung", Location: "Bojongsoang, Bandung", Severity: "ringan", Status: "pemulihan", Cycle: "pasca",
		Description: "Angin kencang merusak 86 atap rumah dan 3 fasilitas sekolah.",
		Latitude:    -6.9700, Longitude: 107.6300, StartedAt: date(2026, 11, 30), EndedAt: ended(2026, 12, 1),
		Affected: 320, Displaced: 85, Casualties: 0, Injured: 4, Damage: 4_200_000_000,
	},
	{
		Code: "DSC-2026-1125-DBD", Type: "klb", Province: "Jawa Tengah",
		Title: "KLB Demam Berdarah Dengue", Location: "Kota Semarang, Jawa Tengah", Severity: "sedang", Status: "tanggap", Cycle: "saat",
		Description: "Kasus DBD meningkat dua kali lipat. Fogging dan gerakan 3M di 12 kecamatan.",
		Latitude:    -6.9900, Longitude: 110.4200, StartedAt: date(2026, 11, 25),
		Affected: 1250, Displaced: 0, Casualties: 14, Injured: 0, Damage: 2_100_000_000,
	},
	{
		Code: "DSC-2026-1118-SUNDA", Type: "kecelakaan_transportasi", Province: "Banten",
		Title: "Kecelakaan Kapal Selat Sunda", Location: "Perairan Merak, Banten", Severity: "sedang", Status: "pemulihan", Cycle: "pasca",
		Description: "Kapal penumpang mengalami kebakaran dan evakuasi melibatkan 3 kapal SAR.",
		Latitude:    -5.9300, Longitude: 105.9000, StartedAt: date(2026, 11, 18), EndedAt: ended(2026, 11, 19),
		Affected: 189, Displaced: 0, Casualties: 8, Injured: 45, Damage: 0,
	},
	{
		Code: "DSC-2026-1205-LEWOTOBI", Type: "letusan_gunung_api", Province: "Nusa Tenggara Timur", Volcano: "Gunung Lewotobi Laki-laki",
		Title: "Erupsi Gunung Lewotobi Laki-laki", Location: "Flores Timur, NTT", Severity: "berat", Status: "siaga", Cycle: "saat",
		Description: "Kolom abu setinggi 9 km dan guguran lava ke arah barat daya. Pengungsian bertahap ke Larantuka.",
		Latitude:    -8.5420, Longitude: 122.7750, StartedAt: date(2026, 12, 5),
		Affected: 3200, Displaced: 1480, Casualties: 0, Injured: 8, Damage: 21_000_000_000,
	},
	{
		Code: "DSC-2026-1112-CILEGON", Type: "kecelakaan_industri", Province: "Banten",
		Title: "Kebocoran Bahan Kimia Cilegon", Location: "Kawasan Industri Cilegon", Severity: "sedang", Status: "selesai", Cycle: "pasca",
		Description: "Kebocoran amonia terbatas pada satu unit; 96 pekerja dievakuasi dan jalur produksi dihentikan.",
		Latitude:    -6.0100, Longitude: 106.0200, StartedAt: date(2026, 11, 12), EndedAt: ended(2026, 11, 13),
		Affected: 96, Displaced: 60, Casualties: 0, Injured: 12, Damage: 7_500_000_000,
	},
	{
		Code: "DSC-2026-1105-KARHUTLA-KALBAR", Type: "kebakaran_hutan", Province: "Kalimantan Barat",
		Title: "Karhutla Kapuas Hulu", Location: "Kapuas Hulu, Kalimantan Barat", Severity: "sedang", Status: "selesai", Cycle: "pasca",
		Description: "Kebakaran lahan gambut berhasil dipadamkan setelah 9 hari operasi udara.",
		Latitude:    0.8300, Longitude: 112.9300, StartedAt: date(2026, 11, 5), EndedAt: ended(2026, 11, 14),
		Affected: 4600, Displaced: 0, Casualties: 0, Injured: 88, Damage: 9_800_000_000,
	},
}

func disasters(ctx context.Context) error {
	for _, d := range disasterSeeds {
		tid, err := disasterTypeID(ctx, d.Type)
		if err != nil {
			return err
		}

		pid, err := provinceID(ctx, d.Province)
		if err != nil {
			return err
		}

		values := db.Values{
			"code": d.Code, "disaster_type_id": tid, "province_id": pid,
			"title": d.Title, "location_name": d.Location, "description": d.Description,
			"latitude": d.Latitude, "longitude": d.Longitude, "severity": d.Severity,
			"status": d.Status, "cycle": d.Cycle, "started_at": d.StartedAt, "ended_at": d.EndedAt,
			"affected_population": d.Affected, "displaced_population": d.Displaced,
			"casualties": d.Casualties, "injured": d.Injured, "damage_estimate_idr": d.Damage,
			"source": "Skenario Nasional 2026",
		}

		if d.Volcano != "" {
			vid, err := volcanoID(ctx, d.Volcano)
			if err != nil {
				return err
			}
			values["volcano_id"] = vid
		}

		if err := firstOrCreate[models.Disaster](ctx, db.Values{"code": d.Code}, values); err != nil {
			return err
		}
	}

	return nil
}
