# Plan perbaikan kualitas edit (caption, potongan, speaker, benar/salah)

Ditulis 2026-11-18. Status: **draft, nunggu approve Imelda.** Nyambung ke plan utama (`2026-11-09-website-automation-plan.md`) tiket T23–T28. Posting dan login ditunda (keputusan Imelda 2026-11-18).

## 1. Kenapa hasilnya masih jelek (dicek ke kode, bukan tebakan)

| Gejala | Penyebab di kode sekarang | Bukti |
| --- | --- | --- |
| Caption telat / kecepetan | Waktu caption ditulis **Claude**, dari segmen whisper yang kasar (1–4 detik per segmen). `whisper.ts` cuma ambil `offsets` segmen, padahal file `-ojf` udah punya waktu **per token** dan confidence-nya, tapi dibuang. | Video Frans: caption `start: 8.2, end: 9.4`, semuanya nempel ke batas segmen. Token di `transcript.json` punya `offsets.from/to` per kata + `p`. |
| Potongan jelek | Cuma `trimIn` (soal 1 − 0.3 s) dan `trimOut`. `cuts[]` selalu kosong: jeda panjang dan layar loading nggak pernah dibuang. | EDL video Frans: `cuts: 0`, sisa 78.8 dari 81.5 detik. |
| Istilah medis salah | Whisper `small.en`, prompt awal cuma kalimat umum. Claude benerin 10–29 kata per video, tapi koreksinya nggak diingat buat video berikutnya. | Daftar "Check what the AI fixed" di layar edit. |
| Speaker & benar/salah goyang antar run | Ditebak Claude dari teks + contact sheet (1 frame per ~6 detik). Nggak ada sumber kebenaran (kunci jawaban, skor di layar). | HANDOVER: "NMDA receptor" dan "Decompression" verdict kebalik di dua run. |
| Nggak tahu makin bagus atau nggak | Nggak ada angka. Tiap perubahan dinilai "kayaknya". | `pnpm eval` belum ada. |

Prinsip tetap sama kayak revisi 15 Nov: **kode pegang fakta (waktu, teks soal, potongan), Claude cuma milih dan ngasih label, dan koreksi manusia diingat.**

## 2. Urutan kerja

Tiap langkah test-first, dan tiap langkah harus bikin angka di Q0 lebih bagus. Kalau nggak membaik, nggak di-merge.

### Q0 · Gold set + `pnpm eval` (T24) — duluan, ±1 hari kerja

Masalah: Aamir nggak punya video mentah yang udah diedit manual. Jadi gold set dibikin **di web ini sendiri**:
1. Imelda buka 3 video mentah di layar Edit, benerin semua caption (teks, waktu, speaker, benar/salah) dan trim sampai bener.
2. Tombol baru "Save as gold" nyimpen EDL itu ke `.data/gold/<sha256 video>.json` (nggak masuk git).
3. `pnpm eval` jalanin engine ke 3 video itu (pakai cache, jadi murah) dan ngeluarin 4 angka per video:
   - median error waktu caption (ms, start dan end);
   - jumlah kata medis yang beda dari gold;
   - % potongan dalam ±0.5 s dari gold;
   - % speaker benar, % verdict benar.
4. Baseline ditulis ke `docs/eval/baseline-2026-11.md`. Target angka diputusin Imelda setelah lihat baseline.

Yang dibutuhin dari Imelda: 3 video mentah (video Frans vs Sajid bisa jadi yang pertama) + ±30 menit per video buat koreksi.

### Q1 · Waktu per kata + aturan potong (T25) — ±1.5 hari

1. `whisper.ts` simpan token: gabung token jadi kata (`' intraven' + 'ous'` → `intravenous`), tiap kata punya `start`, `end`, `p`. Tambah flag `-dtw small.en` biar waktu token akurat (whisper.cpp DTW), diukur dulu bedanya di Q0.
2. Claude **nggak nulis waktu lagi**. Schema output Claude diganti: caption = rentang indeks kata (`fromWord`, `toWord`) + teks bersih + speaker + verdict. Kode yang ngubah indeks jadi `start/end` dari waktu kata.
3. Deteksi hening: `ffmpeg silencedetect` (ambang awal −35 dB, min 0.4 s).
4. Aturan potong jalan di kode (`packages/contracts`, murni, gampang dites): mulai 0.3 s sebelum soal 1, buang jeda > 1.2 s, akhir 1 s setelah skor akhir, titik potong cuma di celah kata atau hening. Angka ini usulan, Imelda yang mutusin.
5. Cek offset preview vs render: render 1 video, ambil frame di 5 titik caption, bandingin sama preview. Kalau beda > 1 frame, benerin di `export.ts`.

### Q2 · Kata yang meragukan kelihatan (bagian dari T25) — ±0.5 hari

Token dengan `p < 0.5` ditandai kuning di daftar caption, plus semua kata yang dikoreksi Claude. Orang cuma perlu ngecek yang kuning, bukan baca semua. Ini juga ngejawab keraguan Aamir soal AI salah dengar.

### Q3 · Memori: glosarium + roster (T26) — ±1 hari

1. Tiap koreksi teks di layar Edit dicatat ke `.data/memory/corrections.jsonl` (video, caption, dari → ke, siapa, waktu ISO 8601).
2. Koreksi yang sama ≥ 2 kali naik jadi entri `.data/memory/glossary.json` (`wrong`, `right`, `count`, `lastSeen`).
3. Glosarium dipakai dua kali: masuk `--prompt` whisper (istilah yang bener), dan koreksi otomatis setelah transkrip (sebelum Claude).
4. Roster pemain (nama, pangkat, alias) dari approve sebelumnya, jadi default nama kiri/kanan.
5. Model nggak pernah nulis memori sendiri.

### Q4 · Speaker dan benar/salah yang stabil (T23) — ±1.5 hari, spike dulu

Urutan sumber, dari yang paling bisa dipercaya:
1. **Kunci jawaban** dari bank soal (T27, nunggu export Aamir): verdict = cocokin jawaban ke kunci, bukan tebakan.
2. **Ucapan host** ("correct", "yes", "no, it's…") dan skor yang naik di transkrip: aturan di kode.
3. **Speaker dari gerak mulut**: crop wajah kiri dan kanan, ukur gerak (frame diff) selama kata diucapin. Gratis, lokal, ffmpeg doang. Spike di 3 video gold; dipakai kalau akurasinya ≥ 90%.
4. Claude cuma buat sisa yang belum ketentuan, dan hasilnya ditandai **"belum yakin"** di layar Edit.

Plus: dua run Claude buat verdict yang sama, kalau beda → otomatis "belum yakin". Biayanya kecil karena prompt di-cache.

### Q5 · Bank soal (T27) — nunggu export Aamir

Soal yang dibacain dicocokin (fuzzy) ke bank, teks caption soal diambil dari bank. Sampai export-nya ada, Q3 jadi jaring pengaman.

## 3. Yang dibutuhin dari Imelda

1. Approve plan ini (atau coret bagian yang nggak mau).
2. 3 video mentah buat gold set.
3. Angka aturan potong (atau pakai usulan: 0.3 s / 1.2 s / 1 s).
4. Tanya Aamir lagi soal export bank soal.

## 4. Estimasi total

Q0–Q4 sekitar 5–6 hari kerja builder, belum termasuk waktu Imelda koreksi gold set (±1.5 jam). Q5 nambah ±1 hari setelah export Aamir datang.
