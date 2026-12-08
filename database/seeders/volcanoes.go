package seeders

import (
	"context"
	"fmt"

	"go.laravel.com/db"

	"app/models"
)

type volcanoSeed struct {
	Name        string
	Province    string
	Latitude    float64
	Longitude   float64
	Elevation   int64
	Status      int64
	Type        string
	Last        string
	KRB         float64
	Population  int64
	Capacity    int64
	Description string
}

var volcanoSeeds = []volcanoSeed{
	{"Gunung Merapi", "Daerah Istimewa Yogyakarta", -7.5407, 110.4461, 2930, 3, "Stratovolcano", "2024-01", 5, 12400, 8500, "Gunung api paling aktif di Indonesia; ancaman awan panas, guguran lava, dan lahar."},
	{"Gunung Semeru", "Jawa Timur", -8.1077, 112.9220, 3676, 3, "Stratovolcano", "2024-12", 8, 14600, 10000, "Erupsi strombolian berulang dengan guguran awan panas ke Besuk Kobokan."},
	{"Gunung Sinabung", "Sumatera Utara", 3.1700, 98.3920, 2460, 2, "Stratovolcano", "2021-03", 5, 8200, 6000, "Erupsi freatik dan aliran piroklastik sejak 2010; ancaman pada lereng tenggara."},
	{"Gunung Anak Krakatau", "Lampung", -6.1020, 105.4230, 157, 2, "Caldera", "2024-04", 5, 3200, 2500, "Anak Krakatau di Selat Sunda; potensi tsunami longsor flank."},
	{"Gunung Bromo", "Jawa Timur", -7.9425, 112.9530, 2329, 2, "Caldera", "2024-06", 3, 4200, 3000, "Erupsi freatik dengan abu vulkanik yang mengganggu penerbangan."},
	{"Gunung Rinjani", "Nusa Tenggara Barat", -8.4130, 116.4580, 3726, 2, "Stratovolcano", "2024-05", 5, 6100, 4000, "Kaldera Segara Anak; erupsi eksplosif dan jalur pendakian populer."},
	{"Gunung Agung", "Bali", -8.3430, 115.5080, 3031, 2, "Stratovolcano", "2024-01", 5, 7800, 6000, "Erupsi 2017-2019; ancaman lahar dan abu ke Karangasem."},
	{"Gunung Lewotobi Laki-laki", "Nusa Tenggara Timur", -8.5420, 122.7750, 1584, 3, "Stratovolcano", "2025-11", 4, 5600, 3500, "Erupsi berulang 2023-2025; kolom abu tinggi dan guguran lava."},
	{"Gunung Ili Lewotolok", "Nusa Tenggara Timur", -8.2740, 123.5050, 1423, 2, "Stratovolcano", "2024-02", 4, 3800, 2500, "Erupsi efusif dengan aliran lava di kawah puncak."},
	{"Gunung Karangetang", "Sulawesi Utara", 2.7810, 125.4070, 1784, 3, "Stratovolcano", "2025-10", 4, 2900, 1800, "Gunung api ganda di Siau; guguran lava dan awan panas."},
	{"Gunung Lokon", "Sulawesi Utara", 1.3580, 124.7920, 1580, 2, "Stratovolcano", "2024-09", 3, 4500, 3000, "Erupsi freatik di Kawah Tompaluan dekat Kota Tomohon."},
	{"Gunung Soputan", "Sulawesi Utara", 1.1120, 124.7370, 1784, 2, "Stratovolcano", "2024-08", 4, 3100, 2000, "Erupsi eksplosif singkat dengan aliran lava."},
	{"Gunung Dukono", "Maluku Utara", 1.6990, 127.8780, 1335, 2, "Stratovolcano", "2025-12", 5, 2400, 1500, "Erupsi abu menerus sejak 1933."},
	{"Gunung Ibu", "Maluku Utara", 1.4880, 127.6300, 1325, 2, "Stratovolcano", "2025-12", 4, 3800, 2200, "Erupsi eksplosif dengan kolom abu tinggi di Halmahera Barat."},
	{"Gunung Gamalama", "Maluku Utara", 0.8100, 127.3300, 1715, 2, "Stratovolcano", "2024-05", 3, 6200, 4500, "Gunung api pulau Ternate; ancaman abu dan lahar."},
	{"Gunung Kerinci", "Jambi", -1.6970, 101.2640, 3805, 2, "Stratovolcano", "2024-11", 5, 3600, 2400, "Gunung tertinggi Sumatera; erupsi freatik dan abu."},
	{"Gunung Marapi", "Sumatera Barat", -0.3810, 100.4740, 2891, 2, "Stratovolcano", "2025-01", 4, 5900, 3800, "Erupsi 2023 menimbulkan korban pendaki; ancaman abu."},
	{"Gunung Talang", "Sumatera Barat", -0.9780, 100.6790, 2597, 2, "Stratovolcano", "2024-03", 3, 2100, 1500, "Erupsi freatik dan peningkatan kegempaan."},
	{"Gunung Slamet", "Jawa Tengah", -7.2420, 109.2080, 3428, 1, "Stratovolcano", "2014-09", 3, 5200, 3600, "Gunung tertinggi Jawa Tengah; status normal dengan pemantauan intensif."},
	{"Gunung Kelud", "Jawa Timur", -7.9300, 112.3080, 1731, 1, "Stratovolcano", "2014-02", 4, 4100, 3000, "Erupsi 2014 berlangsung singkat; sistem EWS dan sabo terpasang."},
	{"Gunung Raung", "Jawa Timur", -8.1250, 114.0420, 3332, 1, "Stratovolcano", "2022-07", 4, 2100, 1500, "Kaldera besar; erupsi abu dan aliran lava lambat."},
	{"Gunung Dieng", "Jawa Tengah", -7.2000, 109.9200, 2565, 1, "Complex", "2017-04", 2, 2800, 2000, "Dataran tinggi vulkanik dengan ancaman gas CO2 dan freatik."},
	{"Gunung Tangkuban Parahu", "Jawa Barat", -6.7700, 107.6000, 2084, 1, "Stratovolcano", "2019-07", 3, 6900, 4800, "Erupsi freatik di Kawah Ratu dekat kawasan wisata."},
	{"Gunung Tambora", "Nusa Tenggara Barat", -8.2500, 118.0000, 2850, 1, "Stratovolcano", "1967-08", 3, 1200, 800, "Letusan 1815 bersejarah; pemantauan kegempaan berkelanjutan."},
	{"Gunung Rokatenda", "Nusa Tenggara Timur", -8.3200, 121.7100, 875, 2, "Stratovolcano", "2013-08", 3, 2600, 1800, "Gunung api Pulau Palue; ancaman tsunami lokal dan awan panas."},
	{"Gunung Egon", "Nusa Tenggara Timur", -8.6700, 122.4500, 1703, 2, "Stratovolcano", "2008-04", 4, 2100, 1400, "Erupsi freatik dan peningkatan emisi gas."},
	{"Gunung Batur", "Bali", -8.2420, 115.3750, 1717, 1, "Caldera", "2000-03", 3, 3400, 2400, "Kaldera Batur dengan pemukiman di dalam kawah."},
	{"Gunung Ijen", "Jawa Timur", -8.0580, 114.2420, 2799, 1, "Stratovolcano", "1999-06", 3, 1900, 1300, "Kawah asam dengan gas belerang dan risiko paparan bagi penambang."},
}

func volcanoes(ctx context.Context) error {
	for _, v := range volcanoSeeds {
		pid, err := provinceID(ctx, v.Province)
		if err != nil {
			return fmt.Errorf("province %q: %w", v.Province, err)
		}

		err = firstOrCreate[models.Volcano](ctx,
			db.Values{"name": v.Name},
			db.Values{
				"province_id": pid, "name": v.Name, "latitude": v.Latitude, "longitude": v.Longitude,
				"elevation_m": v.Elevation, "status_level": v.Status,
				"status_label": models.VolcanoStatusLabel(v.Status), "volcano_type": v.Type,
				"last_eruption": v.Last, "krb_radius_km": v.KRB,
				"population_at_risk": v.Population, "evacuation_capacity": v.Capacity,
				"description": v.Description, "monitoring_url": "https://magma.esdm.go.id/",
			},
		)
		if err != nil {
			return err
		}
	}

	return nil
}
