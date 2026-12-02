# INTERNITY WRAPPED — Visual Design & Implementation Brief

> **Tujuan dokumen:** menjadi arahan visual dan batasan implementasi untuk mengembangkan tampilan Internity Wrapped agar terasa hangat, imersif, detail, dan sinematik—tanpa mengurangi, mengganti, atau merusak fitur inti yang sudah ada.
>
> **Cara menggunakan:** berikan dokumen ini kepada AI coding assistant bersama project yang sedang berjalan. Minta assistant membaca dan memeriksa kode aktual terlebih dahulu, lalu mengimplementasikan perubahan secara bertahap. Dokumen ini adalah spesifikasi desain, **bukan instruksi untuk membangun ulang aplikasi dari nol**.

---

## 1. Visi Produk

**Internity Wrapped** adalah pengalaman recap interaktif untuk merayakan perjalanan, momen, kontribusi, dan kenangan para intern BPM FF UI (BPMates). Pengalaman akhirnya harus terasa seperti membuka dunia mainan yang penuh cerita: hangat, nostalgic, playful, cinematic, dan personal.

Tampilan harus lebih dari sekadar dashboard berisi kartu-kartu generik. Setiap halaman dan slide perlu memiliki komposisi visual, kedalaman, detail dekoratif, serta hierarki informasi yang disengaja.

### Arah visual utama

Gunakan tiga referensi gambar yang diberikan sebagai **moodboard**:

1. **Kamar mainan saat golden hour:** cahaya sunset jingga masuk melalui jendela, tirai kayu, lantai kayu, karpet, rak dan benda-benda mainan. Suasananya akrab, hangat, nostalgic, dan penuh cerita.
2. **Bingkai tablet/mainan:** layar menjadi pusat perhatian, dikelilingi bentuk mainan yang ekspresif. Ini menjadi inspirasi untuk sebuah presentation stage yang terasa seperti dunia mainan, bukan browser page biasa.
3. **Layar sinematik dalam suasana gelap:** cahaya biru dari layar kontras dengan lingkungan yang lebih gelap. Ini menjadi inspirasi untuk momen reveal, highlight, atau transisi dramatis.

**Penting:** gunakan gambar tersebut sebagai referensi mood, pencahayaan, komposisi, dan kedalaman visual. Jangan menyalin satu adegan atau karakter film secara identik. Utamakan aset original, aset yang memang disediakan project, atau aset yang pengguna punya hak untuk gunakan.

### Kata kunci desain

- Warm, cozy, nostalgic, playful
- Toy-room universe
- Golden-hour lighting
- Cinematic storytelling
- Tactile, dimensional, layered
- Editorial presentation, bukan template dashboard generik
- Whimsical tetapi tetap rapi dan mudah dibaca

---

## 2. Prinsip yang Tidak Boleh Dilanggar

Urutan prioritas pengerjaan:

1. **Fitur dan data yang sudah ada harus tetap bekerja.**
2. **Data pengguna tidak boleh hilang atau berubah format tanpa alasan dan migrasi yang aman.**
3. **Visual mengikuti moodboard dan spesifikasi ini.**
4. Animasi dan dekorasi memperkaya pengalaman, bukan menghambat penggunaan.

### Aturan wajib untuk AI coding assistant

- Jangan membangun ulang aplikasi dari nol.
- Jangan mengganti React, Vite, TypeScript, Tailwind, atau arsitektur project yang sudah ada.
- Jangan menghapus, menonaktifkan, menyederhanakan, atau mengganti nama fitur, komponen, props, state, tipe data, fungsi, maupun alur kerja yang sudah ada tanpa persetujuan eksplisit.
- Jangan mengubah skema data, IndexedDB, Supabase, autentikasi, proses sinkronisasi, atau struktur penyimpanan hanya demi perubahan visual.
- Jangan mengganti desain custom dengan kumpulan card generik, emoji, atau ikon default.
- Jangan menghapus detail dekoratif dari referensi hanya karena lebih mudah dibuat dengan CSS sederhana.
- Jangan mengubah semua halaman sekaligus. Kerjakan satu area/komponen, lalu jalankan build dan cek di browser.
- Sebelum mengedit, periksa implementasi aktual dan pahami bagaimana komponen saling terhubung. Jangan mengasumsikan nama file, props, atau struktur yang belum diperiksa.
- Bila desain membutuhkan aset baru, gunakan aset terpisah dan optimalkan ukurannya. Jangan menanamkan gambar besar sebagai Base64 ke JSON proyek.
- Bila suatu detail belum dapat dibuat secara akurat, jelaskan keterbatasannya. Jangan diam-diam menggantinya dengan versi yang lebih sederhana.

---

## 3. Identitas Visual

### 3.1 Palet warna

Gunakan palet berikut sebagai token awal. Nilai dapat disesuaikan setelah melihat aset dan warna project yang sudah ada, tetapi keseluruhan suasana harus tetap hangat dan harmonis.

| Token | Warna | Peran |
|---|---|---|
| `--iw-night` | `#17264F` | Navy malam, area gelap, teks pada latar terang |
| `--iw-deep-blue` | `#243D78` | Biru utama, bayangan dan area layar |
| `--iw-sky` | `#78BCEB` | Langit, panel cerah, highlight |
| `--iw-sunset` | `#F28C62` | Coral sunset dan aksen hangat |
| `--iw-amber` | `#F6B45F` | Cahaya golden hour dan highlight |
| `--iw-cream` | `#FFF2DC` | Permukaan terang, teks di latar gelap |
| `--iw-paper` | `#F8E7CD` | Kertas, panel, label, dan detail scrapbook |
| `--iw-wood` | `#9A6045` | Lantai kayu, frame, dan permukaan natural |
| `--iw-toy-green` | `#239B68` | Aksen hijau mainan dan elemen interaktif |
| `--iw-pink` | `#EFA6A3` | Detail playful dan aksen sekunder |

Gunakan gradient untuk cahaya dan kedalaman, bukan untuk setiap elemen. Hindari tampilan neon atau terlalu ungu/biru yang membuat mood hangat dari referensi hilang.

### 3.2 Tipografi

Gunakan maksimal dua keluarga font utama:

- **Display/headline:** font rounded, bold, dan playful; contoh kandidat: Fredoka atau Baloo 2.
- **Body/UI:** font yang jelas pada ukuran kecil; contoh kandidat: Nunito atau Inter.

Panduan:

- Headline besar, tegas, dan ekspresif.
- Angka ranking/statistik harus menjadi focal point.
- Body text tidak boleh terlalu tipis atau kecil.
- Batasi jumlah weight agar tampilan tidak berantakan.
- Pastikan font fallback tetap baik bila Google Fonts tidak tersedia.

### 3.3 Bentuk dan material

Gunakan bahasa bentuk yang terinspirasi dari objek fisik:

- Sudut membulat yang bervariasi, bukan semua elemen memakai radius yang sama.
- Frame seperti plastik mainan, karton, stiker, label, papan nama, atau layar perangkat.
- Bayangan berlapis untuk memberi kesan objek berada di depan/belakang.
- Tekstur halus seperti kertas, kain, kayu, atau grain hanya sebagai aksen.
- Border dan highlight tipis untuk memberi kesan permukaan terkena cahaya.

Hindari membuat setiap panel terlihat seperti glassmorphism generik. Pilih material sesuai konteks objek.

---

## 4. Dua Pengalaman Visual yang Berbeda

Internity Wrapped mempunyai area pengelolaan data dan area presentasi. Keduanya tidak boleh dipaksa memakai tingkat dekorasi yang sama.

### A. Editor / Workspace

Editor harus tetap nyaman untuk mengelola data dan mengedit konten.

**Arah visual:** creative studio di dalam kamar mainan.

- Gunakan latar warm cream atau navy yang lembut, dengan dekorasi kecil di tepi layout.
- Panel navigasi, toolbar, dan form tetap jelas serta mudah dipahami.
- Gunakan aksen seperti label kertas, tab folder, sticker, dan frame foto.
- Area preview harus menonjol, tetapi kontrol editor tidak boleh tertutup dekorasi.
- Berikan hover, focus, active, disabled, loading, success, dan error states yang konsisten.
- Foto profil dan aset harus tetap bisa diunggah, di-crop, diganti, dan dihapus sesuai fungsi yang sudah ada.

**Jangan:** mengorbankan kejelasan form demi dekorasi, mengubah nama kontrol tanpa alasan, atau menyembunyikan fungsi editor yang sudah ada.

### B. Presentation Mode

Ini adalah area visual paling imersif dan menjadi prioritas utama desain.

**Arah visual:** sebuah panggung cerita di dalam kamar mainan saat golden hour.

- Presentation stage mengambil ruang utama layar.
- Komposisi dibuat cinematic dengan foreground, middle ground, dan background.
- Tambahkan elemen lingkungan seperti jendela, tirai, sinar sunset, rak, lantai kayu, karpet, mainan, atau dekorasi dinding jika sesuai dengan slide.
- Elemen lingkungan tidak boleh mengganggu teks, foto, ranking, atau data.
- Gunakan framing seperti layar mainan/tablet untuk momen tertentu, bukan wajib pada semua slide.
- Setiap slide memiliki satu fokus utama yang mudah ditangkap dalam beberapa detik.
- Berikan ruang kosong yang cukup. Detail visual tidak berarti semua area harus penuh.

#### Responsiveness presentation stage

- **Laptop/desktop:** manfaatkan format lebar (16:9 atau 16:10) dengan komposisi yang luas dan adaptif. Jangan sekadar memperbesar layout portrait sampai terlihat kosong.
- **Tablet:** susun ulang posisi karakter/dekorasi dan informasi agar tetap seimbang.
- **Mobile:** gunakan komposisi portrait yang natural; pastikan informasi tidak terpotong dan tombol navigasi tetap mudah dijangkau.
- Gunakan safe area untuk judul, foto, angka, dan kontrol.
- Hindari scroll vertikal selama presentasi kecuali memang dibutuhkan oleh desain tertentu.

---

## 5. Sistem Slide dan Storytelling

Presentasi harus terasa seperti rangkaian cerita yang berkembang, bukan kumpulan halaman dengan layout identik.

### 5.1 Ritme presentasi

Gunakan ritme berikut sebagai panduan, bukan urutan yang memaksa semua project:

1. **Opening / Arrival:** penonton seolah memasuki kamar mainan atau membuka sebuah kotak kenangan.
2. **Context:** perkenalan periode, kelompok, atau tema Wrapped.
3. **Build-up:** angka, fakta, atau momen kecil mulai terungkap.
4. **Highlight:** kategori dan pencapaian utama mendapat panggung visual.
5. **Surprise / Reveal:** satu atau beberapa slide memakai transisi lebih dramatis.
6. **Closing / Memories:** penutup hangat yang merayakan kebersamaan dan perjalanan BPMates.

Jangan menambahkan slide wajib baru yang mengubah struktur data atau alur project. Ritme ini harus diterapkan melalui template dan presentasi dari konten yang sudah ada.

### 5.2 Variasi template

Pertahankan dan kembangkan template yang sudah tersedia:

- `hero_winner`
- `top_ranking`
- `sticker_board`
- `team_spotlight`
- `memory_card`
- `big_number`

Setiap template perlu memiliki komposisi dan identitas yang khas. Contoh arah desain:

| Template | Arahan visual |
|---|---|
| `hero_winner` | Foto pemenang besar, spotlight golden-hour, nameplate seperti label mainan |
| `top_ranking` | Ranking bertingkat seperti rak/display koleksi, angka dan foto menjadi fokus |
| `sticker_board` | Papan scrapbook berisi stiker, label, potongan foto, dan elemen tempel |
| `team_spotlight` | Foto kelompok dengan komposisi ensemble dan latar kamar mainan |
| `memory_card` | Kartu kenangan seperti foto instan atau kartu koleksi |
| `big_number` | Angka sangat besar dengan kedalaman dan pencahayaan dramatis |

Pastikan template tetap dapat menerima isi dinamis sesuai kategori, bukan hardcode nama, jumlah, atau foto tertentu.

### 5.3 Kategori dan isi dinamis

Semua kategori yang sudah didukung harus tetap berjalan:

- `ranking`
- `single_winner`
- `team`
- `statistic`
- `quote`
- `photo_collage`
- `custom`

Ketentuan:

- Jumlah ranking harus mengikuti pengaturan pengguna. Jangan membatasi tampilan ke Top 3 jika pengguna memilih Top 5, Top 10, Top 14, atau jumlah lain yang diizinkan sistem.
- Jangan mengasumsikan jumlah profil atau kategori selalu sama.
- Quote panjang, nama panjang, dan foto dengan rasio berbeda harus ditangani dengan baik.
- Jika data kosong, tampilkan empty state yang dirancang dengan baik; jangan membuat data fiktif.
- Jangan mengubah urutan, hasil peringkat, atau isi kategori hanya untuk membuat layout tampak seimbang.

---

## 6. Animasi dan Interaksi

Animasi harus memberi rasa hidup dan membantu storytelling. Hindari animasi berlebihan yang membuat penonton sulit membaca.

### 6.1 Prinsip animasi

- Gerakan lembut, berkarakter, dan memiliki timing yang disengaja.
- Gunakan easing yang terasa natural; hindari semua elemen bergerak dengan kecepatan sama.
- Berikan jeda kecil antara background, dekorasi, headline, angka, dan foto agar muncul berlapis.
- Gunakan parallax ringan pada background atau dekorasi, bukan pada informasi penting.
- Animasi angka boleh digunakan untuk statistik, tetapi angka akhir harus cepat terbaca.
- Transisi harus konsisten dan tidak mengubah urutan data.

### 6.2 Reveal styles yang sudah ada

Pertahankan opsi yang sudah tersedia:

- `toy_box`
- `curtain`
- `card_flip`
- `bounce`
- `slide`

Arah penerapan:

- `toy_box`: konten muncul seperti benda/kenangan yang keluar dari kotak mainan.
- `curtain`: tirai terbuka untuk memperlihatkan slide.
- `card_flip`: kartu berputar untuk mengungkap isi.
- `bounce`: elemen masuk dengan pantulan ringan dan terkontrol.
- `slide`: perpindahan horizontal/vertikal yang halus.

Jangan menghapus pilihan reveal yang ada. Bila menambah animasi baru, tambahkan sebagai opsi baru tanpa mengubah perilaku opsi lama.

### 6.3 Kontrol presentasi

Pastikan seluruh kontrol dasar tetap tersedia dan bekerja:

- Next / previous slide.
- Pause / resume presentation.
- Progress atau penanda posisi presentasi jika sudah ada.
- Keyboard navigation jika sudah didukung.
- Exit presentation.
- Timer atau auto-advance jika tersedia di implementasi saat ini.

Kontrol boleh dibuat lebih minimal saat presentasi berlangsung, tetapi harus mudah ditemukan ketika dibutuhkan. Jangan menghilangkan kemampuan untuk pause.

### 6.4 Accessibility dan kenyamanan

- Hormati `prefers-reduced-motion`.
- Jangan berkedip cepat atau membuat gerakan besar yang terus-menerus.
- Jaga kontras teks, terutama di atas background foto atau ilustrasi.
- Sediakan overlay/gradient seperlunya di belakang teks agar mudah dibaca.
- Pastikan tombol dapat digunakan dengan keyboard dan memiliki focus state.

---

## 7. Background, Ilustrasi, dan Aset

### 7.1 Background environment

Bangun lingkungan dengan layer yang terpisah agar bisa diberi depth dan motion:

1. **Far background:** dinding kamar, langit sunset, jendela, atau gradasi suasana.
2. **Middle layer:** tirai, rak, poster, lampu, pajangan, atau furnitur.
3. **Foreground:** karpet, lantai, kotak mainan, atau dekorasi tepi panggung.
4. **Content layer:** foto, judul, angka, ranking, quote, dan data pengguna.
5. **Interaction layer:** tombol presentasi, progress, pause, next/previous, dan exit.

Dekorasi tidak boleh menangkap klik yang seharusnya diterima kontrol. Gunakan pengaturan pointer events yang sesuai.

### 7.2 Aset visual

- Utamakan aset original atau aset yang memang disediakan dan berhak digunakan oleh project.
- Simpan aset sebagai file terpisah di folder assets/public yang sesuai dengan pola project saat ini.
- Optimalkan gambar; gunakan WebP/AVIF bila kompatibel dengan workflow yang ada.
- Gunakan resolusi yang cukup untuk layar besar, tetapi jangan mengirim file yang terlalu besar tanpa kebutuhan.
- Berikan fallback jika aset gagal dimuat.
- Jangan memakai emoji sebagai pengganti ilustrasi utama.
- Jangan menaruh teks penting langsung di dalam gambar background; teks harus tetap berupa elemen UI agar bisa diedit dan responsif.

### 7.3 Custom cursor

Pertahankan custom cursor bertema toy bila sudah aktif. Pastikan:

- Tidak mengganggu klik, drag, crop, atau input teks.
- Otomatis dinonaktifkan pada perangkat touch.
- Tetap ada cursor native yang fungsional sebagai fallback.
- Tidak menyebabkan lag atau membebani animasi.

---

## 8. Fitur Inti yang Wajib Dipertahankan

Bagian ini adalah checklist regresi. Perubahan visual tidak boleh menghilangkan kemampuan berikut yang sudah menjadi bagian project.

### Project dan editor

- [ ] Membuat dan mengedit Wrapped.
- [ ] Mengelola kategori dan jenis kategori yang didukung.
- [ ] Mengatur jumlah/top ranking sesuai pilihan pengguna.
- [ ] Mengelola profil intern, nama, dan foto.
- [ ] Upload, crop, dan pengelolaan aset/gambar.
- [ ] Pengaturan overview dan tema.
- [ ] Pengaturan slide/template dan reveal style.
- [ ] Preview sebelum presentasi.
- [ ] Export/download sesuai fitur yang sudah ada.

### Presentation

- [ ] Presentation Mode.
- [ ] Slide renderer dan seluruh tipe template.
- [ ] Transisi/reveal style yang tersedia.
- [ ] Animated number jika digunakan.
- [ ] Pause/resume.
- [ ] Navigasi next/previous dan keluar dari presentasi.
- [ ] Tampilan adaptif laptop, tablet, dan mobile.

### Data, akun, dan penyimpanan

- [ ] Guest Mode / anonymous authentication.
- [ ] Supabase authentication yang sudah berjalan.
- [ ] Penyimpanan lokal menggunakan IndexedDB.
- [ ] Cloud save/load ke Supabase.
- [ ] Foto/aset disimpan di Supabase Storage sesuai implementasi yang ada.
- [ ] Autosave dan indikator status penyimpanan.
- [ ] Undo/restore backup jika tersedia.
- [ ] Tidak menghapus data lokal atau cloud saat menerapkan perubahan UI.
- [ ] My Wrapped Library dan akses lintas perangkat harus dikembangkan di atas service/storage yang ada, bukan dengan membuat sistem penyimpanan kedua yang bertentangan.

### Komponen dan sistem visual

- [ ] Custom cursor.
- [ ] Toy decorations.
- [ ] Overview settings.
- [ ] Categories manager.
- [ ] Profiles manager.
- [ ] Theme assets manager.
- [ ] Preview/export manager.

**Catatan:** checklist ini adalah daftar hal yang harus diperiksa terhadap kode saat ini. Jika suatu fitur ternyata belum selesai atau belum ada di branch aktif, jangan membuat klaim bahwa fitur tersebut sudah berjalan; catat status aktualnya.

---

## 9. Panduan Teknis Implementasi

### 9.1 Pertahankan arsitektur

Project saat ini menggunakan React + Vite + TypeScript dan Tailwind/CSS. Pertahankan stack tersebut.

- Jangan menambahkan framework baru untuk menggantikan stack yang ada.
- Gunakan komponen React yang reusable.
- Gunakan CSS custom untuk detail visual yang sulit dicapai dengan utility class.
- Hindari menaruh seluruh styling dan logika dalam satu file besar.
- Pertahankan konvensi penamaan dan struktur folder yang sudah digunakan project.
- Jangan menambah dependency animasi baru sebelum memeriksa dependency yang sudah terpasang.

### 9.2 Pisahkan visual dan logic

- Styling dan dekorasi sebaiknya tidak mengubah fungsi data.
- Jangan memindahkan business logic ke komponen dekoratif.
- Jangan mengubah bentuk data kategori, profil, project, atau asset hanya untuk memudahkan rendering.
- Komponen visual menerima data melalui props dan menampilkan data secara dinamis.
- Bila perlu menambah props, buat opsional atau sediakan default yang aman agar pemanggil lama tidak rusak.

### 9.3 Token dan komponen visual

Buat atau perluas design tokens untuk:

- Warna.
- Tipografi.
- Spacing.
- Radius.
- Shadow/elevation.
- Layer/z-index.
- Motion duration/easing.

Contoh nama komponen visual (sesuaikan dengan struktur project aktual, jangan membuat duplikasi bila sudah ada):

- `ToyRoomEnvironment`
- `SunsetWindow`
- `PresentationStage`
- `ToyScreenFrame`
- `SlideDecorations`
- `StickerLabel`
- `WoodenNameplate`
- `WarmSpotlight`

Komponen tersebut bersifat presentasional. Komponen tidak boleh memiliki salinan state atau data project yang terpisah dari sumber data utama.

### 9.4 Kinerja

- Hindari animasi layout berat yang terus berjalan.
- Utamakan transform dan opacity untuk gerakan.
- Batasi parallax dan efek blur berukuran besar.
- Lazy-load aset yang tidak langsung terlihat jika sesuai.
- Pastikan slide dapat berpindah tanpa jeda panjang.
- Jangan membuat custom cursor, dekorasi, atau background menyebabkan browser lambat.

---

## 10. Tahapan Pengerjaan yang Aman

Jangan implementasikan seluruh spesifikasi sekaligus. Gunakan urutan ini agar fitur lama tetap aman.

### Phase 0 — Audit dan baseline

1. Periksa struktur project dan file yang benar-benar digunakan.
2. Identifikasi editor, presentation mode, slide renderer, theme assets, storage, auth, dan export flow.
3. Jalankan `npm run build` sebelum mengubah kode.
4. Catat kondisi fitur dan visual saat ini.
5. Jangan melakukan perubahan kode pada tahap audit kecuali ada blocker yang disetujui pengguna.

**Output:** ringkasan struktur aktual dan daftar komponen yang akan disentuh.

### Phase 1 — Design foundation

1. Tambahkan design tokens dengan tetap menghormati style yang sudah ada.
2. Tentukan font, warna, shadow, radius, dan motion rules.
3. Buat satu presentation stage contoh dengan background warm toy-room.
4. Uji pada laptop dan mobile.

**Output:** dasar visual konsisten tanpa mengubah data atau business logic.

### Phase 2 — Presentation Mode

1. Perbarui environment/background.
2. Perbarui frame dan komposisi konten.
3. Perbarui template satu per satu.
4. Perbarui transisi/reveal satu per satu.
5. Pastikan pause, navigation, timer, dan exit tetap bekerja.

**Output:** presentasi yang imersif dan tetap dinamis mengikuti data pengguna.

### Phase 3 — Editor dan preview

1. Terapkan identitas visual ke editor secara lebih terkontrol.
2. Perjelas preview agar mendekati hasil presentasi.
3. Pertahankan semua kontrol dan input.
4. Pastikan editor tetap mudah digunakan.

**Output:** editor yang selaras dengan presentasi tanpa kehilangan usability.

### Phase 4 — Library dan polish

1. Selaraskan tampilan My Wrapped Library dengan identitas toy-room.
2. Pastikan open, save, dan delete memakai service/data flow yang sudah benar.
3. Tambahkan micro-interactions.
4. Optimalkan aset dan performa.
5. Jalankan regresi seluruh fitur.

**Output:** pengalaman menyeluruh yang konsisten dari membuat Wrapped sampai mempresentasikannya.

---

## 11. Browser Visual QA Checklist

Setelah setiap tahap, jalankan build dan periksa hasil langsung di browser.

### Ukuran layar minimum untuk diperiksa

- Desktop/laptop: `1440 × 900`
- Laptop kecil: `1280 × 800`
- Tablet: `768 × 1024`
- Mobile: `390 × 844`

### Pemeriksaan visual

- [ ] Mood terasa warm, nostalgic, playful, dan cinematic.
- [ ] Tidak terlihat seperti dashboard template generik.
- [ ] Background memiliki depth, tetapi tidak mengganggu informasi.
- [ ] Foto, judul, ranking, angka, dan quote mudah dibaca.
- [ ] Tidak ada elemen yang bertabrakan atau terpotong.
- [ ] Komposisi desktop terasa lebar dan sengaja dirancang.
- [ ] Komposisi mobile ditata ulang, bukan hanya diperkecil.
- [ ] Animasi berjalan halus dan tidak mengganggu pembacaan.
- [ ] Pause, resume, navigasi, dan exit bekerja.

### Pemeriksaan fungsi

- [ ] Tambah/edit/hapus kategori tetap bekerja.
- [ ] Top ranking mengikuti jumlah yang dipilih pengguna.
- [ ] Tambah/edit/hapus profil dan foto tetap bekerja.
- [ ] Upload dan crop image tetap bekerja.
- [ ] Save/autosave menunjukkan status yang benar.
- [ ] Refresh tidak menghilangkan data yang sudah tersimpan.
- [ ] Preview dan export tetap bekerja.
- [ ] Cloud save/load tidak rusak.
- [ ] Tidak ada error TypeScript atau build.

Sebelum commit, jalankan:

```bash
npm run build
```

Jangan commit perubahan jika build gagal atau ada fitur inti yang belum diperiksa.

---

## 12. Instruksi Siap-Pakai untuk AI Coding Assistant

Salin instruksi berikut saat memberikan file ini kepada AI coding assistant:

> Read `INTERNITY_WRAPPED_VISUAL_DESIGN_BRIEF.md` completely and treat it as the visual and implementation specification for this project.
>
> First, audit the existing codebase. Identify the actual components and data flows for the editor, Presentation Mode, slide templates, reveal styles, profile/category management, preview/export, IndexedDB, Supabase authentication, cloud synchronization, and asset storage. Do not assume file names or architecture without inspecting the code.
>
> **Do not rebuild the app. Do not remove, simplify, rename, or break any existing feature. Do not change the data schema, authentication flow, IndexedDB structure, Supabase service, or storage flow for a visual-only task.** Preserve the current React + Vite + TypeScript architecture and existing dependencies.
>
> The visual target is a warm, nostalgic, cinematic toy-room world inspired by the supplied moodboard: golden-hour bedroom lighting, sunset through a window, wooden textures, soft warm colors, layered toy-room details, playful physical-looking frames, and dramatic screen lighting for selected reveals. Avoid generic dashboard cards and avoid replacing custom details with emojis or default icons.
>
> Prioritize Presentation Mode. Make the desktop composition intentionally wide and cinematic while adapting intelligently to tablet and portrait mobile. Keep all content dynamic and driven by the existing project data. Respect every existing category type, slide template, reveal style, ranking count, profile, photo, and presentation control.
>
> Work incrementally: audit first, report which files need changes, then implement one area at a time. After each meaningful change, run `npm run build` and verify the result in the browser. Do not proceed past a build failure. Do not claim a feature works unless it has been checked.
>
> When a requested visual detail conflicts with an existing feature, preserve the feature and find a visual solution around it. Ask before making a destructive or data-model change.

---

## 13. Kriteria Hasil Akhir

Internity Wrapped dianggap mencapai arah desain yang diinginkan apabila:

- Saat presentation mode dibuka, penonton merasa sedang memasuki sebuah dunia mainan yang hangat dan penuh kenangan.
- Slide memiliki variasi komposisi yang kuat, bukan sekadar mengganti teks di kartu yang sama.
- Ada depth, pencahayaan, material, dekorasi, dan animasi yang detail tetapi tetap terarah.
- Tampilan laptop terasa luas dan sinematik; tampilan mobile tetap dirancang dengan sengaja.
- Semua foto, nama, kategori, ranking, statistik, dan konten tetap berasal dari data project.
- Editor tetap mudah digunakan.
- Seluruh fitur inti, penyimpanan lokal, cloud sync, preview, dan export tetap berfungsi.
- Tidak ada data pengguna yang hilang akibat perubahan visual.

**Prinsip penutup:** buat visualnya lebih kaya—bukan fiturnya lebih sedikit. Internity Wrapped harus terasa seperti sebuah pengalaman presentasi yang dibuat dengan penuh perhatian, sementara mesin aplikasi yang sudah ada tetap utuh dan dapat diandalkan.
