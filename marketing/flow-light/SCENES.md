# MedRoyale: flow video (light screens) — scene doc untuk review

## 0. STATUS v2 — BACA INI DULU (update 2026-10-04 malam, release 6)

Project ini (`videos/medroyale-flow-light-v2/`) = duplikat dari `videos/medroyale-flow-light/` (versi 43.9s, **jangan disentuh**, sudah dirender `renders/medroyale-flow-light-44s.mp4`).
v2 **belum pernah dirender**. Durasi sekarang **58.25s** (+4.0s = 2 bar @120bpm dari revisi release 6). `npm run check` lolos (0 error). Bagian bawah dokumen (§1–§13) = riwayat; yang berlaku adalah tabel di bawah ini.

### Timeline v2 (waktu final)

| Waktu | Step | Isi | Status |
|---|---|---|---|
| 0.0–1.4 | 01 Find a match | Home (Weekly Rank #12), tap Find match | final |
| 1.4–3.5 | 02 No match? Play a bot | Finding match, timer, tap Play against a bot | final |
| 3.5–9.7 | 03 Swipe to answer | Swipe kiri eliminate, swipe kanan jawab, +20 | final (soal masih biliary 64 th, lihat "Yang masih kebuka" #1) |
| 9.7–12.15 | (tanpa caption) | Result di phone, YOU WIN, tap Question history | final |
| 12.15–13.25 | 04 Review every question | Question history layout release 6 (tanpa baris Sort/Filter) | final |
| 13.25–18.75 | 05 Tap a question | Tap kartu CHF 72 th → Question details → sheet 3 tab: **swipe up → Explanation** (tahan ~1.1s) → tap tab **Comments (14)** (tahan ~1.2s) | release 6 |
| 18.75–20.85 | 06 Open the flashcard | Sheet turun, back, View flashcard → sheet ngintip, **hanya soal (front)** | release 6 |
| 20.85–23.05 | 07 Like it? | Swipe up → jawaban muncul (6 temuan X-ray), tidak ada ruang kosong lagi | release 6 (baru) |
| 23.05–25.25 | 08 Add it to review mode | Sheet turun, tap Review mode + (kartu CHF yang sama) → jadi Remove − | release 6 |
| 25.25–27.15 | 09 Open review mode | Home tab → Review mode | release 6 |
| 27.15–29.05 | 10 Open it | Review mode, flashcard yang sama, **swipe up** "Show answer" | release 6 (dulu "Flip the flashcard") |
| 29.05–30.85 | 11 Rate it: Easy | Easy → pill "Back in 2.2 months" | release 6 |
| 30.85–34.25 | 12 Open the textbook | History tab (layout baru) → link Chronic heart failure → textbook CHF | final |
| 34.25–38.85 | 13 Open another one | Textbook tab → Cardiology → Acute coronary syndrome | final |
| 38.85–42.05 | 14 Two at once | Toggle History ↔ Textbook di bottom nav | final |
| 42.05–44.95 | 15 Check the leaderboards | Trophy tab → Weekly | final |
| 44.95–49.15 | 16 Find your university | View by… → sheet → ketik "manc" → University of Manchester | final |
| 49.15–52.55 | 17 Display your badges | Profile ikhsansdq, badge keangkat → iris navy | final |
| 52.55–55.0 | 18 Make your way to Diamond | Tier climb Stone→Diamond | final |
| 55.0–58.25 | End card | 8 kartu fitur slam → implode → logo clean | final |

Nomor step sekarang urut (Step 04 yang dulu dibuang sudah ditutup: Review every question = 04, Textbook tetap 12).

### Yang masih kebuka
1. ~~Step 03 soal biliary~~ **Sudah diganti**: semua soal sekarang 72 th (CHF). `qA.png`/`qB.png` dibuat ulang dari clone Figma 280:718 (teks soal + 5 opsi dari 448:3427; opsi 1 COPD di-eliminate, opsi 2 Congestive cardiac failure = benar). **Revisi:** `qA`/`qB` dibuat ulang dari frame Imelda `463:4414` (Question • Excluded): teks soal nempel di bawah baris "Question 1", opponent `alexander.arnold`, opsi 58.5pt lebih tinggi dari layout lama, jadi semua koordinat Step 03 (opt-cover, elim-cover, q-elim, crop breakout, toStage, kamera QC) digeser −58.5. Status eliminated = crop dari `qB` (COPD sudah tercoret di Figma); coret yang digambar live dibikin tipis gelap selebar teks (262px), tanpa dim. Catatan: layar Result masih menyebut opponent lama (imeldaa). Kartu end card BATTLE (`c0`) di-crop ulang dari `qA` baru. Catatan: layar Details (448:3427) menampilkan COPD merah + CCF hijau (seolah user jawab COPD), sementara video menjawab CCF benar; itu desain dari Figma, belum disamain.
2. **Easy = 2.2mo, bukan 4 hari.** Brief Aamir bilang "come back in 4 days", tapi frame release 6 (448:4054) menulis 2.2mo; override "4d" dibuang, pill sekarang "Back in 2.2 months". Perlu konfirmasi bos kalau brief yang menang.
3. Sheet "View by…" (Step 16) masih tap (dibuka lewat tombol). Sheet lain sudah swipe up.
4. End card: kartu HISTORY (`c2`) dan FLASHCARDS (`c3`) sudah di-crop ulang dari layar baru. Kartu BATTLE (`c0`) masih soal biliary (ikut poin 1). Frame storyboard end card (`k00–k08`) masih menampilkan kartu lama.
5. Storyboard (`storyboard/index.html`) Step 04–12 sudah diperbarui (frame `r00–r21`); Step 13–End cuma label waktunya digeser +4.0s.

### Aset release 6 (`assets/figma-light/`)
- Dari Figma 2×: `qd72` (details tanpa menu/sheet), `expl-open` (sheet Explanation penuh, clone 448:3540 + tab row/teks dari 448:3427), `comm-open` (448:3540), `hist-clean` (history tanpa sheet), `hf-open`/`hf-peek` (413:1390/413:1212), `rm-front` (448:3979), `rm-ans` (448:4054).
- Turunan PIL: `hist-rm1` (kartu 1 jadi Remove), `history-base-new` + `hist-n1..3` (potongan list Step 04).
- **Swipe up Step 10 dicocokkan dengan rekaman asli** (`ScreenRecording_10-04-2026 22-25-41_1.MP4`, 60fps, diukur per frame): sheet jawaban (`#rsheet`, crop rm-ans y174–680) beneran naik bareng isinya (dulu clip-path reveal), durasi 31/60s, kurva easing hasil sampling (`SWP` + `swipeEase` di script), overshoot ~8pt lalu settle ke y=174, baris rating (`#rrate`, crop y680–768) fade-in 0.097→0.317s setelah mulai. `#s-ra` sekarang transparan setinggi 768 (nav tetap dari `#s-rn`) dan disembunyiin lagi di F32.0. Di rekaman, setelah Easy ditekan (tombol jadi abu muda) sheet turun cepat ±0.25s lalu kartu baru muncul; Step 11 belum meniru itu.
- **Nama user (permintaan Imelda): semua nama di video cuma `imeldaa` atau `ikhsansdq`.** Game screen: opponent `imeldaa` + avatar imeldaa lama (clone 463:4414); komentar: commenter `imeldaa`, balasan `ikhsansdq` (mention jadi `@imeldaa`); Finding match dan Result: `ikhsansdqq` → `ikhsansdq` (q berlebih dihapus langsung di PNG); leaderboard Weekly dan filter Manchester: nama diganti selang-seling (`lb-weekly.png`, `lb-applied-m.png`, teks ditulis ulang di PNG pakai Inter yang sama, wajah AI tetap); kartu end card BATTLE (`c0`) dan LEADERBOARDS (`c6`) di-crop ulang. Catatan: kartu Finding match masih pakai avatar/universitas lain (MIT, France) padahal profil ikhsansdq = Manchester, UK.
- **Ending cuma logo MedRoyale** (tanpa tagline "1v1 UKMLA battles. Win or learn." atau teks lain), di tengah frame (760px). Blok tagline (`#tg`) dan blok `#end` lama yang gak pernah tampil dihapus dari `index.html`; glow + kilau tipis pada logo masih ada.
- **Question history (permintaan Imelda, urutan baru):** kartu 1 = **Acute cholangitis** (soal 64 th, 20 ✓), kartu 2 = **Chronic heart failure** (soal 72 th, 0 ✗), kartu 3 COPD. Tema tetap terang, cuma konten. Diedit langsung di PNG (Figma lagi read-only/Dev Mode): `hist-clean.png` = awal (kedua kartu "Review mode +"), `hist-rm2.png` = akhir (kartu 2 "Remove", dipakai Step 12 dan `#flip`), plus turunan `history-base-new`/`hist-n1..3` dan kartu end card HISTORY (`c2`). Koordinat tap ikut pindah ke kartu 2: Step 05 (200,448), Step 06 View flashcard (295,520), Step 08 Review mode + (107,520), Step 12 link (112,380). Catatan: di Step 03 user menjawab benar (+20) soal 72 th, tapi riwayat nunjukin soal itu 0 ✗ (sesuai screenshot Imelda; nyambung ke layar Details yang COPD merah).
- **Leaderboard (revisi Imelda):** podium #1 = `imeldaa` + foto profil imeldaa (dari kartu Result), podium #2 = `ikhsansdq` + foto profil ikhsansdq; semua lainnya nama acak + wajah diacak ulang (Weekly: marcus.hale, tessa_wren, ollie.j, priya.nair, dr.kamara, sam_ellis; filter Manchester: noah.briggs, hannah_osei, l.fernandez, **ikhsansdq (rank 4, foto dia)**, jess.whitcombe, rahul.m, chloe_dunn). Dibangun ulang dari PNG asli yang bersih lewat `scratchpad/lb_build.py` (nama pakai Inter, foto ditempel bulat, cincin + badge angka podium utuh). Kartu end card LEADERBOARDS (`c6`) di-crop ulang. **Result:** bendera kartu ikhsansdq (Prancis) diganti bendera UK, nyalin dari kartu imeldaa. Belum diubah: kartu Finding match masih MIT/France.
- Sheet flashcard (`hf-open`/`hf-peek`) diekspor ulang setelah Imelda nambahin bottom nav di Figma (413:1212 dan 413:1390): sheet sekarang berhenti di y=768, nav kelihatan dan gak ke-dim. Sheet dibungkus `#sheetwrap2` (clip 768px), ngintip y=320, penuh y=0, sembunyi y=468; `#dim` tingginya 768.
- Beat: `assets/audio/beat-5825.wav` (= beat-5425 + 4.0s, dua bar [26–30s] diduplikasi). `beat-5425.wav` tidak dipakai lagi.

### Cara kerja / gotcha
- Studio: `npx hyperframes@0.8.96 preview --background` → http://localhost:3003/#project/medroyale-flow-light-v2 (port 3002 dipakai project lain). **Studio otomatis nambahin `data-hf-id` dan ngubah `<svg></svg>` jadi self-closing di `index.html`** — matiin Studio (`preview "<path>" --stop`) dan strip `data-hf-id` sebelum edit pakai script. (Studio sekarang dalam keadaan mati, `index.html` bersih.)
- Timeline disusun bertingkat pakai `tl.shiftChildren`. Blok Step 04–05 + pacing (+3.0) ditulis di koordinat lama; Step 12–End ditulis di koordinat final+0.35 lalu digeser **+4.0 di ≥26.9** (`tl.shiftChildren(4.0, false, 26.9)`); blok Step 05–11 release 6 ditulis SETELAH geser itu pakai helper `f(t)=t+0.35` (waktu final di dalam `f(...)`). Shift −0.35 di akhir script berlaku untuk semuanya. Audio `data-start` = waktu final (SFX Step 12–End sudah +4.0, SFX Step 05–11 baru pakai id `r-*`).
- Sheet details: `#sheet-d` (isi `#sl-e` Explanation, `#sl-c` Comments) di dalam `#sheetwrap` (clip 768px supaya bottom nav tetap kelihatan); sheet flashcard `#sheet-h` menutup nav (top 300, ngintip y=392, penuh y=0).
- Nama class baru wajib unik (pernah tabrakan `.card`; end card sekarang `.fcard`).
- Aset Figma dibuat dari clone sementara (rescale 2×, export, clone dihapus). File Figma asli gak pernah diubah.
- Render cuma kalau Imelda minta: `npx hyperframes@0.8.96 render -o renders/<nama>.mp4 --quiet`.

---


## 1. Konsep (brief awal dari Aamir)

Promo 9:16 untuk **MedRoyale**, app quiz UKMLA 1v1.

Alur yang diminta: **find a match → no match, play a bot → answer one question → check question history.**

Tagline di end card: **"1v1 UKMLA battles. Win or learn."**

Keputusan yang udah dikonfirmasi Imelda:
- Jawaban dipilih dengan **swipe**, bukan tap. Kartu jawaban keangkat keluar dari phone.
- Pacing natural, jangan terlalu cepat. Zoom-out cuma satu, di "YOU WIN!". Gerakan camera halus, beberapa elemen keluar dari phone (kartu jawaban, YOU WIN), tidak semua.
- Gaya: background navy gelap dengan glow biru, heading Hanken Grotesk + body Inter, caption "Step 0X", beat 120 bpm sintetis + SFX.
- Layar phone pakai Light Mode dari Figma "Ngalcer" (Finding match dan Result di-remap ke palet terang di salinan sementara, file Figma asli tidak diubah).

## 2. Yang berubah di revisi ini

| # | Perubahan | Status |
|---|---|---|
| 1 | End card: phone jadi ~70% lebar frame (scale 1.245), bawah kepotong, scrim atas di-fade biar status bar gak redup | Sudah di komposisi, sudah di preview |
| 2 | Scene Result: phone lebih besar (scale 0.82 jadi 1.05), teks "YOU WIN!" 2.3× jadi 2.5× | Sudah di komposisi, sudah di preview |
| 3 | Camera fokus ke tombol "Question history" waktu di-tap (zoom 1.35×, scrim atas dinaikin biar caption bersih) | Sudah di komposisi, sudah di preview |
| 4 | Kartu swipe-kanan: crop dibenerin ke ukuran asli Figma (y 455–506, 371×51), garis putih di bawah hilang | Sudah di komposisi, sudah di preview |
| 5 | **BARU: swipe kiri untuk eliminate** (strikethrough), sebelum swipe kanan untuk jawab | Sudah di komposisi, sudah di preview |
| 6 | Hint "Swipe …" sekarang di pill putih biar gak nabrak teks opsi | Sudah di komposisi, sudah di preview |

Dampak durasi: scene baru nambah **1.4s**, jadi video **10s menjadi 11.4s**. Semua waktu setelah 4.2s di bawah sudah pakai waktu baru.

## 3. Timeline (versi 43.9s)

| Waktu | Scene | Caption | Status |
|---|---|---|---|
| 0.0–1.4 | Step 01 — Home | Find a match | Di komposisi |
| 1.4–3.5 | Step 02 — Finding match | No match? Play a bot | Di komposisi |
| 3.5–7.7 | Step 03 — Question (swipe kiri eliminate, swipe kanan jawab) | Swipe to answer | Di komposisi |
| 7.7–9.5 | Step 04 — Result | Win or learn | Di komposisi |
| 9.5–10.6 | Step 05 — Question history | Review every question | Di komposisi |
| 10.6–13.6 | Step 06 — Tap a question (details + explanation) | Tap a question | Di komposisi (bagian 7) |
| 13.6–16.4 | Step 07 — Open the flashcard | Open the flashcard | Di komposisi (bagian 7) |
| 16.4–18.2 | Step 08 — Add to review mode | Add to review mode | Di komposisi (bagian 7) |
| 18.2–20.4 | Step 09 — Back, open review mode | Open review mode | Di komposisi (bagian 8) |
| 20.4–22.0 | Step 10 — Flip the flashcard | Flip the flashcard | Di komposisi (bagian 8) |
| 22.0–24.2 | Step 11 — Rate it: Easy | Rate it: Easy | Di komposisi (bagian 8) |
| 24.2–27.6 | Step 12 — Open the textbook | Open the textbook | Di komposisi (bagian 9) |
| 27.6–32.0 | Step 13 — Open another textbook | Open another one | Di komposisi (bagian 9) |
| 32.0–33.5 | Step 14 — Two at once | Two at once | Di komposisi (bagian 9) |
| 33.5–36.4 | Step 15 — Check the leaderboards | Check the leaderboards | Di komposisi (bagian 10) |
| 36.4–40.0 | Step 16 — Find your university | Find your university | Di komposisi (bagian 10) |
| 40.0–43.0 | Step 17 — Show your badges | Show your badges | Di komposisi (bagian 10) |
| 43.0–43.9 | End card (**revisi**: balik ke Home, zoom ke logo) | tagline "1v1 UKMLA battles. Win or learn." | Di komposisi (bagian 11) |

Detail Step 01–05 di bagian 4, Step 06–08 di bagian 7, Step 09–11 di bagian 8. Waktu di bagian 4 (sampai 11.4s) itu versi sebelum Step 06–11 ditambah, jadi end card di sana (9.5–11.4s) sekarang ada di 24.2–25.1s.

## 4. Detail per scene

### Step 01 — Home (0.0–1.4s)
- Phone naik masuk, caption "Find a match" wipe dari bawah.
- Camera: wide, lalu pelan push ke kartu "Find match" (1.0× ke 1.35×).
- 1.15s: jari tap "Find match", ada ripple.
- SFX: whoosh masuk (0.05), click (1.15).

### Step 02 — Finding match (1.4–3.5s)
- Transisi push ala iOS ke layar Finding Match. Caption "No match? Play a bot".
- Timer hitung 3s ke 7s, pill-nya pulse tiap tick (pop tiap 0.3s: 2.0, 2.3, 2.6, 2.9).
- Camera pelan turun ke teks "Taking too long?".
- 3.3s: tap "Play against a bot instead".
- SFX: whoosh (1.35), pop ×4, click (3.3).

### Step 03 — Question (3.5–7.7s) ← paling banyak berubah
Layar pertanyaan: "A 64-year-old man presents with fever, jaundice…". Zoom-through satu gerakan ke area opsi jawaban. Caption "Swipe to answer".

| Waktu | Aksi |
|---|---|
| 3.45–4.0 | Zoom-through ke layar Question, camera 1.3× ke opsi |
| **4.2–4.5** | **NEW** Opsi 1 (*Magnetic resonance cholangiopancreatography*) keangkat keluar dari phone (breakout 2.0×), background meredup. Hint pill merah: "← Swipe left to eliminate" |
| **4.55–4.95** | **NEW** Jari geser ke kiri. Kartu slide ke kiri, di belakangnya kelihatan track abu dengan ✕ merah (sesuai referensi Figma/app) |
| **4.98–5.3** | **NEW** Garis strikethrough ketarik kiri ke kanan di atas teks, teks redup, ikon undo ↺ muncul |
| **5.35–5.75** | **NEW** Kartu balik ke posisi normal lalu turun ke slotnya. Tetap tercoret sampai akhir video |
| 5.6–5.9 | Opsi 2 (*Transabdominal ultrasound*) keangkat. Hint pill hijau: "Swipe right to answer →" |
| 6.0–6.5 | Jari geser ke kanan, kartu ikut geser + miring 2.5°, warna hijau ngisi dari kiri |
| 6.55 | Swipe selesai: ✓ hijau muncul (pop), flash tipis |
| 6.95–7.45 | Kartu snap balik, turun ke slot. Jawaban terkunci hijau, "+20" muncul di samping skor |

Catatan visual:
- Kartu hijau pakai crop persis dari Figma (371×51, stroke hijau penuh), tidak ada garis putih di bawahnya.
- Opsi yang dieliminasi: teks redup 50% + coretan abu gelap (#6b7280).

SFX: whoosh (3.45), pop (4.2, lift opsi 1), **swipe-kiri soft (4.55) NEW**, **tick strike (4.98) NEW**, pop (5.6, lift opsi 2), whoosh (5.98), ping (6.55).

### Step 04 — Result (7.7–9.5s)
- Satu-satunya zoom-out: phone mundur ke scale 1.05 (~59% lebar frame), turun sedikit.
- "YOU WIN!" + subtitle ("Want to stay sharp? Review the match in your history.") keluar dari phone, jadi besar (2.5×), disertai sparks dan flash tipis. Tahan sekitar 1 detik.
- Dua pill skor muncul: "Score 72 · XP +17" dan "Score 65 · XP +7".
- Teks masuk balik ke phone, caption "Win or learn".
- **Camera push ke tombol "Question history"** (1.05× ke 1.35×, di-center di tombol), scrim atas dinaikin sementara biar caption tetap bersih. Tap + ripple di tombol.
- SFX: whoosh (7.7), impact bass (7.82), sparkle (7.86), click (9.35).

### Step 05 — Question history + end card (9.5–11.4s)
- Push ke layar Question history, camera balik ke 1.0×, tiga kartu masuk bergantian. Caption "Review every question".
- Caption keluar, phone turun ke ~70% lebar frame dan bawahnya kepotong. Logo MedRoyale + tagline "1v1 UKMLA battles. Win or learn." fade in dari atas.
- SFX: whoosh (9.5), chime (10.55).

## 5. Keputusan

1. **Durasi 11.4s**: DISETUJUI.
2. **Opsi yang dieliminasi** = opsi 1 (MRCP), sesuai referensi. Belum dijawab, dipakai default.
3. **Warna strikethrough** abu gelap. Belum dijawab, dipakai default.
4. **Ikon undo ↺** dipertahankan. Belum dijawab, dipakai default.
5. **Timing tap di Step 04** (tap 9.38s, transisi history 9.5s) masih mepet. Belum dijawab, belum diubah.
6. **Versi final**: DISETUJUI background gelap + screen terang. Preview storyboard sudah dibikin ulang dari komposisi ini (logo putih langsung di background gelap, tanpa chip navy).

## 6. Yang sudah dikerjakan di komposisi (tanpa render)

- `index.html`: CSS + elemen swipe-kiri, crop kartu Figma, hint pill, blok eliminate, `tl.shiftChildren(1.4, false, 4.15)`.
- Audio: semua `data-start` >= 4.2s digeser +1.4s. SFX baru: pop (4.2), whoosh swipe-kiri (4.55), tick strike (4.98). Klik tap Step 04 di 9.38s.
- Durasi: semua klip dan root dari 10 menjadi 11.4. Beat baru `assets/audio/beat-114.wav` (beat lama di-loop ke 11.4s, fade out 0.6s). `beat.wav` asli tidak diubah.
- `npm run check`: lolos, 0 error.
- Frame storyboard dibikin ulang dari komposisi ini.

Render MP4 cuma kalau lu minta.

File referensi: preview visual di `storyboard/index.html`, asal frame di `storyboard/frames/`. Backup `index.html` sebelum perubahan di scratchpad session.

---

## 7. Tambahan dari bos: Step 06–08 (SUDAH DI KOMPOSISI, belum dirender)

Brief bos: *"Show how you can click on the question, view its details, and the explanation. Then go back to question history, view the associated flashcard, then show yourself adding a flashcard to review mode."*

Keputusan Imelda (2026-10-01): durasi **19.1s** dibiarkan; teks sheet **diganti biar nyambung** sama soal; yang ditambah ke review mode = **kartu 64-year-old man** (soal yang tadi dibuka).

| Waktu | Scene | Aksi |
|---|---|---|
| 9.5–10.6 | Step 05 — Question history | Filter biru + kartu 64-year-old man berstatus "Review mode +" (disamain sama frame bos) |
| 10.6–13.6 | **Step 06 — Tap a question** | Camera 1.3× ke kartu 64-year-old man, tap 11.3. Push ke Question details (11.45), camera 1.1×. 12.4: sheet **explanation** naik, background redup 25% |
| 13.6–16.4 | **Step 07 — Open the flashcard** | 13.4 sheet turun. Camera ke panah back ‹, tap 14.15. Back-swipe ke history (14.3). Tap **View flashcard** kartu yang sama (15.0). 15.15 sheet **flashcard** naik |
| 16.4–18.2 | **Step 08 — Add to review mode** | 16.15 sheet turun. Tap **Review mode +** kartu 64-year-old man (16.95). 17.0 tombol jadi merah **Remove −** (pop). Camera balik 1.0× |
| 18.2–19.1 | End card | Digeser +7.7s, sama seperti sebelumnya |

Teks sheet (diganti di salinan sementara Figma, file asli gak diubah):
- Explanation (310:2756): "Ultrasound comes first: it is quick, non-invasive and radiation-free, and shows dilated ducts and gallstones in suspected cholangitis."
- Flashcard (310:2836): "What is the first-line imaging test for suspected ascending cholangitis?"

Aset baru di `assets/figma-light/`: `qd-default.png` (308:237), `expl-sheet.png`, `hist-sheet.png`, `hist-review.png` (308:299, kartu 64-yo jadi Review mode +), `hist-remove.png` (308:299 asli), `history-base-f.png` + `hist2-review.png` (Step 05 disamain). Beat baru `assets/audio/beat-191.wav` (beat.wav di-loop ke 19.1s, fade out 0.6s).

SFX baru: click (11.3, 14.15, 15.0, 16.95), whoosh (11.45, 14.3), pop sheet naik (12.4, 15.15), whoosh pelan sheet turun (13.45, 16.2), pop + ping waktu jadi Remove (17.0, 17.05). Chime end card 18.25.

`npm run check`: lolos, 0 error. Frame storyboard (f16, f17, f18, f22–f29) diambil ulang dari komposisi.

### Sisa catatan
- Sheet di Figma bos gak punya state "Show answer", jadi flashcard cuma nunjukin sisi pertanyaan.
- Di Question details gak ada tombol pemicu sheet explanation; sheet naik sendiri.

---

## 8. Lanjutan dari bos: Step 09–11 review mode (durasi 25.1s DISETUJUI, SUDAH DI KOMPOSISI, belum dirender)

Brief bos: *"Then go to review mode. Show the flashcard in review mode and show the buttons at the bottom where you can press 'easy' and it will come back in 4 days."* Dari layar sebelumnya (history + flashcard sheet), back dulu, baru lanjut.

Frame Figma: Home `308:2340`, Review Mode New `308:2507`, Review Mode Answer Revealed `308:2582`.

| Waktu | Scene | Aksi |
|---|---|---|
| 18.2–20.4 | **Step 09 — Open review mode** | Back dari history: tap Home di bottom nav. Di Home, tap baris **Review mode** ("Spaced-repetition made effortless") |
| 20.4–22.0 | **Step 10 — Flip the flashcard** | Review mode: pertanyaan flashcard + pill "Remove flashcard" + sheet "Show answer". Tap **Show answer** |
| 22.0–24.2 | **Step 11 — Rate it: Easy** | Jawaban terbuka, tombol rating di bawah (Again 20m, Hard 15d, Good 1mo, Easy). Camera push ke tombol, tap **Easy**, tombol jadi gelap, pill hijau "Back in 4 days" |
| 24.2–25.1 | End card | (digeser lagi) |

Total jadi **~25.1s**.

### Yang perlu dicek ke bos
1. **Easy = 4 hari**: di Figma (308:2582) label Easy itu **2.2mo**. Di preview gue ganti jadi "4d" sesuai brief. Pill "Back in 4 days" itu usulan gue, belum ada di Figma.
2. Flashcard di 308:2507 soal **antibiotik endocarditis**, bukan kartu CHF yang tadi ditambah ke review mode.
3. 308:2507 tab-nya **New (1)**, 308:2582 tab-nya **Due (1)**. Dua state yang gak nyambung kalau dianggap satu flashcard.
4. Frame Home tingginya 888px (frame lain 874px), jadi di preview diregang 1.6%.
5. Durasi total **25.1s**: DISETUJUI Imelda (opsi pecah jadi 2 video tidak dipakai).

### Yang sudah dikerjakan di komposisi (2026-10-01, belum dirender)
- Screen baru dari export 2x: `home-review.png` (308:2340, 888px tinggi, bawah kepotong 14px sama kayak Home di Step 01), `rm-new.png` (308:2507), `rm-answer.png` (308:2582). Overlay: label "4d" nutup "2.2mo", tombol Easy gelap, pill hijau "Back in 4 days".
- Timing: 18.8 tap Home (tab crossfade 18.95) · 19.8 tap Review mode, push 19.95 · 21.2 tap Show answer, 21.35 sheet jawaban naik (clip dari bawah) · 23.1 tap Easy, 23.15 tombol gelap, 23.3 pill muncul · 23.7 camera balik 1.0× · end card 24.2–25.1.
- `tl.shiftChildren(6.0, false, 18.1)`; semua klip dan root jadi 25.1s; beat `assets/audio/beat-251.wav` (beat.wav di-loop, fade out 0.6s).
- SFX: click (18.8, 19.8, 21.2, 23.1), whoosh (18.95 pelan, 19.95, 21.35), pop Easy (23.15), ping konfirmasi (23.3, bukan chime biar gak dobel sama chime end card 24.25).
- `npm run check`: lolos, 0 error. Frame storyboard f30–f35, f17, f18 diambil ulang dari komposisi.

---

## 9. Lanjutan dari bos: Step 12–14 textbook (SUDAH DI KOMPOSISI, belum dirender)

Brief bos: *"Go back to question history and view the textbook. Then through the navigation bar, go to Textbook and open a different textbook, showing the users how you can open two textbooks at once: one in the normal textbook location and one via question history."*

Frame Figma: Textbook / Default `313:3733` (list Speciality), Textbook / Details / Editable / Menu Open `313:3591` (Acute coronary syndrome).

| Waktu | Scene | Aksi |
|---|---|---|
| 24.2–27.6 | **Step 12 — Open the textbook** | Back dari review mode: tap History di bottom nav. Di history, tap link topik **Chronic heart failure** (ikon buku) di kartu pertama. Textbook terbuka (STAND-IN, lihat bawah) |
| 27.6–32.0 | **Step 13 — Open another textbook** | Tap back ‹ di textbook, balik ke history. Tap **Textbook** di bottom nav (ikon buku paling kiri). List Speciality muncul, ikon buku di atas sudah ada angka **1** (textbook dari history). Tap **Cardiology**, textbook beda terbuka: Acute coronary syndrome |
| 32.0–33.5 | **Step 14 — Two at once** | Balik ke list Speciality, angka di ikon buku jadi **2** (dilingkari). Caption "Two at once" |
| 33.5–34.4 | End card | (digeser lagi) |

Total jadi **~34.4s**.

### Gap di Figma (perlu konfirmasi bos)
1. **Cuma ada satu frame detail textbook** (Acute coronary syndrome). Frame itu menu "Save changes / Revert to original"-nya lagi kebuka, jadi gue bikin salinan sementara di Figma dengan menu disembunyikan lalu salinannya gue hapus (file Figma asli gak berubah). Frame yang sama dipakai juga untuk textbook dari history, judulnya di-patch jadi "Chronic heart fail…" tapi isinya tetap ACS. Perlu frame textbook kedua yang beneran (misal Chronic heart failure).
2. **Gak ada frame yang nunjukin dua textbook terbuka.** Angka **2** di ikon buku itu tambahan gue; Figma cuma nunjukin 1. Mungkin ada daftar "textbook yang lagi dibuka" kalau ikon itu di-tap, tapi framenya belum ada.
3. **Gak ada frame list Cardiology.** Tap Cardiology langsung lompat ke textbook ACS.
4. Frame list tingginya 951px (frame lain 874px). Gue potong 77px konten list dan nyisain bottom nav biar pas di layar.
5. Durasi total jadi **~34.4s**. Gue saranin dipecah jadi 2–3 video (core flow, history + review mode, textbook).

### Keputusan Imelda (2026-10-01)
- **Satu video 34.4s** (gak dipecah).
- Textbook dari history = **versi CHF beneran**: clone sementara 313:3591, menu disembunyikan, judul "Chronic heart failure", isi halaman disusun ulang jadi teks (Causes, Symptoms, Chest X-ray ABCDE, Investigations, First-line management) + pager "3 of 12". Clone dihapus, Figma asli gak berubah.
- Badge **2** dipakai (ring oranye, pop + pulse).

### Yang sudah dikerjakan di komposisi (belum dirender)
- Aset 2x: `tb-chf.png`, `tb-acs.png` (313:3591 menu disembunyikan), `tb-list1.png` / `tb-list2.png` (313:3733 dipotong ke 874px, bottom nav dinaikin 77px; badge 1 / 2), `hist-remove.png` dipakai lagi buat history.
- Timing: 24.8 tap History tab (crossfade 24.95) · 25.8 tap link Chronic heart failure, push 25.95 · 28.1 tap back, 28.25 balik history · 29.0 tap Textbook tab (crossfade 29.15) · 30.05 tap Cardiology, push 30.2 ke ACS · 31.55 tap back, 31.7 balik ke list badge 2 · 32.35 ring pop, 32.75 pulse · 33.1 camera balik 1.0× · end card 33.5–34.4.
- `tl.shiftChildren(9.3, false, 24.1)`; semua klip dan root jadi 34.4s; beat `assets/audio/beat-344.wav`.
- SFX: click (24.8, 25.8, 28.1, 29.0, 30.05, 31.55), whoosh (24.95 pelan, 25.95, 28.25, 29.15 pelan, 30.2, 31.7), pop + sparkle badge 2 (32.35, 32.4), chime end card 33.55.
- `npm run check`: lolos, 0 error. Frame storyboard f36–f43, f17, f18 diambil ulang dari komposisi.

### Masih gap
- Gak ada frame list Cardiology; tap Cardiology langsung ke textbook ACS.
- Isi textbook CHF itu teks karangan gue (rapi, tapi bukan dokumen asli). Kalau bos punya halaman CHF beneran, tinggal ganti `tb-chf.png`.


---

## 10. Lanjutan dari bos: Step 15–17 leaderboards + profile (SUDAH DI KOMPOSISI, belum dirender)

Brief bos: *"Then show leaderboards and the bit where you can search your university. And then lastly just go to profile and show the badges quickly."*

Frame Figma: Leaderboards / Weekly `325:4249`, Filter Sheet / University Search `325:4475`, Profile Detail `325:4755`.

| Waktu | Scene | Aksi |
|---|---|---|
| 33.5–36.4 | **Step 15 — Check the leaderboards** | Tap trophy di bottom nav. Leaderboard Weekly: podium top 3, daftar peringkat, "Time remaining 31h 04m", tombol "Go to my position" |
| 36.4–40.0 | **Step 16 — Find your university** | Tap **View by…** di kanan atas. Sheet "Choose leaderboard view" naik, tap kolom search university, pilih **Brunel University London**, lalu state setelah milih (`325:4842`: chip "Brunel University London" + "Years: 2, 4, 5", list terfilter) |
| 40.0–43.0 | **Step 17 — Show your badges** | Tap Profile di bottom nav. Profile **ikhsansdq** (Rank 12, University of Manchester) terbuka, camera push cepat ke banner "The Conqueror" + tiga badge Neurology |
| 43.0–43.9 | End card | (digeser lagi) |

Total jadi **~43.9s**.

### Revisi dari Imelda (2026-10-01)
- Frame state setelah milih universitas: `325:4842` (Leaderboards / Filter Sheet / Filter Applied). Dipakai setelah tap Brunel University London.
- Profile diganti jadi **ikhsansdq**: nama, **Rank 12**, **University of Manchester**, foto avatar dicopy dari frame Result (`280:1272`). Dibuat di salinan sementara Figma dari `325:4755`, salinannya sudah dihapus.
- **Weekly Rank jadi #12** di Home (Step 01 dan Step 09). Dibuat di salinan sementara dari `308:2340` (#13 jadi #12), sudah dihapus. Catatan: `assets/figma-light/home.png` di komposisi masih "-"; perlu diganti (export 2×) waktu diterapkan.

- **Foto avatar leaderboard diganti biar muka beda-beda**: foto rusa/placeholder yang berulang diganti. Dipakai 8 foto portrait **AI (orang fiktif)** hasil generate OpenArt (model Nano Banana 2 Lite, 8 × ~15 kredit dari akun editor@medroyale.co.uk), plus beberapa wajah yang sudah ada di Figma. Dibuat di salinan sementara dari `325:4249`, `325:4475`, dan `325:4842`, salinannya sudah dihapus (Figma asli gak berubah). Podium, baris 4–10 di Weekly, dan 7 baris di state terfilter semuanya beda wajah. Catatan: baris 1 di state terfilter (HarryMcAlley33) dan baris 6 di Weekly (darian.lee) tetap pakai foto asli Figma.

### Gap di Figma (perlu konfirmasi bos)
1. **Gak ada frame Profile milik user sendiri** di Figma. Yang ada profile HarryMcAlley33 (dibuka dari leaderboard). Versi ikhsansdq itu hasil edit gue.
2. Di state setelah milih (`325:4842`) top 7 isinya HarryMcAlley33, HarryWalton_uk, dll, bukan ikhsansdq. Wajar kalau filternya universitas lain, tapi mungkin bos mau user muncul di list.
3. Sheet belum ada contoh ngetik di kolom search. Perlu beat "ngetik nama universitas"?
4. Durasi total **~43.9s**, jauh lewat 25.1s yang disetujui. Gue saranin dipecah jadi 3–4 video pendek (core flow, history + review mode, textbook, leaderboards + profile).

---

## 11. Revisi end card (SUDAH DI KOMPOSISI, belum dirender)

Permintaan Imelda: *"endcardnya ke home lagi aja, showing medroyale + zoom in logonya."*

| Waktu | Aksi |
|---|---|
| 43.0–43.4 | Balik ke **Home** (push transition), tanpa caption. Weekly Rank #12 kelihatan |
| 43.4–43.7 | Camera push ke banner **MedRoyale** (1.05× ke 1.5×) |
| 43.7–43.9 | Camera 1.9× di logo, banner memenuhi lebar frame. Tagline **"1v1 UKMLA battles. Win or learn."** muncul di atasnya. SFX chime |

Yang berubah dari end card lama (logo putih di atas phone ~70% dengan layar history): sekarang logonya adalah banner Home itu sendiri, jadi logo putih terpisah dan chip-nya gak dipakai lagi. Layar terakhir gak lagi history.

Catatan: dari layar Profile gak ada tombol Home di Figma (frame profile gak punya bottom nav), jadi transisi ke Home gue buat sebagai push transition tanpa tap. Perlu tap atau back dulu?

---

## 12. Step 15–17 + end card baru di komposisi (2026-10-01, belum dirender)

Durasi sekarang **43.9s**, satu video.

Aset 2x baru di `assets/figma-light/`:
- `home-12.png`: Home `308:2340`, Weekly Rank #12 (clone sementara). Dipakai di Step 01, Step 09, dan end card (gantiin `home.png` "-" dan `home-review.png` #13).
- `profile-ik.png`: `325:4755` diedit di clone sementara (ikhsansdq, Rank 12, University of Manchester, foto dari `280:1272`).
- `lb-weekly.png`, `lb-uni.png`, `lb-applied.png`: export 2x frame asli (`325:4249`, `325:4475`, `325:4842`), lalu wajah AI dari preview ditempel di posisi avatar (wajahnya dari versi 1x preview, di-upscale; teks tetap tajam 2x).
- Semua clone Figma sudah dihapus.

Timing:
- **Step 15**: 33.95 tap trophy (crossfade 34.1), camera pelan turun ke list.
- **Step 16**: 36.85 tap View by…, 37.0 sheet universitas naik (redup 25%), 37.85 tap kolom search, 38.7 tap Brunel University London (baris di-highlight), 38.9 sheet turun, 39.1 state Filter Applied.
- **Step 17**: 40.5 tap Profile (crossfade 40.65), 41.6 camera 1.5× ke banner The Conqueror + badge.
- **End card**: 42.85 push ke Home (#12), scrim hilang, 43.2–43.75 camera 1.05× ke 1.9× di banner MedRoyale, 43.5 tagline muncul di atas, chime 43.55. Logo putih + chip lama gak dipakai lagi.

`tl.shiftChildren(9.5, false, 33.4)`; root dan semua klip 43.9s; beat `assets/audio/beat-439.wav`. Tween end card lama (phone 1.245 + logo putih) dihapus.

SFX: click (33.95, 36.85, 37.85, 38.7, 40.5), whoosh (34.1, 38.9, 40.65 pelan; 42.85), pop sheet (37.0), sparkle badge (41.65), chime end (43.55).

`npm run check`: lolos, 0 error. Frame storyboard f00–f02, f30, f31, f44–f55 diambil ulang dari komposisi.

Masih kebuka (dari bagian 10/11): profile gak punya bottom nav, jadi ke Home pakai push tanpa tap; belum ada beat ngetik di search universitas.


---

## 13. v2 (2026-10-04): revisi bos, bagian textbook sampai end card

Project: `videos/medroyale-flow-light-v2/` (duplikat; video 43.9s di `medroyale-flow-light/` gak disentuh). Yang dikerjakan sekarang cuma bagian di bawah ini; bagian lain (Step 06–11 dan kontennya) lagi diperbaiki orang lain, jadi belum diubah.

Durasi v2 sekarang **52.5s** (belum dirender).

Sudah diubah:
- **Step 03 / 04 (pacing)**: pill "Swipe left to eliminate" dan "Swipe right to answer" ditahan ~1.2s, "Win or learn" ditahan ~2.5s (+3.0s total).
- **Step 12 Open the textbook (27.2–30.6)**: History tab → tap link Chronic heart failure → **textbook CHF asli** (Figma `413:2112`, menu disembunyiin). Bottom nav tetap ada, tab History aktif (variant "Active / Question History").
- **Step 13 Open another one (30.6–35.2)**: tap tab Textbook → Speciality (`413:1960`) → Cardiology → list topik (`413:2246`) → **Acute heart failure**. Bottom nav tetap ada, tab Textbook aktif.
- **Step 14 Two at once (35.2–38.4)**: toggle antara tombol **Question History** dan **Textbook** di bottom nav (3 tap): CHF ↔ AHF. Badge "2" yang kemarin dihapus.
- **Step 15 Check the leaderboards (38.4–41.3)**: sama, geser waktu.
- **Step 16 Find your university (41.3–44.8)**: ketik "Manchester" di search, list terfilter, pilih **University of Manchester**, chip jadi "University of Manchester".
- **Step 17 Display your badges (44.8–47.5)**: caption diganti. Pakai frame profile baru `415:2444` (tanpa kartu stats tambahan dari frame lama). Pill "Weekly #15" gue ganti "Weekly #12" biar sama dengan Home.
- **Step 18 Make your way to Diamond (47.5–50.9)**: baru. Animasi tier dari video promo lama (`medroyale-motion`): Stone → Bronze → Silver → Gold → Diamond, flash + shockwave + sparks. Aset badge dicopy ke `assets/tiers/`, font mono ke `assets/fonts/`.
- **End card (50.9–52.5)**: balik ke Home, zoom ke logo, tagline. Sama kayak sebelumnya, cuma geser waktu.

Aset baru di `assets/figma-light/`: `tb-chf-hist.png`, `tb-ahf.png`, `tb-cardio.png`, `uni-a.png`, `uni-b.png`, `lb-applied-m.png`, `profile-m.png`. Semua dibuat dari clone sementara di Figma (sudah dihapus, file asli gak berubah). Beat `beat-525.wav`.

Perlu dicek ke bos:
1. **Textbook Acute heart failure = STAND-IN.** Di Figma cuma ada halaman CHF asli (gambar). Halaman AHF gue tulis ulang dengan gaya sama (EXPLANATION / CLINICAL FEATURES / INITIAL MANAGEMENT). Kalau ada halaman AHF asli, tinggal ganti `tb-ahf.png`.
2. Link `415-2430` (toggle button) gak ketemu di file Figma (node-nya gak ada). Gue artikan "dua tombol di nav bar" = tombol **Question History** dan **Textbook** di bottom nav (varian "Active / Textbook Editor" dan "Active / Question History"). Screen recording dari lu belum gue terima; kalau maksudnya beda, bilang.
3. Layar profile `415:2444` tab-nya **Stats** (Current streak, W/L Ratio, Best streak). Bos bilang gak mau stats tambahan; frame ini yang dia kasih, jadi gue pakai apa adanya. Kalau mau tab Badges, framenya belum ada.
4. Animasi tier mulai dari **Stone** (kayak di promo), bukan langsung Bronze. Mau mulai dari Bronze?
5. Universitas di list leaderboard (HarryMcAlley33 dll) bukan ikhsansdq; filter Manchester tapi user belum muncul di list.
6. Kontras angka dot streak "15" di scene tier 2.86:1 (batas 3:1), bawaan desain lama.


### Update v2 (2026-10-04, revisi ke-2) — belum dirender, preview dulu

Durasi sekarang **54.3s**.

- **Step 13**: textbook kedua = **Acute coronary syndrome asli** (Figma `423:2988`, menu disembunyiin, bottom nav ditambah dari frame textbook lain). Halaman Acute heart failure yang gue tulis sendiri dibuang. Di list Cardiology yang di-tap sekarang "Acute coronary syndrome". Catatan: frame 423:2988 isinya halaman ACS, jadi "Acute" yang dimaksud bos kemungkinan ACS bukan AHF.
- **Step 16**: efek ketik. Tap search → caret kedip → "m", "ma", "man", "manc" (0.14s per huruf, bunyi tick halus) → tahan ~0.25s → baru hasil muncul → tap University of Manchester.
- **Step 17 → 18 (transisi profile → badges/tier)**: saran A dipakai di preview: tiga badge di banner keangkat keluar dari phone (breakout), lingkaran navy tumbuh dari badge (iris, sama kayak promo 15s) jadi background scene tier, Stone badge muncul. Alternatif B (zoom nyelam ke satu badge) dan C (ribbon melebar jadi background) ada di storyboard.
- **End card**: Home screen dihapus. Setelah Diamond, 9 layar fitur (question, result, history, flashcard, review mode, 2 textbook, leaderboard, profile) terbang melingkar di sekitar badge, lalu semuanya ditarik ke satu titik (badge ikut terserap), flash + shockwave, **logo MedRoyale muncul dari titik itu** + tagline "1v1 UKMLA battles. Win or learn." Link Figma `423:3390` = logo MedRoyale (314×53), sama dengan logo yang dipakai (`assets/figma/logo.png`).
- Audio: SFX baru buat ketik, lift, iris, tiles, logo. Beat `beat-543.wav`.

Perlu dicek ke bos: layar-layar yang terbang di end card masih pakai konten lama (history/flashcard/review mode) sampai bagian Step 06–11 selesai diperbaiki orang lain; nanti diganti otomatis kalau aset di `assets/figma-light/` diganti.

### End card v3 (2026-10-04, dibuat ulang, gaya energik/game-y) — belum dirender

Imelda: end card versi sebelumnya jelek → dibuat ulang (cuma end card; bagian lain tetap). Durasi **54.6s**.
- 51.35 Diamond mengecil jadi inti bercahaya di tengah.
- 51.6–52.5 delapan kartu fitur (gaya kartu koleksi: border bronze/silver/gold/diamond, screenshot + label BATTLE, YOU WIN, HISTORY, FLASHCARDS, REVIEW MODE, TEXTBOOKS, LEADERBOARDS, BADGES) slam masuk satu per 0.1s, tiap slam ada flash + goyang kecil + pop.
- 52.35–52.88 charge-up: kartu gemetar, inti makin terang, garis kecepatan nyedot ke tengah, riser.
- 52.88 semua kartu kesedot ke inti → 53.0 flash putih.
- 53.05 logo SLAM (1.9× → 1×) + RGB split + 2 shockwave + ledakan bintang + goyang keras.
- 53.35 "1v1 UKMLA battles." naik, 53.6 "Win or learn." punch + glow, 53.95 kilau nyapu logo, tahan sampai 54.6.
- Aset kartu: `assets/endcards/c0–c7.jpg` (crop dari layar yang ada).

- **Revisi (2026-10-04):** bagian logo dibuat clean/profesional: setelah flash, sunburst diganti background navy polos + glow lembut; bintang, shockwave, RGB split, goyang layar di logo dihapus. Logo masuk halus (1.15× → 1×), tagline fade-up, kilau tipis di logo. SFX glitch/sparkle/ping di logo dihapus. Bagian kartu slam tetap game-y.

- **Revisi (2026-10-04): Step 04 diganti VS knockout** (gaya fighting game, tanpa caption "Win or learn"): panel biru vs pink + garis diagonal, kartu ikhsansdq vs imeldaa slam masuk, "VS" menghantam, skor balapan 0→72 vs 0→65, imeldaa jadi abu-abu, stempel emas "YOU WIN!" + confetti + "+17 XP", lalu balik ke phone dan tap Question history. 9.68–12.15s. Step 04 jadi 0.35s lebih pendek, semua setelahnya maju 0.35s; durasi **54.25s**. Foto pemain diexport 4x dari Figma ke `assets/vs/`.
- **Fix bug**: kartu jawaban Step 03 ("Transabdominal ultrasound") sempat hilang karena class `.card` end card tabrakan; class end card diganti `.fcard`.
- **Revisi (2026-10-04): VS knockout dibuang** (Imelda: aneh). Step 04 sekarang: dari jawaban langsung ke layar result di phone, camera langsung fokus ke tengah (1.45×, tanpa zoom-out), YOU WIN pop + pill skor, lalu camera turun dan tap Question history. Tanpa caption. Timing tetap 9.7–12.15s, durasi 54.25s.
- **Revisi (2026-10-04): bottom sheet dibuka dengan swipe up.** Explanation (Step 06) dan flashcard (Step 07, setelah tap View flashcard) sekarang ngintip dulu di bawah, lalu jari tekan dan drag ke atas, sheet ikut naik. "Show answer" (Step 10) juga swipe up dari handle (bukan tap). Sheet "View by…" (Step 16) tetap tap karena dibuka lewat tombol.
