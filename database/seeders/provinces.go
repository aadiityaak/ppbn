package seeders

import (
	"context"

	"go.laravel.com/db"

	"app/models"
)

type provinceSeed struct {
	GeoID      string
	BPSCode    string
	PB         string
	Name       string
	Island     string
	Capital    string
	Latitude   float64
	Longitude  float64
	Population int64
	AreaKM2    float64
	RiskIndex  int64
}

var provinceSeeds = []provinceSeed{
	{"11", "11", "ID-AC", "Aceh", "Sumatera", "Banda Aceh", 5.5483, 95.3238, 5482000, 57956, 78},
	{"12", "12", "ID-SU", "Sumatera Utara", "Sumatera", "Medan", 3.5952, 98.6722, 15180000, 72981, 74},
	{"13", "13", "ID-SB", "Sumatera Barat", "Sumatera", "Padang", -0.9471, 100.3543, 5700000, 42012, 81},
	{"14", "14", "ID-RI", "Riau", "Sumatera", "Pekanbaru", 0.5071, 101.4478, 6680000, 87024, 72},
	{"15", "15", "ID-JA", "Jambi", "Sumatera", "Jambi", -1.6101, 103.6131, 3720000, 50058, 63},
	{"16", "16", "ID-SS", "Sumatera Selatan", "Sumatera", "Palembang", -2.9761, 104.7754, 8720000, 91592, 69},
	{"17", "17", "ID-BE", "Bengkulu", "Sumatera", "Bengkulu", -3.7928, 102.2608, 2100000, 19919, 76},
	{"18", "18", "ID-LA", "Lampung", "Sumatera", "Bandar Lampung", -5.4292, 105.2610, 9400000, 34624, 71},
	{"19", "19", "ID-BB", "Kepulauan Bangka Belitung", "Sumatera", "Pangkal Pinang", -2.1316, 106.1169, 1520000, 16424, 52},
	{"21", "21", "ID-KR", "Kepulauan Riau", "Sumatera", "Tanjung Pinang", 0.9186, 104.4500, 2200000, 8252, 47},
	{"31", "31", "ID-JK", "DKI Jakarta", "Jawa", "Jakarta", -6.2088, 106.8456, 10680000, 664, 88},
	{"32", "32", "ID-JB", "Jawa Barat", "Jawa", "Bandung", -6.9175, 107.6191, 50350000, 35377, 85},
	{"33", "33", "ID-JT", "Jawa Tengah", "Jawa", "Semarang", -6.9667, 110.4167, 37600000, 32801, 80},
	{"34", "34", "ID-YO", "Daerah Istimewa Yogyakarta", "Jawa", "Yogyakarta", -7.7956, 110.3695, 3760000, 3133, 83},
	{"35", "35", "ID-JI", "Jawa Timur", "Jawa", "Surabaya", -7.2575, 112.7521, 41500000, 48033, 79},
	{"36", "36", "ID-BT", "Banten", "Jawa", "Serang", -6.1104, 106.1503, 12300000, 9663, 68},
	{"51", "51", "ID-BA", "Bali", "Bali & Nusa Tenggara", "Denpasar", -8.6500, 115.2167, 4400000, 5780, 75},
	{"52", "52", "ID-NB", "Nusa Tenggara Barat", "Bali & Nusa Tenggara", "Mataram", -8.5833, 116.1167, 5600000, 18572, 77},
	{"53", "53", "ID-NT", "Nusa Tenggara Timur", "Bali & Nusa Tenggara", "Kupang", -10.1772, 123.6070, 5600000, 48718, 82},
	{"61", "61", "ID-KB", "Kalimantan Barat", "Kalimantan", "Pontianak", -0.0263, 109.3425, 5600000, 147307, 55},
	{"62", "62", "ID-KT", "Kalimantan Tengah", "Kalimantan", "Palangka Raya", -2.2080, 113.9165, 2800000, 153564, 61},
	{"63", "63", "ID-KS", "Kalimantan Selatan", "Kalimantan", "Banjarmasin", -3.3186, 114.5944, 4200000, 38744, 66},
	{"64", "64", "ID-KI", "Kalimantan Timur", "Kalimantan", "Samarinda", -0.5022, 117.1536, 3900000, 127347, 60},
	{"65", "65", "ID-KU", "Kalimantan Utara", "Kalimantan", "Tanjung Selor", 2.8375, 117.3667, 760000, 75467, 48},
	{"71", "71", "ID-SA", "Sulawesi Utara", "Sulawesi", "Manado", 1.4748, 124.8421, 2700000, 13851, 73},
	{"72", "72", "ID-ST", "Sulawesi Tengah", "Sulawesi", "Palu", -0.8917, 119.8707, 3100000, 61841, 84},
	{"73", "73", "ID-SN", "Sulawesi Selatan", "Sulawesi", "Makassar", -5.1477, 119.4327, 9500000, 46717, 70},
	{"74", "74", "ID-SG", "Sulawesi Tenggara", "Sulawesi", "Kendari", -3.9722, 122.5149, 2800000, 38067, 65},
	{"75", "75", "ID-GO", "Gorontalo", "Sulawesi", "Gorontalo", 0.5435, 123.0595, 1250000, 11257, 58},
	{"76", "76", "ID-SR", "Sulawesi Barat", "Sulawesi", "Mamuju", -2.6800, 118.8869, 1500000, 16787, 72},
	{"81", "81", "ID-MA", "Maluku", "Maluku & Papua", "Ambon", -3.6954, 128.1814, 1950000, 46914, 76},
	{"82", "82", "ID-MU", "Maluku Utara", "Maluku & Papua", "Sofifi", 0.7374, 127.5589, 1400000, 31982, 79},
	{"91-A", "91", "ID-PA", "Papua", "Maluku & Papua", "Jayapura", -2.5337, 140.7181, 1050000, 82475, 71},
	{"92-A", "92", "ID-PB", "Papua Barat", "Maluku & Papua", "Manokwari", -0.8615, 134.0620, 570000, 60124, 68},
	{"91-C", "93", "ID-PS", "Papua Selatan", "Maluku & Papua", "Merauke", -8.4932, 140.4018, 540000, 117833, 64},
	{"91-D", "94", "ID-PT", "Papua Tengah", "Maluku & Papua", "Nabire", -3.3515, 135.4984, 1400000, 66038, 73},
	{"91-B", "95", "ID-PE", "Papua Pegunungan", "Maluku & Papua", "Wamena", -4.0975, 138.9480, 1450000, 51108, 81},
	{"92-B", "96", "ID-PD", "Papua Barat Daya", "Maluku & Papua", "Sorong", -0.8762, 131.2558, 620000, 39280, 70},
}

func provinces(ctx context.Context) error {
	for _, p := range provinceSeeds {
		err := firstOrCreate[models.Province](ctx,
			db.Values{"geo_id": p.GeoID},
			db.Values{
				"geo_id": p.GeoID, "bps_code": p.BPSCode, "petabencana_code": p.PB,
				"name": p.Name, "island": p.Island, "capital": p.Capital,
				"latitude": p.Latitude, "longitude": p.Longitude,
				"population": p.Population, "area_km2": p.AreaKM2, "risk_index": p.RiskIndex,
			},
		)
		if err != nil {
			return err
		}
	}

	return nil
}
