# PRD ↔ video v6: daftar revisi (draft 2026-11-11)

Status: **daftar + keputusan. Belum ada file video yang diubah, belum ada yang dirender.**
Urutan kerja (aturan Imelda): preview HTML dulu → Imelda review → baru HyperFrames.

## Keputusan (2026-11-11 malam, dari Imelda; A1–A3 teruskan dari bos/Aamir)

| # | Keputusan | Tindakan |
|---|---|---|
| A1 | Pakai yang lama | **Tidak berlaku.** Salah baca gue: komposisi pakai `profile-m.png`, yang sudah menampilkan badge **Cardiology** (sesuai PRD). Neurology itu dari `profile-ik.png`, tidak dipakai. Tidak ada yang diubah. |
| A2 | Boleh: label jadi "Current win streak" / "Best win streak"; pilih Opsi 1 (satu baris) | **Sudah dikerjakan 2026-11-11** di `assets/figma-light/profile-m.png` (backup `profile-m.orig.png`) dan `assets/endcards/c7.jpg` (backup `c7.orig.jpg`, kartu BADGES di end card). Satu baris, Inter 400 32px (ukuran asli), karena kartu di `profile-m.png` lebar penuh, jadi font nggak perlu dikecilkan. Belum dirender. |
| A3 | Pakai yang lama: mention `@imeldaa` tetap | Tidak diubah. Mention belum ada di app (PRD). |
| B1 | (a) Biarkan Home seperti sekarang | Tidak diubah. Video = app sebelum rilis 6.5 (tanpa banner PAX). |
| B2 | Ditunda | Tidak ada scene Monthly. |
| B3 | **Ikutin yang terakhir kita bikin** = tagline end card tetap yang sekarang di video: "1v1 UKMLA battles. Win or learn." (tafsiran gue atas "ikutin yang terakhir kita bikin aja", menggantikan tafsiran sebelumnya "The first 1v1 quiz game for UK medicine") | Tidak diubah. Kalau maksudnya lain, bilang. |
| B4 | Tambah: banner "games left" dan kartu "Give a month, get a month" di Home. **Update 2026-11-12:** Imelda cek Figma, frame-nya **belum ada**. Pakai versi lama dulu, bagian yang kurang ditulis/didesain nanti di Figma (kalimat Imelda terpotong di "di gu..."). | **Ditunda.** Home tetap seperti sekarang sampai frame Figma ada. Catatan lama: Posisi asli di Figma belum dicek (node `14664-42945`, `14730-9326`). Konsekuensi: Home lebih tinggi dari layar, Review mode keluar layar di Step 09, butuh scroll. |

Preview: `review-prd-sync/index.html` (A1–A3), `review-prd-sync/home.html` (B1, B4).

Catatan konsistensi: B1 (a) berarti Home tanpa titik banner, sedangkan wireframe B4 di `home.html` memakai titik. Kalau B4 dikerjakan, hapus titiknya.

## Sumber

- PRD Notion: copy di workspace Imelda, "MedRoyale PRD" (30 sub-page, dibaca 2026-11-11). Copy dibuat hari ini, jadi **tidak ada history versi**. Ini perbandingan isi PRD vs video, bukan diff sejak tanggal tertentu.
- Video: `SCENES.md` §0 (timeline v2 final) dan §13.
- Website: medroyale.co.uk (nama tier badge, tagline).

Nomor step di bawah = nomor step di `SCENES.md` §0.

---

## A. Salah menurut PRD: perlu diubah

> **Koreksi (2026-11-11 malam):** A1 dan A2 di bawah ditulis dari `profile-ik.png` (versi lama, **tidak dipakai komposisi**). Komposisi memakai `profile-m.png`. Di gambar itu badge sudah **Cardiology**, jadi **A1 tidak berlaku**. A2 tetap berlaku dan sudah dikerjakan (lihat tabel Keputusan). A3 memakai `comm-open.png`, yang memang dipakai, jadi A3 valid.

| # | Step | Sekarang di video | Kata PRD | Revisi yang diusulkan | Sumber PRD |
|---|---|---|---|---|---|
| A1 | 17 Display your badges | Tiga badge **Neurology** di banner "The Conqueror" | Badge streak cuma live untuk **Cardiology, Respiratory, Gastroenterology**. Specialty lain mati sampai super admin aktifkan. Website juga pakai contoh Cardiology. | Ganti ke badge salah satu dari tiga specialty itu. Frame Figma-nya perlu dicek (tab Badges belum ada, lihat SCENES §13 poin 3). | Stats and badges; Specialty-specific titles |
| A2 | 17 | Tab Stats berlabel "Current streak" dan "Best streak" | Label harus **"Current win streak"** dan **"Best win streak"**, di semua tempat angka itu muncul | Edit teks di `profile-ik.png` (frame `415:2444`) | Stats and badges, UI Notes |
| A3 | 05 Tap a question (tab Comments 14) | Balasan dengan mention `@imeldaa` | **Mention belum ada di app.** Cuma backend yang kirim notif. App belum menampilkannya. | Tulis ulang balasan tanpa `@`, atau hapus balasannya. Mention datang dari frame Figma Release 6, bukan dari PRD: kasih tahu bos. | Sharing questions and mentions (Backend Notes); Notification and tracking asks (Definitions) |

## B. Perlu keputusan Aamir sebelum disentuh

| # | Step | Selisih | Pilihan | Sumber PRD |
|---|---|---|---|---|
| B1 | 01 Find a match, dan 09 (Home) | Home sekarang satu banner MedRoyale, tanpa page dots. Di app rilis 6.5, banner jadi carousel dari server: **PAX Scrubs tampil pertama** tiap Home dibuka selama Nov 2026, banner MedRoyale terakhir, 2 page dots. | (a) video = app sebelum 6.5, biarkan. (b) video = app sekarang, ganti banner di Home ke PAX + dots. | Home banners and leaderboard competitions |
| B2 | 15 Check the leaderboards | Cuma tab Weekly. Tab Monthly saat kompetisi jalan: strip gantian "2 PAX Scrubs to win" ↔ "Time remaining" tiap 3 detik, tap buka sheet Competition Details. | Tambah scene Monthly kalau video mau promosi kompetisi. Berlaku cuma sampai 30 Nov 2026 23:59 UK. | Home banners and leaderboard competitions |
| B3 | End card | Tagline "1v1 UKMLA battles. Win or learn." Website: "Learn, compete, win." dan headline "The first 1v1 quiz game for UK medicine". Pesan share di PRD: "the first 1v1 quiz game for UK medicine". | Pilih satu tagline. | medroyale.co.uk; Friend referrals |
| B4 | Home (Step 01 dan 09) | PRD punya banner "games left" ("Your daily game is ready"), kartu "Give a month, get a month". Video nggak nunjukin. (Tile Weekly Rank dan Daily Streak sudah ada di video, jadi bukan bagian selisih.) | Tambah ke Home atau biarkan. Kalau ada angka game: nilai live sekarang Free 2 game/hari dan Lite 14/minggu, bukan standar 1 dan 10. | Subscription Tiers and Limits; Friend referrals |

## C. Belum ada desain di Figma: jangan masuk video dulu

| Fitur | Di PRD | Alasan ditahan |
|---|---|---|
| Kartu share "hardest question" di Result screen | Sekali sehari, setelah game pertama yang punya % correct | Screen belum didesain (PRD: "Screens are not designed yet") |
| Pop-up izin notifikasi 3.1 di Result, 2.1 di Home | Setelah game pertama / menang saat Double XP Rush | Release 11, perlu cek Figma |
| Share button di Question history, state "Viewed" | Sharing and mentions | Belum didesain |
| Review dialogue box (bintang → review native) | Tahap awal | Belum ada frame |
| Settings sheet Time 0.5×–2× dan Difficulty | Cuma Play solo dan Play a friend. Find match nggak berubah. | Video cuma Find match |

## D. Sudah cocok dengan PRD: jangan diubah

- Nama tier badge: **Stone (3), Bronze (6), Silver (10), Gold (15), Diamond (20)**, sama dengan website MedRoyale. Step 18 aman.
- Urutan flow Home → Find match → Question → History → Review mode → Textbook → Leaderboards → Badges sama dengan urutan tour di PRD.
- Swipe kiri eliminate dan swipe kanan jawab (Step 03).
- Textbook editable memang masih mati di app, jadi menu yang disembunyikan di Step 12–14 sudah benar.
- Tambah dan hapus flashcard lewat Review mode + / Remove − (Step 08) sesuai alur tour.
- Nama user `imeldaa` dan `ikhsansdq` (permintaan Imelda) tidak bertentangan dengan PRD.

## E. Kalau ada suara di app (bukan SFX editor)

PRD Sound effect phases: fase 1 benar/salah, fase 2 win / match found / musik 10 detik terakhir, fase 3 answer select / play again. Cuma relevan kalau video mau nyeritain suara in-app. Chime notif iPhone tetap sesuai aturan Imelda.

## F. Pertanyaan buat Aamir (sekali kirim)

1. Video ini nunjukin app **sebelum atau sesudah rilis 6.5** (banner PAX)? (B1, B2)
2. Tagline end card yang mana? (B3)
3. Badge Cardiology boleh jadi pengganti Neurology? Ada frame tab Badges yang bener? (A1)
4. Mention di comment memang belum rilis, kan? Frame Figma-nya dihapus dari video? (A3)

## G. Urutan kerja yang diusulkan

1. Tunggu jawaban F1, F3, F4 (A1, A3, B1, B2 bergantung ke situ).
2. A2 bisa langsung: cuma ganti dua label teks.
3. Bikin halaman preview HTML (bukan MP4) buat A1–A3 dan keputusan B yang sudah dijawab.
4. Imelda review → baru ubah komposisi → `npm run check` → render.
