# MedRoyale Website Automation: Plan

Ditulis 2026-11-09 dari sesi tanya-jawab dengan Imelda. Status: **draft, belum di-approve Imelda.**

**Revisi 2026-11-15** (setelah Imelda nyoba edit video asli dan hasilnya masih jelek: potongan, caption salah dan delay, style, dan konteks nggak kesimpan). Prinsip baru: **kode yang pegang fakta (waktu, teks soal, potongan), Claude cuma menilai, dan memori numpuk antar video.** Yang berubah:
- Langkah 2 dan 5 (bagian 4): timestamp per kata, aturan potong, bank soal.
- Bagian 4b: subtitle di tengah dan rendah, safe zone Instagram (ngikut keputusan Imelda 2026-11-10; sebelumnya di sisi speaker).
- Bagian 6 dan 6b: tab dan folder memori baru.
- Bagian 7: waktu EDL dihitung kode, golden test diperluas ke semua state.
- Bagian 9 #17–#19 dan tiket T24–T28 baru.

Terkait: `automation/docs/prd-ideation-web.md` (20 Okt). Itu web tanya-jawab soal data, belum dibangun, dan bisa jadi fitur versi 2 di web ini. Folder `automation/` nggak diubah sama plan ini.

Web internal buat video 1v1 "Medic vs medics": Imelda atau Aamir drop video mentah. AI kasih saran hook dan ngedit pakai template HyperFrames, mereka approve. Habis itu reel terjadwal dan diposting otomatis ke @medroyaleuk sebagai trial reel. Hasilnya balik ke Google Sheet buat rekap mingguan. Semua jalan di server gratis, jadi tetap bisa dipakai walaupun Imelda lagi offline atau udah keluar.

---

## 1. Kenapa dibikin

- Sekarang ada dua sistem kepisah. Punya Imelda: Notion `IG Sources` + `Assignments`, analisis dan hook dikerjain di sesi Claude, render di laptop. Punya Aamir: edit CapCut di PC, Shared Drive, sheet "Reel posting queue", poster otomatis.
- Aamir masih ngedit 1v1 manual di CapCut. Ini kerjaan repetitif yang mau diganti.
- Aamir mau lihat apa yang dikerjain dan hasilnya tiap minggu, tanpa harus nanya Imelda.
- Sistem harus tetap jalan tanpa Imelda: tanpa laptop Imelda nyala, dan setelah Imelda keluar (dengan izin Imelda buat lanjutin repo-nya).

## 2. Goals, non-goals, anti-goals

**Goals versi 1**
1. Video mentah full game → reel siap posting, tanpa CapCut.
2. Saran hook dari AI. Dasarnya data retensi reel yang udah diposting, ditambah isi video itu sendiri.
3. Imelda atau Aamir bisa nonton AI ngedit (live), terus koreksi lewat teks atau geser timeline.
4. Style konsisten: font, ukuran, posisi, dan warna selalu sama per style.
5. Aamir cuma approve, nggak pernah posting manual.
6. Rekap mingguan otomatis: views, retensi 3 detik, hook terbaik.
7. Biaya Rp0 (pakai free tier, plus langganan Claude yang udah ada).
8. Reel jadi berisi nama pemain, skor, dan caption ucapan. Jawaban benar jadi hijau + bunyi "ting", salah jadi merah + bunyi salah (detail di bagian 4b).

**Non-goals versi 1** (nanti)
- Zoom, musik, voiceover ElevenLabs. Efek suara benar/salah tetap masuk versi 1.
- TikTok, carousel UK, video AI generatif.
- "Generate konten seminggu sekali klik".
- Chat tanya-jawab data (`prd-ideation-web.md`).
- Lebih dari satu akun Instagram.

**Anti-goals** (kalau ini kejadian, berarti gagal walaupun jalan)
- AI ngedesain bebas, sampai font, posisi, atau warna melenceng dari style.
- Ada yang terposting tanpa approve.
- Hook yang udah pernah diposting kepakai lagi (aturan: nggak ada yang sama persis, dan nggak ada 4+ kata berurutan yang sama).
- Angka (retensi, views) yang dikarang model. Angka selalu dihitung kode dari Sheet, model cuma ngejelasin.
- Ngubah sheet "Reel posting queue" Aamir, folder `Medic vs medics` yang lama, atau folder `automation/` yang lama.
- Akun Claude kena blokir gara-gara cara pakainya (lihat Pertimbangan #1).

## 3. Pengguna dan izin

| Siapa | Login | Boleh |
| --- | --- | --- |
| Imelda | akun Google kantor | semua, termasuk approve jadwal |
| Aamir | akun Google kantor (punya dia) | semua, termasuk approve jadwal |

- Login pakai Google. Cuma 2 email di allowlist yang boleh masuk.
- Semua approve (hook, frame pertama, hasil edit, jadwal) boleh dari Imelda atau Aamir.

## 4. Alur per video

```
Drop video ─► AI nonton ─► Saran hook ─► Frame pertama ─► Edit live ─► Jadwal ─► Render final ─► Posting ─► Hasil
 (+ style)    (transkrip   (3 opsi +     (preview 0–3s)    (lihat AI    (AI usul   (Drive kantor)   (otomatis,   (sync harian
              + frame)      ketik sendiri)   APPROVE         ngedit,      tanggal,                     trial reel)   ke Sheet)
                                                             revisi)      jam,
                                                             APPROVE      caption)
                                                                          APPROVE
```

Status di Sheet (`Videos.status`):

`uploaded → analyzing → hook_pending → first_frame_pending → editing → edit_pending → schedule_pending → scheduled → rendering → ready → posting → posted → measured`

Kalau ada error, status jadi `failed` dengan alasannya di `error`. Tiap layar approve punya tombol "Revisi" yang balik ke langkah itu.

**Detail tiap langkah**
1. **Drop video + style.** Upload dari browser langsung ke Google Drive kantor folder `_draft/` (resumable upload, jadi file besar aman). Isi: episode/pemain (opsional), pilih Style Biru/Hitam.
2. **AI nonton.** Urutannya (kode dulu, Claude belakangan):
   1. Job nyusun paket konteks dari memori (bagian 6b): roster, glosarium istilah medis, ringkasan episode terakhir.
   2. Transkrip dengan **timestamp per kata** (Whisper word-level atau forced alignment), dengan glosarium sebagai prompt awal. Hasilnya dibersihin (kata isian, istilah yang salah dengar dikoreksi pakai glosarium).
   3. Kalau ada bank soal (Pertimbangan #17): soal yang dibacain dicocokin ke bank, teks soal dan kunci jawaban diambil dari bank.
   4. Frame tiap N detik buat konteks visual.
   5. Claude baca semuanya dan cuma ngasih penilaian: ringkasan konteks (siapa vs siapa, pangkat, momen penting), ucapan mana yang jawaban, label speaker, dan tanda kata yang mencurigakan. Claude **nggak** nulis waktu.
3. **Saran hook.** Claude kasih 3 hook. Bahannya: aturan di `hook-analysis.md` (pangkat lawan pangkat + pernyataan teaser, maksimal 8 kata, tanpa pertanyaan medis, tanpa spoiler), data retensi di tab `Reels`, dan konteks video. Tiap kartu nunjukin alasannya ("mirip pola 'F2 vs Registrar', retensi 3s 64%"). Angka di kartu dihitung kode, bukan ditulis model. User bisa ketik hook sendiri. Semua hook dicek dulu terhadap hook yang udah pernah diposting.
4. **Frame pertama.** Render still 1080×1920 di detik 0.5: hook + style + frame video. Approve atau revisi (ganti hook atau warna).
5. **Edit live.** Kode ngitung titik potong dan semua waktu (aturan di bawah), Claude ngisi bagian yang butuh penilaian, lalu *edit decision list* (EDL, JSON) ditulis langkah demi langkah: trim awal dan akhir, buang jeda dan bagian kosong/loading, kotak hook 0–3.5 detik, nama pemain, skor, caption per ucapan dengan tanda benar/salah, dan efek suaranya (bagian 4b). Tiap langkah langsung kelihatan di player 9:16 di browser. Koreksi bisa lewat kotak teks ("mulai dari detik 10", "hook lebih pendek") atau geser handle trim. Tombol "Advanced" buka HyperFrames Studio.
   - **Aturan potong** (usulan awal, Imelda yang menentukan angka akhirnya): mulai 0.3 s sebelum soal 1; buang jeda lebih dari 1.2 s; akhir 1 s setelah skor akhir; titik potong dipaksa jatuh di celah antar kata atau di hening, nggak pernah di tengah kata. Semua dihitung dari timestamp per kata dan deteksi hening, bukan dari tebakan Claude.
6. **Jadwal.** AI usul tanggal dan jam (UK; default 18:00 atau dari `online_followers`), caption, dan mode trial reel. Approve.
7. **Render final.** HyperFrames render pakai EDL. Audio di-encode ulang ≤128 kbps (batas API Instagram). Hasilnya di-upload ke folder final di Drive kantor, terus draft-nya dihapus.
8. **Posting.** Job jalan tiap jam, posting baris yang statusnya `ready` dan jamnya udah lewat, pakai Instagram Content Publishing API dengan `trial_params`. Hasil `ig_media_id` dan `permalink` ditulis ke Sheet.
9. **Hasil.** Sync harian narik insights ke `Reels` (views, skip rate → retensi 3s, watch time, shares, saves), dicocokin pasti lewat `ig_media_id`.

## 4b. Isi reel jadi (dari Imelda, 2026-11-09)

| Elemen | Aturan |
| --- | --- |
| Hook | Kotak hook 0–3.5 detik (langkah 3–4). |
| Nama pemain | Nama kedua pemain kelihatan, kiri dan kanan sesuai posisi mereka di video. |
| Skor | Skor berjalan, nambah tiap jawaban benar. |
| Caption | Tulisan ucapan pemain, **di tengah dan rendah** (soal sekitar 68% tinggi layar, ucapan sekitar 80%), bukan di sisi pemain (keputusan Imelda 2026-11-10, ngegantiin aturan 2026-11-09). Kotak nama, skor, dan hook harus di dalam safe zone Instagram: 250 px atas, 420 px bawah, 70 px kiri, 55 px kanan sampai y = 1110 px lalu 193 px. |
| Jawaban | Kata jawaban di caption dikasih warna. **Benar = hijau** + bunyi "ting". **Salah = merah** + bunyi salah. Contoh: jawabannya "Anthropic", kata "Anthropic" berubah hijau. |
| Posisi jawaban | Semua subtitle di tengah. Jawaban **benar** hijau `#00F820`, **salah** merah, di posisi yang sama. Soal diberi nomor. (Mengganti dua aturan lama: 2026-11-09 jawaban benar di tengah dan salah di sisi pemain.) |
| Style | Dua style utama: **Biru** (reel DVV3D81DHUB) dan **Hitam** (reel DV1bJFyjDOt). Ukuran lengkap di `web-editor/styles/STYLE-SPEC.md`. |

Yang harus dideteksi otomatis: siapa yang ngomong (kiri/kanan), mana yang jawaban, dan jawabannya benar atau salah (Pertimbangan #13–#14). Kalau soalnya ada di bank soal (Pertimbangan #17), teks soal dan kunci jawaban diambil dari bank, bukan dari transkrip. Semua hasil deteksi bisa dikoreksi user di layar edit live sebelum approve.

## 5. Arsitektur (DIKUNCI, keputusan Q19)

Semua di free tier. Jangan ganti ke VPS atau hosting berbayar tanpa izin Imelda.

| Bagian | Pakai | Kerjanya |
| --- | --- | --- |
| Web UI | Cloudflare Pages | Semua layar. Preview + edit live jalan di browser user (komposisi HyperFrames = HTML). |
| API | Cloudflare Worker | Login Google + allowlist, baca/tulis Sheet, bikin sesi upload Drive, mantik job GitHub Actions (`workflow_dispatch`). |
| Job berat | GitHub Actions (repo private Imelda) | `analyze`, `edit`, `frame`, `render`, `post` (cron tiap jam), `sync` (cron harian). |
| AI | Claude, auth akun Team (lihat Pertimbangan #1) | Ringkasan konteks, saran hook, EDL, caption, jadwal. |
| Data | Google Sheet baru di akun kantor (link dari Imelda) | Database utama. Notion pensiun. |
| File | Google Drive kantor | `_draft/` (sementara) + folder final. |

**Pemilik akun (keputusan Imelda):**

| Akun | Atas nama |
| --- | --- |
| GitHub (repo + Actions) | Imelda |
| Cloudflare (Pages + Worker) | Imelda |
| Google Cloud: service account, di project "Imperium" | Imelda |
| Meta app + token Instagram | Imelda |
| Claude (langganan Team) | seat Imelda |
| Google Sheet + file Drive | akun kantor, biar storage Imelda nggak penuh |

Konsekuensinya: kalau Imelda keluar, sistem tetap jalan selama akun-akun Imelda aktif. Yang mau nerusin butuh izin Imelda, dan ini memang disengaja.

**Soal "real-time":** job GitHub Actions butuh sekitar 20–60 detik buat mulai. Habis itu tiap langkah EDL ditulis ke log (tab `EditSteps` atau Worker KV). Browser ngecek tiap ~2 detik dan nerapin langkah baru ke player. Jadi user lihat AI ngedit bertahap, tapi nggak instan kayak ngetik.

**Batas free tier yang relevan:**
- GitHub Actions repo private: 2.000 menit/bulan.
- Cloudflare Workers free: 100k request/hari, dan body request maksimal 100MB. Karena itu video di-upload langsung browser → Drive, nggak lewat Worker.
- Kuota Google Sheets API per project.

## 6. Data (Google Sheet baru)

| Tab | Isi (kolom utama) |
| --- | --- |
| `Videos` | video_id, created_at, created_by, episode, style_id, raw_drive_id, duration_s, status, context_summary, hook_text, hook_source (ai/manual), first_frame_drive_id, edl_version, edit_approved_by, caption, post_at_uk, trial_strategy, schedule_approved_by, final_drive_id, ig_media_id, permalink, error |
| `HookSuggestions` | video_id, rank, text, reason, evidence_reel_ids, picked |
| `EditSteps` | video_id, edl_version, step_no, action, params_json, by (ai/user), created_at |
| `Revisions` | video_id, stage, by, request_text, result_summary, created_at |
| `Styles` | style_id, name, template_version, locked_tokens_json, knobs_json |
| `Reels` | (pengganti Notion `IG Sources`) ig_media_id, permalink, caption, published_at, views, reach, avg_watch_time_s, skip_rate, retention_3s (= 100 − skip_rate), likes, comments, shares, saved, duration_s, hook_text, metrics_updated_at |
| `Weeks` | week_start, posts, total_views, median_retention_3s, best_hook, notes (formula/rollup dari `Videos` + `Reels`) |
| `Users` | email, name |
| `Players` | player_id, name, rank, aliases, first_seen_video_id (memori, bagian 6b) |
| `Glossary` | term_wrong, term_right, source (auto/user), count, last_seen (memori) |
| `Corrections` | video_id, caption_id, field, from, to, by, created_at (memori) |
| `Episodes` | episode, summary, video_ids, recurring_players (memori) |
| `QuestionBank` | question_id, text, answer_key, aliases, topic (diisi dari export Aamir) |

Notion `IG Sources` dan riwayat hook di `Assignments (1)` dipindah sekali ke `Reels`/`Videos`. Format waktu: ISO 8601 (`2026-11-10T18:00:00+00:00`). Jam posting disimpan dalam zona Europe/London.

## 6b. Memori (biar nggak baca dari nol tiap video)

Masalah sekarang: tiap video baru, AI mulai dari nol. Cache cuma jalan buat video yang byte-nya sama persis.

Isi memori:
1. **Roster:** pemain dan host, pangkat, alias nama. Jadi default di langkah 1 dan bantu nebak siapa vs siapa.
2. **Glosarium istilah medis:** pasangan "salah dengar → benar". Dipakai dua kali: jadi prompt awal Whisper, dan jadi koreksi otomatis setelah transkrip.
3. **Ringkasan episode:** tiap video yang selesai nyimpen ringkasan konteks, pemain, dan hook yang dipakai.
4. **Log koreksi:** tiap koreksi user di layar edit (teks caption, speaker, benar/salah, trim) dicatat. Koreksi teks yang berulang naik jadi entri glosarium.
5. **Bank soal** (Pertimbangan #17).

Cara kerja: sebelum `analyze`, kode nyusun paket konteks kecil dari memori (roster yang relevan, glosarium, 3 episode terakhir) dan memasangnya di awal prompt sebagai prefix tetap, biar bisa di-cache. Model nggak boleh nambah entri memori sendiri. Entri cuma datang dari koreksi user atau import. Tahap lokal: `web-editor/.data/memory/*.json`. Nanti pindah ke tab Sheet di bagian 6.

Batas: memori nggak pernah ngubah angka retensi atau views (tetap dihitung kode dari `Reels`).

## 7. Sistem style (biar konsisten)

- **Satu style = satu template HyperFrames yang dikunci.** Font, ukuran, berat, posisi kotak hook, lebar, radius, palet warna, durasi dan fade animasi, posisi subtitle, dan end card semuanya ditulis sebagai *locked tokens* di template. Bukan dibuat AI.
- **AI cuma ngisi slot.** Output Claude = EDL JSON yang divalidasi pakai schema: `trim_in`, `trim_out`, `cuts[]`, `hook {text, color_index}`, `players {left, right}`, `captions[] {start, end, text, speaker: left|right, answer {text, verdict: correct|wrong} | null}`, `score_events[] {t, side}`, `sfx[] {t, kind: correct|wrong}`. Field di luar schema atau nilai di luar daftar (misal warna bukan dari palet) ditolak, dan AI diminta ulang. **Waktu nggak ditulis Claude:** `trim_in`, `trim_out`, `cuts[]`, `captions[].start/end`, `score_events[].t`, dan `sfx[].t` dihitung kode dari timestamp per kata (langkah 2) dan aturan potong (langkah 5). Claude cuma milih ucapan mana yang jadi caption, plus label speaker dan verdict-nya.
- **Knob yang bisa diubah user** (gaya referensi UI): warna hook dari palet style, subtitle on/off + posisi dari preset, ukuran subtitle dalam rentang. Musik dan SFX nyusul di versi 2.
- **Style Biru** dan **Style Hitam** = dua style utama, dibikin dari contoh video yang Imelda kirim. Contoh dipakai sekali buat bikin template, bukan dipelajari AI tiap kali jalan. Tiap style ngatur: kotak hook, label nama, skor, caption, warna benar/salah, dan efek suara.
- **Acuan kotak hook** = format trial reel sekarang. Sumber: `legacy-scripts/hookbox.py`, `render_reels.py`, `covers.py`, dan komposisi `automation/work/<code>/hf/index.html`. Kotak di atas, palet kuning #FFD60A, cyan #64D2FF, oranye #FF9F0A, biru #0A84FF, font berat Black. Dipakai sebagai titik awal, kecuali contoh video bilang lain.
- **Golden test:** tiap perubahan template harus render sampel tetap, terus dibandingin sama gambar acuan di semua state: hook (0.5 dan 3 detik), soal, ucapan, jawaban benar, jawaban salah, dan skor naik. Tes safe zone (`safeZone.test.ts`) tetap jalan. Ada juga halaman side-by-side (frame reel referensi vs frame kita di detik yang sama) supaya bedanya kelihatan mata, bukan cuma tes (T28).

## 8. Layar UI

Arah visual dari referensi `docs/reference/ui-style-panel.webp`: latar krem, heading serif, panel kartu, pilihan berbentuk chip dengan label "current choice", player 9:16 di kiri, panel kontrol di kanan.

1. **Login** (Google).
2. **Board:** kolom per status (Perlu hook / Perlu approve / Lagi diedit / Terjadwal / Posted) + tombol "Drop video".
3. **Video:** wizard 5 langkah dengan progress di atas.
   - a. Upload + style picker (kartu Style Biru/Hitam dengan cuplikan).
   - b. Hook: 3 kartu AI dengan alasan + data, kolom ketik sendiri, peringatan kalau hook mirip yang udah diposting.
   - c. Frame pertama: still 9:16 + Approve / Revisi.
   - d. Edit live: player 9:16 di kiri. Panel kanan: log langkah AI, daftar caption (bisa ganti speaker kiri/kanan dan benar/salah per jawaban), knob style, kotak revisi, handle trim, tombol Advanced (Studio).
   - e. Jadwal: tanggal/jam UK (+ WITA), caption yang bisa diedit, mode trial reel, Approve.
4. **Kalender:** posting yang akan datang + statusnya.
5. **Rekap minggu:** angka per minggu, daftar reel + retensi 3s, hook terbaik.
6. **Style** (admin): preview tiap style + knob-nya.

## 9. Pertimbangan dan risiko

1. **Auth Claude: risiko terbesar.** Imelda mau pakai langganan (akun Team, Aamir juga anggota), bukan API key berbayar.
   - Dokumen resmi Anthropic bilang developer yang bikin produk atau layanan harus pakai API key. Token login langganan dimaksudkan buat pemilik langganan itu sendiri ([legal & compliance](https://code.claude.com/docs/en/legal-and-compliance), [Consumer Terms](https://www.anthropic.com/legal/consumer-terms)). Akun Team juga belum tentu bikin ini boleh.
   - Jalan yang paling dekat ke "boleh": jalanin Claude Code di GitHub Actions repo Imelda sendiri pakai OAuth token dari `claude setup-token` (`CLAUDE_CODE_OAUTH_TOKEN`). Action resmi `anthropics/claude-code-action` nerima token ini (perlu dicek ulang di dokumennya). Tetap belum dikonfirmasi boleh dipicu dari web yang dipakai Aamir.
   - Risiko: akun Team diblokir. Limit pemakaian juga dibagi sama pemakaian Claude harian Imelda dan Aamir.
   - **Keputusan Imelda:** usahain pakai langganan yang udah ada dulu, nggak nambah langganan atau API berbayar. Spike T04 ngebuktiin bisa atau nggak.
   - Kalau ternyata ditolak atau diblokir: belum diputusin. Pilihannya API key berbayar, atau versi 1 tanpa AI (hook diketik manual, caption dan jawaban dikoreksi manual). Diputusin Imelda setelah T04.
   - Mitigasi:
     - Setting `CLAUDE_AUTH=oauth|api_key`, jadi bisa ganti tanpa ngubah kode.
     - Tanya Anthropic support/sales secara tertulis sebelum dipakai rutin.
     - Fallback: API key atas nama kantor. Perkiraan kasar kurang dari $5/bulan (Sonnet buat edit, Haiku buat hook/caption), belum diukur.
2. **Dua poster di satu akun.** Poster Aamir yang sekarang + poster web ini sama-sama posting ke @medroyaleuk. Risikonya jadwal tabrakan atau dobel posting. Harus diputusin bareng Aamir: poster web dipakai cuma buat video dari web, sheet baru tetap kepisah dari sheet dia (keputusan Q21), dan jam slot jangan sama.
3. **Instagram API.**
   - Token di `automation/.env` sekarang dipakai buat baca insights. Buat posting perlu scope `instagram_business_content_publish`, dan perlu cek apakah akunnya eligible buat trial reel.
   - Token long-lived habis tiap ~60 hari, jadi perlu job refresh.
   - Trial reel dari API dilaporkan support sejak Des 2025, tapi info ini dari pihak ketiga dan perlu dicek di changelog Meta.
   - Mode trial: `SS_PERFORMANCE` (Instagram share otomatis kalau bagus) atau `MANUAL` (harus di-share dari app).
4. **Akses Google.** Service account dibikin di project Google Cloud "Imperium" punya Imelda. Sheet dan folder Drive punya akun kantor, jadi service account harus ditambahin sebagai member Shared Drive dan editor sheet. File yang dibikin service account harus langsung masuk Shared Drive kantor, biar kuota storage-nya nggak kepakai di akun lain.
5. **Lisensi font SF Pro.** Style A sekarang pakai `SFNS.ttf` (SF Pro Black). Lisensi Apple ngebatasin SF Pro buat mockup UI platform Apple, jadi buat video marketing ini berisiko. Usul: ganti ke font bebas lisensi yang mirip, misal Inter Black. Keputusannya di Imelda.
6. **Waktu render.** Belum diukur buat video full game di runner GitHub Actions. Kalau lama, 2.000 menit/bulan bisa mepet. Diukur di spike T05.
7. **Preview ≠ render.** Font dan timing di browser bisa beda sama hasil render. Font harus di-embed di template, dan golden test wajib.
8. **Embed Studio.** Belum dicek apakah HyperFrames Studio bisa ditanam di web lain dan apakah teks bisa diedit langsung di situ. Versi HyperFrames di-pin (sekarang 0.9.x).
9. **Kepemilikan.** Udah diputusin (tabel di bagian 5). Semua kunci (token IG, OAuth Claude, kunci service account) disimpan di GitHub Secrets dan Worker secrets milik Imelda, terus dicatat di README tanpa nilainya.
10. **Struktur folder final di Drive.** Ikut pola Aamir (`<Episode>/<Hook> hook/<n> <versi>.mp4`) tapi di folder induk baru, atau beda? Belum diputusin.
11. **Data lama.** Migrasi Notion sekali. Setelah itu `sync_sources.py` lama nggak dipakai lagi (folder `automation/` tetap nggak diubah).
12. **Hook dari posting Aamir** *(keputusan builder/Claude, bisa diubah)*: insights IG nggak bawa teks hook. Kalau Aamir ngizinin, sheet "Reel posting queue" dibaca read-only (nggak pernah ditulis) buat ngambil hook posting dia. Kalau nggak diizinin, hook diambil dari OCR frame 0–3 detik, sama kayak cara lama. Ini biar cek anti-ulang dan data di kartu hook tetap lengkap.
13. **Deteksi siapa yang ngomong (kiri/kanan).** Caption dan posisi jawaban bergantung ke ini. Caranya bisa dari audio (diarization), dari posisi wajah/mulut di frame, atau dari urutan giliran game. Belum dites, jadi dibuktiin di spike T23. Kalau akurasinya rendah, user tinggal klik ganti kiri/kanan per caption.
14. **Deteksi jawaban benar/salah.** AI harus tahu mana yang jawaban dan apakah benar. Kemungkinan sumbernya: tampilan game di layar (hijau/merah, skor nambah), host yang ngomong, atau kunci jawaban kalau ada. Belum ketahuan mana yang ada di video mentah. Dibuktiin di T23. Hasilnya selalu bisa dikoreksi manual.
15. **Sumber efek suara.** Bunyi "ting" dan bunyi salah harus bebas lisensi atau bikinan sendiri, jangan ambil dari app atau TV.
16. **Masih ditunggu dari Imelda:**
    - link sheet baru (akun kantor);
    - contoh video Style Biru dan Style Hitam;
    - 1 video mentah + hasil edit jadinya (buat ngecek rasio, panjang, dan suara);
    - folder Drive kantor yang dipakai.
17. **Bank soal.** Soal-soal 1v1 sudah ada di question bank MedRoyale. Kalau ada export-nya (format belum diketahui), teks soal dan kunci jawaban diambil dari sana. Whisper cuma perlu tahu soal mana yang lagi dibacain (fuzzy match), dan benar/salah dibandingin sama kunci, bukan ditebak. Ini nutup caption yang salah dan verdict yang goyang antar run, dan ngejawab keraguan Aamir soal AI yang salah dengar istilah medis. Belum ada: minta export ke Aamir (T27). Tanpa bank, sistem jatuh ke glosarium dari koreksi (bagian 6b), yang lebih lemah.
18. **Fakta dari run asli (2026-11-10 dan sesudahnya).**
    - Whisper `small.en` salah dengar istilah medis (24–29 koreksi per video, dibenerin Claude).
    - Speaker dan benar/salah beda antar run untuk video yang sama.
    - Frame tiap ~6 detik terlalu kasar buat nentuin potongan.
    - Imelda nyoba edit video asli dan hasilnya masih jelek di potongan, caption (salah dan delay), style, dan konteks yang nggak kesimpan.
    - Dugaan penyebab delay (belum diukur): Claude nulis `start`/`end` dari segmen kasar, atau ada offset `trim_in` antara preview dan render. Diukur di T24 dan T25.
19. **Tanpa angka, kita muter-muter di "masih jelek".** Perlu gold set: 3 video mentah plus hasil edit manual (T24), terus 4 angka per video: error timing caption (ms), jumlah kata medis yang salah, % potongan yang dekat potongan manual, % speaker dan verdict yang benar. Target angka diputuskan Imelda setelah lihat baseline.

## 10. Diserahkan ke builder

- Framework UI (usul: Vite + React + TypeScript), library komponen, dan cara state management.
- Format persis EDL (selama ngikut aturan di bagian 7).
- Pilihan Whisper vs `transcribe` HyperFrames dan cara alignment per kata (selama angka T24 membaik), jarak pengambilan frame buat konteks visual, dan cara deteksi speaker (selama lolos T23). Aturan potong ada di langkah 5, bukan diserahkan ke builder.
- Cara polling atau streaming langkah edit ke browser.

---

## 11. Tiket

Urutan: fondasi dan UI duluan pakai data palsu, biar Imelda langsung punya visualnya. Tiket yang "Paralel" boleh dikerjain bareng.

Status per 2026-11-17 (dicek ke kode, commit, dan tes di `feat/persist-videos`; yang nggak bisa dibuktiin dari kode ditulis 'belum dicek'):

| # | Tiket | Fase | Tergantung | Paralel | Status |
| --- | --- | --- | --- | --- | --- |
| T01 | Setup repo + struktur folder | 0 Fondasi | – | ya | Selesai (folder: `apps/web`, `apps/engine`, `packages/`) |
| **T02** | **Prototype UI klik-klikan (data palsu)** | 0 Fondasi | – | ya, **duluan** | Selesai |
| T03 | Spike: player HyperFrames di browser + patch live | 0 Fondasi | – | ya | Sebagian (preview live pakai komponen Overlay React; catatan embed Studio belum) |
| T04 | Spike: Claude di GitHub Actions dengan token Team | 0 Fondasi | T01 | ya | Diganti (Claude jalan lewat CLI lokal di engine, bukan GitHub Actions) |
| T05 | Spike: waktu render full game di GitHub Actions | 0 Fondasi | T01 | ya | Diganti (render di Mac: contoh 134 dtk ±110 dtk) |
| T06 | Template Style Biru (locked tokens + knobs) | 1 Style | T03, contoh video | ya | Selesai di kode (approve Imelda belum dicek) |
| T07 | Template Style Hitam | 1 Style | T06, contoh video | – | Selesai di kode (approve Imelda belum dicek) |
| T08 | Schema EDL + validator + golden test | 1 Style | T06 | – | Sebagian (schema + validator ada; golden test frame belum) |
| T09 | Google Cloud + service account + bikin tab Sheet + folder Drive | 2 Data | link sheet | ya | Selesai (login OAuth akun kantor, bukan service account) |
| T10 | Migrasi Notion → Sheet | 2 Data | T09 | – | Belum |
| T11 | Job `sync` harian (port `sync_sources.py` → Sheet) | 2 Data | T09 | – | Belum |
| T12 | Worker API: login allowlist, Sheet, upload Drive, picu job | 2 Data | T01, T09 | – | Sebagian (engine lokal: simpan ke Sheet + upload Drive; login allowlist belum, login masih palsu) |
| T13 | Layar upload + pilih style (asli) | 3 Alur | T02, T12 | – | Selesai |
| T14 | Job `analyze`: transkrip + speaker + jawaban + konteks + saran hook | 3 Alur | T04, T11, T12, T23, T25, T26 | – | Selesai (belum pakai T25/T26) |
| T15 | Layar hook + render frame pertama + approve | 3 Alur | T14, T06 | – | Sebagian (frame pertama = preview Overlay detik 0.5, bukan render still) |
| T16 | Job `edit` + edit live di browser + revisi | 3 Alur | T03, T08, T15 | – | Selesai (revisi lewat teks pakai Claude) |
| T17 | Layar jadwal: usulan tanggal/jam + caption + approve | 3 Alur | T16 | – | Selesai |
| T18 | Job `render` final → Drive + hapus draft | 3 Alur | T05, T08 | – | Sebagian (Export MP4 + Send to Drive manual jalan, termasuk trial reel; status `ready` dan hapus draft belum) |
| T19 | Keputusan bareng Aamir soal dua poster | 4 Posting | – | ya | Belum |
| T20 | Job `post` tiap jam + trial reel + tulis balik ke Sheet | 4 Posting | T18, T19 | – | Belum |
| T21 | Halaman rekap minggu + tab `Weeks` | 5 Rekap | T11, T20 | – | Sebagian (layar Recap ada; tab `Weeks` dari Sheet belum dicek) |
| T22 | Saran hook pakai hasil terbaru (loop balik) | 5 Rekap | T21 | – | Belum |
| T23 | Spike: deteksi speaker kiri/kanan + jawaban benar/salah | 0 Fondasi | 1 video mentah dari Imelda | ya | Sebagian (Claude nentuin speaker; akurasi belum dicatat) |
| **T24** | **Gold set + metrik kualitas (baseline)** | 0 Fondasi | 3 video mentah + hasil edit manual | ya, **duluan** | Belum |
| T25 | Timestamp per kata + aturan potong + cek offset preview vs render | 0 Fondasi | T24 | – | Belum |
| T26 | Memori: roster, glosarium, ringkasan episode, log koreksi | 2 Data | T24 | ya | Belum |
| T27 | Bank soal: import + fuzzy match + kunci jawaban | 2 Data | export dari Aamir, T25 | – | Belum |
| T28 | Golden test semua state + halaman banding style | 1 Style | T08 | ya | Belum |

### T01 · Setup repo
- **Tujuan:** `website-automation/` jadi repo git sendiri, bukan bagian dari git di folder home. Repo private di GitHub akun Imelda.
- **Selesai kalau:**
  - Ada folder `web/`, `worker/`, `jobs/`, `styles/`, `docs/`, `legacy-scripts/`.
  - README berisi siapa pegang akun apa.
  - `.gitignore` nutup `.env` dan file video.
  - Push pertama sukses.
- **Catatan:** jangan nyentuh `automation/`.

### T02 · Prototype UI (duluan)
- **Tujuan:** Imelda dan Aamir bisa klik semua layar di bagian 8 pakai data palsu sebelum backend ada.
- **Selesai kalau:**
  - Login (palsu), board, wizard video a–e, kalender, dan rekap bisa diklik.
  - Player 9:16 muter video contoh lokal, lengkap sama mock nama pemain, skor, dan caption (caption di tengah, jawaban benar hijau, salah merah).
  - Arah visual ngikut referensi.
  - Bisa dibuka di browser (lokal, dan opsional di Cloudflare Pages).
- **Catatan:** komponen dibikin biar bisa dipakai lagi di T13–T17. Data palsu diambil dari `plan-nov09` (hook, caption, retensi asli).

### T03 · Spike player + patch live
- **Tujuan:** buktiin komposisi HyperFrames bisa diputar di browser, terus berubah langsung tiap ada langkah EDL baru (trim, teks hook, warna) tanpa render server.
- **Selesai kalau:** demo lokal nerapin 5 langkah EDL berurutan dan player-nya ikut berubah. Dicatat juga apakah Studio bisa di-embed.

### T04 · Spike Claude di GitHub Actions
- **Tujuan:** workflow yang nerima transkrip + 6 frame, terus ngembaliin EDL JSON valid, pakai `CLAUDE_CODE_OAUTH_TOKEN` akun Team.
- **Selesai kalau:**
  - Jalan sukses.
  - Waktu start sampai selesai dicatat.
  - Setting `CLAUDE_AUTH` bisa ganti ke API key.
  - Risiko di Pertimbangan #1 ditanyain ke Anthropic.

### T05 · Spike waktu render
- **Tujuan:** render 1 video full game 1080×1920 (Style A) di runner GitHub Actions.
- **Selesai kalau:** waktu render dan perkiraan menit/bulan buat 4–6 video/minggu udah dicatat.

### T06 · Template Style Biru
- **Tujuan:** template HyperFrames dari contoh video biru, dengan locked tokens + daftar knob. Isinya: kotak hook, label nama kiri/kanan, skor, caption tengah dan rendah, jawaban hijau/merah di posisi yang sama, semuanya di dalam safe zone, dan bunyi benar/salah.
- **Selesai kalau:**
  - Render sampel pakai EDL palsu mirip contoh video.
  - Imelda approve.
  - Keputusan font (Pertimbangan #5) udah diambil.

### T07 · Template Style Hitam
- **Tujuan:** template kedua dari contoh video hitam. Struktur slot sama persis kayak T06, jadi EDL yang sama bisa dirender di kedua style.
- **Selesai kalau:** Imelda approve render sampelnya.

### T08 · Schema EDL + golden test
- **Tujuan:** schema JSON EDL, validator, dan tes yang ngebandingin frame 0.5 detik dan 3 detik per style (diperluas ke semua state di T28).
- **Selesai kalau:** EDL dengan warna di luar palet atau field asing ditolak, dan golden test jalan di CI.

### T09 · Google Cloud + Sheet + Drive
- **Tujuan:** service account bisa baca/tulis sheet baru dan folder Drive kantor.
- **Selesai kalau:**
  - Tab di bagian 6 dibuat lewat script.
  - Folder `_draft/` dan folder final ada.
  - Kredensial ada di GitHub Secrets dan Worker secrets, nggak ada yang di repo.

### T10 · Migrasi Notion → Sheet
- **Tujuan:** pindahin `IG Sources` + riwayat hook dari `Assignments (1)` ke `Reels` / `Videos`.
- **Selesai kalau:** jumlah baris cocok dan hook yang udah diposting bisa dicek buat aturan anti-ulang.

### T11 · Job `sync` harian
- **Tujuan:** port `sync_sources.py` jadi job yang nulis ke `Reels`, ditambah kolom `retention_3s`.
- **Selesai kalau:** cron harian jalan dan aman di-rerun (upsert by `ig_media_id`).

### T12 · Worker API
- **Tujuan:** endpoint login Google + allowlist, CRUD `Videos`, sesi upload resumable Drive, dan mantik job.
- **Selesai kalau:** email di luar allowlist ditolak, dan upload file 1GB dari browser ke Drive sukses.

### T13 · Layar upload + style (asli)
- **Tujuan:** prototype T02 disambung ke Worker.
- **Selesai kalau:** upload bikin baris `Videos` (status `uploaded`) dan job `analyze` kepanggil.

### T14 · Job `analyze`
- **Tujuan:** transkrip + frame → speaker per ucapan, jawaban + benar/salah, skor → ringkasan konteks → 3 saran hook (dengan alasan + data) → `HookSuggestions`.
- **Selesai kalau:** saran hook lolos aturan `hook-analysis.md` + cek anti-ulang, dan status jadi `hook_pending`.

### T15 · Layar hook + frame pertama
- **Tujuan:** pilih atau ketik hook → render still detik 0.5 → approve atau revisi.
- **Selesai kalau:** approve bikin status jadi `editing` dan revisi dicatat di `Revisions`.

### T16 · Edit live + revisi
- **Tujuan:** job `edit` nulis langkah EDL ke `EditSteps`, terus browser nerapin langkah itu ke player secara live. Revisi lewat teks atau handle trim bikin versi EDL baru.
- **Selesai kalau:** user lihat langkah AI muncul satu-satu, bisa revisi minimal 3x, dan approve bikin status jadi `schedule_pending`.

### T17 · Layar jadwal
- **Tujuan:** AI usul tanggal/jam UK + caption + mode trial reel. Imelda atau Aamir approve.
- **Selesai kalau:** status jadi `scheduled` dan nama yang approve kecatat.

### T18 · Job `render` final
- **Tujuan:** render EDL final, audio ≤128 kbps, upload ke folder final Drive, hapus draft.
- **Selesai kalau:** status jadi `ready` dan file final bisa diputar dari Drive.

### T19 · Keputusan dua poster
- **Tujuan:** sepakat sama Aamir soal Pertimbangan #2.
- **Selesai kalau:** aturannya ditulis di README.

### T20 · Job `post`
- **Tujuan:** cron tiap jam posting baris `ready` yang jamnya udah lewat, pakai `trial_params`.
- **Selesai kalau:**
  - Satu trial reel tes sukses terposting.
  - `ig_media_id` + `permalink` tertulis.
  - Kalau gagal, status `failed` dengan alasan.
  - Ada job refresh token.

### T21 · Rekap minggu
- **Tujuan:** halaman rekap + tab `Weeks`.
- **Selesai kalau:** minggu ini nampilin jumlah posting, total views, median retensi 3s, hook terbaik, dan daftar reel.

### T22 · Loop hook
- **Tujuan:** saran hook di T14 pakai hasil terbaru dari `Reels`.
- **Selesai kalau:** alasan di kartu hook nyebut reel terbaru yang jadi dasarnya.

### T23 · Spike deteksi speaker + jawaban
- **Tujuan:** dari 1 video mentah, tentuin per ucapan siapa yang ngomong (kiri/kanan), mana yang jawaban, dan jawabannya benar atau salah (Pertimbangan #13–#14).
- **Selesai kalau:**
  - Akurasi tiap deteksi dicatat, dibandingin sama hasil edit jadinya.
  - Cara yang dipilih udah ditulis.
  - Kalau akurasi di bawah ~90%, alur koreksi manual di layar edit live jadi wajib.
- **Status 2026-11-15:** engine lokal sudah jalan, tapi speaker dan verdict masih goyang antar run (video yang sama, dua run, verdict kebalik). T23 belum lulus, dan angkanya diukur ulang lewat T24.

### T24 · Gold set + metrik (duluan)
- **Tujuan:** punya angka buat tahu perubahan bikin hasil lebih bagus atau nggak, bukan cuma "kayaknya".
- **Selesai kalau:**
  - Ada 3 video mentah plus caption dan potongan hasil manual (dari Imelda atau Aamir; ini juga nutup permintaan di Pertimbangan #16).
  - Satu perintah (`pnpm eval`) ngeluarin 4 angka per video: median error timing caption (ms), jumlah kata medis yang salah, % potongan yang jatuh dalam ±0.5 s dari potongan manual (usulan), % speaker dan verdict yang benar.
  - Baseline dari engine sekarang dicatat di `docs/`.
- **Catatan:** target angka diputuskan Imelda setelah lihat baseline. Video gold set nggak masuk git.

### T25 · Timestamp per kata + aturan potong
- **Tujuan:** waktu caption dan potongan dihitung kode, bukan ditulis Claude.
- **Selesai kalau:**
  - Transkrip punya timestamp per kata (Whisper word-level atau forced alignment), dengan glosarium (T26) jadi prompt awal kalau sudah ada.
  - `captions[].start/end`, `trim_in/out`, dan `cuts[]` dihitung dari timestamp itu. Claude cuma milih ucapan dan label.
  - Aturan potong di langkah 5 jalan: mulai 0.3 s sebelum soal 1, buang jeda lebih dari 1.2 s, akhir 1 s setelah skor akhir, titik potong jatuh di celah antar kata atau hening.
  - Offset antara preview browser dan hasil render diukur dan dicatat, dan dibenerin kalau ada.
  - Angka timing dan potongan di T24 lebih baik dari baseline.

### T26 · Memori
- **Tujuan:** video kedua dan seterusnya nggak mulai dari nol (bagian 6b).
- **Selesai kalau:**
  - Roster, glosarium, ringkasan episode, dan log koreksi tersimpan (lokal dulu di `.data/memory/`, tab Sheet nanti).
  - Koreksi caption di layar edit otomatis masuk log, dan koreksi teks yang berulang masuk glosarium.
  - `analyze` nyusun paket konteks dari memori sebagai prefix prompt yang tetap, dan glosarium dipakai buat Whisper dan koreksi setelah transkrip.
  - Video kedua dengan pemain yang sama nggak nanya ulang roster, dan kata medis yang udah pernah dikoreksi nggak salah lagi.
- **Catatan:** model nggak boleh nulis ke memori sendiri.

### T27 · Bank soal
- **Tujuan:** teks soal dan kunci jawaban dari sumber asli, bukan dari transkrip (Pertimbangan #17).
- **Selesai kalau:**
  - Export bank soal dari Aamir (formatnya dicatat) bisa di-import ke `QuestionBank`.
  - Soal yang dibacain di video dicocokin (fuzzy) ke bank, dan teks caption soal diambil dari bank.
  - Benar/salah dibandingin sama kunci. Kalau soal nggak ketemu di bank, jatuh ke deteksi lama dan ditandai "belum yakin" di layar edit.
  - Angka kata medis dan verdict di T24 lebih baik dari baseline.
- **Tergantung:** Aamir kirim export. Sampai itu ada, T26 jadi jaring pengaman.

### T28 · Golden test semua state + halaman banding style
- **Tujuan:** style yang jelek ketahuan oleh tes dan mata, bukan cuma pas Imelda nonton hasil jadi.
- **Selesai kalau:**
  - Golden test (T08) nyakup state: hook (0.5 dan 3 detik), soal, ucapan, jawaban benar, jawaban salah, dan skor naik.
  - Ada halaman side-by-side: frame reel referensi vs frame kita di detik yang sama, per style.
  - Tiap beda yang ditunjuk Imelda dari halaman itu jadi test baru.
- **Catatan:** toleransi piksel diputusin waktu dikerjain. Tes safe zone yang sudah ada tetap jalan.
