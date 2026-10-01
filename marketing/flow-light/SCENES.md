# MedRoyale: flow video (light screens) — scene doc untuk review

Status: **Durasi 25.1s (sampai Step 11) DISETUJUI; Step 12–17 (textbook, leaderboards, profile) baru ditambah, total preview ~43.9s (background gelap, screen terang).** Step 01–08 sudah di komposisi HyperFrames (`index.html`, saat ini 19.1s). **Step 09–17 baru di preview** (`storyboard/index.html`), belum di komposisi. Belum ada yang dirender.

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

