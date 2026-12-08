package seeders

import (
	"context"

	"go.laravel.com/db"

	"app/models"
)

type shelterSeed struct {
	Name       string
	Province   string
	Volcano    string
	Type       string
	Latitude   float64
	Longitude  float64
	Capacity   int64
	Occupancy  int64
	Address    string
	Facilities []string
	Status     string
}

var shelterSeeds = []shelterSeed{
	{"Barak Pengungsian Glagaharjo", "Daerah Istimewa Yogyakarta", "Gunung Merapi", "pengungsian", -7.6478, 110.4180, 2000, 780, "Glagaharjo, Cangkringan, Sleman", []string{"MCK", "Dapur umum", "Pos kesehatan", "Ruang anak", "Genset"}, "aktif"},
	{"Balai Desa Umbulharjo", "Daerah Istimewa Yogyakarta", "Gunung Merapi", "posko", -7.6120, 110.4310, 1500, 650, "Umbulharjo, Cangkringan, Sleman", []string{"MCK", "Dapur umum", "Pos kesehatan", "Gudang logistik"}, "aktif"},
	{"GOR Sleman", "Daerah Istimewa Yogyakarta", "Gunung Merapi", "pengungsian", -7.6890, 110.3550, 3000, 900, "Jalan Magelang KM 12, Sleman", []string{"MCK", "Dapur umum", "Pos kesehatan", "Ruang isolasi", "Area parkir"}, "aktif"},
	{"RSUP Dr. Sardjito", "Daerah Istimewa Yogyakarta", "Gunung Merapi", "rumah_sakit", -7.7690, 110.3740, 1200, 860, "Jalan Kesehatan No. 1, Sleman", []string{"IGD", "ICU", "Bedah", "Radiologi", "Bank darah"}, "siaga"},
	{"Balai Desa Sumberwuluh", "Jawa Timur", "Gunung Semeru", "posko", -8.1660, 113.0870, 1800, 720, "Sumberwuluh, Candipuro, Lumajang", []string{"MCK", "Dapur umum", "Pos kesehatan", "Gudang logistik"}, "aktif"},
	{"Posko Candipuro", "Jawa Timur", "Gunung Semeru", "pengungsian", -8.1900, 113.0700, 1500, 640, "Candipuro, Lumajang", []string{"MCK", "Dapur umum", "Ruang anak"}, "aktif"},
	{"RSUD Dr. Haryoto Lumajang", "Jawa Timur", "Gunung Semeru", "rumah_sakit", -8.1350, 113.2250, 800, 410, "Jalan Basuki Rahmat, Lumajang", []string{"IGD", "ICU", "Luka bakar", "Radiologi"}, "siaga"},
	{"Posko Brastagi", "Sumatera Utara", "Gunung Sinabung", "pengungsian", 3.1900, 98.5100, 2500, 900, "Brastagi, Karo", []string{"MCK", "Dapur umum", "Pos kesehatan", "Sekolah darurat"}, "aktif"},
	{"SMPN 1 Simpang Empat", "Sumatera Utara", "Gunung Sinabung", "posko", 3.1300, 98.4300, 1200, 300, "Simpang Empat, Karo", []string{"MCK", "Gudang logistik"}, "siaga"},
	{"Posko Kalianda", "Lampung", "Gunung Anak Krakatau", "pengungsian", -5.7400, 105.5900, 1800, 420, "Kalianda, Lampung Selatan", []string{"MCK", "Dapur umum", "Pos kesehatan"}, "aktif"},
	{"Gedung Serbaguna Bakauheni", "Lampung", "Gunung Anak Krakatau", "pengungsian", -5.8700, 105.7600, 1200, 300, "Bakauheni, Lampung Selatan", []string{"MCK", "Dapur umum"}, "siaga"},
	{"Posko Ngadisari", "Jawa Timur", "Gunung Bromo", "posko", -7.9180, 112.9690, 1500, 220, "Ngadisari, Sukapura, Probolinggo", []string{"MCK", "Dapur umum", "Masker", "Pos kesehatan"}, "aktif"},
	{"Pendopo Kabupaten Probolinggo", "Jawa Timur", "Gunung Bromo", "pengungsian", -7.7500, 113.2200, 2000, 150, "Kota Probolinggo", []string{"MCK", "Dapur umum", "Ruang anak"}, "siaga"},
	{"Posko Rendang", "Bali", "Gunung Agung", "pengungsian", -8.3900, 115.4300, 2200, 350, "Rendang, Karangasem", []string{"MCK", "Dapur umum", "Pos kesehatan", "Genset"}, "aktif"},
	{"GOR Swecapura Klungkung", "Bali", "Gunung Agung", "pengungsian", -8.5400, 115.4000, 1800, 240, "Semarapura, Klungkung", []string{"MCK", "Dapur umum", "Ruang isolasi"}, "siaga"},
	{"Posko Konga", "Nusa Tenggara Timur", "Gunung Lewotobi Laki-laki", "pengungsian", -8.5000, 122.8000, 1200, 480, "Konga, Flores Timur", []string{"MCK", "Dapur umum", "Pos kesehatan"}, "aktif"},
	{"Puskesmas Larantuka", "Nusa Tenggara Timur", "Gunung Lewotobi Laki-laki", "rumah_sakit", -8.3400, 122.9800, 600, 210, "Larantuka, Flores Timur", []string{"IGD", "Rawat inap", "Luka bakar"}, "siaga"},
	{"Posko Manado", "Sulawesi Utara", "Gunung Karangetang", "pengungsian", 1.4700, 124.8400, 1500, 120, "Kota Manado", []string{"MCK", "Dapur umum", "Pos kesehatan"}, "siaga"},
	{"Posko Ternate", "Maluku Utara", "Gunung Gamalama", "pengungsian", 0.7900, 127.3800, 2000, 260, "Kota Ternate", []string{"MCK", "Dapur umum", "Masker", "Pos kesehatan"}, "aktif"},
	{"Posko Bukittinggi", "Sumatera Barat", "Gunung Marapi", "pengungsian", -0.3100, 100.3700, 1600, 340, "Kota Bukittinggi", []string{"MCK", "Dapur umum", "Pos kesehatan"}, "aktif"},
	{"Posko Mataram", "Nusa Tenggara Barat", "Gunung Rinjani", "pengungsian", -8.5833, 116.1167, 2400, 180, "Kota Mataram", []string{"MCK", "Dapur umum", "Pos kesehatan", "Gudang logistik"}, "siaga"},
	{"Posko Kupang", "Nusa Tenggara Timur", "Gunung Ili Lewotolok", "pengungsian", -10.1772, 123.6070, 1800, 140, "Kota Kupang", []string{"MCK", "Dapur umum", "Pos kesehatan"}, "siaga"},
	{"Posko Padang", "Sumatera Barat", "", "pengungsian", -0.9471, 100.3543, 3500, 1240, "Kota Padang", []string{"MCK", "Dapur umum", "Pos kesehatan", "Ruang anak", "Genset"}, "aktif"},
	{"Posko Jakarta Utara", "DKI Jakarta", "", "pengungsian", -6.1200, 106.8100, 4000, 2150, "Penjaringan, Jakarta Utara", []string{"MCK", "Dapur umum", "Pos kesehatan", "Perahu karet"}, "aktif"},
	{"Posko Cianjur", "Jawa Barat", "", "pengungsian", -6.8160, 107.1420, 2200, 980, "Cianjur", []string{"MCK", "Dapur umum", "Pos kesehatan", "Tenda"}, "aktif"},
	{"Posko Palu", "Sulawesi Tengah", "", "pengungsian", -0.8917, 119.8707, 3000, 760, "Kota Palu", []string{"MCK", "Dapur umum", "Pos kesehatan", "Genset"}, "siaga"},
}

func shelters(ctx context.Context) error {
	for _, s := range shelterSeeds {
		pid, err := provinceID(ctx, s.Province)
		if err != nil {
			return err
		}

		values := db.Values{
			"province_id": pid, "name": s.Name, "shelter_type": s.Type,
			"latitude": s.Latitude, "longitude": s.Longitude,
			"capacity": s.Capacity, "occupancy": s.Occupancy, "address": s.Address,
			"facilities": db.NewJSON(s.Facilities), "status": s.Status,
		}

		if s.Volcano != "" {
			vid, err := volcanoID(ctx, s.Volcano)
			if err != nil {
				return err
			}
			values["volcano_id"] = vid
		}

		if err := firstOrCreate[models.Shelter](ctx, db.Values{"name": s.Name}, values); err != nil {
			return err
		}
	}

	return nil
}
