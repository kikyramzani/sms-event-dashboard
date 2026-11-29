# SMS Event Dashboard

PWA untuk tim Event & Promotion Summarecon Mall Serpong: memantau kesiapan item, persetujuan design, kendali anggaran, dan laporan event. Data awal: "Splendor of Harmony" (CNY & Ramadan 2027), diambil dari sheet *Budget CNY & Ramadan 2027*.

## Menjalankan

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm build && pnpm start -p 3210   # mode produksi (service worker PWA aktif)
pnpm test           # unit test aturan hitung, hak akses, laporan
```

## Halaman

| Rute | Isi |
|---|---|
| `/login` | Pilih pengguna (mode demo, 11 orang, 6 peran) |
| `/events` | Semua event (Persiapan / Berlangsung / Selesai / Arsip) + **Buat Event** dari template standar atau salin struktur event lain |
| `/calendar` | Jadwal Event mingguan, bulanan, tahunan + event berikutnya dan persiapan terdekat |
| `/overview` | KPI, progres per pilar, status, 7 hari ke depan, Perlu Perhatian, anggaran, Delivery Status, Jadwal Loading |
| `/tracker` | Daftar item: filter pilar/status/terlambat/milik saya, tahapan, anggaran, diskusi, sembunyikan/hapus |
| `/design` | Papan design Brief → Draft → Revisi → Approval SPV → Approval Head → Final, plus katalog *Sizing Asset / Media Promo SMS* |
| `/budget` | Rem anggaran per pilar & item, ekspor CSV untuk Finance |
| `/settings` | Bobot pilar & tahapan, kurva target, batas peringatan (Head of E&P) |
| `/report?event=<id>` | Laporan baca-saja per event tanpa login + salin ringkasan WA |

## Catatan penting

- **Multi-event:** semua item, aset design, pilar, bobot, dan target terikat ke satu event. Pemilih event ada di header; logika di `src/lib/events.ts` dan `src/lib/schedule.ts`.

- **Mode demo:** data disimpan di `localStorage` perangkat masing-masing. Untuk dipakai bersama 11 orang, sambungkan ke backend (rencana: Supabase) — aksi di `src/lib/store.ts` sudah dibuat immutable supaya mudah dipindahkan.
- Aturan hitung ada di `src/lib/calc.ts`, hak akses di `src/lib/permissions.ts`.
- `scripts/layout-check.js` memeriksa elemen yang bertabrakan / keluar layar (dijalankan di browser lewat DevTools).
