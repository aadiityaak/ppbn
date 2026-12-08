# Pemetaan Penanggulangan Bencana Nasional

Command center bencana nasional: peta risiko 38 provinsi, prediksi antisipasi, jalur evakuasi gunung api, mitigasi, kesiapsiagaan, laporan warga, dan jumlah warga terdampak. Dibangun dengan **Laravel for Go**, Inertia + React/TypeScript, Tailwind, Leaflet, dan SQLite.

## Fitur

- **Prediksi risiko** untuk letusan gunung api, tanah longsor, kebakaran, banjir, dan bencana lain. Mesin risiko menghasilkan skor, tingkat keyakinan, faktor pembobot, serta solusi dan rencana aksi.
- **Peta nasional** choropleth indeks risiko, sebaran gunung api, jalur evakuasi, shelter, prediksi aktif, dan laporan warga.
- **Jalur evakuasi** per gunung api: koridor menuju shelter, estimasi jarak/waktu, radius KRB, dan kapasitas pengungsian.
- **Mitigasi** struktural dan non-struktural, anggaran, progres, instansi pelaksana, dan program per daerah.
- **Kesiapsiagaan** pada siklus pra / saat / pasca bencana.
- **Dampak** per kejadian: warga terdampak, pengungsi, korban, kerusakan, dan kapasitas shelter.
- **Laporan warga** PetaBencana.id dan **gempa BMKG** (terkini, dirasakan, signifikan) dengan tautan verifikasi resmi.
- **Akses berbasis peran**: seluruh halaman dan API peta hanya untuk pengguna yang masuk. `user` bersifat baca-saja, `admin` mengelola pengguna biasa dan menjalankan sinkronisasi/prediksi, `super_admin` mengelola semua akun.
- **Mode terang dan gelap** dengan preferensi tersimpan per perangkat; peta memakai basemap Esri Light/Dark sesuai tema.
- API JSON `GET /api/peta` untuk integrasi peta (sesi login diperlukan).

## Sumber data

- [BMKG](https://www.bmkg.go.id/) — feed gempa publik (`DataMKG/TEWS`).
- [PetaBencana.id](https://petabencana.id/map/) — [API laporan warga](https://docs.petabencana.id/general).
- Data gunung api, jalur evakuasi, shelter, dampak, dan program mitigasi merupakan **data demonstrasi** yang di-seed; verifikasi operasional tetap mengacu pada BMKG, BNPB, PVMBG, dan pemerintah daerah.

## Menjalankan

Prasyarat: Go 1.27+, Node.js 22.18+/24.11+, Git.

```bash
go run . migrate --seed        # buat database + data nasional
npm install && npm run build   # aset frontend
go run . serve                 # http://127.0.0.1:8000
```

Pengembangan:

```bash
npm run dev                    # server Go + queue + Vite
```

Sinkronisasi manual:

```bash
go run . bmkg:sync
go run . petabencana:sync
go run . predict:run
```

Penjadwalan otomatis: BMKG dan PetaBencana tiap 15 menit, prediksi tiap jam (`commands/schedule.go`). Jalankan `go run . schedule:work` agar jadwal aktif.

## Akun

Belum ada akun setelah seeding. Buat super admin pertama:

```bash
go run . user:create --name "Super Admin" --email admin@contoh.id --role super_admin
```

Kata sandi ditanyakan secara interaktif (minimal 8 karakter) atau lewat `--password`. Akun `user` dan `admin` selanjutnya dapat dibuat dari halaman **Administrasi → Manajemen Pengguna**.

| Peran | Akses |
| --- | --- |
| `user` | Melihat seluruh dashboard, peta, prediksi, mitigasi, kesiapsiagaan, dampak, BMKG, dan laporan. |
| `admin` | Tambahan: sinkronisasi BMKG/PetaBencana, hitung ulang prediksi, kelola akun `user`. |
| `super_admin` | Tambahan: kelola seluruh akun dan peran. |

## Deployment

- URL: <https://ppbn.pusdatagegana.my.id>
- DNS: `ppbn.pusdatagegana.my.id A 103.52.212.196` pada zona `pusdatagegana.my.id`.
- Aplikasi: `/opt/pemetaan-bencana`, service systemd `pemetaan-bencana` (web) dan `pemetaan-bencana-scheduler` (penjadwalan).
- Nginx: `/etc/nginx/sites-available/ppbn.pusdatagegana.my.id.conf`, TLS Let's Encrypt (renewal otomatis).

Setelah mengubah kode, deploy ulang:

```bash
rsync -a --delete --exclude node_modules --exclude .git --exclude .env --exclude 'storage/' /tmp/pemetaan-bencana/ /opt/pemetaan-bencana/
cd /opt/pemetaan-bencana && go build -o bin/pemetaan .
runuser -u www-data -- ./bin/pemetaan migrate --force
systemctl restart pemetaan-bencana pemetaan-bencana-scheduler
```

## Pemeriksaan

```bash
go vet ./...
go test ./...
npm run check
npm run types:check
npm run build
```

## Struktur

- `handlers/` — halaman dan aksi per domain (dashboard, peta, prediksi, gunung, bencana, dampak, mitigasi, kesiapsiagaan, BMKG, laporan).
- `risk/` — mesin prediksi risiko dan generator solusi.
- `bmkg/`, `petabencana/` — klien feed resmi dan sinkronisasi.
- `models/` + `database/migrations/` — skema provinsi, gunung api, shelter, jalur evakuasi, bencana, prediksi, solusi, mitigasi, kesiapsiagaan, laporan, gempa.
- `resources/js/pages/` — halaman Inertia React; `resources/js/components/MapCanvas.tsx` — peta Leaflet.
