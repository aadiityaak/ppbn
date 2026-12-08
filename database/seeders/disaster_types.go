package seeders

import (
	"context"

	"app/models"
	"go.laravel.com/db"
)

var disasterTypeSeeds = []models.DisasterType{
	{Code: "gempa_bumi", Name: "Gempa Bumi", Category: "geologi", Color: "#f97316", Icon: "earthquake", Description: "Guncangan permukaan bumi akibat pelepasan energi di dalam bumi.", PetabencanaKey: nil},
	{Code: "kebakaran", Name: "Kebakaran", Category: "teknologi", Color: "#ef4444", Icon: "fire", Description: "Kebakaran permukiman, hutan, dan lahan yang mengancam jiwa dan ekosistem.", PetabencanaKey: new("fire")},
	{Code: "banjir", Name: "Banjir", Category: "hidrometeorologi", Color: "#38bdf8", Icon: "flood", Description: "Genangan air yang melampaui batas normal pada suatu wilayah.", PetabencanaKey: new("flood")},
	{Code: "banjir_bandang", Name: "Banjir Bandang", Category: "hidrometeorologi", Color: "#0ea5e9", Icon: "flashflood", Description: "Aliran air deras bercampur material yang datang mendadak.", PetabencanaKey: new("flood")},
	{Code: "tanah_longsor", Name: "Tanah Longsor", Category: "geologi", Color: "#a16207", Icon: "landslide", Description: "Pergerakan massa batuan dan tanah menuruni lereng.", PetabencanaKey: nil},
	{Code: "letusan_gunung_api", Name: "Letusan Gunung Berapi", Category: "geologi", Color: "#dc2626", Icon: "volcano", Description: "Erupsi material vulkanik yang berdampak pada kawasan sekitar.", PetabencanaKey: new("volcano")},
	{Code: "tsunami", Name: "Tsunami", Category: "geologi", Color: "#1d4ed8", Icon: "tsunami", Description: "Gelombang laut besar yang dipicu gempa bawah laut atau longsor.", PetabencanaKey: nil},
	{Code: "kecelakaan_transportasi", Name: "Kecelakaan Transportasi", Category: "teknologi", Color: "#64748b", Icon: "transport", Description: "Kecelakaan darat, laut, dan udara dengan korban massal.", PetabencanaKey: nil},
	{Code: "pencarian_orang_hilang", Name: "Pencarian Orang Hilang", Category: "teknologi", Color: "#8b5cf6", Icon: "search", Description: "Operasi pencarian dan penyelamatan orang hilang.", PetabencanaKey: nil},
	{Code: "kekeringan", Name: "Kekeringan", Category: "hidrometeorologi", Color: "#d97706", Icon: "drought", Description: "Kekurangan air yang berkepanjangan dan berdampak pada pangan.", PetabencanaKey: nil},
	{Code: "angin_puting_beliung", Name: "Angin Puting Beliung", Category: "hidrometeorologi", Color: "#14b8a6", Icon: "wind", Description: "Angin kencang berputar yang merusak bangunan.", PetabencanaKey: new("wind")},
	{Code: "gelombang_pasang", Name: "Gelombang Pasang / Badai", Category: "hidrometeorologi", Color: "#0891b2", Icon: "storm", Description: "Gelombang tinggi dan badai yang mengancam pesisir.", PetabencanaKey: nil},
	{Code: "kecelakaan_industri", Name: "Kecelakaan Industri", Category: "teknologi", Color: "#78716c", Icon: "industry", Description: "Insiden bahan kimia, ledakan, atau kegagalan fasilitas industri.", PetabencanaKey: nil},
	{Code: "klb", Name: "Kejadian Luar Biasa (KLB)", Category: "biologi", Color: "#22c55e", Icon: "outbreak", Description: "Penyakit menular dengan jumlah kasus melebihi ambang normal.", PetabencanaKey: nil},
	{Code: "konflik_sosial", Name: "Konflik Sosial / Kerusuhan", Category: "sosial", Color: "#eab308", Icon: "conflict", Description: "Ketegangan dan kerusuhan sosial yang mengganggu keamanan.", PetabencanaKey: nil},
	{Code: "aksi_teror", Name: "Aksi Teror", Category: "sosial", Color: "#991b1b", Icon: "terror", Description: "Ancaman dan tindakan teror terhadap masyarakat dan fasilitas publik.", PetabencanaKey: nil},
	{Code: "sabotase", Name: "Sabotase", Category: "sosial", Color: "#7f1d1d", Icon: "sabotage", Description: "Perusakan sengaja pada infrastruktur vital.", PetabencanaKey: nil},
	{Code: "kebakaran_hutan", Name: "Kebakaran Hutan & Lahan", Category: "teknologi", Color: "#f43f5e", Icon: "fire", Description: "Karhutla yang menimbulkan asap lintas negara.", PetabencanaKey: new("haze")},
}

func disasterTypes(ctx context.Context) error {
	for _, t := range disasterTypeSeeds {
		err := firstOrCreate[models.DisasterType](ctx,
			db.Values{"code": t.Code},
			db.Values{
				"code": t.Code, "name": t.Name, "category": t.Category, "color": t.Color,
				"icon": t.Icon, "description": t.Description, "petabencana_key": t.PetabencanaKey,
			},
		)
		if err != nil {
			return err
		}
	}

	return nil
}
