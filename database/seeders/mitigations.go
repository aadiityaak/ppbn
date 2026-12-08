package seeders

import (
	"context"

	"go.laravel.com/db"

	"app/models"
)

type mitigationSeed struct {
	TypeCode    string
	Province    string
	Pillar      string
	Title       string
	Description string
	Agency      string
	Budget      int64
	Progress    int64
	Status      string
	StartYear   int64
	EndYear     int64
	Impact      string
}

var mitigationSeeds = []mitigationSeed{
	{"letusan_gunung_api", "Daerah Istimewa Yogyakarta", "struktural", "Sabo Dam & Check Dam Sungai Code", "Pembangunan 12 sabo dam untuk menahan aliran lahar Merapi menuju permukiman.", "Kementerian PUPR", 85_000_000_000, 72, "berjalan", 2023, 2027, "Menurunkan risiko lahar untuk 24.000 jiwa di hilir."},
	{"banjir", "DKI Jakarta", "struktural", "Terowongan Air Banjir Jakarta", "Terowongan multifungsi 2,8 km untuk mengurangi genangan di Jakarta Utara.", "Pemprov DKI", 1_200_000_000_000, 45, "berjalan", 2022, 2028, "Mengurangi luas genangan hingga 120 hektare."},
	{"banjir", "Jawa Tengah", "struktural", "Tanggul Laut Pesisir Semarang", "Tanggul dan pompa pesisir untuk menahan rob di kawasan industri.", "Kementerian PUPR", 480_000_000_000, 38, "berjalan", 2021, 2027, "Melindungi 60.000 warga pesisir."},
	{"banjir", "DKI Jakarta", "struktural", "Normalisasi Kali Ciliwung", "Pengerukan, pelebaran, dan pembangunan tanggul Kali Ciliwung.", "Balai Besar Wilayah Sungai", 320_000_000_000, 55, "berjalan", 2020, 2026, "Kapasitas aliran meningkat 35%."},
	{"tsunami", "Sumatera Barat", "struktural", "Shelter Evakuasi Vertikal Tsunami Padang", "Pembangunan 8 shelter vertikal di zona merah tsunami Padang.", "BNPB & Pemkot Padang", 96_000_000_000, 60, "berjalan", 2023, 2027, "Kapasitas 12.000 jiwa."},
	{"tanah_longsor", "Jawa Barat", "struktural", "Reboisasi DAS Citarum Hulu", "Penanaman 4,2 juta pohon pada lereng rawan longsor.", "KLHK", 45_000_000_000, 64, "berjalan", 2022, 2026, "Mengurangi erosi pada 1.800 hektare lereng."},
	{"gempa_bumi", "Nusa Tenggara Barat", "struktural", "Retrofit Sekolah Tahan Gempa", "Perkuatan struktur 350 sekolah di zona gempa tinggi.", "Kemendikbud", 78_000_000_000, 51, "berjalan", 2023, 2027, "Melindungi 84.000 siswa."},
	{"banjir_bandang", "Sumatera Barat", "struktural", "Bronjong Tebing Batanghari", "Perkuatan tebing sungai di 14 titik rawan banjir bandang.", "Kementerian PUPR", 22_000_000_000, 80, "berjalan", 2024, 2026, "Mengurangi erosi tebing 70%."},
	{"kekeringan", "Nusa Tenggara Timur", "struktural", "Embung & Dam Parit NTT", "Pembangunan 60 embung untuk cadangan air musim kering.", "Kementerian PUPR", 55_000_000_000, 47, "berjalan", 2022, 2027, "Air baku untuk 45.000 jiwa."},
	{"kebakaran", "Kalimantan Barat", "struktural", "Sekat Bakar Gambut", "Pembangunan sekat kanal dan sumur bor di lahan gambut.", "BRGM", 18_000_000_000, 66, "berjalan", 2023, 2026, "Mengurangi luas karhutla 40%."},
	{"letusan_gunung_api", "Jawa Tengah", "non_struktural", "Peta KRB Gunung Api Nasional", "Pemutakhiran peta kawasan rawan bencana 127 gunung api.", "Kementerian ESDM", 6_800_000_000, 88, "berjalan", 2022, 2026, "Dasar tata ruang dan jalur evakuasi."},
	{"gempa_bumi", "Nasional", "non_struktural", "Sekolah Siaga Bencana (SSB)", "Pelatihan simulasi dan kurikulum kebencanaan di 500 sekolah.", "Kemendikbud", 24_000_000_000, 68, "berjalan", 2023, 2026, "Meningkatkan kesiapsiagaan 150.000 siswa."},
	{"banjir", "Nasional", "non_struktural", "Kampung Siaga Bencana", "Penguatan kapasitas 200 desa rawan bencana.", "BNPB", 32_000_000_000, 54, "berjalan", 2024, 2027, "Tim relawan desa di 200 lokasi."},
	{"kekeringan", "Nasional", "non_struktural", "Asuransi Bencana Pertanian", "Skema asuransi indeks curah hujan untuk petani padi.", "Kementerian Keuangan", 15_000_000_000, 31, "berjalan", 2025, 2028, "Perlindungan 80.000 hektare sawah."},
	{"gempa_bumi", "Nasional", "non_struktural", "Pelatihan SAR & Simulasi Evakuasi", "Sertifikasi tim SAR dan gladi evakuasi tahunan di 38 provinsi.", "BNPB & Basarnas", 7_200_000_000, 82, "berjalan", 2024, 2026, "Waktu respons rata-rata turun 18%."},
	{"tsunami", "Nasional", "non_structurnal", "InaTEWS - Sistem Peringatan Dini Tsunami", "Jaringan sensor, pemodelan, dan diseminasi peringatan tsunami.", "BMKG", 210_000_000_000, 90, "berjalan", 2021, 2026, "Waktu peringatan < 5 menit."},
	{"banjir", "Nasional", "non_struktural", "RTRW Berbasis Risiko Bencana", "Integrasi peta risiko ke dalam rencana tata ruang 38 provinsi.", "ATR/BPN", 12_000_000_000, 74, "berjalan", 2022, 2027, "Zonasi aman untuk 12 juta jiwa."},
	{"letusan_gunung_api", "Nasional", "non_struktural", "Kalibrasi Peta KRB Gunung Api", "Validasi lapangan peta KRB bersama PVMBG dan pemerintah daerah.", "PVMBG", 6_800_000_000, 88, "berjalan", 2024, 2026, "Peta evakuasi akurat untuk 28 gunung prioritas."},
	{"klb", "Nasional", "non_struktural", "Literasi Digital Kebencanaan", "Kampanye informasi risiko dan peringatan dini melalui kanal digital.", "Kominfo", 3_400_000_000, 41, "berjalan", 2025, 2027, "Jangkauan 8 juta pengguna."},
	{"kecelakaan_industri", "Nasional", "non_struktural", "Audit Kesiapsiagaan Industri", "Regulasi dan audit tanggap darurat untuk 1.200 perusahaan.", "Kementerian Perindustrian", 2_100_000_000, 62, "berjalan", 2024, 2026, "Standar tanggap darurat industri nasional."},
}

func mitigations(ctx context.Context) error {
	for _, m := range mitigationSeeds {
		if m.Pillar == "non_structurnal" {
			m.Pillar = "non_struktural"
		}

		tid, err := disasterTypeID(ctx, m.TypeCode)
		if err != nil {
			return err
		}

		values := db.Values{
			"disaster_type_id": tid, "pillar": m.Pillar, "title": m.Title,
			"description": m.Description, "agency": m.Agency, "budget_idr": m.Budget,
			"progress": m.Progress, "status": m.Status, "start_year": m.StartYear,
			"end_year": m.EndYear, "impact": m.Impact,
		}

		if m.Province != "Nasional" {
			pid, err := provinceID(ctx, m.Province)
			if err != nil {
				return err
			}
			values["province_id"] = pid
		}

		if err := firstOrCreate[models.Mitigation](ctx, db.Values{"title": m.Title}, values); err != nil {
			return err
		}
	}

	return nil
}
