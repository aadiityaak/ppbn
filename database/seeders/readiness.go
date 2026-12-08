package seeders

import (
	"context"

	"go.laravel.com/db"

	"app/models"
)

type readinessSeed struct {
	Cycle       string
	Cluster     string
	Title       string
	Description string
	Indicator   string
	Target      int64
	Achieved    int64
	Unit        string
	Province    string
}

var readinessSeeds = []readinessSeed{
	{"pra", "logistik", "Stok Cadangan Pangan Nasional", "Cadangan pangan pemerintah untuk 30 hari darurat.", "Kecukupan stok beras terhadap kebutuhan darurat", 30, 24, "hari", "Nasional"},
	{"pra", "pengungsian", "Kapasitas Shelter Terverifikasi", "Verifikasi kelayakan shelter dan posko pengungsian.", "Kapasitas shelter layak huni", 1_200_000, 890_000, "orang", "Nasional"},
	{"pra", "pencarian_penyelamatan", "Tim SAR Terlatih", "Sertifikasi dan pelatihan berkelanjutan tim SAR daerah.", "Jumlah personel SAR tersertifikasi", 12_000, 9_450, "personel", "Nasional"},
	{"pra", "kesehatan", "Fasilitas Kesehatan Tanggap Darurat", "Faskes dengan tim dan peralatan kegawatdaruratan.", "Jumlah faskes siap tanggap darurat", 10_000, 8_120, "faskes", "Nasional"},
	{"pra", "pendidikan", "Sekolah Siaga Bencana", "Sekolah dengan kurikulum dan simulasi kebencanaan.", "Jumlah sekolah terverifikasi SSB", 5_000, 3_240, "sekolah", "Nasional"},
	{"pra", "sarpras", "Jalan Evakuasi Terpelihara", "Pemeliharaan jalur evakuasi dan jembatan kritis.", "Panjang jalur evakuasi dalam kondisi baik", 1_450, 1_020, "km", "Nasional"},
	{"pra", "ekonomi", "Dana Cadangan Bencana Daerah", "Alokasi APBD untuk penanggulangan bencana.", "Jumlah provinsi dengan dana cadangan", 38, 29, "provinsi", "Nasional"},
	{"pra", "pemulihan_dini", "Rencana Kontingensi Terbarui", "Pemutakhiran rencana kontingensi kabupaten/kota.", "Jumlah kab/kota dengan renkon aktif", 514, 340, "kab/kota", "Nasional"},

	{"saat", "logistik", "Distribusi Bantuan < 24 Jam", "Bantuan dasar tiba di titik terdampak dalam 24 jam.", "Persentase kebutuhan terpenuhi hari pertama", 100, 92, "%", "Nasional"},
	{"saat", "pengungsian", "Posko Aktif Siap Operasi", "Posko pengungsian dengan personel dan logistik.", "Jumlah posko siap operasi", 2_500, 2_180, "posko", "Nasional"},
	{"saat", "pencarian_penyelamatan", "Waktu Respons Emas", "Tim SAR tiba di lokasi dalam waktu kurang dari 1 jam.", "Persentase insiden dengan respons < 1 jam", 100, 87, "%", "Nasional"},
	{"saat", "kesehatan", "Tim Medis Darurat Siaga", "Tim medis lapangan dan rumah sakit rujukan.", "Jumlah tim medis siaga", 1_200, 1_050, "tim", "Nasional"},
	{"saat", "pendidikan", "Pembelajaran Lanjut di Pengungsian", "Layanan pendidikan darurat bagi anak terdampak.", "Persentase anak mendapat layanan belajar", 100, 73, "%", "Nasional"},
	{"saat", "sarpras", "Alat Berat Siaga", "Alat berat untuk akses dan pembersihan puing.", "Jumlah unit alat berat siap", 850, 710, "unit", "Nasional"},
	{"saat", "ekonomi", "Dapur Umum & Logistik Pasar", "Dapur umum dan stabilisasi pasokan pangan.", "Jumlah dapur umum aktif", 1_500, 1_230, "dapur", "Nasional"},
	{"saat", "pemulihan_dini", "Asesmen Cepat Kerusakan 72 Jam", "Asesmen kerusakan dan kebutuhan pasca kejadian.", "Persentase asesmen selesai dalam 72 jam", 100, 81, "%", "Nasional"},

	{"pasca", "logistik", "Pemulihan Mata Pencaharian", "Bantuan modal dan pasar kerja pasca bencana.", "Persentase rumah tangga pulih ekonominya", 100, 68, "%", "Nasional"},
	{"pasca", "pengungsian", "Transisi Hunian Sementara", "Hunian sementara layak bagi pengungsi.", "Persentase pengungsi mendapat hunian layak", 100, 74, "%", "Nasional"},
	{"pasca", "pencarian_penyelamatan", "Pencarian Korban Hilang", "Operasi lanjutan pencarian korban.", "Persentase laporan korban tertangani", 100, 88, "%", "Nasional"},
	{"pasca", "kesehatan", "Layanan Trauma Psikososial", "Dukungan psikologis bagi penyintas.", "Persentase penyintas mendapat layanan", 100, 71, "%", "Nasional"},
	{"pasca", "pendidikan", "Rehabilitasi Sekolah Terdampak", "Perbaikan sekolah agar pembelajaran pulih.", "Persentase sekolah rehabilitasi", 100, 66, "%", "Nasional"},
	{"pasca", "sarpras", "Rekonstruksi Infrastruktur Prioritas", "Rekonstruksi jalan, jembatan, dan air bersih.", "Persentase target rekonstruksi", 100, 58, "%", "Nasional"},
	{"pasca", "ekonomi", "Pemulihan UMKM Terdampak", "Restrukturisasi kredit dan pendampingan UMKM.", "Persentase UMKM pulih usaha", 100, 62, "%", "Nasional"},
	{"pasca", "pemulihan_dini", "Audit Build Back Better", "Evaluasi kualitas rekonstruksi dan mitigasi ulang.", "Persentase proyek diaudit BBB", 100, 49, "%", "Nasional"},
}

func readinessStatus(achieved, target int64) string {
	ratio := float64(achieved) / float64(target)
	switch {
	case ratio >= 0.9:
		return "siap"
	case ratio >= 0.6:
		return "sebagian"
	default:
		return "belum"
	}
}

func readiness(ctx context.Context) error {
	for _, r := range readinessSeeds {
		values := db.Values{
			"cycle": r.Cycle, "cluster": r.Cluster, "title": r.Title,
			"description": r.Description, "indicator": r.Indicator,
			"target_value": r.Target, "achieved_value": r.Achieved, "unit": r.Unit,
			"status": readinessStatus(r.Achieved, r.Target),
		}

		if r.Province != "Nasional" {
			pid, err := provinceID(ctx, r.Province)
			if err != nil {
				return err
			}
			values["province_id"] = pid
		}

		if err := firstOrCreate[models.ReadinessItem](ctx, db.Values{"cycle": r.Cycle, "title": r.Title}, values); err != nil {
			return err
		}
	}

	return nil
}
